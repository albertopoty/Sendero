// Cuenta de Google y copia de la partida en la nube (Firebase: Authentication y Firestore).
// Para jugar hay que haber entrado una vez; después se juega también sin conexión y la partida se copia cuando se puede.
// Se habla con Firebase por REST; de su SDK solo se usa, en la web, la ventana de Google.
// Estos datos son públicos: lo que protege las partidas son las reglas de firestore.rules.
import { tr } from './idiomas.js';
const CONFIG = {
  apiKey:'AIzaSyCgXCD6VFv5Qvpr_TwHulo1mX2yW05BXZU',
  authDomain:'sendero-orion.firebaseapp.com',
  projectId:'sendero-orion',
  webClientId:'1041574284833-te68oqdb3rj5scle3b4au3g9ml6is4h2.apps.googleusercontent.com', // para el selector de cuentas de la APK
};
const SDK = 'https://www.gstatic.com/firebasejs/13.5.1/'; // solo web
const K_SESION = 'sendero3d.sesion';
const ESPERA_SUBIR = 2500;
// Cuentas de prueba, que juegan siempre con todo desbloqueado: SHA-256 de su correo en minúsculas, para no publicarlo aquí
const PROBADORAS = ['1bf1cf9cdab5d42e4e22ee93b28c7bcae1943cfbcce41db4770019f18c61117e'];
// Respuestas que obligan a volver a entrar; con cualquier otra se conserva la sesión y se reintenta
const SESION_PERDIDA = /TOKEN_EXPIRED|USER_DISABLED|USER_NOT_FOUND|INVALID_REFRESH_TOKEN/;

export const hayNube = Boolean(CONFIG.apiKey);

// Semana del ranking: va de lunes a lunes en hora UTC y se numera desde 1970 (el 1 de enero fue jueves).
// firestore.rules hace la misma cuenta con la hora del servidor.
const DIA = 864e5;
export const semanaDe = ms => Math.floor((ms + 3 * DIA) / (7 * DIA));
export const finDeSemana = semana => (semana + 1) * 7 * DIA - 3 * DIA;
const PRIMERA_SEMANA = 2973; // la del estreno del ranking: antes no hay marcas que borrar
const TOPE_METROS = 200000, TOPE_TOTAL = 1e9; // los mismos que en firestore.rules
const MAX_PUNTUAN = 10;     // jugadores que pueden puntuar con un equipo en una semana, contando a los que se van; también en firestore.rules
export const PREMIOS = [500, 250, 100]; // monedas para los tres primeros, de jugadores y de equipos
const PRIMERA_PREMIADA = 2974; // la del 28 de diciembre de 2026: las anteriores no tenían premio
const SEMANAS_PREMIO = 4;      // quien tarde más en volver pierde los premios más antiguos

class ErrorHttp extends Error { constructor(estado, texto){ super(texto); this.estado = estado; } }

async function pedir(url, { token, cuerpo } = {}){
  const r = await fetch(url, {
    method:cuerpo ? 'POST' : 'GET', cache:'no-store', signal:AbortSignal.timeout(15000),
    headers:{ ...(token && { Authorization:`Bearer ${token}` }), ...(cuerpo && { 'Content-Type':'application/json' }) },
    body:cuerpo && JSON.stringify(cuerpo) });
  const texto = await r.text();
  if(!r.ok) throw new ErrorHttp(r.status, texto);
  return JSON.parse(texto);
}

