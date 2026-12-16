# Gestión de carteras

Web estática (sin servidor ni dependencias) publicada con GitHub Pages en https://gestiondecarteras.com: fondos de renta fija, renta variable y ETF con datos de Morningstar, carteras, mercado y nota diaria.

## Estructura

- `index.html`, `styles.css`, `dark.css`, `app.js`: la web. `dark.css` se genera desde `styles.css` con `python3 tools/gen_dark.py`.
- `buscador.js` (buscador global y páginas de gestora) y `asistente.js` (chat de ayuda).
- Datos (se generan, no se editan a mano):
  - `data.js` (fondos) y `etfdata.js` (ETF): `tools/build_data.py` y `tools/build_etf.py`, cada día laborable.
  - `nota.js` y `macro.js`: tarea de la Nota diaria, cada día laborable.
  - `volat.js`: informe de volatilidad del S&P 500, cada día laborable.
  - `estado.js`: estado semanal de fondos, cada lunes.
  - `carteras.js`: Carteras IA, revisión mensual (`tools/carteras_ia.py` y `tools/carteras_build.py`).
  - `amplitud.js`: amplitud del NYSE y del NASDAQ, `tools/publicar_amplitud.py`.
  - `bonos.js`: pestaña Bonos de Amplitud (líneas AD high yield y CEF, bonos a 10 y 30 años, curva). Datos de la hoja de amplitud y de amplitudmercado.com/bonos.
  - `cotizaciones.js`, `acciones.js`, `cinta.js`, `tecnico.js`, `media.js`, `comentarios.js`, `overrides.js`: datos de stocks, cinta de la nota, análisis técnico, grabaciones, comentarios de gestoras y datos manuales de renta fija.
- La página `#/datos` (enlace "Estado de los datos" en el pie) muestra cuándo se actualizó cada bloque y avisa si alguno va atrasado.

## Actualizar los datos a mano

- Fondos: exportar cada hoja (pestaña "Indexados") como CSV y ejecutar `python3 tools/build_data.py rf.csv rv.csv data.js`.
- ETF: `python3 tools/build_etf.py etf.csv etfdata.js`.
- Amplitud: descargar la hoja de amplitud del Drive como Excel y ejecutar `python3 tools/publicar_amplitud.py hoja.xlsx` (también admite la respuesta JSON de Google Sheets).
- Después, subir en 1 el número `?v=` del fichero en `index.html` para que los navegadores no usen la versión antigua.

Los scripts tratan como dato que falta los ceros que Morningstar devuelve a veces cuando no tiene datos de un fondo.

## Probar antes de publicar

`node tools/test_web.js` abre todas las secciones en móvil y ordenador y avisa de errores, desbordes y tablas que no se pueden deslizar.
