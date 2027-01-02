#!/usr/bin/env node
// Revisión de las carteras modelo (modelos.js) con los datos vivos de la web (data.js y etfdata.js).
//
//   node tools/revisar_modelos.js                 # informe: líneas con alternativas mejores y líneas rotas
//   node tools/revisar_modelos.js --json          # lo mismo en JSON
//   node tools/revisar_modelos.js --resumen       # nota de calidad, rentabilidad anualizada y riesgo de cada cartera
//   node tools/revisar_modelos.js --comprobar     # comprueba las reglas fijas de las carteras (sale con código 1 si falla alguna)
//   node tools/revisar_modelos.js --cambiar CARTERA ISIN_SALE ISIN_ENTRA "motivo"
//                                                  # cambia un fondo por otro del mismo bloque, con el mismo
//                                                  # peso, y lo anota en tools/modelos_cambios.md
//
// Regla: solo se sustituye un fondo por otro de su mismo bloque (corto, corp, hy, eur, usa, glob, em, sec), así el
// reparto por bloques (y con él los perfiles de Construir cartera) no cambia. No toca pesos, perfiles ni textos.
// Reglas fijas (petición de Daniel, 28/12/2026), en reglas(): sin indexados ni oro; cada fondo entre el 6% y el 15%
// salvo en Conservador+; doce fondos como máximo; dos fondos de renta fija por gestora como máximo; sin sectoriales ni
// tecnología en Conservador+ y Conservador; un fondo de renta fija de Renta 4 en todas y uno de renta variable de
// Renta 4 de Moderado a Agresivo+; Conservador+ sin fondos de renta variable; Amundi Income
// Opportunities (mixto) se mantiene en Conservador+, Conservador y Moderado; en Europa, M&G European Strategic Value
// tiene prioridad sobre JPMorgan Europe Strategic Value.
// Los candidatos son de dos clases: "mejora" (más calidad) y "equivalente" (calidad muy parecida).
// Un fondo recién incorporado no se vuelve a cambiar hasta pasados 90 días.
const fs = require("fs"), path = require("path");
const ROOT = path.join(__dirname, "..");
const LOG = path.join(__dirname, "modelos_cambios.md");
const HOY = new Date().toLocaleDateString("sv-SE", { timeZone: "Europe/Madrid" });

function cargar(nombre) {
  const w = {};
  new Function("window", fs.readFileSync(path.join(ROOT, nombre), "utf8"))(w);
  return w;
}
// El motor (bloques, nota, reglas y comparación) está en revision.js, que también usa la web
const { RFB, bloque, fichas, reglas, diasDesde, comparar, conCambio, foto } = cargar("revision.js").REVISION;
function datos() { return fichas(cargar("data.js").DATA.funds.concat(cargar("etfdata.js").DATAETF.funds)); }
function registro() { // [{fecha, cartera, sale, entra}]
  if (!fs.existsSync(LOG)) return [];
  return fs.readFileSync(LOG, "utf8").split("\n").filter((l) => l.startsWith("- ")).map((l) => {
    const p = l.slice(2).split("|").map((s) => s.trim());
    return { fecha: p[0], cartera: p[1], sale: (p[2] || "").split(" ")[0], entra: (p[3] || "").split(" ")[0] };
  });
}
function informe() {
  const por = datos(), M = cargar("modelos.js").MODELOS, reg = registro(), out = [];
  for (const p of M.p) {
    const ya = new Set(p.lines.map((l) => l.id)), antes = new Set(reglas(p, por));
    for (const l of p.lines) {
      const a = por.get(l.id);
      if (!a) {
        const c = [...por.values()].filter((f) => f.bl === l.b && !ya.has(f.id) && f.nota !== null && !f.oro && !f.idx && f.t !== "etf" && !(f.stars !== null && f.stars < 3))
          .filter((f) => reglas(conCambio(p, l.id, f.id), por).every((m) => antes.has(m))).sort((x, y) => y.nota - x.nota);
        out.push({ cartera: p.id, linea: l, roto: true, aviso: "El fondo ya no está en la web", candidatos: c.slice(0, 3) }); continue;
      }
      const reciente = reg.find((r) => r.cartera === p.id && r.entra === l.id && diasDesde(r.fecha.split("-").reverse().join("/")) < 90);
      const cands = [];
      if (!reciente) {
        for (const c of por.values()) {
          if (ya.has(c.id) || c.bl !== l.b) continue;
          const d = comparar(c, a);
          if (d && reglas(conCambio(p, l.id, c.id), por).every((m) => antes.has(m))) cands.push({ ...c, dif: d });
        }
        cands.sort((x, y) => (x.dif.clase === y.dif.clase ? y.dif.nota + 40 * y.dif.sh3 - x.dif.nota - 40 * x.dif.sh3 : x.dif.clase === "mejora" ? -1 : 1));
      }
      if (cands.length || reciente) out.push({ cartera: p.id, linea: l, actual: a, reciente: !!reciente, candidatos: cands.slice(0, 5) });
    }
  }
  return out;
}

