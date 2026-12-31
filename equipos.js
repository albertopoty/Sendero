// Equipos de hasta 5 jugadores, guardados en Firestore a través de la sesión de nube.js.
// Cada equipo es un solo documento con sus miembros dentro, así que verlo entero cuesta una lectura.
// El tope de miembros y que nadie esté en dos equipos lo garantizan las reglas (firestore.rules), no este archivo.
import { tr } from './idiomas.js';
export const MAX_MIEMBROS = 5;
export const SUGERIDOS = 5; // equipos que enseña el buscador
const VETO = 48 * 36e5; // lo que tarda un expulsado en poder volver sin código
const PAGINA = 20, PAGINAS = 4; // equipos que se leen de una vez (tope de firestore.rules) y veces que se sigue mirando si están llenos
export const LARGO = { nombreMin:3, nombre:20, descripcion:100, codigo:6 };
const LETRAS = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789'; // sin I, L, O, 0 ni 1, que se confunden al dictarlo

export const limpiarCodigo = texto => texto.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, LARGO.codigo);
const codigoNuevo = () => Array.from(crypto.getRandomValues(new Uint32Array(LARGO.codigo)), n => LETRAS[n % LETRAS.length]).join('');

// Valores de Firestore: aquí solo hacen falta textos, enteros y mapas
const aValor = v => typeof v === 'string' ? { stringValue:v } : typeof v === 'number' ? { integerValue:String(v) } : { mapValue:{ fields:aCampos(v) } };
const aCampos = o => Object.fromEntries(Object.entries(o).map(([k, v]) => [k, aValor(v)]));
const deCampos = (campos = {}) => Object.fromEntries(Object.entries(campos).map(([k, v]) =>
  [k, v.mapValue ? deCampos(v.mapValue.fields) : 'integerValue' in v ? Number(v.integerValue) : v.timestampValue ? Date.parse(v.timestampValue) : v.stringValue]));

class Aviso extends Error {} // mensaje pensado para el jugador
const sinPermiso = e => e.estado === 403;
const porAntiguedad = miembros => Object.entries(miembros).sort((a, b) => a[1].desde - b[1].desde);

