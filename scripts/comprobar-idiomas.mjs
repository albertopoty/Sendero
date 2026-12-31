// Comprueba que todos los textos del juego están traducidos: en el código van en español y las traducciones, en idiomas.js.
// Lo ejecuta el build, que falla si falta o sobra alguna. Suelto: node scripts/comprobar-idiomas.mjs
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { TEXTOS, normal } from '../idiomas.js';

const raiz = join(dirname(fileURLToPath(import.meta.url)), '..');
const leer = f => readFileSync(join(raiz, f), 'utf8');
const html = leer('index.html'), corte = html.indexOf('<script type="module">\nimport');
const juego = html.slice(corte), nube = leer('nube.js'), equipos = leer('equipos.js');
const fijo = html.slice(html.indexOf('<body>'), corte).replace(/<!--[^]*?-->|<svg[^]*?<\/svg>|<script[^]*?<\/script>/g, '');
const todos = (texto, ...patrones) => patrones.flatMap(p => [...texto.matchAll(p)].map(m => m[1]));
const SIN_TRADUCIR = new Set(['Zorrito', 'm', '0', '‹', '›', '.']); // el nombre inicial del jugador, unidades y signos

const usados = new Set([
  ...todos(juego + nube + equipos, /\btr\('([^']+)'/g),
  ...todos(juego, /\b(?:nombre|variante|objNombre|objPlural):'([^']+)'/g, /v\.aviso = '([^']+)'/g),
  ...todos(nube.replace(/new Error\([^)]*\)/g, ''), /'([A-ZÁÉÍÓÚ¿¡][^']*[.…])'/g), // los textos de `estado`
  ...todos(fijo, />([^<>]+)</g, /aria-label="([^"]+)"/g).map(normal).filter(Boolean),
].filter(x => !SIN_TRADUCIR.has(x)));

const fallos = [];
const huecos = x => (x.match(/\{\w+\}/g) || []).sort().join();
for(const [id, textos] of Object.entries(TEXTOS)){
  for(const x of usados) if(!textos[x]) fallos.push(`${id}: falta «${x}»`);
  for(const [x, y] of Object.entries(textos)){
    if(!usados.has(x)) fallos.push(`${id}: ya no se usa «${x}»`);
    if(huecos(x) !== huecos(y)) fallos.push(`${id}: los huecos no coinciden en «${x}»`);
  }
}
if(fallos.length) throw new Error('Textos sin traducir en idiomas.js:\n' + fallos.join('\n'));
console.log(`Textos traducidos: ${usados.size} (${Object.keys(TEXTOS).join(', ')})`);