function cambiar(cartera, sale, entra, motivo) {
  const por = datos();
  const src = fs.readFileSync(path.join(ROOT, "modelos.js"), "utf8");
  const ini = src.indexOf("window.MODELOS=") + "window.MODELOS=".length;
  const M = cargar("modelos.js").MODELOS;
  const orig = JSON.stringify(M);
  if (!src.includes(orig)) throw new Error("modelos.js tiene un formato inesperado; no se toca");
  const p = M.p.find((x) => x.id === cartera);
  if (!p) throw new Error("No existe la cartera " + cartera);
  const l = p.lines.find((x) => x.id === sale);
  if (!l) throw new Error(sale + " no está en " + cartera);
  if (p.lines.some((x) => x.id === entra)) throw new Error(entra + " ya está en " + cartera);
  const a = por.get(sale), c = por.get(entra);
  if (!c) throw new Error(entra + " no está en la web");
  if (c.bl !== l.b) throw new Error("Distinto bloque: " + l.b + " / " + c.bl);
  const antes = new Set(reglas(p, por)), mal = reglas(conCambio(p, sale, entra), por).filter((m) => !antes.has(m));
  if (mal.length) throw new Error("El cambio incumple las reglas: " + mal.join("; "));
  l.id = entra; l.d = HOY; l.k = foto(c, HOY); // fecha y datos de entrada: los usa la pestaña Revisión de la web
  const nuevo = src.slice(0, ini) + JSON.stringify(M) + src.slice(ini + orig.length);
  fs.writeFileSync(path.join(ROOT, "modelos.js"), nuevo);
  const nom = (f, id) => id + " (" + (f ? f.n : "fuera de la web") + ")";
  const linea = "- " + HOY + " | " + cartera + " | " + nom(a, sale) + " | " + nom(c, entra) + " | " + (motivo || "").replace(/\|/g, "/");
  const cab = "# Cambios en las carteras modelo\n\nLo mantiene `tools/revisar_modelos.js` (revisión trimestral). Un fondo incorporado no se cambia otra vez hasta pasados 90 días.\n\n";
  const prev = fs.existsSync(LOG) ? fs.readFileSync(LOG, "utf8") : cab;
  fs.writeFileSync(LOG, prev.replace(/\n*$/, "\n") + linea + "\n");
  console.log("Cambiado en " + cartera + ": " + nom(a, sale) + " -> " + nom(c, entra));
}

// Medias ponderadas por peso. Entre paréntesis, el % del peso con dato si no es todo
function resumen() {
  const por = datos(), M = cargar("modelos.js").MODELOS;
  M.p.forEach((p) => {
    const m = (k, d, u) => { let s = 0, w = 0; p.lines.forEach((l) => { const f = por.get(l.id), v = f ? f[k] : null; if (v !== null) { s += l.w * v; w += l.w; } }); return w ? (s / w).toFixed(d) + (u || "") + (w < 100 ? " (" + w + "%)" : "") : "-"; };
    console.log(p.n + ": nota " + m("nota", 0) + ", 1 año " + m("r1", 1, "%") + ", 3 años " + m("r3", 1, "%") + " anual, 5 años " + m("r5", 1, "%") + " anual, alpha3 " + m("al3", 1) + ", caída3 media " + m("dd3", 1, "%"));
  });
}
function comprobar() {
  const por = datos(); let n = 0;
  cargar("modelos.js").MODELOS.p.forEach((p) => reglas(p, por).forEach((m) => { n++; console.log("MAL " + p.id + ": " + m); }));
  console.log(n ? n + " incumplimientos" : "Reglas correctas"); return n;
}

const a = process.argv.slice(2);
if (a[0] === "--cambiar") {
  if (a.length < 4) { console.error("Uso: --cambiar CARTERA ISIN_SALE ISIN_ENTRA \"motivo\""); process.exit(2); }
  cambiar(a[1], a[2], a[3], a[4]);
} else if (a[0] === "--resumen") resumen();
else if (a[0] === "--comprobar") process.exit(comprobar() ? 1 : 0);
else {
  const r = informe();
  if (a.includes("--json")) console.log(JSON.stringify(r, null, 1));
  else if (!r.length) console.log("Sin cambios que proponer.");
  else for (const x of r) {
    const f = (v, d) => (v === null ? "-" : v.toFixed(d));
    const s = (z) => z.n + " [" + z.id + "] nota " + f(z.nota, 0) + ", Sharpe3 " + f(z.sh3, 2) + ", alpha3 " + f(z.al3, 2) + ", rent3 " + f(z.r3, 1) + "%, vol3 " + f(z.vol3, 1) + ", caída3 " + f(z.dd3, 1) + ", coste " + f(z.cost, 2);
    if (x.roto) { console.log("ROTO " + x.cartera + " peso " + x.linea.w + " (" + x.linea.b + "): " + x.linea.id + " (" + x.aviso + ")"); x.candidatos.forEach((c) => console.log("   -> " + s(c))); continue; }
    console.log(x.cartera + " peso " + x.linea.w + " (" + x.linea.b + ")  " + s(x.actual) + (x.reciente ? "   [incorporado hace menos de 90 días]" : ""));
    x.candidatos.forEach((c) => console.log("   -> " + c.dif.clase.toUpperCase() + ": " + s(c) + "  (nota " + (c.dif.nota >= 0 ? "+" : "") + f(c.dif.nota, 0) + ", Sharpe " + (c.dif.sh3 >= 0 ? "+" : "") + f(c.dif.sh3, 2) + ")"));
  }
}
