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
const num = (x) => (typeof x === "number" && isFinite(x) ? x : null);
const pc = (s) => { const m = String(s || "").replace(",", ".").match(/-?\d+(\.\d+)?/); return m ? parseFloat(m[0]) : null; };
const RFB = ["corto", "corp", "hy"], PRUDENTES = ["conservador-mas", "conservador"];
function bloque(f) { // igual que bucketOf en app.js
  if (f.t === "rf") return /Corto Plazo|Monetario/.test(f.c) ? "corto" : /High Yield|Emergente/.test(f.c) ? "hy" : "corp";
  if (/Mixtos/.test(f.c)) return "corp";
  if (/Emergente|Asia|Japón/.test(f.c) || /\bJapan\b|\bJapón\b/.test(f.n)) return "em";
  if (/Sector|Temáticas/.test(f.c)) return "sec";
  if (/USA/.test(f.c)) return "usa";
  if (/Europa|Zona Euro/.test(f.c)) return "eur";
  return "glob";
}
const esR4 = (f) => /^Renta 4/.test(f.g || "") || /^Renta 4/.test(f.n);
const esOro = (f) => /Oro|Metales/.test(f.c);
// Nota de calidad (0 a 100): percentil medio de cada fondo activo entre los de su tipo (renta fija o renta variable) con
// todos los ratios de la hoja. Lo que falta cuenta en parte como la media, para no premiar a los fondos con poca historia.
const en = (a, i) => (a ? num(a[i]) : null);
const RATIOS = [];
[[0, 0.5], [1, 1.5], [2, 1.5]].forEach(([i, w]) => {
  ["sharpe", "sortino", "mar"].forEach((k) => RATIOS.push([w, (f) => en(f[k], i), 1]));
  RATIOS.push([w * 0.4, (f) => en(f.worst, i), 1], [w * 0.4, (f) => en(f.pos, i), 1]);
});
RATIOS.push([0.4, (f) => en(f.skew, 1), 1], [0.3, (f) => en(f.kurt, 1), -1], [2, (f) => num(f.alpha), 1], [1, (f) => en(f.dd, 1), 1],
  [1, (f) => en(f.dd, 2), 1], [1, (f) => num(f.ret && f.ret.y3), 1], [1, (f) => num(f.ret && f.ret.y5), 1],
  [0.7, (f) => { const a = (f.ann || []).slice(0, 5); return a.length === 5 && a.every((x) => num(x) !== null) ? Math.min(...a) : null; }, 1],
  [1.5, (f) => num(f.stars), 1], [0.5, (f) => num(f.per), -1]);
