# Gestión de carteras

Web estática (sin servidor ni dependencias) publicada con GitHub Pages en https://gestiondecarteras.com: fondos de renta fija, renta variable y ETF con datos de Morningstar, carteras, mercado y nota diaria.

## Estructura

- `index.html`, `styles.css`, `app.js`: la web. Tamaños de letra: 11, 12, 13, 15, 18 y 26 px (no añadir otros).
- `cliente.js`: vista para el cliente (la cartera viaja en el enlace).
- `buscador.js` (buscador global y páginas de gestora).
- Datos (se generan, no se editan a mano):
  - `data.js` (fondos) y `etfdata.js` (ETF): `tools/build_data.py` y `tools/build_etf.py`, cada día laborable.
  - `nota.js` y `macro.js`: tarea de la Nota diaria, cada día laborable.
  - `volat.js`: informe de volatilidad del S&P 500, cada sábado.
  - `historico.js` y `tools/historico.json`: histórico diario para el riesgo real de las carteras (`tools/historico.py`, dentro de la actualización de datos).
  - `modelos.js`: carteras modelo. Sus pesos definen también los perfiles de Construir cartera.
  - `amplitud.js`: amplitud del NYSE y del NASDAQ, `tools/publicar_amplitud.py`.
  - `bonos.js` y `sentimiento.js`: pestañas Bonos y Sentimiento de Amplitud. Los genera `tools/publicar_amplitud.py` a partir de la hoja .xlsx.
  - `cotizaciones.js`, `acciones.js`, `cinta.js`, `tecnico.js`, `comentarios.js`, `overrides.js`: datos de stocks, cinta de la nota, análisis técnico, comentarios de gestoras y datos manuales de renta fija.
- La página `#/datos` (enlace "Estado de los datos" en el pie) muestra cuándo se actualizó cada bloque y avisa si alguno va atrasado.

## Actualizar los datos a mano

- Fondos: exportar cada hoja (pestaña "Indexados") como CSV y ejecutar `python3 tools/build_data.py rf.csv rv.csv data.js`.
- ETF: `python3 tools/build_etf.py etf.csv etfdata.js`.
- Amplitud: descargar la hoja de amplitud del Drive como Excel y ejecutar `python3 tools/publicar_amplitud.py hoja.xlsx` (también admite la respuesta JSON de Google Sheets).
- Después, subir en 1 el número `?v=` del fichero en `index.html` para que los navegadores no usen la versión antigua.

Los scripts tratan como dato que falta los ceros que Morningstar devuelve a veces cuando no tiene datos de un fondo.

## Probar antes de publicar

`node tools/test_web.js` abre todas las secciones en móvil y ordenador y avisa de errores, desbordes y tablas que no se pueden deslizar.
