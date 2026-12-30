// Boceto jugable del terreno elevado: genera una página suelta a partir de index.html, sin cuenta, sin partida
// guardada y empezando ya en los 5.000 m. Uso: node scripts/boceto-meseta.mjs <salida.html>
import { readFileSync, writeFileSync } from 'node:fs';

let h = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
const cambia = (a, b) => { if(h.split(a).length !== 2) throw new Error('No encuentro (o hay varios): ' + a); h = h.replace(a, () => b); };

h = h.replace(/<title>[^<]*<\/title>/, `<title>Boceto: terreno elevado</title>
<meta name="claude:search" content="Boceto jugable de un obstáculo nuevo para un juego de correr en 3D: mesetas elevadas a las que se sube por un tronco inclinado o con un doble salto. Se eligen los carriles, la subida, la longitud, el mapa y la velocidad, y se corre.">`);
h = h.replace(/<link[^>]+(manifest|icon)[^>]*>\n?/g, '');
h = h.replace(/import \{[^}]+\} from '\.\/(nube|equipos)\.js';\n/g, '');
cambia("const SAVE_KEY = 'sendero3d.v1';", `const SAVE_KEY = 'sendero3d.boceto-meseta';
const hayNube = false, PREMIOS = [0, 0, 0], semanaDe = () => 0, finDeSemana = () => 0, MAX_MIEMBROS = 5, LARGO = { nombreMin:3, nombre:20, descripcion:100, codigo:6 }, limpiarCodigo = t => t, crearNube = () => null, crearEquipos = () => null;`);
cambia("const MESETA = { activa:false, desde:5000, cada:[600, 1100]", "const MESETA = { activa:true, desde:0, cada:[90, 160]");
cambia('async function comprobarVersion(){', 'async function comprobarVersion(){ return;');
cambia('function guardar(){', 'function guardar(){ return;');
cambia('function finPartida(){', "function finPartida(){ estado = 'fin'; hudEl.classList.add('oculto'); abrirBoceto(true); return;");
cambia('function alMenu(){', 'function alMenu(){ cerrarPanel(); hudEl.classList.add(\'oculto\'); abrirBoceto(false); return;');
cambia('</style>', `
  #menu,#nav,#entrar,#actualizar{display:none!important}
  #boceto{position:fixed;inset:0;z-index:50;overflow:auto;display:grid;place-items:center;padding:16px;background:rgba(20,45,30,.45);touch-action:pan-y}
  #boceto .hoja{background:var(--crema);border-radius:22px;padding:20px;width:min(440px,100%);box-shadow:var(--sombra)}
  #boceto h1{margin:0 0 6px;font-size:24px;line-height:1.1}
  #boceto p{margin:0 0 12px;font-size:15px;line-height:1.4}
  #boceto fieldset{border:0;padding:0;margin:0 0 9px;display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}
  #boceto legend{font-weight:700;font-size:15px;padding:0 0 6px}
  #boceto label{position:relative;display:flex;align-items:center;justify-content:center;text-align:center;min-height:44px;padding:6px 8px;border-radius:12px;background:var(--crema2);font-size:15px;font-weight:700;cursor:pointer}
  #boceto input{position:absolute;opacity:0;inset:0}
  #boceto label:has(:checked){background:var(--verde2);color:#fff}
  #boceto label:has(:focus-visible){outline:3px solid var(--naranja)}
  #boceto .cuatro{grid-template-columns:repeat(4,minmax(0,1fr))}
  #boceto .tres{grid-template-columns:repeat(3,minmax(0,1fr))}
  #boceto button{width:100%;min-height:52px;border:0;border-radius:14px;background:#b84a0c;color:#fff;font-family:inherit;font-size:19px;font-weight:700;box-shadow:0 4px 0 #7d3006;cursor:pointer}
</style>`);
const op = (n, v, t, m) => `<label><input type="radio" name="${n}" value="${v}"${m ? ' checked' : ''}>${t}</label>`;
cambia('<div id="cargando">', `<form id="boceto"><div class="hoja">
  <h1 id="bTitulo">Terreno elevado</h1>
  <p id="bTexto">Desliza o usa las flechas para moverte y saltar. Con la Pluma, salta otra vez en el aire para llegar a las mesetas sin tronco.</p>
  <fieldset class="cuatro"><legend>Carriles que ocupa</legend>${op('carriles', '', 'Mezcla', 1)}${op('carriles', '1', '1')}${op('carriles', '2', '2')}${op('carriles', '3', '3')}</fieldset>
  <fieldset class="tres"><legend>Subida (con 3, siempre tronco)</legend>${op('subida', '', 'Mezcla', 1)}${op('subida', 'tronco', 'Con tronco')}${op('subida', 'pluma', 'Con Pluma')}</fieldset>
  <fieldset class="tres"><legend>Longitud</legend>${op('largo', '100,500', '100-500 m', 1)}${op('largo', '100,100', '100 m')}${op('largo', '500,500', '500 m')}</fieldset>
  <fieldset class="cuatro"><legend>Mapa</legend>${op('mapa', 'campo', 'Campo', 1)}${op('mapa', 'bosque', 'Bosque')}${op('mapa', 'nieve', 'Nieve')}${op('mapa', 'playa', 'Playa')}</fieldset>
  <fieldset><legend>Velocidad</legend>${op('ritmo', '90', 'Con calma', 1)}${op('ritmo', '209', 'La real a 5.000 m')}</fieldset>
  <fieldset><legend>Pluma</legend>${op('pluma', '1', 'Siempre activa', 1)}${op('pluma', '', 'Sin Pluma')}</fieldset>
  <button>Correr</button>
</div></form>
<div id="cargando">`);
cambia('// Para pruebas automáticas', `const boc = $('boceto');
function abrirBoceto(choque){
  estado = 'fin'; tChoque = 9; boc.style.display = '';
  $('bTitulo').textContent = choque ? 'Has llegado a ' + Math.floor(distancia).toLocaleString('es') + ' m' : 'Terreno elevado';
  boc.querySelector('button').textContent = choque ? 'Otra vez' : 'Correr';
}
boc.addEventListener('submit', e => {
  e.preventDefault();
  const v = Object.fromEntries(new FormData(boc));
  MESETA.carriles = +v.carriles || null; MESETA.tronco = v.subida ? v.subida === 'tronco' : null; MESETA.largo = v.largo.split(',').map(Number); mapaActual = v.mapa;
  reiniciarMundo(); actualizarAmbiente(0, true);
  P.z = -5000; distancia = 5000; tJuego = +v.ritmo; vel = V0 + (VMAX - V0) * tJuego / T_RAMPA;
  decorZ = P.z + 14; filaZ = P.z - 60; proxObjetoZ = P.z - 150; proxUsoZ = P.z - 700;
  generarDecor(P.z - HORIZONTE);
  estado = 'jugando'; mezclaCam = 1; ultimo = performance.now();
  if(v.pluma) activarConsumible('doble', 2), P.efectos.doble.t = P.efectos.doble.total = 9999;
  hMon.textContent = '0'; hObjPill.classList.add('oculto'); pintarUsos();
  boc.style.display = 'none'; hudEl.classList.remove('oculto'); document.activeElement?.blur();
});
abrirBoceto(false);
// Para pruebas automáticas
window.__b = { P, mesetas, renderer, camera, scene, alturaSuelo, decor, MESETA, obst, get terrenos(){ return terrenos; }, monedas, paso:dt => actualizarJuego(dt), pinta(){ for(let i = 0; i < 30; i++) actualizarCamara(.05); actualizarZorro(.05); actualizarSuelo(P.z); renderer.render(scene, camera); }, para(){ estado = 'pausa'; }, sigue(){ estado = 'jugando'; }, altoEn, saltar, get vel(){ return vel * velMult; }, get estado(){ return estado; } };
//`);
writeFileSync(process.argv[2], h);
console.log('Boceto en ' + process.argv[2]);
