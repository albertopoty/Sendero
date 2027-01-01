# Sendero — campo y bosque

Runner 3D low-poly (estilo Temple Run / Subway Surfers) hecho con Three.js en un único `index.html`.

- Un zorro corre por un sendero de 3 carriles. Hay cinco **mapas** que se eligen en el menú: **Campo** (vallas, trigo, flores), **Bosque** (pinos, setas, helechos), **Nieve** (pinos nevados, copos cayendo) **Playa** (mar a la izquierda, arena mojada en el camino, palmeras en la arena seca) y **Montaña** (peñascos, minas en ruinas, cordillera nevada al fondo y rocas de granito, mármol y pizarra).
- Cada mapa tiene un **objeto único** que aparece cada 150-260 m: margarita (Campo), piña (Bosque), bloque de hielo (Nieve) y concha rosa (Playa). El siguiente mapa se abre en el menú gastando 10 objetos del anterior; la Montaña cuesta 40 conchas, no tiene objeto propio y en ella salen al azar los cuatro (también con la Lupa). La colección se ve en Perfil, junto al nombre, la foto (se elige entre las caras de todos los animales, aunque no se tengan, y es independiente del animal puesto), el equipo, el récord y la distancia total.
- Cada mapa tiene su **terreno**: en **Nieve** hay placas de hielo de lado a lado (no se puede saltar, se corre un 35 % más rápido y el cambio de carril es un deslizamiento) y las rocas están nevadas o son montículos de nieve; en **Playa** hay arenas movedizas que te hunden si las pisas (se saltan o se esquivan; el escudo te saca de un bote); en **Bosque** el camino es de tierra húmeda con gravilla y las rocas y troncos tienen musgo.
- **Forja** (pestaña de la barra inferior): una mesa rúnica donde juntas objetos para forjar consumibles (hucha, imán, pluma, escudo y lupa). Cada uno tiene tres niveles, todos a la vista en la misma lista y cada uno con su mezcla de objetos: para subirlo se pone el del nivel anterior en el centro. Cuesta además monedas según el nivel (I/II/III): Hucha 100/250/1000, Escudo y Lupa 100/200/400, Imán y Pluma 50/100/200.
- **Consumibles**: a cada carrera se llevan como mucho **3 de los 5 tipos**, que se eligen en los huecos de Inicio (`save.elegidos`, `MAX_ELEGIDOS`). Se usan con los botones de abajo (o las teclas 1 a 3) y se gastan.
  - Por nivel (I/II/III): la **Hucha** multiplica las monedas por 3/5/10 durante 45/60/90 s (una del camino con otra mejor activa solo suma 15 s); el **Imán** atrae las monedas de los tres carriles durante 30/60/90 s (solo monedas, los objetos no); la **Pluma**, 20/50/120 s; el **Escudo** dura 30/60/120 s y se acaba al primer choque, del que te salva, y la **Lupa** hace aparecer 6/13/20 objetos, empezando a un segundo de ti; su anillo baja con cada objeto que coges o dejas atrás. La Hucha está medida para dar más de lo que cuesta forjarla si se usa bien (lejos y recogiendo casi todo).
- **Objetos de forja en el camino**: cada 1000-1600 m sale uno de los cinco consumibles, lo lleves elegido o no, con un aro violeta. Es de rango I, se activa al cogerlo y no pasa por el inventario; si ya hay uno en marcha, se suma. La frecuencia está en `USO_CADA` (index.html).
- **Apariencia**: diez animales. Cada uno tiene su **animal base** a la izquierda y sus **variantes** a la derecha, en una sola fila que se desliza si no caben. Al principio solo se tiene el zorro rojo; lo demás se desbloquea con monedas o con objetos de los mapas, y una variante pide tener antes su animal base.
  - Al tocar un animal se ve en el escenario de arriba, con su precio y el botón para desbloquearlo o equiparlo.
  - Los precios están en `SKINS` (index.html), en `coste`. Cada animal pide una sola cosa: monedas o un objeto. `metal:true` da acabado metálico (zorro dorado) y `arcoiris:true`, franjas de colores (solo sirve en un zorro). El primero de cada especie es el animal base.
  - Las que llevan `premio` en vez de `coste` (zorro dorado y tigre dientes de sable) no se compran ni se ven en Apariencia hasta ganarlas en el ranking semanal. Quien ya tenía el zorro dorado lo conserva.
  - Quien compró animales con los precios anteriores los conserva; si solo tenía una variante, tiene también su animal base (`esSuya`).
