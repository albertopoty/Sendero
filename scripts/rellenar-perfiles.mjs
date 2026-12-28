// Crea el perfil público (récord y distancia) de los jugadores que aún no lo han subido, a partir de su partida en la nube.
// Se pasa una vez, al publicar la v1.15.0 y con las reglas nuevas ya puestas: desde entonces cada juego sube el suyo.
// No toca los perfiles que ya existen, así que se puede repetir. No enseña datos de nadie, solo cuántos hay.
//
// En Cloud Shell, con la cuenta dueña del proyecto de Firebase:
//   TOKEN=$(gcloud auth print-access-token) node rellenar-perfiles.mjs            solo cuenta
//   TOKEN=$(gcloud auth print-access-token) node rellenar-perfiles.mjs --escribir
const { TOKEN, API = 'https://firestore.googleapis.com' } = process.env; // API: para probar con el emulador
if (!TOKEN) throw new Error('Falta TOKEN');
const DOCS = 'projects/sendero-orion/databases/(default)/documents';
const escribir = process.argv.includes('--escribir');

async function pedir(ruta, cuerpo) {
  const r = await fetch(`${API}/v1/${ruta}`, {
    method: cuerpo ? 'POST' : 'GET', body: cuerpo && JSON.stringify(cuerpo),
    headers: { Authorization: `Bearer ${TOKEN}`, 'Content-Type': 'application/json' },
  });
  if (!r.ok && r.status !== 409) throw new Error(`${r.status} ${await r.text()}`);
  return r.ok ? r.json() : null; // 409: ya existe
}
async function* documentos(coleccion) {
  let pagina = '';
  do {
    const d = await pedir(`${DOCS}/${coleccion}?pageSize=100${pagina && `&pageToken=${encodeURIComponent(pagina)}`}`);
    yield* d.documents || [];
    pagina = d.nextPageToken;
  } while (pagina);
}
const uidDe = (d) => d.name.split('/').pop();
// Los mismos topes que en nube.js y firestore.rules
const entero = (n, tope) => ({ integerValue: String(Math.max(0, Math.min(tope, Math.floor(n) || 0))) });

const conPerfil = new Set();
for await (const d of documentos('perfiles')) conPerfil.add(uidDe(d));
const cuenta = { partidas: 0, yaTenian: 0, creados: 0, ilegibles: 0 };
for await (const d of documentos('partidas')) {
  cuenta.partidas++;
  const uid = uidDe(d);
  if (conPerfil.has(uid)) { cuenta.yaTenian++; continue; }
  let partida;
  try { partida = JSON.parse(d.fields.datos.stringValue); } catch { cuenta.ilegibles++; continue; }
  if (escribir) {
    const hecho = await pedir(`${DOCS}:commit`, { writes: [{
      update: { name: `${DOCS}/perfiles/${uid}`, fields: { record: entero(partida.record, 200000), metros: entero(partida.metros, 1e9) } },
      currentDocument: { exists: false }, // si el jugador lo acaba de subir, vale el suyo
    }] });
    if (!hecho) { cuenta.yaTenian++; continue; }
  }
  cuenta.creados++;
}
console.log(escribir ? 'Hecho:' : 'Prueba, sin escribir nada:', cuenta);
