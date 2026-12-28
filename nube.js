// Cuenta de Google y copia de la partida en la nube (Firebase: Authentication y Firestore).
// Para jugar hay que haber entrado una vez; después se juega también sin conexión y la partida se copia cuando se puede.
// Se habla con Firebase por REST; de su SDK solo se usa, en la web, la ventana de Google.
// Estos datos son públicos: lo que protege las partidas son las reglas de firestore.rules.
const CONFIG = {
  apiKey:'AIzaSyCgXCD6VFv5Qvpr_TwHulo1mX2yW05BXZU',
  authDomain:'sendero-orion.firebaseapp.com',
  projectId:'sendero-orion',
  webClientId:'1041574284833-te68oqdb3rj5scle3b4au3g9ml6is4h2.apps.googleusercontent.com', // para el selector de cuentas de la APK
};
const SDK = 'https://www.gstatic.com/firebasejs/13.5.1/'; // solo web
const K_SESION = 'sendero3d.sesion';
const ESPERA_SUBIR = 2500;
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
//   perfil()           { record, metros }: lo que ven los demás en su perfil, además del nombre y la foto
//   elegir()           las dos partidas han avanzado por separado: que decida el jugador
export function crearNube(juego){
  const plugins = window.Capacitor?.isNativePlatform?.() ? window.Capacitor.Plugins : null;
  const prefs = plugins?.Preferences;
  let ventana = null;    // web: promesa con la función que abre la ventana de Google
  let sesion = null;     // { access, refresh, caduca, uid, nombre, correo, copia:{ version, contenido }, marca, perfil }; la versión es el updateTime de Firestore
  let conflicto = null;  // fila de la nube que choca con la partida de aquí
  let estado = '';       // texto para el jugador
  let lista = false;     // ya se sabe si había una sesión guardada
  let trayendo = false;  // acaba de entrar y aún no se sabe si la cuenta tenía partida
  let borrando = false;  // se está eliminando la cuenta: no se sincroniza
  let top = null;        // último ranking leído: { semana, hasta, filas }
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
    sesion = { ...nueva, copia:null }; conflicto = null;
    await guardarSesion();
    trayendo = true;
    try{ await sincronizar(); }finally{ trayendo = false; juego.alCambiar(); }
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
  //   dejarEquipo()  saca al jugador de su equipo; devuelve true si ya no está en ninguno
  async function eliminar(dejarEquipo){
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
      await confirmar([`partidas/${nueva.uid}`, `denuncias/${nueva.uid}`, `perfiles/${nueva.uid}`, ...semanas.map(n => `ranking/${n}/marcas/${nueva.uid}`)].map(borrar => ({ borrar })));
      await pedir(`https://identitytoolkit.googleapis.com/v1/accounts:delete?key=${CONFIG.apiKey}`, { cuerpo:{ idToken:nueva.access } });
      sesion = conflicto = top = null;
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
  // Varios cambios a la vez, o todos o ninguno: { ruta, campos, mascara, existe } o { borrar:ruta }.
  // Con `mascara` solo se tocan esos campos; los que no vengan en `campos` se borran.
  async function confirmar(cambios){
    const t = await token();
    return pedir(`${FIRESTORE}${RUTA}:commit`, { token:t, cuerpo:{ writes:cambios.map(c => c.borrar ? { delete:`${RUTA}/${c.borrar}` } : {
      update:{ name:`${RUTA}/${c.ruta}`, fields:c.campos },
      ...(c.mascara && { updateMask:{ fieldPaths:c.mascara } }),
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
  const textoMarca = () => { const m = juego.marca(); return m && JSON.stringify(m); };
  const faltaMarca = () => { const m = textoMarca(); return Boolean(m) && m !== sesion.marca; };
  // Solo con la partida ya al día: si hay otra en la cuenta, aún no se sabe cuál vale
  async function subirMarca(){
    if(!sesion || conflicto || pendiente || !faltaMarca()) return;
    const texto = textoMarca(), { semana, metros, nombre, skin } = juego.marca(), t = await token();
    const doc = `${RUTA}/ranking/${semana}/marcas/${sesion.uid}`;
    let antes = 0; // otro dispositivo puede haber llegado más lejos
    try{ antes = Number((await pedir(FIRESTORE + doc, { token:t })).fields.metros.integerValue); }
    catch(e){ if(e.estado !== 404) throw e; }
    await pedir(`${FIRESTORE}${RUTA}:commit`, { token:t, cuerpo:{ writes:[{ update:{ name:doc, fields:{
      nombre:{ stringValue:nombre }, skin:{ stringValue:skin },
      metros:{ integerValue:String(Math.max(antes, Math.min(metros, TOPE_METROS))) } } } }] } });
    top = null;
    sesion.marca = texto;
    await guardarSesion();
  }
  // Las 10 mejores marcas de la semana
  async function ranking(){
    if(sesion && hayCambios()) await sincronizar();
    const semana = semanaDe(Date.now());
    if(top?.semana !== semana || top.hasta < Date.now()){
      const r = await pedir(`${FIRESTORE}${RUTA}/ranking/${semana}:runQuery`, { cuerpo:{ structuredQuery:{
        from:[{ collectionId:'marcas' }], orderBy:[{ field:{ fieldPath:'metros' }, direction:'DESCENDING' }], limit:10 } } });
      top = { semana, hasta:Date.now() + 60000, filas:r.filter(x => x.document).map(({ document:{ name, fields:f } }) => ({
        uid:name.split('/').pop(), nombre:f.nombre.stringValue, skin:f.skin.stringValue, metros:Number(f.metros.integerValue) })) };
    }
    return top.filas.map(fila => ({ ...fila, yo:fila.uid === sesion?.uid }));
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
        await subirMarca().catch(e => console.warn('Ranking:', e.message));
        await subirPerfil().catch(e => console.warn('Perfil:', e.message));
      }catch(e){
        if(sesion) poner(e.estado ? 'La nube no responde bien. Se intentará más tarde.' : 'Sin conexión. Se guardará en la nube más tarde.');
      }
    })().finally(() => { enMarcha = null; });
    return enMarcha;
  }
  const hayCambios = () => pendiente || faltaMarca() || faltaPerfil() || sesion.copia?.contenido !== juego.contenido();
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
    sesion ??= guardada;
    lista = true;
    juego.alCambiar();
    await sincronizar();
  }

  return { arrancar, preparar, entrar, salir, eliminar, programar, resolver, leer, confirmar, ranking, perfil, denunciar,
    get uid(){ return sesion?.uid || null; },
    get cuenta(){ return sesion && { nombre:sesion.nombre, correo:sesion.correo }; },
    get lista(){ return lista; },
    get trayendo(){ return trayendo; },
    get estado(){ return estado; },
    get conflicto(){ return conflicto?.data || null; } };
}
