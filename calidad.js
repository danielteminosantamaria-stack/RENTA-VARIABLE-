// Nota de calidad de cada fondo (0 a 100, 50 = como los de su categoría). Se calcula al abrir la web con los datos de
// data.js y etfdata.js, así que se actualiza sola. La usan Construir cartera, la ficha del fondo, el comparador y las tablas.
//   Pesos: rentabilidad 25, Sharpe 20, caída máxima 20, alpha 15, estrellas Morningstar 20 (comparan con toda la categoría).
//   Rentabilidad, Sharpe y caída: 50 puntos si iguala la mediana de su categoría, y suma o resta según ESC por cada punto de diferencia.
//   Si en la web hay menos de 3 fondos (sin contar ETF) de su categoría se compara con su grupo; los mixtos, con renta variable y renta fija según su reparto.
//   Alpha: 50 puntos si es 0. Estrellas: 0, 25, 50, 75 o 100. Dato que falta: 50.
//   Plazos: 10% a 1 año, 50% a 3 y 40% a 5; con 3 años de historia, 15% y 85%; con uno, solo ese.
//   Con poca historia la nota se acerca a 50: cuenta el 90% con 3 años y el 60% con 1.
(function (w) {
  var PESO = [25, 20, 20, 15, 20], NOM = ["Rentabilidad", "Sharpe", "Caída máxima", "Alpha 3 años", "Estrellas Morningstar"];
  var ESC = { rv: [5, 100, 5, 5], mix: [10, 100, 10, 7], rf: [20, 100, 20, 10] }; // puntos por cada 1% de rentabilidad, 1 de Sharpe, 1% de caída y 1 de alpha
  var GN = { corto: "renta fija a corto plazo", corp: "renta fija", usa: "renta variable de Estados Unidos", eur: "renta variable europea", glob: "renta variable global", em: "emergentes y Asia", sec: "renta variable sectorial y temática" };
  var Y = ["y1", "y3", "y5"];
  function num(x) { return typeof x === "number" && isFinite(x) ? x : null; }
  function lim(x) { return Math.max(0, Math.min(100, x)); }
  function en(a, i) { return a ? num(a[i]) : null; }
  function med(a) { a = a.filter(function (x) { return x !== null; }).sort(function (x, y) { return x - y; }); var n = a.length; return n ? (n % 2 ? a[(n - 1) / 2] : (a[n / 2 - 1] + a[n / 2]) / 2) : null; }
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
  // F: fondos a puntuar; B: fondos con los que se compara (sin ETF, como la mediana de la ficha). Devuelve por ISIN { n: nota, p: puntos de cada parte, v y r: dato y referencia a 3 años (o al plazo que haya), y: años, con: con quién se compara }
  w.CALIDAD = function (F, B) {
    var g = {}, out = {};
    F.concat(B).forEach(function (f) { g[f.id] = grupo(f); });
    var RV = B.filter(function (f) { return g[f.id] !== "mix" && !esRf(g[f.id]); }), RF = B.filter(function (f) { return esRf(g[f.id]); });
    F.forEach(function (f) {
      var k = g[f.id], mix = k === "mix", eq = mix ? lim(en(f.mix, 0) === null ? 50 : f.mix[0]) / 100 : 0, E = ESC[mix ? "mix" : esRf(k) ? "rf" : "rv"];
      var cat = f.c && !/Otros/.test(f.c) ? B.filter(function (x) { return x.c === f.c; }) : [], L = cat.length >= 3 ? cat : B.filter(function (x) { return g[x.id] === k; });
      function ref(fn) {
        if (!mix) return med(L.map(fn));
        var a = med(RV.map(fn)), b = med(RF.map(fn)); return a === null || b === null ? null : eq * a + (1 - eq) * b;
      }
      var H = [0, 1, 2].map(function (i) {
        var fs = [function (x) { return x.ret ? num(x.ret[Y[i]]) : null; }, function (x) { return en(x.sharpe, i); }, function (x) { return en(x.dd, i); }];
        var v = fs.map(function (fn) { return fn(f); }), r = fs.map(ref);
        if (v.indexOf(null) !== -1 || r.indexOf(null) !== -1) return null;
        return { v: v, r: r, p: v.map(function (x, j) { return lim(50 + E[j] * (x - r[j])); }) };
      });
      if (!H[0]) return; // sin un año de datos no hay nota
      var anos = H[1] && H[2] ? 5 : H[1] ? 3 : 1, W = anos === 5 ? [0.1, 0.5, 0.4] : anos === 3 ? [0.15, 0.85, 0] : [1, 0, 0], D = H[1] || H[0];
      var p = [0, 1, 2].map(function (j) { return W.reduce(function (s, x, i) { return s + (x ? x * H[i].p[j] : 0); }, 0); });
      var al = num(f.alpha), st = num(f.stars) || null;
      p.push(al === null ? 50 : lim(50 + E[3] * al), st ? (st - 1) * 25 : 50);
      var bruta = p.reduce(function (s, x, i) { return s + x * PESO[i]; }, 0) / 100;
      out[f.id] = {
        n: 50 + (bruta - 50) * (anos === 5 ? 1 : anos === 3 ? 0.9 : 0.6), p: p, v: D.v.concat([al, st]), r: D.r.concat([0, null]), y: anos,
        con: mix ? "renta variable y renta fija según su reparto" : L.length + " fondos de " + (cat.length >= 3 ? f.c : GN[k])
      };
    });
    return out;
  };
  w.CALIDAD.PESO = PESO; w.CALIDAD.NOM = NOM;
})(typeof window !== "undefined" ? window : globalThis);