// nube: { uid, leer(ruta), consultar(consulta), confirmar(cambios), contarConEquipo(), idEnRanking(codigo, clave), RUTA } de nube.js
// ficha(): { nombre, skin } con los que el equipo ve al jugador; `skin` es su foto de perfil
// alCambiar(): hay que repintar
export function crearEquipos(nube, { ficha, alCambiar }){
  let dueno = null;     // uid al que pertenece lo que hay aquí
  let equipo;           // undefined = aún no se sabe; null = sin equipo
  let error = '', ocupado = false;

  const miFicha = desde => ({ ...ficha(), desde });
  const campoMio = uid => 'miembros.`' + uid + '`';
  const campoExpulsado = uid => 'expulsados.`' + uid + '`';
  const finVeto = fecha => fecha + VETO > Date.now() ? fecha + VETO : 0;
  // Hasta cuándo no puede volver el jugador a un equipo del que lo expulsaron, o 0. Con el código se entra siempre: es que lo han invitado.
  // Lo cumple el juego, no las reglas, que no pueden saber de dónde ha salido el código.
  const vetoHasta = e => finVeto(e.expulsados?.[nube.uid] || 0);

  const leerEquipo = async codigo => { const d = await nube.leer(`equipos/${codigo}`); return d && deDocumento(d); };
  function deDocumento(d){
    // `codigo` es el id del documento, que no cambia; `invitacion`, el código que se enseña y con el que se entra
    const { miembros, ...datos } = deCampos(d.fields), codigo = d.name.split('/').pop();
    return { codigo, invitacion:codigo, ...datos, miembros:porAntiguedad(miembros).map(([uid, m]) => ({ uid, ...m, jefe:uid === datos.jefe, yo:uid === nube.uid })) };
  }
  async function leerMio(uid){
    const d = await nube.leer(`equipoDe/${uid}`);
    return d ? leerEquipo(d.fields.equipo.stringValue) : null;
  }

  // Hace una cosa cada vez y deja en `error` lo que haya que contarle al jugador; devuelve true si salió bien
  async function hacer(tarea){
    if(ocupado || !nube.uid) return false;
    const uid = nube.uid;
    if(uid !== dueno){ dueno = uid; equipo = undefined; }
    ocupado = true; error = ''; alCambiar();
    try{ await tarea(uid); }
    catch(e){
      if(!(e instanceof Aviso)) console.warn('Equipos:', e.message);
      error = e instanceof Aviso ? e.message : e.estado ? tr('La nube no responde bien. Inténtalo más tarde.') : tr('Sin conexión. Inténtalo otra vez.');
    }
    ocupado = false;
    if(uid !== nube.uid){ dueno = null; equipo = undefined; error = ''; } // la cuenta ha cambiado mientras tanto
    alCambiar();
    return !error;
  }

  const cargar = () => hacer(async uid => {
    equipo = await leerMio(uid);
    // el equipo ve el nombre y la apariencia que el jugador tenga ahora
    const mio = equipo?.miembros.find(m => m.yo), ahora = ficha();
    if(!mio || (mio.nombre === ahora.nombre && mio.skin === ahora.skin)) return;
    try{
      await nube.confirmar([{ ruta:`equipos/${equipo.codigo}`, campos:aCampos({ miembros:{ [uid]:miFicha(mio.desde) } }), mascara:[campoMio(uid)] }]);
      Object.assign(mio, ahora);
    }catch(e){ console.warn('Equipos: no se ha actualizado la ficha.', e.message); } // se reintenta la próxima vez
  });

  // Si ya tiene equipo (entró desde otro dispositivo), se le enseña en vez de dar un error
  async function yaTiene(uid){ return !!(equipo = await leerMio(uid)); }

  const crear = datos => hacer(async uid => {
    for(let intento = 0; intento < 3; intento++){
      const codigo = codigoNuevo();
      try{
        await nube.confirmar([
          { ruta:`equipos/${codigo}`, campos:aCampos({ ...datos, jefe:uid, miembros:{ [uid]:miFicha(Date.now()) } }), existe:false },
          { ruta:`equipoDe/${uid}`, campos:aCampos({ equipo:codigo }), existe:false }]);
        equipo = await leerEquipo(codigo);
        nube.contarConEquipo();
        return;
      }catch(e){
        // o ya está en un equipo, o ese código estaba cogido
        if(!sinPermiso(e) && e.estado !== 409) throw e;
        if(await yaTiene(uid)) return;
        if(sinPermiso(e)) throw e;
      }
    }
    throw new Aviso(tr('No se ha podido crear. Inténtalo otra vez.'));
  });

  // Enseña el equipo antes de entrar
  async function buscar(texto){
    let hallado = null;
    await hacer(async () => {
      const codigo = limpiarCodigo(texto);
      if(codigo.length < LARGO.codigo) throw new Aviso(tr('El código tiene {n} letras y números.', { n:LARGO.codigo }));
      const [d] = await nube.consultar({ from:[{ collectionId:'equipos' }], limit:1,
        where:{ fieldFilter:{ field:{ fieldPath:'invitacion' }, op:'EQUAL', value:{ stringValue:codigo } } } });
      hallado = d ? deDocumento(d) : await leerEquipo(codigo);
      if(hallado?.invitacion !== codigo) hallado = null; // el primer código, que ya se cambió
      if(!hallado) throw new Aviso(tr('No hay ningún equipo con ese código.'));
    });
    return hallado;
  }

  // Unos cuantos equipos con sitio, al azar, o null si no se ha podido mirar.
  // Los códigos son al azar, así que basta con leer desde uno cualquiera y, al llegar al final, seguir por el principio.
  async function sugerir(){
    let hallados = null;
    await hacer(async () => {
      const inicio = codigoNuevo(), libres = [], nombre = { fieldPath:'__name__' };
      const leerDesde = codigo => nube.consultar({ from:[{ collectionId:'equipos' }], orderBy:[{ field:nombre }], limit:PAGINA,
        where:{ fieldFilter:{ field:nombre, op:'GREATER_THAN', value:{ referenceValue:`${nube.RUTA}/equipos/${codigo}` } } } });
      let desde = inicio, vuelta = false;
      for(let pagina = 0; pagina < PAGINAS && libres.length < SUGERIDOS; pagina++){
        const leidos = (await leerDesde(desde)).map(deDocumento);
        const nuevos = vuelta ? leidos.filter(e => e.codigo <= inicio) : leidos;
        libres.push(...nuevos.filter(e => e.miembros.length < MAX_MIEMBROS && !vetoHasta(e)));
        if(leidos.length === PAGINA && nuevos.length === PAGINA) desde = leidos.at(-1).codigo;
        else if(vuelta) break;
        else { vuelta = true; desde = '0'; } // va antes que cualquier código
      }
      hallados = libres.slice(0, SUGERIDOS);
    });
    return hallados;
  }

  // El equipo que hay detrás de un puesto de la clasificación, o null si ya no existe. Del ranking solo se sabe quién puntúa, así que se
  // busca por ellos; alguno puede haberse ido a otro equipo, y por eso se comprueba el id.
  async function delRanking(id, uids){
    for(const uid of uids){
      const [d] = await nube.consultar({ from:[{ collectionId:'equipos' }], limit:1,
        where:{ fieldFilter:{ field:{ fieldPath:campoMio(uid) + '.desde' }, op:'GREATER_THAN', value:{ integerValue:'0' } } } });
      const e = d && deDocumento(d);
      if(e?.clave && await nube.idEnRanking(e.codigo, e.clave) === id) return e;
    }
    return null;
  }

  const unirse = codigo => hacer(async uid => {
    try{
      await nube.confirmar([
        { ruta:`equipos/${codigo}`, campos:aCampos({ miembros:{ [uid]:miFicha(Date.now()) } }), mascara:[campoMio(uid)], existe:true },
        { ruta:`equipoDe/${uid}`, campos:aCampos({ equipo:codigo }), existe:false }]);
    }catch(e){
      if(!e.estado) throw e;
      if(await yaTiene(uid)) return;
      const actual = await leerEquipo(codigo);
      if(!actual) throw new Aviso(tr('Ese equipo ya no existe.'));
      if(actual.miembros.length >= MAX_MIEMBROS) throw new Aviso(tr('El equipo se ha llenado.'));
      throw e;
    }
    equipo = await leerEquipo(codigo);
    nube.contarConEquipo();
  });

  const editar = datos => hacer(async () => {
    await nube.confirmar([{ ruta:`equipos/${equipo.codigo}`, campos:aCampos(datos), mascara:Object.keys(datos), existe:true }]);
    Object.assign(equipo, datos);
  });

  // Solo el jefe. El código cambia, para que el expulsado no pueda volver con el que ya conoce
  const expulsar = quien => hacer(async uid => {
    const { codigo, expulsados = {} } = equipo, pasados = Object.keys(expulsados).filter(x => x !== quien && !finVeto(expulsados[x])); // ya no hacen falta
    const invitacion = codigoNuevo();
    try{
      await nube.confirmar([{ ruta:`equipos/${codigo}`, campos:aCampos({ invitacion }), mascara:['invitacion', campoMio(quien), ...pasados.map(campoExpulsado)],
        ahora:campoExpulsado(quien), existe:true }, { borrar:`equipoDe/${quien}` }]);
    }catch(e){
      if(!e.estado) throw e;
      equipo = await leerMio(uid); // quizá ya se había ido
      if(equipo?.miembros.some(m => m.uid === quien)) throw e;
      return;
    }
    equipo.miembros = equipo.miembros.filter(m => m.uid !== quien);
    equipo.invitacion = invitacion;
  });

  const salir = () => hacer(async uid => {
    // se reintenta si alguien entra o sale a la vez, porque cambia quién hereda el puesto o si hay que borrar el equipo
    for(let intento = 0; ; intento++){
      const actual = await leerMio(uid);
      if(!actual){ equipo = null; return; }
      const resto = actual.miembros.filter(m => !m.yo), ruta = `equipos/${actual.codigo}`;
      const cambio = !resto.length ? { borrar:ruta }
        : actual.jefe === uid ? { ruta, campos:aCampos({ jefe:resto[0].uid }), mascara:[campoMio(uid), 'jefe'], existe:true }
        : { ruta, campos:{}, mascara:[campoMio(uid)], existe:true };
      try{
        await nube.confirmar([cambio, { borrar:`equipoDe/${uid}` }]);
        equipo = null;
        return;
      }catch(e){ if(!e.estado || intento >= 2) throw e; }
    }
  });

  return { cargar, crear, buscar, sugerir, delRanking, vetoHasta, unirse, editar, expulsar, salir,
    olvidarError(){ error = ''; },
    get equipo(){ return dueno && dueno === nube.uid ? equipo : undefined; },
    get error(){ return error; },
    get ocupado(){ return ocupado; } };
}
