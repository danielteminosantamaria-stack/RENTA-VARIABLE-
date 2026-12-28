// Score de cada fondo: la fórmula del score de la hoja más el alpha y la caída máxima. Se calcula al abrir la web con los
// datos de data.js y etfdata.js, así que se actualiza solo. Lo usan Construir cartera, la ficha del fondo, el comparador y las tablas.
//   Score de un plazo = 0,65 × rentabilidad anualizada (%) / 10 + 0,35 × Sharpe           (la fórmula de la hoja)
//                     + 0,20 × alpha a 3 años / 10 − 0,20 × caída máxima del plazo (%) / 10  (lo añadido)
//   Total, igual que en la hoja: con 5 años de historia, (10% del de 1 año + 50% del de 3 + 40% del de 5) × 1,15;
//   con 3 años, 15% del de 1 año + 85% del de 3; con solo 1 año, el 60% del de 1 año.
//   La hoja solo trae el alpha a 3 años: se usa el mismo en todos los plazos y, si falta, cuenta 0.
//   Comparación: diferencia con la mediana del score de su categoría (fondos de la web, sin ETF). Si hay menos de 3 fondos
//   de su categoría se compara con su grupo; los mixtos, con renta variable y renta fija según su reparto.
(function (w) {
  var P = { ret: 0.65, sharpe: 0.35, alpha: 0.2, dd: 0.2 };
  var GN = { corto: "renta fija a corto plazo", corp: "renta fija", usa: "renta variable de Estados Unidos", eur: "renta variable europea", glob: "renta variable global", em: "emergentes y Asia", sec: "renta variable sectorial" };
  var Y = ["y1", "y3", "y5"];
  function num(x) { return typeof x === "number" && isFinite(x) ? x : null; }
  function en(a, i) { return a ? num(a[i]) : null; }
  function med(a) { a = a.slice().sort(function (x, y) { return x - y; }); var n = a.length; return n ? (n % 2 ? a[(n - 1) / 2] : (a[n / 2 - 1] + a[n / 2]) / 2) : null; }
  function grupo(f) {
    var c = f.c || "", n = f.full || f.n || "";
    if (/Mixtos/.test(c)) return "mix";
    if (f.t === "rf" || /Bond|RF /.test(c)) return /Corto Plazo|Monetario|Short Term/.test(c) ? "corto" : "corp";
    if (/Emergente|Asia|Japón/.test(c) || /\bJapan\b|\bJapón\b/.test(n)) return "em";
    if (/USA/.test(c) || /S&P 500|NASDAQ/i.test(n)) return "usa";
    if (/Sector|Temáticas/.test(c)) return "sec";
    if (/Europa|Zona Euro/.test(c)) return "eur";
    return "glob";
  }
  function esRf(g) { return g === "corto" || g === "corp"; }
  function score(f) {
    var al = num(f.alpha), H = Y.map(function (y, i) {
      var r = f.ret ? num(f.ret[y]) : null, s = en(f.sharpe, i), d = en(f.dd, i);
      if (r === null || s === null) return null;
      return { r: r, s: s, d: d, t: P.ret * r / 10 + P.sharpe * s + P.alpha * (al || 0) / 10 - P.dd * Math.abs(d || 0) / 10 };
    });
    if (!H[0]) return null; // sin un año de datos no hay score
    var y = H[1] && H[2] ? 5 : H[1] ? 3 : 1, W = y === 5 ? [0.1, 0.5, 0.4] : y === 3 ? [0.15, 0.85] : [1];
    if (y < 5) H[2] = null; if (y < 3) H[1] = null;
    return { n: W.reduce(function (s, x, i) { return s + x * H[i].t; }, 0) * (y === 5 ? 1.15 : y === 3 ? 1 : 0.6), h: H, w: W, a: al, y: y };
  }
  // F: productos a puntuar; B: fondos con los que se compara. Devuelve por ISIN
  // { n: score, h: datos y score de cada plazo, w: pesos, a: alpha, y: años, m: mediana de su categoría, pos y de: puesto, con: con quién se compara }
  w.SCORE = function (F, B) {
    var out = {}, g = {}, S = {};
    B.concat(F).forEach(function (f) { g[f.id] = grupo(f); S[f.id] = score(f); });
    function vals(L) { return L.map(function (x) { return S[x.id]; }).filter(Boolean).map(function (x) { return x.n; }); }
    var RV = vals(B.filter(function (f) { return g[f.id] !== "mix" && !esRf(g[f.id]); })), RF = vals(B.filter(function (f) { return esRf(g[f.id]); }));
    F.forEach(function (f) {
      var o = S[f.id]; if (!o) return;
      if (g[f.id] === "mix") {
        var e = en(f.mix, 0) === null ? 0.5 : Math.max(0, Math.min(100, f.mix[0])) / 100, a = med(RV), b = med(RF);
        o.m = a === null || b === null ? null : e * a + (1 - e) * b; o.con = "renta variable y renta fija según su reparto";
      } else {
        var cat = f.c && !/Otros/.test(f.c) ? B.filter(function (x) { return x.c === f.c; }) : [], L = cat.length >= 3 ? cat : B.filter(function (x) { return g[x.id] === g[f.id]; }), V = vals(L);
        o.m = med(V); o.con = cat.length >= 3 ? f.c : GN[g[f.id]];
        o.pos = V.filter(function (x) { return x > o.n; }).length + 1; o.de = V.length + (L.indexOf(f) === -1 ? 1 : 0);
      }
      out[f.id] = o;
    });
    return out;
  };
  w.SCORE.P = P;
})(typeof window !== "undefined" ? window : globalThis);
