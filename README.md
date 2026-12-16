# Sendero — campo y bosque

Runner 3D low-poly (estilo Temple Run / Subway Surfers) hecho con Three.js en un único `index.html`.

- Un zorro corre por un sendero de 3 carriles que alterna **campo** (vallas, trigo, flores) y **bosque** (pinos, setas, helechos).
- **Saltar** troncos, **esquivar** rocas y recoger **monedas**.
- La velocidad sube de forma progresiva durante los primeros **5 minutos** y después se mantiene constante.
- Menú con **Perfil** y **Ajustes** arriba; **Apariencia**, **Jugar** y **Equipo (online, próximamente)** abajo.
- Progreso guardado en el navegador (`localStorage`). Funciona como PWA.

## Controles
- Móvil: desliza ← → para cambiar de carril, ↑ para saltar, ↓ para bajar rápido.
- Teclado: flechas o WASD, espacio para saltar, Esc/P para pausar.

## Ajustar el juego
Las constantes están al principio del script en `index.html`: `V0`, `VMAX`, `T_RAMPA`, `GRAV`, `SALTO`, `CARRIL`.

La versión web anterior está en la rama `web-legacy`.
