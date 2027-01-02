# Gestión de carteras

Web estática (sin servidor ni dependencias) publicada con GitHub Pages en https://gestiondecarteras.com: fondos de renta fija, renta variable y ETF con datos de Morningstar, carteras, mercado y nota diaria.

## Estructura

- `index.html`, `styles.css`, `app.js`: la web. Tamaños de letra: 11, 12, 13, 15, 18 y 26 px (no añadir otros).
- `score.js`: score de cada fondo, calculado al abrir la web con `data.js` y `etfdata.js`. Es la fórmula del score de la hoja (0,65 × rentabilidad/10 + 0,35 × Sharpe en cada plazo, con sus pesos por historia) más 0,20 × alpha/10 y menos 0,20 × caída máxima/10, y la diferencia con la mediana de su categoría. Ordena los fondos en Construir cartera y sale en la ficha, el comparador y las tablas. La fórmula está explicada al principio del archivo. La revisión trimestral (`tools/revisar_modelos.js`) usa su propia nota.
- `cliente.js`: vista para el cliente (la cartera viaja en el enlace).
- `buscador.js` (buscador global y páginas de gestora).
- Datos (se generan, no se editan a mano):
  - `data.js` (fondos) y `etfdata.js` (ETF): `tools/build_data.py` y `tools/build_etf.py`, cada día laborable.
  - `nota.js` (solo se muestran los sectores de EE. UU. en el inicio) y `macro.js` (ya no se muestra): tarea de la Nota diaria, cada día laborable. La Nota diaria y el panel Macro se quitaron de la web; la nota queda solo en el chat.
  - `volat.js`: informe de volatilidad del S&P 500, cada sábado.
  - `historico.js` y `tools/historico.json`: histórico diario para el riesgo real de las carteras (`tools/historico.py`, dentro de la actualización de datos).
  - `modelos.js`: carteras modelo. Sus pesos definen también los perfiles de Construir cartera.
  - `revision.js`: motor de la revisión (nota, reglas, comparación, señales y solapamiento). Lo usan `tools/revisar_modelos.js`, la pestaña Revisión de Carteras modelo y el bloque Solapamiento de Xray. En `modelos.js`, `d` es la fecha de entrada de cada fondo y `k` sus datos de ese día; `--cambiar` los rellena solo.
  - Revisión trimestral de las carteras modelo: `node tools/revisar_modelos.js` propone cambios de fondo (mismo bloque, mismo peso) con los datos vivos, como "mejora" o "equivalente", y avisa de líneas cuyo fondo ya no está en la web; `--cambiar` aplica uno y lo anota en `tools/modelos_cambios.md`; `--comprobar` revisa las reglas fijas (pesos del 6% al 15%, sin indexados ni oro, sin tecnología en las prudentes, etc.) y `--resumen` da la nota de calidad y la rentabilidad anualizada de cada cartera.
  - Las páginas de Carteras modelo, de cada cartera (Xray) y el resultado de Construir cartera se organizan por bloques (pestañas: Fondos, Rentabilidad, Riesgo, Composición, etc.), de modo que solo se ve uno a la vez.
  - Pestaña "Perfil y traspasos" de cada cartera (menú Xray, en `app.js`): compara la cartera con las seis carteras modelo de `modelos.js`, marca los dos perfiles más cercanos (menor diferencia de renta variable por categorías y, a igualdad, menos que mover) y calcula los traspasos hasta dejarla igual que la cartera modelo del perfil elegido. Los fondos de la X-Ray o del Excel que no están en la web se guardan en `out` de la cartera (nombre y peso) para venderlos por completo en esos traspasos.
  - `amplitud.js`: amplitud del NYSE y del NASDAQ, `tools/publicar_amplitud.py`.
  - `amplitud_hist.js`: histórico del NYSE y del NASDAQ desde 2006 (unos 1 MB). La web solo lo descarga al elegir 5 o 20 años en los gráficos de Amplitud. Lo mantiene `tools/publicar_amplitud.py` (con la hoja .xlsx lo rehace entero; con valores.json añade las sesiones nuevas del NYSE).
  - `estudio.js`: resultados del estudio de amplitud (pestaña Estudio de Amplitud). Son cifras fijas calculadas fuera de la web con Python (22.016 reglas, pruebas fuera de muestra, crisis, entradas y perfiles, calculado el 25/12/2026). La clave `ind` guarda, por indicador y mercado, las mejores entradas (y su estado de hoy) que se muestran dentro de "Cómo interpretarlo" en cada gráfico; `entradas` y `busq` alimentan la sección de entradas de la pestaña Estudio. Los avisos de hoy se calculan en la página con los datos de `amplitud.js`.
  - `suelos.js`: pestaña Suelos de Amplitud. Cifras fijas de qué señales marcaron los suelos del NYSE desde 2007 y del NASDAQ tras un NCFD bajo 6; lo genera `tools/estudio_suelos.py hoja.xlsx`. La fase de hoy se calcula en la página con `amplitud.js` y `sentimiento.js`, así que se actualiza con la tarea Amplitud sin pasos extra.
  - `avisos.js` y `tools/avisos.js`: avisos de amplitud con los datos de `amplitud.js`: entradas buenas activas (las de `estudio.js`, clave `entradas`), divergencias entre precio y amplitud (índice en máximos o mínimos de 6 meses y indicador sin confirmar) y paso a riesgo elevado. La web los usa en la pestaña Estudio. La tarea programada Amplitud ejecuta `node tools/avisos.js --antes <amplitud.js anterior>` tras publicar y envía una notificación si imprime líneas `NOTIFICAR:`. Un aviso solo es nuevo si no estaba activo en las 20 sesiones anteriores.
  - `bonos.js` y `sentimiento.js`: pestañas Bonos y Sentimiento de Amplitud. Los genera `tools/publicar_amplitud.py` a partir de la hoja .xlsx.
  - `cotizaciones.js`, `acciones.js`, `tecnico.js`, `comentarios.js`, `overrides.js`: datos de stocks, análisis técnico, comentarios de gestoras y datos manuales de renta fija. `cinta.js` (diferencial high yield de la cinta de la nota) ya no se muestra en ninguna pantalla.
- La página `#/datos` (enlace "Estado de los datos" en el pie) muestra cuándo se actualizó cada bloque y avisa si alguno va atrasado.

## Actualizar los datos a mano

- Fondos: exportar cada hoja (pestaña "Indexados") como CSV y ejecutar `python3 tools/build_data.py rf.csv rv.csv data.js`.
- ETF: `python3 tools/build_etf.py etf.csv etfdata.js`.
- Amplitud: descargar la hoja de amplitud del Drive como Excel y ejecutar `python3 tools/publicar_amplitud.py hoja.xlsx` (también admite la respuesta JSON de Google Sheets).
- Después, subir en 1 el número `?v=` del fichero en `index.html` para que los navegadores no usen la versión antigua.

Los scripts tratan como dato que falta los ceros que Morningstar devuelve a veces cuando no tiene datos de un fondo.

## Probar antes de publicar

`node tools/test_web.js` abre todas las secciones en móvil y ordenador y avisa de errores, desbordes y tablas que no se pueden deslizar.
