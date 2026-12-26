#!/usr/bin/env node
// Revisión de las carteras modelo (modelos.js) con los datos vivos de la web (data.js y etfdata.js).
//
//   node tools/revisar_modelos.js                 # informe: líneas con alternativas mejores y líneas rotas
//   node tools/revisar_modelos.js --json          # lo mismo en JSON
//   node tools/revisar_modelos.js --cambiar CARTERA ISIN_SALE ISIN_ENTRA "motivo"
//                                                  # cambia un fondo por otro de la misma categoría, con el mismo
//                                                  # peso y bloque, y lo anota en tools/modelos_cambios.md
//
// Regla: solo se sustituye un fondo por otro de su misma categoría Morningstar, así el reparto por bloques
// (y con él los perfiles de Construir cartera) no cambia. No toca pesos, perfiles ni textos.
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
function ficha(f) {
  return {
    id: f.id, n: f.n, c: f.c, t: f.t, stars: num(f.stars), cost: pc(f.cost), nd: f.nd,
    sh3: f.sharpe ? num(f.sharpe[1]) : null, so3: f.sortino ? num(f.sortino[1]) : null,
    al3: num(f.alpha), vol3: f.vol ? num(f.vol[1]) : null, dd3: f.dd ? num(f.dd[1]) : null,
    r3: f.ret ? num(f.ret.y3) : null,
  };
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
function mejor(c, a) { // c = candidato, a = actual
  const dif = {};
  if (c.sh3 === null || a.sh3 === null) return null;
  dif.sh3 = c.sh3 - a.sh3;
  if (dif.sh3 < 0.15) return null; // mejora material de Sharpe a 3 años
  if (a.al3 !== null) { if (c.al3 === null) return null; dif.al3 = c.al3 - a.al3; if (dif.al3 < 1) return null; }
  else if (c.so3 !== null && a.so3 !== null && c.so3 < a.so3) return null;
  if (a.vol3 !== null && c.vol3 !== null && c.vol3 > a.vol3 * 1.1) return null; // sin más riesgo
  if (a.dd3 !== null && c.dd3 !== null && c.dd3 < a.dd3 * 1.1) return null; // caída máxima 3 años no peor (negativa)
  if (a.cost !== null && c.cost !== null && c.cost > a.cost + 0.3) return null; // sin encarecer
  if (c.stars !== null && c.stars < 3) return null;
  if (diasDesde(c.nd) > 10) return null; // dato vivo
  return dif;
}

function informe() {
  const D = cargar("data.js").DATA.funds.concat(cargar("etfdata.js").DATAETF.funds);
  const por = new Map(D.map((f) => [f.id, ficha(f)]));
  const M = cargar("modelos.js").MODELOS, reg = registro();
  const out = [];
  for (const p of M.p) {
    const en = new Set(p.lines.map((l) => l.id));
    for (const l of p.lines) {
      const a = por.get(l.id);
      if (!a) { out.push({ cartera: p.id, linea: l, roto: true, aviso: "El fondo ya no está en la web" }); continue; }
      const reciente = reg.find((r) => r.cartera === p.id && r.entra === l.id && diasDesde(r.fecha.split("-").reverse().join("/")) < 90);
      const cands = [];
      if (!reciente) {
        for (const c of por.values()) {
          if (en.has(c.id) || c.c !== a.c || c.t !== a.t) continue;
          const d = mejor(c, a);
          if (d) cands.push({ ...c, dif: d });
        }
        cands.sort((x, y) => (y.dif.sh3 + (y.dif.al3 || 0) / 10) - (x.dif.sh3 + (x.dif.al3 || 0) / 10));
      }
      if (cands.length || reciente) out.push({ cartera: p.id, linea: l, actual: a, reciente: !!reciente, candidatos: cands.slice(0, 3) });
    }
  }
  return out;
}

function cambiar(cartera, sale, entra, motivo) {
  const D = cargar("data.js").DATA.funds.concat(cargar("etfdata.js").DATAETF.funds);
  const por = new Map(D.map((f) => [f.id, f]));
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
  if (a && a.c !== c.c) throw new Error("Distinta categoría: " + a.c + " / " + c.c);
  if (a && a.t !== c.t) throw new Error("Distinto tipo de fondo");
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

const a = process.argv.slice(2);
if (a[0] === "--cambiar") {
  if (a.length < 4) { console.error("Uso: --cambiar CARTERA ISIN_SALE ISIN_ENTRA \"motivo\""); process.exit(2); }
  cambiar(a[1], a[2], a[3], a[4]);
} else {
  const r = informe();
  if (a.includes("--json")) console.log(JSON.stringify(r, null, 1));
  else if (!r.length) console.log("Sin cambios que proponer.");
  else for (const x of r) {
    if (x.roto) { console.log("ROTO " + x.cartera + ": " + x.linea.id + " (" + x.aviso + ")"); continue; }
    const f = (v, d) => (v === null ? "-" : v.toFixed(d));
    const s = (z) => z.n + " [" + z.id + "] Sharpe3 " + f(z.sh3, 2) + ", alpha3 " + f(z.al3, 2) + ", vol3 " + f(z.vol3, 1) + ", caída3 " + f(z.dd3, 1) + ", coste " + f(z.cost, 2);
    console.log(x.cartera + " peso " + x.linea.w + " (" + x.linea.b + ")  " + s(x.actual) + (x.reciente ? "   [incorporado hace menos de 90 días]" : ""));
    x.candidatos.forEach((c) => console.log("   -> " + s(c) + "  (+" + f(c.dif.sh3, 2) + " Sharpe" + (c.dif.al3 !== undefined ? ", +" + f(c.dif.al3, 2) + " alpha" : "") + ")"));
  }
}