function notas(D) {
  const Q = new Map(), T = RATIOS.reduce((a, r) => a + r[0], 0);
  [true, false].forEach((rf) => {
    const S = D.filter((f) => f.t !== "etf" && !f.idx && RFB.includes(bloque(f)) === rf), ac = new Map(S.map((f) => [f.id, [0, 0]]));
    RATIOS.forEach(([w, fn, sg]) => {
      const V = S.map((f) => [f.id, fn(f)]).filter((x) => x[1] !== null).map((x) => [x[0], x[1] * sg]);
      if (V.length < 4) return;
      V.forEach(([id, v]) => {
        const p = (V.filter((x) => x[1] < v).length + 0.5 * V.filter((x) => x[1] === v).length) / V.length * 100, a = ac.get(id);
        a[0] += w * p; a[1] += w;
      });
    });
    ac.forEach(([x, w], id) => Q.set(id, (x + 50 * 0.6 * (T - w)) / (w + 0.6 * (T - w))));
  });
  return Q;
}
function ficha(f) {
  return {
    id: f.id, n: f.n, g: f.g, c: f.c, t: f.t, idx: !!f.idx, bl: bloque(f), r4: esR4(f), oro: esOro(f), stars: num(f.stars), cost: pc(f.cost), nd: f.nd,
    sh3: f.sharpe ? num(f.sharpe[1]) : null, so3: f.sortino ? num(f.sortino[1]) : null,
    al3: num(f.alpha), vol3: f.vol ? num(f.vol[1]) : null, dd3: f.dd ? num(f.dd[1]) : null,
    r1: f.ret ? num(f.ret.y1) : null, r3: f.ret ? num(f.ret.y3) : null, r5: f.ret ? num(f.ret.y5) : null,
  };
}
function datos() {
  const D = cargar("data.js").DATA.funds.concat(cargar("etfdata.js").DATAETF.funds), Q = notas(D);
  return new Map(D.map((f) => [f.id, { ...ficha(f), nota: Q.has(f.id) ? Q.get(f.id) : null }]));
}
// Reglas fijas de una cartera: devuelve la lista de incumplimientos (vacía si está todo bien)
function reglas(p, por) {
  const mal = [], L = p.lines.map((l) => ({ l, f: por.get(l.id) })), pru = PRUDENTES.includes(p.id);
  const suma = p.lines.reduce((a, l) => a + l.w, 0);
  if (Math.abs(suma - 100) > 0.001) mal.push("los pesos suman " + suma);
  if (p.lines.length > 12) mal.push("más de doce fondos");
  if (new Set(p.lines.map((l) => l.id)).size !== p.lines.length) mal.push("fondo repetido");
  const rv = p.lines.filter((l) => !RFB.includes(l.b)).reduce((a, l) => a + l.w, 0);
  if (rv !== p.rv) mal.push("renta variable " + rv + " y el perfil dice " + p.rv);
  const ges = {};
  L.forEach(({ l, f }) => {
    if (!f) { mal.push(l.id + " ya no está en la web"); return; }
    if (f.idx || f.t === "etf") mal.push(f.n + " es indexado o ETF");
    if (f.oro) mal.push(f.n + " es de oro");
    if (f.bl !== l.b) mal.push(f.n + " no es del bloque " + l.b);
    if (p.id !== "conservador-mas" && (l.w < 6 || l.w > 15)) mal.push(f.n + " pesa " + l.w + "% (entre 6% y 15%)");
    if (p.id === "conservador-mas" && !RFB.includes(f.bl)) mal.push(f.n + " es de renta variable en Conservador+");
    if (pru && f.bl === "sec") mal.push(f.n + " es sectorial o tecnológico en una cartera prudente");
    if (RFB.includes(l.b)) ges[f.g] = (ges[f.g] || 0) + 1;
  });
  Object.keys(ges).forEach((g) => { if (ges[g] > 2) mal.push("más de dos fondos de renta fija de " + g); });
  if ((pru || p.id === "moderado") && por.has("LU1894680757") && !p.lines.some((l) => l.id === "LU1894680757")) mal.push("falta Amundi Income Opportunities, que Daniel quiere mantener");
  if (p.lines.some((l) => l.id === "LU0210531983") && !p.lines.some((l) => l.id === "LU1670707527")) mal.push("JPMorgan Europe Strategic Value sin M&G European Strategic Value, que tiene prioridad");
  if (!L.some((x) => x.f && x.f.r4 && RFB.includes(x.l.b))) mal.push("falta un fondo de renta fija de Renta 4");
  if (!pru && !L.some((x) => x.f && x.f.r4 && !RFB.includes(x.l.b))) mal.push("falta un fondo de renta variable de Renta 4");
  return mal;
}
function diasDesde(fecha) { // dd/mm/aaaa
  const m = String(fecha || "").match(/^(\d\d)\/(\d\d)\/(\d{4})$/);
  return m ? Math.floor((Date.now() - new Date(+m[3], +m[2] - 1, +m[1]).getTime()) / 864e5) : 9999;
}
function registro() { // [{fecha, cartera, sale, entra}]
  if (!fs.existsSync(LOG)) return [];
  return fs.readFileSync(LOG, "utf8").split("\n").filter((l) => l.startsWith("- ")).map((l) => {
    const p = l.slice(2).split("|").map((s) => s.trim());
    return { fecha: p[0], cartera: p[1], sale: (p[2] || "").split(" ")[0], entra: (p[3] || "").split(" ")[0] };
  });
}
function comparar(c, a) { // c = candidato, a = actual. Devuelve null o { clase: "mejora" | "equivalente", ... }
  if (c.idx || c.t === "etf" || c.oro) return null;
  if (c.sh3 === null || a.sh3 === null || c.nota === null || a.nota === null) return null;
  if (c.stars !== null && c.stars < 3) return null;
  if (diasDesde(c.nd) > 10) return null; // dato vivo
  const d = { sh3: c.sh3 - a.sh3, nota: c.nota - a.nota, al3: c.al3 !== null && a.al3 !== null ? c.al3 - a.al3 : null, r3: c.r3 !== null && a.r3 !== null ? c.r3 - a.r3 : null };
  const masRiesgo = (k) => (a.vol3 !== null && c.vol3 !== null && c.vol3 > a.vol3 * k) || (a.dd3 !== null && c.dd3 !== null && c.dd3 < a.dd3 * k);
  if (masRiesgo(1.25)) return null;
  if (d.nota >= 8 && d.sh3 >= 0.1 && (d.al3 === null || d.al3 >= 0) && (d.r3 === null || d.r3 >= -1) && !masRiesgo(1.1)) return { clase: "mejora", ...d };
  if (d.nota >= -3 && d.sh3 >= -0.05 && (d.r3 === null || d.r3 >= -1)) return { clase: "equivalente", ...d };
  return null;
}
const conCambio = (p, sale, entra) => ({ ...p, lines: p.lines.map((l) => (l.id === sale ? { ...l, id: entra } : l)) });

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
  l.id = entra;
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
