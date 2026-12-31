// Copia el juego a www/ para empaquetarlo como app (Capacitor).
// En la copia, Three.js se sirve desde www/vendor en lugar del CDN,
// así la APK funciona sin conexión. El index.html de la raíz no se toca:
// la versión web (GitHub Pages) sigue igual.
import { cpSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import './comprobar-idiomas.mjs'; // falla si falta alguna traducción

const raiz = join(dirname(fileURLToPath(import.meta.url)), '..');
const www = join(raiz, 'www');
const threeDir = join(raiz, 'node_modules', 'three');
const threeVersion = JSON.parse(readFileSync(join(threeDir, 'package.json'), 'utf8')).version;

rmSync(www, { recursive: true, force: true });
mkdirSync(www, { recursive: true });

for (const f of ['manifest.json', 'sw.js', 'nube.js', 'equipos.js', 'idiomas.js', 'icon.svg', 'icon-192.png', 'icon-512.png']) {
  cpSync(join(raiz, f), join(www, f));
}

const vendor = join(www, 'vendor', 'three');
cpSync(join(threeDir, 'build', 'three.module.js'), join(vendor, 'three.module.js'));

let html = readFileSync(join(raiz, 'index.html'), 'utf8');

// version.json es lo que consulta el juego para exigir la actualización: tiene que coincidir con VERSION.
const version = html.match(/const VERSION = '([\d.]+)'/)?.[1];
const nombre = html.match(/const NOMBRE_VERSION = '([\d.]+)'/)?.[1];
const publicada = JSON.parse(readFileSync(join(raiz, 'version.json'), 'utf8'));
if (!version || !nombre || version !== publicada.version || nombre !== publicada.nombre) {
  throw new Error(`index.html es la versión ${nombre} (${version}) y version.json dice ${publicada.nombre} (${publicada.version}). Iguálalas.`);
}

// Solo copia los addons que el juego importa (p. ej. utils/BufferGeometryUtils.js).
const addons = new Set([...html.matchAll(/from\s+['"]three\/addons\/([^'"]+)['"]/g)].map((m) => m[1]));
for (const a of addons) {
  cpSync(join(threeDir, 'examples', 'jsm', a), join(vendor, 'addons', a));
}
const cdn = /https:\/\/cdn\.jsdelivr\.net\/npm\/three@([\d.]+)\//g;
const versiones = new Set([...html.matchAll(cdn)].map((m) => m[1]));
if (versiones.size === 0) throw new Error('No encuentro el importmap de Three.js en index.html');
for (const v of versiones) {
  if (v !== threeVersion) {
    throw new Error(`index.html usa three@${v} pero package.json instala three@${threeVersion}. Iguálalos.`);
  }
}
html = html
  .replace(/https:\/\/cdn\.jsdelivr\.net\/npm\/three@[\d.]+\/build\/three\.module\.js/g, './vendor/three/three.module.js')
  .replace(/https:\/\/cdn\.jsdelivr\.net\/npm\/three@[\d.]+\/examples\/jsm\//g, './vendor/three/addons/');
// Paquete de Google Play (--play): se actualiza desde la tienda y no lleva el enlace a la APK, que Google no permite
if (process.argv.includes('--play')) {
  const antes = html;
  html = html.replace('const PLAY = false;', 'const PLAY = true;').replace(/const URL_APK = '[^']+'/, "const URL_APK = ''");
  if (!html.includes('const PLAY = true;') || html.includes('releases/download') || html === antes) throw new Error('No se ha podido preparar index.html para Google Play');
}
if (html.includes('cdn.jsdelivr.net')) throw new Error('Quedan referencias al CDN en index.html');
writeFileSync(join(www, 'index.html'), html);

console.log(`www/ listo${process.argv.includes('--play') ? ' para Google Play' : ''} (three@${threeVersion} local)`);
