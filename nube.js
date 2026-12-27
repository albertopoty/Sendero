// Cuenta de Google y copia de la partida en la nube (Supabase), sin dependencias.
// El juego funciona igual sin cuenta y sin conexión: aquí solo se copia la partida cuando se puede.
// La clave es la pública («publishable»): lo que protege los datos son las reglas RLS de la tabla
// `sendero_saves` (supabase/sendero_saves.sql), que solo dejan a cada jugador ver y tocar su fila.
const URL_BASE = 'https://jzcdjkifjcfjagqnyqsd.supabase.co';
const CLAVE = 'sb_publishable_hF8OrvUJ7Xn5OHhhuGT9CQ_0UXqVtiA';
const RETORNO_APP = 'io.github.albertopoty.sendero://login'; // también en AndroidManifest.xml
const K_SESION = 'sendero3d.sesion', K_VERIFICADOR = 'sendero3d.verificador';
const ESPERA_SUBIR = 2500;

class ErrorHttp extends Error { constructor(estado, texto){ super(texto); this.estado = estado; } }

async function pedir(ruta, { token, cuerpo, metodo = cuerpo ? 'POST' : 'GET', cabeceras = {} } = {}){
  const r = await fetch(URL_BASE + ruta, {
    method:metodo, cache:'no-store', signal:AbortSignal.timeout(15000),
    headers:{ apikey:CLAVE, ...(token && { Authorization:`Bearer ${token}` }), ...(cuerpo && { 'Content-Type':'application/json' }), ...cabeceras },
    body:cuerpo && JSON.stringify(cuerpo) });
  const texto = await r.text();
  if(!r.ok) throw new ErrorHttp(r.status, texto);
  return texto ? JSON.parse(texto) : null;
}
const base64url = bytes => btoa(String.fromCharCode(...bytes)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');

// juego: lo que la nube necesita de la partida
//   contenido()        texto con el progreso actual (sin ajustes, que son de cada dispositivo)
//   normalizar(datos)  el mismo texto para una partida bajada
//   vacia()            true si aún no hay progreso que perder
//   enCarrera()        true mientras se juega: no se sincroniza
//   puedeCambiar()     true si se puede cambiar la partida por la de la nube sin molestar
//   adoptar(datos)     cambia la partida por la de la nube
//   estrenar(nombre)   primera vez que la cuenta juega, con el nombre de Google
//   alCambiar()        hay que repintar la cuenta
//   elegir()           las dos partidas han avanzado por separado: que decida el jugador
export function crearNube(juego){
  const plugins = window.Capacitor?.isNativePlatform?.() ? window.Capacitor.Plugins : null;
  const prefs = plugins?.Preferences;
  let sesion = null;     // { access, refresh, caduca, uid, nombre, correo, copia:{ version, contenido } }
  let conflicto = null;  // fila de la nube que choca con la partida de aquí
  let estado = '';       // texto para el perfil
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
  function deRespuesta(r, copia){
    const datos = r.user?.user_metadata || {};
    return { access:r.access_token, refresh:r.refresh_token, caduca:Date.now() + r.expires_in * 1000,
      uid:r.user.id, nombre:datos.full_name || datos.name || '', correo:r.user.email || '', copia };
  }
  async function token(){
    if(sesion.caduca - Date.now() > 60000) return sesion.access;
    // otra pestaña puede haberla renovado ya: el testigo de renovación solo vale una vez
    const guardada = await leerSesion();
    if(guardada?.uid === sesion.uid && guardada.caduca > sesion.caduca) sesion = guardada;
    if(sesion.caduca - Date.now() > 60000) return sesion.access;
    try{
      const r = await pedir('/auth/v1/token?grant_type=refresh_token', { cuerpo:{ refresh_token:sesion.refresh } });
      sesion = deRespuesta(r, sesion.copia);
      await guardarSesion();
      return sesion.access;
    }catch(e){
      if([400, 401, 403].includes(e.estado)){ sesion = null; conflicto = null; await guardarSesion(); poner('La sesión ha caducado. Vuelve a entrar.'); }
      throw e;
    }
  }

  async function entrar(){
    try{
      const verificador = base64url(crypto.getRandomValues(new Uint8Array(32)));
      const reto = base64url(new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(verificador))));
      localStorage.setItem(K_VERIFICADOR, verificador);
      const retorno = plugins ? RETORNO_APP : location.origin + location.pathname.replace(/index\.html$/, '');
      const url = `${URL_BASE}/auth/v1/authorize?` + new URLSearchParams({ provider:'google', redirect_to:retorno,
        code_challenge:reto, code_challenge_method:'s256', prompt:'select_account' });
      // Google no deja iniciar sesión dentro de un WebView: en la app se abre el navegador del sistema
      if(plugins) await plugins.Browser.open({ url });
      else location.assign(url);
    }catch(e){ poner('No se ha podido abrir Google. Inténtalo otra vez.'); }
  }
  // Vuelta de Google con ?code=… (o con un error)
  async function volver(params){
    const verificador = localStorage.getItem(K_VERIFICADOR);
    if(!verificador) return; // vuelta ya usada
    localStorage.removeItem(K_VERIFICADOR);
    if(!params.get('code')){ poner('No se ha iniciado sesión.'); return; }
    poner('Entrando…');
    try{
      const r = await pedir('/auth/v1/token?grant_type=pkce', { cuerpo:{ auth_code:params.get('code'), code_verifier:verificador } });
      sesion = deRespuesta(r, null); conflicto = null;
      await guardarSesion();
    }catch(e){ poner('No se ha podido entrar. Inténtalo otra vez.'); return; }
    await sincronizar();
  }
  async function salir(){
    clearTimeout(temporizador);
    await sincronizar();
    const access = sesion?.access;
    sesion = null; conflicto = null; pendiente = false;
    await guardarSesion();
    poner('');
    // scope=local: solo esta sesión, no la de otros juegos o dispositivos con la misma cuenta
    if(access) pedir('/auth/v1/logout?scope=local', { metodo:'POST', token:access }).catch(() => {});
  }

  // ---------- Partida ----------
  // Solo escribe si la nube sigue en la versión que se conoce; devuelve false si otro dispositivo se adelantó.
  async function escribir(contenido, version){
    const t = await token(), data = JSON.parse(contenido), cabeceras = { Prefer:'return=representation' };
    let filas;
    try{
      filas = version
        ? await pedir(`/rest/v1/sendero_saves?user_id=eq.${sesion.uid}&version=eq.${version}&select=version`,
          { metodo:'PATCH', token:t, cabeceras, cuerpo:{ data, version:version + 1 } })
        : await pedir('/rest/v1/sendero_saves?select=version', { token:t, cabeceras, cuerpo:{ user_id:sesion.uid, data, version:1 } });
    }catch(e){ if(e.estado === 409) return false; throw e; }
    if(!filas.length) return false;
    await anotar(filas[0].version, contenido);
    return true;
  }
  function anotar(version, contenido){
    conflicto = null; pendiente = false;
    sesion.copia = { version, contenido };
    return guardarSesion();
  }
  async function pasada(){
    const filas = await pedir(`/rest/v1/sendero_saves?user_id=eq.${sesion.uid}&select=data,version`, { token:await token() });
    if(juego.enCarrera()){ pendiente = true; return; }
    const fila = filas[0], copia = sesion.copia;
    if(!fila) juego.estrenar(sesion.nombre);
    const aqui = juego.contenido();
    if(!fila){ if(!await escribir(aqui, 0)) repetir = true; return; }
    const alli = juego.normalizar(fila.data);
    if(alli === aqui) return anotar(fila.version, aqui);
    if(copia?.version === fila.version){ if(!await escribir(aqui, fila.version)) repetir = true; return; }
    if(!juego.puedeCambiar()){ pendiente = true; return; }
    if(copia?.contenido === aqui || juego.vacia()){
      juego.adoptar(fila.data);
      return anotar(fila.version, alli);
    }
    const nuevo = conflicto?.version !== fila.version;
    conflicto = fila;
    if(nuevo) juego.elegir();
  }
  function sincronizar(){
    if(!sesion || juego.enCarrera()) return Promise.resolve();
    if(enMarcha){ repetir = true; return enMarcha; }
    enMarcha = (async () => {
      poner('Guardando en la nube…');
      try{
        let vueltas = 0;
        do{ repetir = false; await pasada(); }while(repetir && sesion && !juego.enCarrera() && ++vueltas < 3);
        poner(conflicto ? 'Hay dos partidas distintas.' : pendiente ? '' : 'Partida guardada en la nube.');
      }catch(e){
        if(sesion) poner(e.estado ? 'La nube no responde bien. Se intentará más tarde.' : 'Sin conexión. Se guardará en la nube más tarde.');
      }
    })().finally(() => { enMarcha = null; });
    return enMarcha;
  }
  const hayCambios = () => pendiente || sesion.copia?.contenido !== juego.contenido();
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
    if(plugins) plugins.App.addListener('appUrlOpen', ({ url }) => {
      if(!url?.startsWith(RETORNO_APP)) return;
      plugins.Browser.close?.()?.catch?.(() => {});
      volver(new URL(url).searchParams);
    });
    document.addEventListener('visibilitychange', () => { if(sesion && (!document.hidden || hayCambios())) sincronizar(); });
    addEventListener('online', () => sincronizar());
    const guardada = await leerSesion();
    sesion ??= guardada;
    const params = new URLSearchParams(location.search);
    if(!plugins && (params.has('code') || params.has('error'))){
      history.replaceState(null, '', location.pathname);
      await volver(params);
    }else await sincronizar();
  }

  return { arrancar, entrar, salir, programar, resolver,
    get cuenta(){ return sesion && { nombre:sesion.nombre, correo:sesion.correo }; },
    get estado(){ return estado; },
    get conflicto(){ return conflicto?.data || null; } };
}
