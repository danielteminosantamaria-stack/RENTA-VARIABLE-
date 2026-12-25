/* Avisos de amplitud: entradas buenas activas, divergencias entre precio y amplitud y avisos de riesgo.
   Lo usan la web (Estudio) y la herramienta tools/avisos.js que ejecuta la tarea programada. */
(function (root, factory) {
  if (typeof module === "object" && module.exports) module.exports = factory(); else root.AVISOS = factory();
})(typeof self !== "undefined" ? self : this, function () {
  var VENT = 120, ALTO = 0.98, BAJO = 0.02, T_BAJISTA = 0.5, T_ALCISTA = 0.3;
  var NOM = { ad: "la línea avance/descenso", rasi: "el RASI", p200: "el % de valores sobre su media de 200", nhl: "máximos menos mínimos de 52 semanas", adn: "el ADn" };
  var KEYS = { nyse: ["ad", "rasi", "p200", "nhl", "adn"], nasdaq: ["ad", "rasi", "nhl", "adn"] };

  function lastVal(arr, i, back) { for (var k = i; k >= Math.max(0, i - (back === undefined ? 5 : back)); k--) { var v = arr[k]; if (v !== null && v !== undefined && !isNaN(v)) return v; } return null; }
  function ema(x, span) { var a = 2 / (span + 1), o = [], e = null; for (var i = 0; i < x.length; i++) { var v = x[i]; if (v === null || v === undefined) { o.push(e); continue; } e = e === null ? v : a * v + (1 - a) * e; o.push(e); } return o; }
  // series por indicador de un mercado
  function series(D, mk) {
    var c = function (k) { return D.cols.indexOf(k); }, S = {}, n = D.rows.length;
    var get = function (k) { var j = c(k); return D.rows.map(function (r) { return j < 0 ? null : r[j]; }); };
    S.f = get("f"); S.idx = get(mk === "nasdaq" ? "idx" : "nyse"); S.ad = get("ad"); S.adn = get("adn");
    var mx = get("nmax"), mn = get("nmin"); S.nhl = mx.map(function (v, i) { return v === null || mn[i] === null ? null : v - mn[i]; });
    S.p50 = get("p50"); S.p200 = get("p200"); S.rasi_nyse = get("rasi"); S.vol = get("vol");
    S.wma = get("wma"); S.nmax = mx; S.nmin = mn; S.sum = get("sum"); S.mcos = get("mcos");
    if (mk === "nasdaq") {
      var su = get("suben"), ba = get("bajan"), rana = su.map(function (a, i) { var b = ba[i]; if (a === null || b === null) return null; return a + b === 0 ? 0 : (a - b) / (a + b) * 1000; });
      var m = ema(rana, 19), l = ema(rana, 39), cum = 0; S.rasi = m.map(function (v, i) { if (v === null || l[i] === null) return null; cum += v - l[i]; return cum; });
    } else S.rasi = S.rasi_nyse;
    S.n = n; return S;
  }
  // posición (0 a 1) del valor dentro de su rango de las últimas VENT sesiones
  function pos(arr, i) {
    if (i < VENT - 1) return null; var cur = arr[i]; if (cur === null || cur === undefined) return null;
    var lo = Infinity, hi = -Infinity;
    for (var k = i - VENT + 1; k <= i; k++) { var v = arr[k]; if (v === null || v === undefined) continue; if (v < lo) lo = v; if (v > hi) hi = v; }
    return hi > lo ? (cur - lo) / (hi - lo) : null;
  }
  function divergencias(S, mk, i) {
    var out = [], pi = pos(S.idx, i); if (pi === null) return { idxpos: null, lista: out };
    KEYS[mk].forEach(function (k) {
      var p = pos(S[k], i); if (p === null) return;
      if (pi >= ALTO && p <= T_BAJISTA) out.push({ tipo: "bajista", ind: k, pos: p });
      if (pi <= BAJO && p >= T_ALCISTA) out.push({ tipo: "alcista", ind: k, pos: p });
    });
    return { idxpos: pi, lista: out };
  }
  function entradas(S, E, mk, i) {
    if (mk !== "nyse" || !E || !E.entradas) return [];
    return E.entradas.map(function (r) {
      var on = true, hay = true;
      r.sp.forEach(function (c) { var v = lastVal(S[c[0] === "rasi" ? "rasi" : c[0]], i); if (v === null) { hay = false; return; } if (!(c[1] === "<" ? v < c[2] : v > c[2])) on = false; });
      return { s: r.s, t: r.t, on: hay && on };
    });
  }
  function riesgo(S, mk, i) {
    if (i < 199) return null;
    var g = function (k) { return lastVal(S[k], i); }, lt = function (a, b) { return a === null || b === null ? null : a < b; };
    var m = 0; for (var k = i - 199; k <= i; k++) m += S.idx[k]; m /= 200;
    var it = [lt(g("ad"), g("wma")), lt(g("nmax"), g("nmin"))];
    if (mk !== "nasdaq") it.push(lt(g("p200"), 50));
    it.push(S.idx[i] < m);
    if (mk === "nasdaq") it.push(lt(g("adn"), 50)); else { it.push(lt(g("rasi_nyse"), 0)); it.push(lt(g("p50"), 50)); }
    var n = it.filter(function (x) { return x === true; }).length, tot = it.filter(function (x) { return x !== null; }).length;
    return { n: n, tot: tot, nivel: n >= 4 ? "Riesgo elevado" : n === 3 ? "Atención" : "Normal" };
  }
  function indiceAnterior(S, fechaAntes, i) {
    if (fechaAntes) { for (var k = i; k >= 0; k--) if (S.f[k] === fechaAntes) return k; if (S.f[0] > fechaAntes) return 0; }
    return Math.max(0, i - 1);
  }
  var fmt = function (v, d) { return v === null || v === undefined ? "–" : v.toFixed(d || 0).replace(".", ","); };
  // Un aviso es nuevo si no estaba activo en ninguna de las DEB sesiones hasta la publicación anterior (así no se repite cuando un indicador oscila en el umbral)
  var DEB = 20;
  function nuevoAviso(activoEn, ip) { for (var j = Math.max(0, ip - DEB + 1); j <= ip; j++) if (activoEn(j)) return false; return true; }
  // datos: {nyse: {cols, rows}, nasdaq: {cols, rows}}; E: ESTUDIO; antes: {nyse: fecha, nasdaq: fecha} de la publicación anterior (opcional)
  function calc(datos, E, antes) {
    var res = { mercados: {}, entradas: [], divergencias: [], notificar: [] };
    ["nyse", "nasdaq"].forEach(function (mk) {
      var D = datos[mk]; if (!D || !D.rows || !D.rows.length) return;
      var S = series(D, mk), i = S.n - 1, ip = indiceAnterior(S, antes && antes[mk], i), nom = mk === "nasdaq" ? "NASDAQ" : "NYSE";
      var d1 = divergencias(S, mk, i), r1 = riesgo(S, mk, i), r0 = riesgo(S, mk, ip);
      res.mercados[mk] = { nombre: nom, fecha: S.f[i], antes: S.f[ip], idxpos: d1.idxpos, riesgo: r1, riesgoAntes: r0 };
      ["bajista", "alcista"].forEach(function (tipo) {
        var act = d1.lista.filter(function (d) { return d.tipo === tipo; }); if (!act.length) return;
        var nueva = nuevoAviso(function (j) { return divergencias(S, mk, j).lista.some(function (x) { return x.tipo === tipo; }); }, ip);
        act.forEach(function (d) {
          d.mk = mk; d.nueva = nueva; d.idxpos = d1.idxpos; d.texto = tipo === "bajista"
            ? nom + ": el índice está en máximos de 6 meses, pero " + NOM[d.ind] + " está en el " + fmt(d.pos * 100) + "% de su rango de 6 meses (no confirma la subida)"
            : nom + ": el índice está en mínimos de 6 meses, pero " + NOM[d.ind] + " está en el " + fmt(d.pos * 100) + "% de su rango de 6 meses (no confirma la caída)";
          res.divergencias.push(d);
        });
        if (nueva) res.notificar.push("Divergencia " + tipo + " nueva. " + act.map(function (d) { return d.texto; }).join(". ") + ".");
      });
      var en = entradas(S, E, mk, i);
      en.forEach(function (e, j) {
        e.mk = mk; e.nivel = e.t === "ok" ? "Mejor" : "Aceptable";
        e.nueva = e.on && nuevoAviso(function (q) { var x = entradas(S, E, mk, q)[j]; return x && x.on; }, ip);
        res.entradas.push(e);
        if (e.nueva) res.notificar.push("Entrada " + e.nivel + " nueva en el " + nom + ": " + e.s + ". Entrar siempre por tramos.");
      });
      if (r1 && r1.n >= 4 && nuevoAviso(function (q) { var x = riesgo(S, mk, q); return x && x.n >= 4; }, ip)) res.notificar.push("Riesgo elevado en el " + nom + ": " + r1.n + " de " + r1.tot + " avisos de deterioro (antes " + (r0 ? r0.n : "–") + ").");
    });
    return res;
  }
  return { calc: calc, VENT: VENT };
});