- **Saltar** troncos (y correr por encima si saltas antes de llegar), **esquivar** rocas y recoger **monedas**. Con el tiempo aparecen troncos tumbados a lo largo del carril, rocas enormes que ocupan dos carriles y tramos en slalom.
- (Las zonas al azar dentro de una partida siguen disponibles cambiando `ZONAS_MEZCLADAS` a `true`.)
- La velocidad sube de 10 a 50 m/s durante los primeros **5 minutos** y después se mantiene constante.
- La dificultad también sube: el tiempo entre obstáculos baja de 1,05 s a 0,6 s mientras acelera y sigue bajando hasta 0,48 s en el minuto 10. Cuanto más rápido, más irregular es el ritmo y más filas obligan a cambiar de carril o a saltar.
- Menú con **Perfil** y **Ajustes** arriba. Una barra inferior común permite pasar entre **Tienda**, **Apariencia**, **Inicio**, **Forja** y **Equipos** (Tienda, próximamente) desde cualquiera de ellos, tocando la pestaña o deslizando a los lados; el botón **Jugar** está en Inicio.
- **Ranking semanal** (botón en Inicio): las 10 carreras más largas de la semana, que empieza el lunes a las 00:00 UTC. Los demás solo ven el nombre del juego (el de Perfil), la foto de perfil y los metros. Las marcas están en Firestore, en `ranking/{semana}/marcas/{uid}`, y las sube el propio juego: las reglas limitan lo que se puede escribir, pero no detectan trampas.
  - **Equipos** (segunda pestaña): se ordenan por la segunda mejor marca del equipo, así que hacen falta dos jugadores con marca para puntuar. Cuentan todas las marcas de la semana de sus miembros: las que falten las suma el juego de cualquiera del equipo (`completarEquipo` en `nube.js`). Cada jugador cuenta para un solo equipo por semana. Están en `ranking/{semana}/equipos/{id}`; el `id` se calcula con el código y la `clave` del equipo para no enseñar el código.
  - **Premios**: 500, 250 y 100 monedas para los tres primeros, y lo mismo para cada jugador de los tres primeros equipos. Además, el zorro dorado para los tres primeros jugadores y el tigre dientes de sable para cada jugador del mejor equipo, para siempre (`PREMIOS_SKIN` en `index.html`). Los cobra el propio juego la primera vez que se abre con conexión después del lunes a las 00:00 UTC, hasta cuatro semanas atrás (`repartirPremios` en `nube.js`).
- **Perfil de un jugador**: se abre al tocarlo en el ranking o en un equipo. Enseña nombre, foto, récord, distancia total (en `perfiles/{uid}`, que sube el propio juego), marca y puesto de la semana si está entre los 10 primeros, y el equipo si es el tuyo o el que estás viendo. Los de quienes no habían abierto la v1.15.0 se rellenan una vez con `scripts/rellenar-perfiles.mjs`.
- Música propia generada con Web Audio (una tranquila para el menú y otra de acción en partida) y sonido de pasos según el terreno. Se puede quitar en Ajustes.
- Progreso guardado en el dispositivo: `localStorage` y, en la app Android, también en las preferencias nativas (`@capacitor/preferences`). Funciona como PWA.
- **Cuenta de Google** (obligatoria): sin entrar no se puede jugar. Guarda la partida en la nube para seguirla en otro dispositivo; lo conseguido antes de entrar pasa a la cuenta. Quien ya ha entrado puede jugar sin conexión. Se cambia de cuenta en Ajustes: la partida se quita del dispositivo cuando la nube ya la tiene entera, y sin conexión no se puede cambiar. Si dos dispositivos avanzan por separado, el juego pregunta con qué partida seguir.
  - Usa Firebase (Authentication y Firestore), proyecto `sendero-orion`, en el plan gratis Spark. El código está en `nube.js`, con los datos públicos del proyecto en `CONFIG` (si `apiKey` está vacío, no se pide cuenta), y las reglas de acceso en `firestore.rules`, que se publican a mano en la consola.
  - Web: `albertopoty.github.io` tiene que estar en *Authentication → Settings → Authorized domains*.
  - APK: la huella SHA-1 de `android/app/sendero.keystore` tiene que estar en la app Android del proyecto de Firebase. Si cambia la clave de firma, hay que añadir la nueva.
- **Equipos**: crear un equipo de hasta 5 jugadores con escudo, nombre y descripción, buscar uno o unirse con su código de 6 letras y números. El buscador enseña 5 equipos al azar con sitio, y desde la clasificación se abre el perfil de cada equipo. Todos los equipos se pueden encontrar: no hay equipos privados. El jefe puede expulsar a un jugador desde su perfil; al hacerlo cambia el código del equipo (`invitacion`), y el expulsado solo puede volver con el nuevo o pasadas 48 horas (`VETO` en `equipos.js`; lo cumple el juego, no las reglas), y su marca de esa semana sigue contando para el equipo. La pestaña enseña el puesto del equipo en la clasificación y la marca semanal de cada jugador. El código está en `equipos.js`; el tope de jugadores y que nadie esté en dos equipos lo garantizan las reglas de `firestore.rules`.
- **Actualización obligatoria**: al abrir el juego, al volver a él y al terminar cada carrera se mira la versión publicada. Si es más nueva, no se puede jugar hasta actualizar (la APK abre la descarga; la web se recarga). Una carrera en marcha no se corta. Sin conexión se puede jugar, salvo que ya se hubiera visto una versión nueva.
  - **En cada cambio que se publique hay que subir a la vez `VERSION` y `NOMBRE_VERSION` (index.html) y `version.json`** (`version` y `nombre`). El nombre es el que se enseña (0.26.17); `version` es el número interno que se compara (1.17.0) y nunca puede bajar; si no se suben, nadie recibe el aviso. El build falla si no coinciden.

  - El paquete de Google Play no usa nada de esto: pregunta a la tienda si hay versión nueva y se actualiza desde ella (`TiendaPlugin.java`).
