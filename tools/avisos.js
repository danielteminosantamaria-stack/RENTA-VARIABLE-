#!/usr/bin/env node
/* Avisos de amplitud para la tarea programada.
   Uso: node tools/avisos.js [--antes ruta/amplitud_anterior.js]
   --antes es el amplitud.js de antes de publicar (git show HEAD:amplitud.js): sirve para saber qué avisos son nuevos.
   Escribe un resumen y, si hay algo que avisar, líneas que empiezan por "NOTIFICAR:". Sin ellas, no hay nada que avisar. */
var fs = require("fs"), path = require("path"), vm = require("vm");
var raiz = path.join(__dirname, "..");
function cargar(ruta, nombre) {
  var w = {}; vm.runInNewContext(fs.readFileSync(ruta, "utf8"), { window: w }); return w[nombre];
}
var args = process.argv.slice(2), antesRuta = null;
for (var i = 0; i < args.length; i++) if (args[i] === "--antes") antesRuta = args[++i];
var A = cargar(path.join(raiz, "amplitud.js"), "AMPLITUD_DATA");
var E = cargar(path.join(raiz, "estudio.js"), "ESTUDIO");
var AV = require(path.join(raiz, "avisos.js"));
var antes = null;
if (antesRuta) {
  try { var P = cargar(antesRuta, "AMPLITUD_DATA"); antes = { nyse: P.rows[P.rows.length - 1][0], nasdaq: P.nasdaq && P.nasdaq.rows[P.nasdaq.rows.length - 1][0] }; } catch (e) { console.log("Aviso: no se pudo leer la publicación anterior (" + e.message + "). Todo se trata como nuevo."); }
}
var R = AV.calc({ nyse: A, nasdaq: A.nasdaq }, E, antes);
var f = function (v) { return v.split("-").reverse().join("/"); };
Object.keys(R.mercados).forEach(function (mk) {
  var m = R.mercados[mk], r = m.riesgo;
  console.log(m.nombre + " (" + f(m.fecha) + "): " + (r ? r.n + " de " + r.tot + " avisos de deterioro, " + r.nivel : "sin avisos de deterioro") + "; índice en el " + (m.idxpos === null ? "–" : Math.round(m.idxpos * 100)) + "% de su rango de 6 meses.");
});
var ea = R.entradas.filter(function (e) { return e.on; });
console.log("Entradas buenas activas: " + (ea.length ? ea.map(function (e) { return e.nivel + " (" + e.s + ")"; }).join("; ") : "ninguna") + ".");
console.log("Divergencias activas: " + (R.divergencias.length ? R.divergencias.map(function (d) { return (d.nueva ? "NUEVA " : "") + d.texto; }).join("; ") : "ninguna") + ".");
if (R.notificar.length) R.notificar.forEach(function (t) { console.log("NOTIFICAR: " + t); }); else console.log("Sin nada que avisar.");