// juego: lo que la nube necesita de la partida
//   contenido()        texto con el progreso actual (sin ajustes, que son de cada dispositivo)
//   normalizar(datos)  el mismo texto para una partida bajada
//   vacia()            true si aún no hay progreso que perder
//   enCarrera()        true mientras se juega: no se sincroniza
//   puedeCambiar()     true si se puede cambiar la partida por la de la nube sin molestar
//   adoptar(datos)     cambia la partida por la de la nube
//   estrenar(nombre)   primera vez que la cuenta juega, con el nombre de Google
//   vaciar()           la cuenta ha salido y su partida ya está en la nube: se quita de este dispositivo
//   alCambiar()        hay que repintar la cuenta
//   marca()            { semana, metros, nombre, skin } con lo mejor de esta semana, o null; es lo que sale en el ranking
//                      (`skin` es la foto de perfil: el campo se llama así desde que era el animal puesto)
//   perfil()           { record, metros, partidas }: lo que ven los demás en su perfil, además del nombre y la foto (las partidas no se enseñan)
//   borrado()          semana en la que se borró el progreso, si aún hay que quitarlo de las clasificaciones y del equipo
//   borradoHecho()     ya se ha quitado
//   dejarEquipo()      saca al jugador de su equipo; devuelve true si ya no está en ninguno
//   premiada()         última semana cuyos premios ya se han mirado, o undefined
//   puedePremiar()     true si se le puede enseñar un premio ahora
//   premiar(premios, semana)  suma los premios, [{ semana, puesto (desde 0), monedas, equipo }], y anota la última semana mirada
//   elegir()           las dos partidas han avanzado por separado: que decida el jugador
export function crearNube(juego){
  const plugins = window.Capacitor?.isNativePlatform?.() ? window.Capacitor.Plugins : null;
  const prefs = plugins?.Preferences;
  let ventana = null;    // web: promesa con la función que abre la ventana de Google
  let sesion = null;     // { access, refresh, caduca, uid, nombre, correo, probadora, copia:{ version, contenido }, marca, perfil, repasada }; la versión es el updateTime de Firestore
  let conflicto = null;  // fila de la nube que choca con la partida de aquí
  let estado = '';       // texto para el jugador, en español: se traduce al leerlo
  let lista = false;     // ya se sabe si había una sesión guardada
  let trayendo = false;  // acaba de entrar y aún no se sabe si la cuenta tenía partida
  let borrando = false;  // se está eliminando la cuenta: no se sincroniza
  let top = {};          // últimos rankings leídos, por colección: { semana, hasta, filas }
  let revisado = '';     // semana y jugador con los que ya se han sumado las marcas del equipo
  let temporizador = 0, enMarcha = null, repetir = false, pendiente = false;

  const poner = texto => { estado = texto; juego.alCambiar(); };

  // ---------- Sesión ----------
  async function leerSesion(){
    try{
      const raw = prefs ? (await prefs.get({ key:K_SESION })).value : localStorage.getItem(K_SESION);
      const s = JSON.parse(raw);
      return s?.refresh && s.uid ? s : null;
    }catch(e){ return null; }
  }
  async function esProbadora(correo){
    const suma = await crypto.subtle.digest('SHA-256', new TextEncoder().encode((correo || '').toLowerCase()));
    return PROBADORAS.includes(Array.from(new Uint8Array(suma), n => n.toString(16).padStart(2, '0')).join(''));
  }
  async function guardarSesion(){
    try{
      if(prefs) await (sesion ? prefs.set({ key:K_SESION, value:JSON.stringify(sesion) }) : prefs.remove({ key:K_SESION }));
      else if(sesion) localStorage.setItem(K_SESION, JSON.stringify(sesion));
      else localStorage.removeItem(K_SESION);
    }catch(e){}
  }
  async function token(){
    if(sesion.caduca - Date.now() > 60000) return sesion.access;
    // otra pestaña puede haberla renovado ya
    const guardada = await leerSesion();
    if(guardada?.uid === sesion.uid && guardada.caduca > sesion.caduca) sesion = guardada;
    if(sesion.caduca - Date.now() > 60000) return sesion.access;
    try{
      const r = await pedir(`https://securetoken.googleapis.com/v1/token?key=${CONFIG.apiKey}`,
        { cuerpo:{ grant_type:'refresh_token', refresh_token:sesion.refresh } });
      sesion = { ...sesion, access:r.id_token, refresh:r.refresh_token, caduca:Date.now() + r.expires_in * 1000 };
      await guardarSesion();
      return sesion.access;
    }catch(e){
      if(SESION_PERDIDA.test(e.message)){ sesion = null; conflicto = null; await guardarSesion(); poner('La sesión ha caducado. Vuelve a entrar.'); }
      throw e;
    }
  }

  // Web: el SDK se carga al pedir la cuenta, porque el navegador solo deja abrir la ventana nada más tocar el botón
  // Con la sesión abierta solo hace falta para eliminar la cuenta, que pide entrar otra vez
  function preparar(conSesion = false){
    if(plugins || (sesion && !conSesion)) return;
    ventana ??= Promise.all([import(SDK + 'firebase-app.js'), import(SDK + 'firebase-auth.js')]).then(([app, auth]) => {
      const { webClientId, ...config } = CONFIG;
      const a = auth.initializeAuth(app.initializeApp(config), {
        persistence:auth.inMemoryPersistence, popupRedirectResolver:auth.browserPopupRedirectResolver });
      const google = new auth.GoogleAuthProvider();
      google.setCustomParameters({ prompt:'select_account' });
      return async () => {
        const { user } = await auth.signInWithPopup(a, google);
        return { access:await user.getIdToken(), refresh:user.refreshToken, caduca:Date.now() + 3600e3,
          uid:user.uid, nombre:user.displayName || '', correo:user.email || '' };
      };
    });
    ventana.catch(() => { ventana = null; }); // sin conexión: se reintenta la próxima vez
  }
  // APK: Google no deja entrar desde un WebView, así que se usa el selector de cuentas de Android
  async function entrarNativo(){
    const { SocialLogin } = plugins;
    await SocialLogin.initialize({ google:{ webClientId:CONFIG.webClientId, skipAuthOnlyAuthorizationAfterSignIn:true } });
    const { result } = await SocialLogin.login({ provider:'google', options:{ style:'standard' } });
    const r = await pedir(`https://identitytoolkit.googleapis.com/v1/accounts:signInWithIdp?key=${CONFIG.apiKey}`, { cuerpo:{
      postBody:new URLSearchParams({ id_token:result.idToken, providerId:'google.com' }).toString(),
      requestUri:'http://localhost', returnSecureToken:true } });
    return { access:r.idToken, refresh:r.refreshToken, caduca:Date.now() + r.expiresIn * 1000,
      uid:r.localId, nombre:r.displayName || '', correo:r.email || '' };
  }
  // La sesión que elija el jugador, o null si no ha entrado (el motivo queda en `estado`)
  async function pedirCuenta(){
    preparar(true);
    try{ return plugins ? await entrarNativo() : await (await ventana)(); }
    catch(e){
      const cancelado = /cancel|popup-closed/i.test(`${e.code} ${e.message}`);
      console.warn('Entrar con Google:', e.code || '', e.message);
      poner(cancelado ? '' : e.code === 'auth/popup-blocked' ? 'El navegador ha bloqueado la ventana de Google. Vuelve a tocar el botón.'
        : navigator.onLine === false ? 'Sin conexión. Conéctate para entrar.' : 'No se ha podido entrar. Inténtalo otra vez.');
      return null;
    }
  }
  async function entrar(){
    const nueva = await pedirCuenta();
    if(!nueva) return;
    sesion = { ...nueva, copia:null, probadora:await esProbadora(nueva.correo) }; conflicto = null;
    await guardarSesion();
    trayendo = true;
    try{ await sincronizar(); }finally{ trayendo = false; juego.alCambiar(); programar(); }
  }
  // La partida se va con su cuenta, así que solo se puede salir cuando la nube la tiene entera
  async function salir(){
    clearTimeout(temporizador);
    await sincronizar();
    if(!sesion || conflicto) return; // la sesión había caducado, o antes hay que elegir partida
    if(pendiente || sesion.copia?.contenido !== juego.contenido()){
      poner('No se puede cambiar de cuenta hasta guardar tu partida en la nube. Revisa la conexión.');
      return;
    }
    sesion = null;
    await guardarSesion();
    juego.vaciar(); // siempre sin sesión: con ella, el vacío se copiaría a la nube
    poner('');
    plugins?.SocialLogin.logout({ provider:'google' })?.catch?.(() => {});
    preparar(); // por si quiere entrar con otra cuenta
  }
  // Borra la cuenta y todo lo que hay de ella en la nube. Google pide haber entrado hace poco para eliminarla,
  // así que se vuelve a entrar, y eso sirve también de confirmación. Devuelve true si se ha borrado todo.
  async function eliminar(dejarEquipo = juego.dejarEquipo){
    if(borrando) return false;
    const nueva = await pedirCuenta();
    if(!nueva) return false;
    if(sesion && nueva.uid !== sesion.uid){ poner('Esa no es la cuenta con la que juegas. Elige la misma.'); return false; }
    borrando = true;
    clearTimeout(temporizador);
    try{
      await enMarcha;
      const guardada = await leerSesion(), aqui = guardada?.uid === nueva.uid; // si este dispositivo jugaba con ella
      sesion = { ...(aqui && guardada), ...nueva };
      poner('Eliminando la cuenta…');
      if(!await dejarEquipo()) throw new Error('No se ha podido salir del equipo');
      const semanas = Array.from({ length:semanaDe(Date.now()) - PRIMERA_SEMANA + 1 }, (_, i) => PRIMERA_SEMANA + i);
      const equipos = await dejarDePuntuar(semanas);
      await confirmar([...equipos, ...[`partidas/${nueva.uid}`, `denuncias/${nueva.uid}`, `perfiles/${nueva.uid}`, ...semanas.map(n => `ranking/${n}/marcas/${nueva.uid}`)].map(borrar => ({ borrar }))]);
      await pedir(`https://identitytoolkit.googleapis.com/v1/accounts:delete?key=${CONFIG.apiKey}`, { cuerpo:{ idToken:nueva.access } });
      sesion = conflicto = null; top = {};
      if(aqui){ await guardarSesion(); juego.vaciar(); }
      plugins?.SocialLogin.logout({ provider:'google' })?.catch?.(() => {});
      poner('Tu cuenta y tus datos se han eliminado.');
      return true;
    }catch(e){
      console.warn('Eliminar cuenta:', e.message);
      poner(e.estado || navigator.onLine !== false ? 'No se ha podido eliminar todo. Inténtalo otra vez.' : 'Sin conexión. Conéctate para eliminar la cuenta.');
      return false;
    }finally{ borrando = false; preparar(); }
  }

  // ---------- Partida ----------
  const FIRESTORE = 'https://firestore.googleapis.com/v1/';
  const RUTA = `projects/${CONFIG.projectId}/databases/(default)/documents`;
  // Documento suelto, o null si no existe
  async function leer(ruta){
    const t = await token();
    try{ return await pedir(`${FIRESTORE}${RUTA}/${ruta}`, { token:t }); }
    catch(e){ if(e.estado === 404) return null; throw e; }
  }
  // Documentos de una consulta (structuredQuery)
  async function consultar(consulta){
    const t = await token();
    return (await pedir(`${FIRESTORE}${RUTA}:runQuery`, { token:t, cuerpo:{ structuredQuery:consulta } })).filter(x => x.document).map(x => x.document);
  }
  // Varios cambios a la vez, o todos o ninguno: { ruta, campos, mascara, existe, version, ahora } o { borrar:ruta }.
  // Con `mascara` solo se tocan esos campos; los que no vengan en `campos` se borran. `ahora`: campo en el que se pone la hora del servidor.
  async function confirmar(cambios){
    const t = await token();
    return pedir(`${FIRESTORE}${RUTA}:commit`, { token:t, cuerpo:{ writes:cambios.map(c => c.borrar ? { delete:`${RUTA}/${c.borrar}` } : {
      update:{ name:`${RUTA}/${c.ruta}`, fields:c.campos },
      ...(c.mascara && { updateMask:{ fieldPaths:c.mascara } }),
      ...(c.ahora && { updateTransforms:[{ fieldPath:c.ahora, setToServerValue:'REQUEST_TIME' }] }),
      ...(c.version && { currentDocument:{ updateTime:c.version } }),
      ...(c.existe !== undefined && { currentDocument:{ exists:c.existe } }) }) } });
  }
  async function leerFila(){
    const d = await leer(`partidas/${sesion.uid}`);
    return d && { data:JSON.parse(d.fields.datos.stringValue), version:d.updateTime };
  }
  // Solo escribe si la nube sigue en la versión que se conoce; devuelve false si otro dispositivo se adelantó.
  async function escribir(contenido, version){
    const t = await token();
    const currentDocument = version ? { updateTime:version } : { exists:false };
    try{
      const d = await pedir(`${FIRESTORE}${RUTA}:commit`, { token:t, cuerpo:{ writes:[{ currentDocument,
        update:{ name:`${RUTA}/partidas/${sesion.uid}`, fields:{ datos:{ stringValue:contenido } } } }] } });
      await anotar(d.writeResults[0].updateTime, contenido);
      return true;
    }catch(e){ if(/ALREADY_EXISTS|FAILED_PRECONDITION|NOT_FOUND/.test(e.message)) return false; throw e; }
  }
  function anotar(version, contenido){
    conflicto = null; pendiente = false;
    sesion.copia = { version, contenido };
    return guardarSesion();
  }
  async function pasada(){
    const fila = await leerFila();
    if(juego.enCarrera()){ pendiente = true; return; }
    const copia = sesion.copia;
    if(!fila) juego.estrenar(sesion.nombre);
    const aqui = juego.contenido();
    if(!fila){ if(!await escribir(aqui, null)) repetir = true; return; }
    const alli = juego.normalizar(fila.data);
    if(alli === aqui) return anotar(fila.version, aqui);
    if(copia?.version === fila.version){ if(!await escribir(aqui, fila.version)) repetir = true; return; }
    if(!juego.puedeCambiar()){ pendiente = true; return; }
    // la copia puede ser de una versión del juego que guardaba menos cosas: se compara ya puesta al día
    if((copia?.contenido && juego.normalizar(JSON.parse(copia.contenido)) === aqui) || juego.vacia()){
      juego.adoptar(fila.data);
      return anotar(fila.version, alli);
    }
    const nuevo = conflicto?.version !== fila.version;
    conflicto = fila;
    if(nuevo) juego.elegir();
  }

  // ---------- Ranking semanal ----------
  const textoMarca = () => { const m = juego.marca(); return m && JSON.stringify({ ...m, v:2 }); }; // v:2, desde que cuentan para el equipo
  const faltaMarca = () => { const m = textoMarca(); return Boolean(m) && m !== sesion.marca; };
  // Solo con la partida ya al día: si hay otra en la cuenta, aún no se sabe cuál vale
  async function subirMarca(){
    if(!sesion || conflicto || pendiente || !faltaMarca()) return;
    const texto = textoMarca(), { semana, metros, nombre, skin } = juego.marca(), { uid } = sesion;
    const equipo = await miEquipo(), ruta = `ranking/${semana}/marcas/${uid}`;
    for(let intento = 0; ; intento++){
      const d = await leer(ruta), suyo = d?.fields.equipo?.stringValue; // equipo con el que ya cuenta esta semana
      const total = Math.max(Number(d?.fields.metros.integerValue || 0), Math.min(metros, TOPE_METROS)); // otro dispositivo puede haber llegado más lejos
      // si el equipo se resiste (sus compañeros suben a la vez, o ya ha tenido demasiados jugadores), al menos sube la marca
      const cambioEquipo = equipo && intento < 3 && (!suyo || suyo === equipo.id) ? await sumarAlEquipo(semana, equipo, total) : null;
      const id = suyo || (cambioEquipo && equipo.id);
      const marca = { ruta, campos:{ nombre:{ stringValue:nombre }, skin:{ stringValue:skin }, metros:{ integerValue:String(total) },
        ...(id && { equipo:{ stringValue:id } }) } };
      try{ await confirmar(cambioEquipo ? [marca, cambioEquipo] : [marca]); break; }
      catch(e){ if(!cambioEquipo || !e.estado) throw e; }
    }
    top = {};
    if(sesion?.uid !== uid) return;
    sesion.marca = texto;
    await guardarSesion();
  }

  // ---------- Ranking de equipos ----------
  // ranking/{semana}/equipos/{id}: { nombre, escudo, marcas:{ uid:metros }, segunda }. Se ordena por `segunda`, la segunda mejor marca.
  // El id sale del código y de la `clave` del equipo: así el ranking, que se lee sin cuenta, no descubre el código para unirse.
  async function idEnRanking(codigo, clave){
    const suma = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(codigo + clave));
    return Array.from(new Uint8Array(suma), n => n.toString(16).padStart(2, '0')).join('');
  }
  // El equipo del jugador: { id, nombre, escudo, uids (sus miembros), desde (cuándo entró) }, o null
  async function miEquipo(){
    const { uid } = sesion, suyo = await leer(`equipoDe/${uid}`);
    if(!suyo) return null;
    const codigo = suyo.fields.equipo.stringValue, ruta = `equipos/${codigo}`;
    let d = await leer(ruta);
    if(d && !d.fields.clave){ // el primero que puntúa la pone
      const clave = Array.from(crypto.getRandomValues(new Uint8Array(16)), n => n.toString(16).padStart(2, '0')).join('');
      try{ await confirmar([{ ruta, campos:{ clave:{ stringValue:clave } }, mascara:['clave'], existe:true }]); }
      catch(e){ if(e.estado !== 403) throw e; } // un compañero se ha adelantado
      d = await leer(ruta);
    }
    const f = d?.fields, ficha = f?.miembros.mapValue.fields[uid];
    if(!f?.clave || !ficha) return null;
    return { id:await idEnRanking(codigo, f.clave.stringValue),
      nombre:f.nombre.stringValue, escudo:f.escudo.stringValue, uids:Object.keys(f.miembros.mapValue.fields), desde:Number(ficha.mapValue.fields.desde.integerValue) };
  }
  const marcasDe = d => Object.fromEntries(Object.entries(d?.fields.marcas.mapValue.fields || {}).map(([uid, v]) => [uid, Number(v.integerValue)]));
  const segundaDe = marcas => Object.values(marcas).sort((a, b) => b - a)[1] || 0; // 0: con una sola marca aún no puntúa
  // Cambio que pone la marca del jugador en su equipo, o null si ya no caben más jugadores esta semana
  async function sumarAlEquipo(semana, { id, nombre, escudo }, metros){
    const { uid } = sesion, ruta = `ranking/${semana}/equipos/${id}`, d = await leer(ruta), marcas = marcasDe(d);
    if(!(uid in marcas) && Object.keys(marcas).length >= MAX_PUNTUAN) return null;
    marcas[uid] = metros;
    return { ruta, mascara:['nombre', 'escudo', 'segunda', 'marcas.`' + uid + '`'], ...(d ? { version:d.updateTime } : { existe:false }), campos:{
      nombre:{ stringValue:nombre }, escudo:{ stringValue:escudo }, segunda:{ integerValue:String(segundaDe(marcas)) },
      marcas:{ mapValue:{ fields:{ [uid]:{ integerValue:String(metros) } } } } } };
  }
  // Al entrar en un equipo, la marca de esta semana pasa a contar para él
  function contarConEquipo(){
    if(!sesion) return;
    sesion.marca = null;
    sincronizar();
  }
  // Cambios que quitan al jugador de los equipos con los que ha puntuado en esas semanas (al eliminar la cuenta o borrar el progreso)
  async function dejarDePuntuar(semanas){
    const { uid } = sesion, cambios = [];
    const marcas = await pedir(`${FIRESTORE}${RUTA}:batchGet`, { token:await token(), cuerpo:{ documents:semanas.map(n => `${RUTA}/ranking/${n}/marcas/${uid}`) } });
    for(const { found } of marcas){
      const id = found?.fields.equipo?.stringValue;
      if(!id) continue;
      const ruta = `ranking/${found.name.split('/').at(-3)}/equipos/${id}`, d = await leer(ruta), resto = marcasDe(d);
      if(!(uid in resto)) continue;
      delete resto[uid];
      cambios.push({ ruta, mascara:['segunda', 'marcas.`' + uid + '`'], version:d.updateTime, campos:{ segunda:{ integerValue:String(segundaDe(resto)) } } });
    }
    return cambios;
  }

  // ---------- Progreso borrado ----------
  // Quita las marcas desde esa semana. Las anteriores no se tocan: ya están cerradas y de ellas salen los premios de los demás.
  async function quitarMarcas(desde){
    const hasta = semanaDe(Date.now()), semanas = Array.from({ length:Math.max(1, hasta - desde + 1) }, (_, i) => hasta - i);
    for(let intento = 0; ; intento++){
      try{ await confirmar([...await dejarDePuntuar(semanas), ...semanas.map(n => ({ borrar:`ranking/${n}/marcas/${sesion.uid}` }))]); break; }
      catch(e){ if(!e.estado || intento >= 2) throw e; } // un compañero ha subido algo a la vez
    }
    top = {};
    sesion.marca = null; // lo que haya corrido después de borrar se vuelve a subir
    await guardarSesion();
  }
  // Primero las marcas y luego el equipo: si se corta a medias, sigue en el mismo equipo y se puede repetir entero
  async function limpiarBorrado(){
    if(!sesion || conflicto || pendiente) return;
    const { uid } = sesion;
    if(juego.borrado() === undefined && !sesion.repasada){
      // Antes de la 0.26.23 borrar el progreso dejaba la marca puesta. Se nota en que supera el récord; se mira una vez en cada dispositivo.
      const semana = semanaDe(Date.now()), d = await leer(`ranking/${semana}/marcas/${uid}`), { record, partidas } = juego.perfil();
      if(d && Number(d.fields.metros.integerValue) > record){
        // si ya ha vuelto a jugar no es seguro que borrara el progreso (pudo elegir otra partida): el equipo no se toca.
        // Aquí la marca va al final, porque sin ella ya no se notaría que falta algo
        if(!partidas && !await juego.dejarEquipo()) throw new Error('No se ha podido salir del equipo');
        await quitarMarcas(semana);
      }
      if(sesion?.uid !== uid) return;
      sesion.repasada = true;
      await guardarSesion();
    }
    const desde = juego.borrado();
    if(desde === undefined) return;
    await quitarMarcas(desde);
    if(!await juego.dejarEquipo()) throw new Error('No se ha podido salir del equipo');
    if(sesion?.uid === uid) juego.borradoHecho();
  }

  // Los primeros de una semana, de jugadores ('marcas') o de equipos ('equipos'), y la hora del servidor al leerlos
  async function primeros(semana, coleccion, limite){
    const campo = coleccion === 'equipos' ? 'segunda' : 'metros';
    const r = await pedir(`${FIRESTORE}${RUTA}/ranking/${semana}:runQuery`, { cuerpo:{ structuredQuery:{
      from:[{ collectionId:coleccion }], where:{ fieldFilter:{ field:{ fieldPath:campo }, op:'GREATER_THAN', value:{ integerValue:'0' } } },
      orderBy:[{ field:{ fieldPath:campo }, direction:'DESCENDING' }], limit:limite } } });
    return { hora:Date.parse(r[0].readTime), filas:r.filter(x => x.document).map(({ document:d }) => {
      const id = d.name.split('/').pop(), f = d.fields;
      return coleccion === 'equipos' ? { id, nombre:f.nombre.stringValue, escudo:f.escudo.stringValue, metros:Number(f.segunda.integerValue), marcas:marcasDe(d) }
        : { uid:id, nombre:f.nombre.stringValue, skin:f.skin.stringValue, metros:Number(f.metros.integerValue) };
    }) };
  }
  async function primerosDeHoy(coleccion){
    if(sesion && hayCambios()) await sincronizar();
    const semana = semanaDe(Date.now());
    if(top[coleccion]?.semana !== semana || top[coleccion].hasta < Date.now())
      top[coleccion] = { semana, hasta:Date.now() + 60000, filas:(await primeros(semana, coleccion, 10)).filas };
    return top[coleccion].filas;
  }
  // Las 10 mejores marcas de la semana
  const ranking = async () => (await primerosDeHoy('marcas')).map(fila => ({ ...fila, yo:fila.uid === sesion?.uid }));
  // Los 10 mejores equipos, con los uids de quienes puntúan, y el del jugador si no está entre ellos: { nombre, puntuan (cuántos llevan marca), metros }
  async function rankingEquipos(){
    if(sesion && hayCambios()) await sincronizar();
    const uid = sesion?.uid, mio = uid ? await miEquipo() : null, suyas = mio && (await completarEquipo(mio)).marcas;
    const filas = await primerosDeHoy('equipos');
    const lista = filas.map(({ marcas, ...fila }) => ({ ...fila, uids:Object.keys(marcas), yo:Boolean(uid) && (uid in marcas || fila.id === mio?.id) }));
    if(!mio || lista.some(f => f.yo)) return { filas:lista, mio:null };
    return { filas:lista, mio:{ nombre:mio.nombre, puntuan:Object.keys(suyas).length, metros:segundaDe(suyas) } };
  }

  // Las marcas de esta semana de unos jugadores: { uid:{ metros, equipo, version } }.
  // Es la lista del ranking, que las reglas dejan leer de 10 en 10, pero solo con ellos.
  async function marcasDeJugadores(semana, uids){
    const r = await pedir(`${FIRESTORE}${RUTA}/ranking/${semana}:runQuery`, { cuerpo:{ structuredQuery:{ from:[{ collectionId:'marcas' }], limit:10,
      where:{ fieldFilter:{ field:{ fieldPath:'__name__' }, op:'IN', value:{ arrayValue:{
        values:uids.map(uid => ({ referenceValue:`${RUTA}/ranking/${semana}/marcas/${uid}` })) } } } } } } });
    return Object.fromEntries(r.filter(x => x.document).map(({ document:d }) =>
      [d.name.split('/').pop(), { metros:Number(d.fields.metros.integerValue), equipo:d.fields.equipo?.stringValue, version:d.updateTime }]));
  }
  // Solo los metros de esta semana de unos jugadores: { uid:metros }
  const metrosDeSemana = async uids => Object.fromEntries(Object.entries(await marcasDeJugadores(semanaDe(Date.now()), uids)).map(([uid, m]) => [uid, m.metros]));
  // Cuentan todas las marcas de la semana de los miembros, se subieran cuando se subieran: las que falten las suma cualquiera del equipo.
  // Devuelve { jugadores (sus marcas), marcas (las que suman) }.
  async function completarEquipo({ id, nombre, escudo, uids }){
    const semana = semanaDe(Date.now()), ruta = `ranking/${semana}/equipos/${id}`;
    for(let intento = 0; ; intento++){
      const jugadores = await marcasDeJugadores(semana, uids), d = await leer(ruta), marcas = marcasDe(d), nuevas = [];
      for(const [uid, m] of Object.entries(jugadores)){
        if(m.equipo && m.equipo !== id) continue; // esta semana ya suma para otro equipo
        if(marcas[uid] === m.metros || (!(uid in marcas) && Object.keys(marcas).length >= MAX_PUNTUAN)) continue;
        marcas[uid] = m.metros; nuevas.push(uid);
      }
      if(!nuevas.length) return { jugadores, marcas };
      try{
        await confirmar([
          ...nuevas.filter(uid => !jugadores[uid].equipo).map(uid => ({ ruta:`ranking/${semana}/marcas/${uid}`, version:jugadores[uid].version,
            mascara:['equipo'], campos:{ equipo:{ stringValue:id } } })),
          { ruta, mascara:['nombre', 'escudo', 'segunda', ...nuevas.map(uid => 'marcas.`' + uid + '`')], ...(d ? { version:d.updateTime } : { existe:false }), campos:{
            nombre:{ stringValue:nombre }, escudo:{ stringValue:escudo }, segunda:{ integerValue:String(segundaDe(marcas)) },
            marcas:{ mapValue:{ fields:Object.fromEntries(nuevas.map(uid => [uid, { integerValue:String(marcas[uid]) }])) } } } }]);
        top = {};
        return { jugadores, marcas };
      }catch(e){ // un compañero ha subido algo a la vez: se vuelve a mirar
        if(!e.estado) throw e;
        if(intento >= 2){ console.warn('Marcas del equipo:', e.message); return { jugadores, marcas:marcasDe(d) }; }
      }
    }
  }
  // Una vez por semana y sesión, para que el equipo esté al día aunque nadie abra la clasificación
  async function revisarEquipo(){
    const vez = `${semanaDe(Date.now())} ${sesion?.uid}`;
    if(!sesion || conflicto || pendiente || revisado === vez) return;
    const mio = await miEquipo();
    if(mio) await completarEquipo(mio);
    revisado = vez;
  }
  // Cómo va la semana del equipo: { puesto (desde 1; 0 si no está entre los 10 primeros), metros (los que puntúan), marcas:{ uid:metros } }
  async function semanaEquipo(){
    if(hayCambios()) await sincronizar();
    const mio = await miEquipo();
    if(!mio) return null;
    const { jugadores, marcas } = await completarEquipo(mio), filas = await primerosDeHoy('equipos');
    return { puesto:filas.findIndex(f => f.id === mio.id) + 1, metros:segundaDe(marcas),
      marcas:Object.fromEntries(Object.entries(jugadores).map(([uid, m]) => [uid, m.metros])) };
  }

  // ---------- Premios semanales ----------
  // No hay servidor que los reparta: cada jugador mira cómo acabó la semana, que ya no puede cambiar, y se apunta lo suyo.
  // La última semana mirada va en la partida, junto a las monedas, y así no se cobra dos veces.
  const primeraSinMirar = () => Math.max((juego.premiada?.() || 0) + 1, PRIMERA_PREMIADA, semanaDe(Date.now()) - SEMANAS_PREMIO);
  const faltanPremios = () => primeraSinMirar() < semanaDe(Date.now());
  async function repartirPremios(){
    const puede = () => sesion && !conflicto && !pendiente && juego.puedePremiar() && faltanPremios();
    if(!puede()) return;
    const { uid } = sesion, desde = primeraSinMirar(), hasta = semanaDe(Date.now()) - 1, premios = [];
    let mio; // equipo actual; solo se lee si hace falta
    for(let semana = desde; semana <= hasta; semana++){
      const jugadores = await primeros(semana, 'marcas', PREMIOS.length);
      if(semanaDe(jugadores.hora) <= semana) return; // el reloj de este dispositivo va adelantado
      const { filas } = await primeros(semana, 'equipos', PREMIOS.length);
      const puesto = jugadores.filas.findIndex(f => f.uid === uid);
      if(puesto >= 0) premios.push({ semana, puesto, monedas:PREMIOS[puesto] });
      // cobran los que puntuaron con el equipo y los que ya estaban en él aunque no corrieran
      let suyo = filas.findIndex(f => uid in f.marcas);
      if(suyo < 0 && filas.length){
        if(mio === undefined) mio = await miEquipo();
        const marca = mio && mio.desde < finDeSemana(semana) ? await leer(`ranking/${semana}/marcas/${uid}`) : null;
        if(mio && mio.desde < finDeSemana(semana) && !marca?.fields.equipo) suyo = filas.findIndex(f => f.id === mio.id);
      }
      if(suyo >= 0) premios.push({ semana, puesto:suyo, monedas:PREMIOS[suyo], equipo:filas[suyo].nombre });
    }
    if(puede() && sesion.uid === uid) juego.premiar(premios, hasta);
  }

  // ---------- Perfil público ----------
  const textoPerfil = () => {
    const { record, metros } = juego.perfil(), entero = (n, tope) => Math.max(0, Math.min(tope, Math.floor(n) || 0));
    return JSON.stringify({ record:entero(record, TOPE_METROS), metros:entero(metros, TOPE_TOTAL) });
  };
  const faltaPerfil = () => textoPerfil() !== sesion.perfil;
  async function subirPerfil(){
    if(!sesion || conflicto || pendiente || !faltaPerfil()) return;
    const texto = textoPerfil(), campos = Object.entries(JSON.parse(texto)).map(([k, n]) => [k, { integerValue:String(n) }]);
    await confirmar([{ ruta:`perfiles/${sesion.uid}`, campos:Object.fromEntries(campos) }]);
    sesion.perfil = texto;
    await guardarSesion();
  }
  // Lo público de otro jugador, o null si aún no ha jugado con una versión que lo suba
  async function perfil(uid){
    const d = await leer(`perfiles/${uid}`);
    return d && { record:Number(d.fields.record.integerValue), metros:Number(d.fields.metros.integerValue) };
  }

  // ---------- Denuncias ----------
  // Un documento por jugador con todas las suyas, por objetivo (uid o código de equipo). Solo se leen en la consola de Firebase.
  async function denunciar(objetivo, { tipo, texto, motivo }){
    const aviso = { tipo, texto, motivo, fecha:new Date().toISOString() };
    await confirmar([{ ruta:`denuncias/${sesion.uid}`, mascara:['avisos.`' + objetivo + '`'], campos:{ avisos:{ mapValue:{ fields:{ [objetivo]:{ mapValue:{
      fields:Object.fromEntries(Object.entries(aviso).map(([k, v]) => [k, { stringValue:v }])) } } } } } } }]);
  }

  function sincronizar(){
    if(!sesion || borrando || juego.enCarrera()) return Promise.resolve();
    if(enMarcha){ repetir = true; return enMarcha; }
    enMarcha = (async () => {
      poner('Guardando en la nube…');
      try{
        let vueltas = 0;
        do{ repetir = false; await pasada(); }while(repetir && sesion && !juego.enCarrera() && ++vueltas < 3);
        poner(conflicto ? 'Hay dos partidas distintas.' : repetir ? 'La nube no responde bien. Se intentará más tarde.' : pendiente ? '' : 'Partida guardada en la nube.');
        // si el ranking o el perfil fallan, la partida ya está a salvo: se reintenta en la próxima sincronización
        // con la marca vieja aún puesta no se sube otra: se quedaría la mayor de las dos
        await limpiarBorrado().then(subirMarca).catch(e => console.warn('Ranking:', e.message));
        await subirPerfil().catch(e => console.warn('Perfil:', e.message));
        await revisarEquipo().catch(e => console.warn('Marcas del equipo:', e.message));
        await repartirPremios().catch(e => console.warn('Premios:', e.message));
      }catch(e){
        if(sesion) poner(e.estado ? 'La nube no responde bien. Se intentará más tarde.' : 'Sin conexión. Se guardará en la nube más tarde.');
      }
    })().finally(() => { enMarcha = null; });
    return enMarcha;
  }
  const hayCambios = () => pendiente || juego.borrado() !== undefined || faltaMarca() || faltaPerfil() || faltanPremios() || sesion.copia?.contenido !== juego.contenido();
  function programar(){
    clearTimeout(temporizador);
    if(!sesion || conflicto || juego.enCarrera()) return;
    temporizador = setTimeout(() => { if(sesion && !juego.enCarrera() && hayCambios()) sincronizar(); }, ESPERA_SUBIR);
  }
  async function resolver(cual){
    if(!conflicto || !sesion) return;
    const fila = conflicto;
    if(cual === 'nube'){
      juego.adoptar(fila.data);
      await anotar(fila.version, juego.normalizar(fila.data));
    }else sesion.copia = { version:fila.version, contenido:null }; // la de aquí pasa a ser la buena
    conflicto = null;
    await sincronizar();
  }

  // ---------- Arranque ----------
  async function arrancar(){
    document.addEventListener('visibilitychange', () => { if(sesion && (!document.hidden || hayCambios())) sincronizar(); });
    addEventListener('online', () => sincronizar());
    const guardada = await leerSesion();
    if(guardada) guardada.probadora = await esProbadora(guardada.correo);
    sesion ??= guardada;
    lista = true;
    juego.alCambiar();
    await sincronizar();
  }

  return { arrancar, preparar, entrar, salir, eliminar, programar, resolver, leer, consultar, confirmar, ranking, rankingEquipos, semanaEquipo, metrosDeSemana, idEnRanking, contarConEquipo, perfil, denunciar, RUTA,
    get uid(){ return sesion?.uid || null; },
    get cuenta(){ return sesion && { nombre:sesion.nombre, correo:sesion.correo }; },
    // solo cuando ya se sabe qué partida tiene la cuenta: llenar antes la de aquí parecería otra partida distinta
    get probadora(){ return Boolean(sesion?.probadora && sesion.copia); },
    get lista(){ return lista; },
    get trayendo(){ return trayendo; },
    get estado(){ return tr(estado); },
    get conflicto(){ return conflicto?.data || null; } };
}
