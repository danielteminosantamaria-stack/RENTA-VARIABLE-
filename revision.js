/* Motor de revisión de las carteras modelo. Lo usan la web (Carteras modelo > Revisión) y tools/revisar_modelos.js,
   para que el aviso de la web y la revisión trimestral apliquen las mismas reglas.
   Aquí solo se mira calidad, rentabilidad y riesgo. */
(function () {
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
function fichas(D) { const Q = notas(D); return new Map(D.map((f) => [f.id, { ...ficha(f), nota: Q.has(f.id) ? Q.get(f.id) : null, rcat: f.mrent || null }])); }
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
  if ((pru || p.id === "moderado") && por.has("LU1894680757") && !p.lines.some((l) => l.id === "LU1894680757")) mal.push("falta Amundi Income Opportunities, que se mantiene en esta cartera");
  if (p.lines.some((l) => l.id === "LU0210531983") && !p.lines.some((l) => l.id === "LU1670707527")) mal.push("JPMorgan Europe Strategic Value sin M&G European Strategic Value, que tiene prioridad");
  if (!L.some((x) => x.f && x.f.r4 && RFB.includes(x.l.b))) mal.push("falta un fondo de renta fija de Renta 4");
  if (!pru && !L.some((x) => x.f && x.f.r4 && !RFB.includes(x.l.b))) mal.push("falta un fondo de renta variable de Renta 4");
  return mal;
}
function diasDesde(fecha) { // dd/mm/aaaa
  const m = String(fecha || "").match(/^(\d\d)\/(\d\d)\/(\d{4})$/);
  return m ? Math.floor((Date.now() - new Date(+m[3], +m[2] - 1, +m[1]).getTime()) / 864e5) : 9999;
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

// Datos de un fondo el día que entra en una cartera: sirven para ver después si ha empeorado
const r2 = (x, d) => (x === null ? null : +x.toFixed(d));
const foto = (f, fecha) => ({ f: fecha, st: f.stars, sh: r2(f.sh3, 2), al: r2(f.al3, 2), n: r2(f.nota, 0) });
const es = (v, d) => v.toFixed(d).replace(".", ",").replace("-", "−");
// Señales de un fondo: lo que ha empeorado desde su foto de entrada y lo que ya es flojo frente a su categoría
function senales(a, k) {
  const peor = [], flojo = [];
  if (k) {
    if (k.st && a.stars !== null && a.stars < k.st) peor.push("baja de " + k.st + " a " + a.stars + " estrellas");
    if (k.sh !== null && a.sh3 !== null && a.sh3 <= k.sh - 0.15) peor.push("Sharpe de " + es(k.sh, 2) + " a " + es(a.sh3, 2));
    if (k.al !== null && a.al3 !== null && a.al3 <= k.al - 1.5) peor.push("alpha de " + es(k.al, 2) + " a " + es(a.al3, 2));
    if (k.n !== null && a.nota !== null && a.nota <= k.n - 8) peor.push("calidad de " + es(k.n, 0) + " a " + es(a.nota, 0) + " sobre 100");
  }
  if (a.stars !== null && a.stars <= 2) flojo.push(a.stars + (a.stars === 1 ? " estrella" : " estrellas"));
  if (/^(Inferior|Baj)/.test(a.rcat || "")) flojo.push("rentabilidad por debajo de su categoría");
  if (a.al3 !== null && a.al3 <= -2) flojo.push("alpha " + es(a.al3, 2));
  if (!flojo.length && a.nota !== null && a.nota <= 30) flojo.push("calidad " + es(a.nota, 0) + " sobre 100");
  return { peor, flojo };
}
// Una entrada por línea de cartera con alguna señal o con una mejora disponible
function revisar(M, por) {
  const out = [];
  M.p.forEach((p) => {
    const ya = new Set(p.lines.map((l) => l.id)), antes = new Set(reglas(p, por));
    p.lines.forEach((l) => {
      const a = por.get(l.id), ok = [], no = [];
      por.forEach((c) => {
        if (ya.has(c.id) || c.bl !== l.b) return;
        const d = a ? comparar(c, a) : c.nota !== null && !c.oro && !c.idx && c.t !== "etf" && !(c.stars !== null && c.stars < 3) ? { clase: "mejora", nota: c.nota, sh3: 0 } : null;
        if (!d || d.clase !== "mejora") return;
        const mal = reglas(conCambio(p, l.id, c.id), por).filter((m) => !antes.has(m));
        (mal.length ? no : ok).push({ f: c, dif: d, mal });
      });
      const ord = (x, y) => y.dif.nota + 40 * y.dif.sh3 - x.dif.nota - 40 * x.dif.sh3;
      ok.sort(ord); no.sort(ord);
      const s = a ? senales(a, l.k) : { peor: ["ya no está en la web"], flojo: [] };
      if (!s.peor.length && !s.flojo.length && !ok.length) return;
      const libre = l.d ? new Date(new Date(l.d + "T12:00:00").getTime() + 90 * 864e5) : null;
      out.push({ p, l, a, s, ok, no, libre: libre && libre > new Date() ? libre : null, estado: s.peor.length || s.flojo.length ? (ok.length ? "cambiar" : "vigilar") : "mejorable" });
    });
  });
  return out;
}
// Solapamiento de dos fondos, de 0 a 1: categoría, región y sector principales, comportamiento año a año y volatilidad.
// No compara posiciones: la hoja no las trae.
function solape(a, b) {
  const top = (x, y) => (x && y ? (x[0] === y[0] ? 1 - Math.min(1, Math.abs(x[1] - y[1]) / 60) : 0) : null);
  const mismo = a.c === b.c, c = mismo ? 1 : bloque(a) === bloque(b) ? 0.55 : 0, rg = top(a.reg, b.reg), sc = top(a.sec, b.sec);
  const xs = [], ys = [], sa = (b.y0 || 0) - (a.y0 || 0); // alinea los años si uno ya tiene el año nuevo
  for (let i = 0; i < 9; i++) { const u = en(a.ann, i - Math.min(0, sa)), v = en(b.ann, i + Math.max(0, sa)); if (u !== null && v !== null) { xs.push(u); ys.push(v); } }
  let bh = 0.55, r = null;
  if (xs.length >= 4) {
    const n = xs.length, mx = xs.reduce((s, v) => s + v, 0) / n, my = ys.reduce((s, v) => s + v, 0) / n;
    let p = 0, q = 0, w = 0, d = 0; for (let i = 0; i < n; i++) { p += (xs[i] - mx) * (ys[i] - my); q += (xs[i] - mx) ** 2; w += (ys[i] - my) ** 2; d += Math.abs(xs[i] - ys[i]) / n; }
    r = q && w ? p / Math.sqrt(q * w) : 0;
    bh = 0.6 * Math.max(0, (r - 0.5) / 0.5) + 0.4 * Math.max(0, 1 - d / (a.t === "rf" ? 5 : 12));
  }
  const va = en(a.vol, 1), vb = en(b.vol, 1), vo = va !== null && vb !== null ? Math.max(0, 1 - Math.abs(va - vb) / Math.max(va, vb, 0.01) * 2) : 0.5;
  const P = [[c, 0.3], [rg, 0.18], [sc, 0.12], [bh, 0.3], [vo, 0.1]].filter((x) => x[0] !== null), W = P.reduce((s, x) => s + x[1], 0);
  const mx = Math.abs(((a.mix || [])[0] || 0) - ((b.mix || [])[0] || 0)) / 100;
  return { v: P.reduce((s, x) => s + x[0] * x[1], 0) / W * (1 - Math.min(1, mx)), mismo, r, n: xs.length, rg, sc };
}
window.REVISION = { solape, num, pc, RFB, bloque, notas, ficha, fichas, reglas, diasDesde, comparar, conCambio, foto, senales, revisar };
})();