- **Idiomas**: español, inglés y francés. Sale el del dispositivo (con cualquier otro, inglés) y se cambia en Ajustes o en la ventana de entrar; la elección es de cada dispositivo (`save.ajustes.idioma`).
  - En el código los textos van en español dentro de `tr()`, y sus traducciones, en la tabla de `idiomas.js`. Un texto nuevo necesita su fila: el build falla si falta (`scripts/comprobar-idiomas.mjs`). Los datos con nombre (`SKINS`, `MAPAS`…) se declaran con `traducibles()`.
  - Las páginas de privacidad, condiciones y eliminar cuenta llevan los tres idiomas en el mismo archivo: si cambia uno, hay que cambiar los tres. Se abren en uno concreto con `?idioma=en`.
- **Borrar progreso** (Ajustes): vacía la partida, quita la marca de esta semana de las clasificaciones de jugadores y de equipos, y saca al jugador de su equipo. Sin conexión queda anotado en la partida (`borrado`) y se hace al volver. Las semanas ya cerradas no se tocan, porque de ellas salen los premios de los demás.
- **Eliminar la cuenta** (Ajustes, o `eliminar-cuenta.html` sin tener el juego): borra la cuenta, la partida, las marcas, las denuncias y el sitio en el equipo.
- **Denunciar y ocultar**: en el perfil del jugador. Las denuncias llegan a la colección `denuncias` de Firestore y se revisan en la consola de Firebase: ahí se borra la marca o el equipo, y en *Authentication* se puede inhabilitar la cuenta.
- `privacidad.html`, `condiciones.html` y `eliminar-cuenta.html` están enlazadas desde el juego y desde la ficha de Google Play: no cambies sus direcciones. Si el juego empieza a guardar otros datos, actualiza la política y el formulario *Seguridad de los datos* de Play Console.

## Controles
- Móvil: desliza ← → para cambiar de carril, ↑ para saltar, ↓ para bajar rápido.
- Teclado: flechas o WASD, espacio para saltar, Esc/P para pausar.
- Botón atrás del móvil: vuelve a la pantalla anterior (en la carrera, pausa; en la pausa, continúa). En Inicio deja la app en segundo plano; en la web sale de la página.

## Ajustar el juego
Las constantes están al principio del script en `index.html`: `V0`, `VMAX`, `T_RAMPA`, `GRAV`, `SALTO`, `CARRIL`.

## Versión web
El juego es estático: `index.html` en la raíz se publica tal cual con GitHub Pages (carga Three.js desde jsDelivr).
Para probarlo en local: `npm run serve` y abre http://localhost:8080.

## APK Android
La app Android usa [Capacitor](https://capacitorjs.com/) y empaqueta el mismo `index.html`, con Three.js incluido para que funcione sin conexión.

- **Sin instalar nada:** cada push a `main` compila la APK en GitHub Actions y la publica, sin zip, en https://github.com/albertopoty/Sendero/releases/download/apk-latest/sendero.apk (Release *APK más reciente*). Los PR también la compilan, como artefacto `sendero-apk` en *Actions*. Si creas un tag `v1.0.0`, la APK se adjunta también a *Releases*.
- **En local** (Node 24, JDK 21 y Android SDK o Android Studio):
  ```
  npm install
  npm run apk:debug        # genera android/app/build/outputs/apk/debug/app-debug.apk
  npm run android:open     # abre el proyecto en Android Studio
  ```
- Tras cambiar `index.html`, ejecuta `npm run android:sync` para copiarlo a la app.
- Los iconos y el splash salen de `assets/`; para regenerarlos: `npx @capacitor/assets generate --android`.
- Si actualizas Three.js, cambia la versión en el importmap de `index.html` y en `package.json` a la vez (el build avisa si no coinciden).

## Google Play
Cada push a `main` publica `sendero-play-sin-firmar.aab` junto a la APK (los PR lo dejan como artefacto en *Actions*). Es el paquete para la tienda, hecho con `npm run build -- --play`. Antes de subirlo a Play Console se firma con la clave de subida, que **no está en el repositorio** y no se debe subir a él:

```
jarsigner -keystore subida.keystore -sigalg SHA256withRSA -digestalg SHA-256 sendero-play-sin-firmar.aab subida
```

La versión de la tienda la firma Google con otra clave: su huella SHA-1 (Play Console → *Firma de aplicaciones*) tiene que estar en la app Android de Firebase, además de la de `sendero.keystore`, o no se podrá entrar con Google. Por esa misma firma distinta, la versión de la tienda no se instala encima de la APK directa: hay que desinstalar antes, y la partida vuelve al entrar con la cuenta.

La versión web anterior está en la rama `web-legacy`.
