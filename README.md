# DCM // NEXHEN 14.00 — BEYOND THE SYSTEM

Host WebKit para PlayStation 4 en firmware **14.00 y 14.02**. Una sola entrada, dos rutas de
ejecución reales: la etapa de kernel **afterglow** con **GoldHEN v2.4b18.14**, y el payload plano
**nexHEN**. Estático, sin servidor: se abre desde el navegador de la consola y se cachea para uso
offline.

## Estructura

```text
index.html                 portada DCM // NEXHEN (14.00 / 14.02)
navigation.manifest        AppCache de la portada
assets/
  dcm.svg                  icono DCM // NEXHEN
  nexhen.css               sistema visual NEXHEN — Dark Dimension
  nexhen.js                fondo dimensional (canvas, 30 fps, 44 partículas)
  nexhen-ui.js             foco inicial, estado de caché, telemetría de las páginas
1400/
  index.html               etapa de kernel: comprueba firmware, instala caché y lanza la cadena
  jb.html                  consola de la cadena (módulos ES, salida en vivo)
  nexhen.html              payload nexHEN con su propio botón
  cache.html               instalación / actualización del AppCache
  cache.manifest           AppCache del host 14.00
  afterglow.js             cadena de kernel
  jb.js                    arranque de la cadena y del payload
  core.js, mem.js, int64.js, ps4_offsets.js
  goldhen.bin              GoldHEN v2.4b18.14
  nexhen.bin               payload nexHEN (imagen plana, elfldr dentro)
  patches/1400.bin         parches de kernel 14.00
  patches/1402.bin         parches de kernel 14.02
```

## Uso

1. Sirve la carpeta por HTTP (por ejemplo `python3 -m http.server 8000`) o publícala en un hosting
   estático. El AppCache no se instala desde `file://`.
2. Abre `index.html` en el navegador de la PS4 y elige ruta.
3. La primera vez, `1400/index.html` instala su `cache.manifest` y recarga una vez; después el host
   arranca desde caché, también sin red.
4. Deja la pestaña abierta: la cadena y el payload viven en ese proceso.

## Notas técnicas

- El host solo continúa en 14.00 y 14.02; con otro firmware la cadena se detiene con
  `UNSUPPORTED FIRMWARE`. `?force=1` omite esa comprobación.
- `1400/index.html` es la etapa de kernel (`afterglow`); `jb.html` ejecuta la cadena y la consola
  muestra cada etapa.
- nexHEN se lanza con `index.html?mode=nexhen&payload=nexhen.bin` (alias `mode=flat`). Su loader
  (`elfldr`) lo arranca el propio payload en `127.0.0.1:9021`.
- Los efectos están limitados a propósito: animaciones de transform/opacity, partículas en canvas a
  30 fps con DPR fijo y pausa al ocultar la pestaña, para no competir por memoria con el exploit.

## Créditos

```text
$ whoami

DCM // NEXHEN
```

Marca y créditos del host: **DCM // NEXHEN**. Se muestran en el pie de todas las páginas.
