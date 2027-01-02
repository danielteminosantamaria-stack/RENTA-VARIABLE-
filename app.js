(function () {
  "use strict";

  var DATA = window.DATA || { funds: [], meta: {} };
  var FUNDS = DATA.funds;
  (function () { var O = window.OVERRIDES || {}; FUNDS.forEach(function (f) { var o = O[f.id]; if (o) for (var k in o) f[k] = o[k]; }); })();
  var META = DATA.meta || {};
  var GSTOP = { asset: 1, management: 1, investment: 1, investments: 1, capital: 1, fund: 1, funds: 1, group: 1, partners: 1, global: 1, de: 1, la: 1, del: 1, and: 1, gi: 1, am: 1, sicav: 1 };
  // Nombre corto en toda la web (f.n); el oficial completo queda en f.full (ficha, correos, PDF y búsqueda).
  // Quita clase, divisa y palabras de relleno, sin tocar "Renta 4" ni "500", y pone delante la gestora si no aparece
  function shortName(f) {
    var t = String(f.n).replace(/\(.*?\)/g, " ").replace(/€/g, " ").replace(/\s[-–]\s/g, " ").replace(/\b(Class|Clase)\s+\w+\b/g, " ").replace(/\b(B&H|GIS|Invest II)\b/g, " ").replace(/[®™]/g, "").replace(/\bGlobal X\b/g, "GlobalXQ").replace(/\b(Small|Mid|Micro|Large)-Cap\b/g, "$1CapQ").replace(/S&P/g, "SnPQ").replace(/Investment Grade/g, "InvGradeQ").replace(/U\.S\.\s?/g, "US ")
      .replace(/\b(Fund|Fondo|UCITS|ETF|ICAV|ACC|Acc|acc|accumulating|Accumulating|Accumulation|Capitalisation|Ac|Index|Stock|Investor|Active|Other|Currency|Snap|Assets|Shares|Share|Hedged|Hdg|EUR|USD|EU|FI|FIL|SICAV|Investment|Funds|Portfolio|Inc|Dis|Dist|Cap|LC|IC|NC|ND|AH|DB|DE|Select|[A-Z]\d|R|A|B|C|D|E|F|H|I|L|N|P|Z|X|T)\b(?!&|')/g, " ")
      .replace(/GlobalXQ/g, "Global X").replace(/(Small|Mid|Micro|Large)CapQ/g, "$1 Cap").replace(/SnPQ/g, "S&P").replace(/InvGradeQ/g, "Investment Grade").replace(/\bTecnologia\b/g, "Tecnología").replace(/\s+/g, " ").replace(/^[\s\-–&]+|[\s\-–&]+$/g, "");
    if (!t) return String(f.n);
    if (!gInName({ n: t, g: f.g })) t = String(f.g || "").replace(/\s+(AM|IM|Group|Threadneedle)$/, "") + " " + t;
    return (f.t === "etf" && /Hedged|Hdg/.test(f.n) ? t + " (cubierto)" : t).trim();
  }
  var ETFF = (window.DATAETF && window.DATAETF.funds) || [];
  // Año de la primera columna anual de la hoja. Cuando un fondo ya tiene VL del año siguiente (en enero), el año nuevo se añade delante
  var ANN_H = +(/(\d{4})$/.exec(String(META.annDate || "")) || [0, new Date().getFullYear()])[1];
  function annFix(f) {
    f.full = f.n; f.n = shortName(f);
    f.y0 = +(/(\d{4})$/.exec(String(f.nd || "")) || [0, ANN_H])[1];
    if (!f.ann || !f.ann.length || !f.ret || f.ret.ytd === null || !isFinite(f.ret.ytd)) { f.y0 = ANN_H; return; }
    if (f.y0 > ANN_H) f.ann = [f.ret.ytd].concat(f.ann); else { f.y0 = ANN_H; f.ann[0] = f.ret.ytd; }
  }
  (function () { var O = window.OVERRIDES || {}; ETFF.forEach(function (f) { var o = O[f.id]; if (o) for (var k in o) f[k] = o[k]; annFix(f); }); META.etf = (window.DATAETF && window.DATAETF.meta && window.DATAETF.meta.etf) || ""; })();
  // el año en curso de los gráficos usa la rentabilidad diaria (la misma que la ficha), no el cierre del mes anterior
  (function () {
    var key = "", last = "";
    FUNDS.forEach(function (f) {
      annFix(f);
      var k = String(f.nd || "").split("/").reverse().join("");
      if (k > key) { key = k; last = f.nd; }
    });
    if (last) META.annDate = last;
    // las fechas "Datos a" de la web son siempre la fecha del VL (la mas reciente de cada grupo), no la hora de la descarga
    var L = { rv: ["", ""], rf: ["", ""], ucits: ["", ""], usa: ["", ""] };
    FUNDS.concat(typeof ETFF !== "undefined" ? ETFF : []).forEach(function (f) {
      var t = L[pg(f)]; if (!t) return;
      var k = String(f.nd || "").split("/").reverse().join("");
      if (k > t[0]) { t[0] = k; t[1] = f.nd; }
    });
    ["rv", "rf", "ucits", "usa"].forEach(function (t) { if (L[t][1]) META[t] = L[t][1]; });
  })();
  var app = document.getElementById("app");

  // Clave de página de cada producto: los ETF se separan en dos hojas, ETF Ucits y ETF Pro
  function pg(f) { return f.t === "etf" ? f.m || "ucits" : f.t; }
  function tipoTxt(f) { return f.t === "etf" ? CATS[pg(f)].title : f.t === "rf" ? "Renta fija" : "Renta variable"; }
  var CATS = {
    ucits: { title: "ETF Ucits", card: "ETF Ucits", top: "ETF Ucits" },
    usa: { title: "ETF Pro", card: "ETF Pro", top: "ETF Pro" },
    rf: { title: "Renta fija", card: "Renta fija", top: "Renta fija" },
    rv: { title: "Renta variable", card: "Renta variable", top: "Renta variable" },
    etf: { title: "ETF", card: "ETF", top: "ETF" }
  };

  // ---------- utilidades ----------
  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function norm(s) {
    return String(s || "").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");
  }
  function isNum(v) { return typeof v === "number" && isFinite(v); }
  function nf(v, d) {
    return v.toLocaleString("es-ES", { minimumFractionDigits: d, maximumFractionDigits: d, useGrouping: "always" });
  }
  function pct(v, signed, d) {
    if (!isNum(v)) return "–";
    d = d == null ? 2 : d;
    var s = nf(Math.abs(v), d);
    if (v < 0) return "-" + s + "%";
    return (signed ? "+" : "") + s + "%";
  }
  function dec(v, d) { return isNum(v) ? nf(v, d == null ? 2 : d) : "–"; }
  function cls(v) { return !isNum(v) ? "muted" : v < 0 ? "neg" : v > 0 ? "pos" : ""; }
  function ret(v, d) { return '<span class="num ' + cls(v) + '">' + pct(v, true, d) + "</span>"; }
  function safeUrl(u) { return /^https:\/\//i.test(u || "") ? u : null; }
  function byId(id) { for (var i = 0; i < FUNDS.length; i++) if (FUNDS[i].id === id) return FUNDS[i]; for (var j = 0; j < ETFF.length; j++) if (ETFF[j].id === id) return ETFF[j]; return null; }
  function ofType(t) { return t === "etf" ? ETFF : t === "ucits" || t === "usa" ? ETFF.filter(function (f) { return pg(f) === t; }) : FUNDS.filter(function (f) { return f.t === t; }); }
  function initials(g) {
    var w = g.replace(/[^A-Za-zÀ-ÿ0-9& ]/g, "").split(/\s+/).filter(Boolean);
    if (w.length === 1) return w[0].slice(0, 2).toUpperCase();
    return (w[0][0] + w[1][0]).toUpperCase();
  }
  function logoSrc(g) {
    var L = window.LOGOS || {}, D = window.LOGODOM || {};
    return L[g] ? "logos/" + L[g] : D[g] ? "https://www.google.com/s2/favicons?sz=256&domain=" + encodeURIComponent(D[g]) : null;
  }
  function logoOrInit(g) {
    var L = window.LOGOS || {}, D = window.LOGODOM || {}, src = L[g] ? "logos/" + L[g] : D[g] ? "https://www.google.com/s2/favicons?sz=256&domain=" + encodeURIComponent(D[g]) : null;
    return src ? '<img src="' + esc(src) + '" alt="" loading="lazy" referrerpolicy="no-referrer" onerror="this.parentNode.textContent=\'' + esc(initials(g)) + '\'">' : esc(initials(g));
  }
  function segG(c, a0, a1) { // tramo de gráfico circular en color liso, igual que su leyenda
    return c + " " + a0.toFixed(2) + "% " + a1.toFixed(2) + "%";
  }
  function fLogo(g, now) { // icono de la gestora; now = cargar ya (PDF)
    return '<span class="flogo">' + (now ? logoOrInit(g).replace(' loading="lazy"', "") : logoOrInit(g)) + "</span>";
  }
  function vlTag(f) { var d = String(f.nd || ""); return d ? ' · <span class="vl" title="Fecha del valor liquidativo: ' + esc(d) + '">VL ' + esc(d.slice(0, 5)) + "</span>" : ""; }
  function icon() {
    return '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>';
  }
  function footer(t, d) {
    var date = d || (t && META[t]) || META.rf || META.rv || "";
    return (window.NEWSLETTER && window.NEWSLETTER.mini ? window.NEWSLETTER.mini() : "") + '<footer class="foot"><span>Datos a ' + esc(date) + '</span>' +
      '<span>Información orientativa. Las rentabilidades pasadas no garantizan resultados futuros.</span><a class="fdat" href="#/datos">Estado de los datos</a></footer>';
  }
  function matches(f, q) {
    var n = norm(q);
    if (!n) return true;
    return norm(f.n + " " + f.full + " " + f.id + " " + f.g + " " + f.c).indexOf(n) !== -1;
  }
  function setTitle(t) { document.title = t ? t + " · Gestión de carteras" : "Gestión de carteras"; }

  // ---------- inicio ----------
  // Foto semanal fija: se calcula con el valor liquidativo del último viernes y no cambia hasta el siguiente
  function dmy(s) { var m = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(s || ""); return m ? new Date(+m[3], +m[2] - 1, +m[1]) : null; }
  function monOf(d) { var x = new Date(d.getFullYear(), d.getMonth(), d.getDate()); x.setDate(x.getDate() - ((x.getDay() + 6) % 7)); return x.getTime(); }
  function wkSnap(t) { // sin tipo o con rv y rf, la de los fondos; con ucits o usa, la de esos ETF
    var W = (window.WEEKLY && window.WEEKLY.f) || {}, bw = 0, bs = "", bd = null;
    if (t === "ucits" || t === "usa") { var X = (window.WEEKLYETF && window.WEEKLYETF.f) || {}; W = {}; ofType(t).forEach(function (f) { if (X[f.id]) W[f.id] = X[f.id]; }); }
    Object.keys(W).forEach(function (k) { var d = dmy(W[k].d); if (d && monOf(d) > bw) bw = monOf(d); });
    Object.keys(W).forEach(function (k) { var d = dmy(W[k].d); if (d && monOf(d) === bw && (!bd || d > bd)) { bd = d; bs = W[k].d; } });
    return { f: W, d: bs, w: bw };
  }
  function wkRows(t, key) {
    var S = wkSnap(t);
    return ofType(t).filter(function (f) { var e = S.f[f.id], d = e && dmy(e.d); return d && monOf(d) === S.w && isNum(e[key]); }).map(function (f) { return { f: f, v: S.f[f.id][key] }; });
  }
  function wkNote() {
    return '<details class="how wknote"><summary>Cómo se calculan estos datos</summary><p>Cada bloque usa la misma fecha de valor liquidativo para todos sus fondos o ETF, la que indica su título. La rentabilidad de la semana cubre los 7 días naturales hasta ese valor liquidativo y la del año es la acumulada desde el 1 de enero.</p></details>';
  }
  function topFive(t) {
    return wkRows(t, "ytd").sort(function (a, b) { return b.v - a.v; }).slice(0, 5);
  }
  function topList(t) {
    return '<div><p class="label">Top 5 en el año · ' + esc(CATS[t].top) + ' · VL a ' + esc(wkSnap(t).d) + '</p><div class="list">' +
      topFive(t).map(function (x) {
        var f = x.f;
        return '<a href="#/fondo/' + encodeURIComponent(f.id) + '"><span class="tln">' + fLogo(f.g) + '<em>' + esc(f.n) + '</em></span>' + ret(x.v) + "</a>";
      }).join("") + "</div></div>";
  }
  var ICONS = {
    chart: '<path d="M3 3v18h18"/><path d="M7 15l4-4 3 3 5-6"/>', trend: '<path d="M3 17l6-6 4 4 8-8"/><path d="M15 7h6v6"/>',
    grid: '<rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/>',
    pie: '<path d="M12 3a9 9 0 1 0 9 9h-9z"/><path d="M15 3.5A9 9 0 0 1 20.5 9H15z"/>',
    brief: '<rect x="3" y="7" width="18" height="13" rx="2"/><path d="M9 7V5a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2M3 13h18M11 13v2h2v-2"/>',
    swap: '<path d="M4 8h14l-3-3M20 16H6l3 3"/><path d="M4 12h16" opacity=".35"/>',
    xray: '<path d="M4 8V5a1 1 0 0 1 1-1h3M16 4h3a1 1 0 0 1 1 1v3M20 16v3a1 1 0 0 1-1 1h-3M8 20H5a1 1 0 0 1-1-1v-3"/><path d="M8 15v-3M12 15V9M16 15v-5"/>',
    scan: '<path d="M4 8V5a1 1 0 0 1 1-1h3M16 4h3a1 1 0 0 1 1 1v3M20 16v3a1 1 0 0 1-1 1h-3M8 20H5a1 1 0 0 1-1-1v-3"/><path d="M8 12h8"/>',
    build: '<path d="M12 3v18M3 12h18"/><circle cx="12" cy="12" r="8"/>', compare: '<path d="M8 3v18M16 3v18"/><path d="M3 8h5M16 16h5"/>',
    folder: '<path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>', star: '<path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z"/>',
    bolt: '<path d="M13 2L4 14h7l-1 8 9-12h-7z"/>', alert: '<path d="M12 3l10 18H2z"/><path d="M12 10v5M12 18h.01"/>',
    doc: '<path d="M6 3h9l4 4v14H6z"/><path d="M9 12h7M9 16h7"/>', cal: '<rect x="3" y="5" width="18" height="16" rx="1"/><path d="M3 10h18M8 3v4M16 3v4"/>'
  };
  function tile(href, ic, small, title, count) {
    var TC = { chart: "#0a0a0a", trend: "#111114", pie: "#111114", swap: "#9a949e", brief: "#111114", bolt: "#b7791f", alert: "#b7791f", doc: "#5b6b7b" };
    return '<a class="tile" style="--c:' + (TC[ic] || "#851a2e") + '" href="' + href + '"><span class="ico"><svg width="26" height="26" viewBox="0 0 24 24" fill="rgba(255,255,255,.3)" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + ICONS[ic] + '</svg></span>' +
      '<span class="tt">' + (small ? "<small>" + esc(small) + "</small>" : "") + "<b>" + esc(title) + '</b></span><span class="cnt">' + esc(count) + '</span><span class="arrow" aria-hidden="true">→</span></a>';
  }
  // Gráfico de barras por año: escala común arriba y abajo, línea cero proporcional, etiquetas sin solapes
  function yearSvg(items, W, H, fs, label) {
    var vals = items.map(function (y) { return y[1]; }), mp = Math.max(0, Math.max.apply(null, vals)), mn = Math.max(0, -Math.min.apply(null, vals)),
      padT = 8, padB = fs + 16, lp = mp > 0 ? fs + 8 : 0, ln = mn > 0 ? fs + 8 : 0, plot = H - padT - padB - lp - ln, sc = plot / ((mp + mn) || 1),
      zy = padT + lp + mp * sc, slot = (W - 20) / items.length, bw = Math.min(72, slot * 0.55);
    return '<svg viewBox="0 0 ' + W + " " + H + '" width="' + W + '" height="' + H + '" style="max-width:100%;height:auto;display:block;margin:0 auto" role="img" aria-label="' + esc(label) + '"><line x1="10" x2="' + (W - 10) + '" y1="' + zy.toFixed(1) + '" y2="' + zy.toFixed(1) + '" stroke="#111114"/>' + items.map(function (y, k) {
      var v = y[1], hh = Math.max(2, Math.abs(v) * sc), cx = 10 + k * slot + slot / 2, up = v >= 0;
      return '<rect x="' + (cx - bw / 2).toFixed(1) + '" y="' + (up ? zy - hh : zy).toFixed(1) + '" width="' + bw.toFixed(1) + '" height="' + hh.toFixed(1) + '" rx="3" fill="' + (up ? "#3aa070" : "#b4b4bb") + '"/>' +
        '<text x="' + cx.toFixed(1) + '" y="' + (up ? zy - hh - 5 : zy + hh + fs + 3).toFixed(1) + '" text-anchor="middle" font-size="' + fs + '" fill="#222">' + nf(v, 1) + "%</text>" +
        '<text x="' + cx.toFixed(1) + '" y="' + (H - 6) + '" text-anchor="middle" font-size="' + fs + '" fill="#111114">' + esc(String(y[0]).replace(/ \(.*$/, "*")) + "</text>";
    }).join("") + "</svg>";
  }
  // el grafico se dibuja al ancho real de su hueco (sin escalar las letras); fixYB lo rehace al medir
  function yearBars(items, W, H, fs, label) {
    var W0 = Math.max(300, Math.min(560, W));
    return '<div class="ybw" data-yb="' + esc(JSON.stringify(items)) + '" data-fs="' + Math.max(fs, 14) + '" data-l="' + esc(label) + '">' + yearSvg(items, W0, Math.max(H, 260), Math.max(fs, 14), label) + "</div>";
  }
  function fixYB() {
    Array.prototype.forEach.call(document.querySelectorAll(".ybw"), function (d) {
      var cw = d.clientWidth; if (!cw || String(cw) === d.getAttribute("data-w")) return;
      var items; try { items = JSON.parse(d.getAttribute("data-yb")); } catch (e) { return; }
      var W = Math.max(280, Math.min(960, cw)), n = items.length, H = Math.round(Math.max(260, Math.min(380, W * 0.45)));
      d.setAttribute("data-w", String(cw)); d.innerHTML = yearSvg(items, W, H, +d.getAttribute("data-fs") || 12, d.getAttribute("data-l") || "");
    });
  }
  (function () {
    var t = 0, go = function () { if (t) return; t = requestAnimationFrame(function () { t = 0; fixYB(); }); };
    window.addEventListener("resize", go);
    try { new MutationObserver(go).observe(document.documentElement, { childList: true, subtree: true, attributes: true, attributeFilter: ["class", "hidden", "style", "open"] }); } catch (e) { /* sin observador */ }
  })();
  function heroHtml() {
    var gest = {}; FUNDS.forEach(function (f) { gest[f.g] = 1; });
    var rvs = ofType("rv").length, rfs = ofType("rf").length, wk = FUNDS.map(function (f) { return f.ret && f.ret.w1; }).filter(isNum), md = esMed(wk);
    var stat = function (n, l, c) { return '<div class="hv-s"><b' + (c ? ' class="' + c + '"' : "") + ">" + esc(String(n)) + "</b><span>" + esc(l) + "</span></div>"; };
    var dt = esLast(), ng = Object.keys(gest).length;
    return '<header class="hero vis hv2 hnew"><svg class="hdeco" viewBox="0 0 400 140" preserveAspectRatio="none" aria-hidden="true"><defs><linearGradient id="hdg" x1="0" x2="1"><stop offset="0" stop-color="#d9a0ab" stop-opacity="0"/><stop offset="1" stop-color="#851a2e" stop-opacity=".55"/></linearGradient></defs><path d="M0 120 C40 112 70 100 105 104 S170 80 210 70 280 78 315 46 370 22 400 8" fill="none" stroke="url(#hdg)" stroke-width="2.2"/><path d="M0 132 C50 126 90 120 140 118 S230 100 280 92 350 80 400 62" fill="none" stroke="#851a2e" stroke-opacity=".12" stroke-width="2"/></svg>' +
      '<div class="hv-main"><h1>Gestión de <em>carteras</em></h1><p class="lead">Rentabilidad, riesgo y ratios de los fondos y ETF en seguimiento.</p></div>' +
      "</header>";
  }
  function searchHtml() {
    return '<div class="search big">' + icon() + '<input id="q" type="search" placeholder="Buscar fondo por nombre o ISIN" autocomplete="off" aria-label="Buscar fondo"></div><div class="results" id="res"></div>';
  }
  function moversPanel(t) {
    var l = wkRows(t, "w1").sort(function (a, b) { return b.v - a.v; });
    var pick = l.slice(0, 5).concat(l.slice(5).slice(-5).reverse());
    if (!pick.length) return "";
    var mx = Math.max.apply(null, pick.map(function (x) { return Math.abs(x.v); })) || 1;
    var nb = Math.min(5, l.length);
    return '<section class="mv"><h3>' + esc(CATS[t].top) + '</h3><p class="label">5 mejores y 5 peores de la semana · VL a ' + esc(wkSnap(t).d) + ' · ' + l.length + (t === "ucits" || t === "usa" ? " ETF" : " fondos") + '</p>' + pick.map(function (x, i) {
      var f = x.f, w = Math.max(2, Math.abs(x.v) / mx * 100).toFixed(0);
      return (i === 0 ? '<p class="mvsub">Mejores</p>' : i === nb ? '<p class="mvsub mvsub2">Peores</p>' : "") + '<a class="mvrow" href="#/fondo/' + encodeURIComponent(f.id) + '" title="' + esc(f.n + " · " + f.g) + '"><span class="mvn">' + fLogo(f.g) + '<em>' + esc(f.n) + '</em></span><span class="mvbar"><i class="' + (x.v < 0 ? "neg" : "pos") + '" style="width:' + w + '%"></i></span>' + ret(x.v) + "</a>";
    }).join("") + "</section>";
  }
  // todos los fondos de un tipo por categoría (las de Construir cartera) y, dentro de cada una, de mayor a menor score (score.js)
  function scoreList(t) {
    var L = ofType(t), G = BUCKETS.map(function (b, i) {
      return { i: i, n: b.n, f: L.filter(function (f) { return bucketOf(f) === b.k; }).sort(function (a, b) { return rankScore(b) - rankScore(a); }) };
    }).filter(function (g) { return g.f.length; }), C = [[], []], H = [0, 0];
    // las categorías se reparten en dos columnas de altura parecida, sin partir ninguna
    G.slice().sort(function (a, b) { return b.f.length - a.f.length; }).forEach(function (g) { var k = H[1] < H[0] ? 1 : 0; C[k].push(g); H[k] += g.f.length + 1; });
    function cat(g) {
      return '<div class="scg"><h4><span>' + esc(g.n) + "</span><span>Score</span></h4>" + g.f.map(function (f, i) {
        return '<a class="scr" href="#/fondo/' + encodeURIComponent(f.id) + '" title="' + esc(f.n) + '"><i>' + (i + 1) + "</i>" + fLogo(f.g) + '<span class="scn"><em>' + esc(f.n) + "</em><small>" + esc(f.c || f.g) + '</small></span><span class="num">' + dec(scoDe(f)) + "</span></a>";
      }).join("") + "</div>";
    }
    return L.length ? '<section class="mv"><h3>' + esc(CATS[t].top) + '</h3><p class="label">' + L.length + ' fondos por categoría, de mayor a menor score</p><div class="sc2">' + C.map(function (c) { return "<div>" + c.sort(function (a, b) { return a.i - b.i; }).map(cat).join("") + "</div>"; }).join("") + "</div></section>" : "";
  }
  function quickHtml() {
    var q = [["#/construir", "Construir cartera"], ["#/comparar", "Comparar fondos"], ["#/carteras", "Xray de cartera"], ["#/estado", "Análisis"]];
    return '<nav class="qa" aria-label="Accesos rápidos">' + q.map(function (x) { return '<a href="' + x[0] + '">' + x[1] + ' <i aria-hidden="true">→</i></a>'; }).join("") + "</nav>";
  }
  function viewHome() {
    setTitle("");
    app.innerHTML =
      heroHtml() + searchHtml() + quickHtml() +
      '<h2 class="sec">Movimientos de la semana</h2><div class="movers">' + moversPanel("rf") + moversPanel("rv") + "</div>" +
      '<div class="tops">' + topList("rf") + topList("rv") + "</div>" + wkNote() +
      '<h2 class="sec">Score por categoría</h2><div class="scs">' + scoreList("rf") + scoreList("rv") + '</div>' + sectoresHtml(true) +
      footer("rf");
    sectoresBind();
    var q = document.getElementById("q"), res = document.getElementById("res");
    q.addEventListener("input", function () {
      var v = q.value.trim();
      if (!v) { res.innerHTML = ""; return; }
      var hits = FUNDS.concat(ETFF).filter(function (f) { return matches(f, v); }).slice(0, 8);
      res.innerHTML = hits.length
        ? '<div class="list">' + hits.map(function (f) {
          return '<a href="#/fondo/' + encodeURIComponent(f.id) + '">' + esc(f.n) +
            "<small>" + (f.t === "etf" ? tipoTxt(f) + " · " : "") + esc(f.g) + " · " + esc(f.id) + "</small></a>";
        }).join("") + "</div>"
        : '<div class="list"><div class="empty">Sin resultados</div></div>';
    });
  }

  // ---------- listado ----------
  var STORE = "cf_cols_";
  function P(k, l, g, v, o) { o = o || {}; return { k: k, l: l, g: g, v: v, u: o.u, d: o.d, sg: o.sg, txt: o.txt, only: o.only }; }
  var RET = { u: "%", sg: 1 };
  var METRICS = [
    P("tir", "TIR", "Cartera", function (f) { return f.tir; }, { u: "%", d: 2, only: "rf" }),
    P("dur", "Duración", "Cartera", function (f) { return f.dur; }, { d: 2, only: "rf" }),
    P("cal", "Calidad", "Cartera", function (f) { return f.cal; }, { txt: 1, only: "rf" }),
    P("d1", "1 día", "Rentabilidad", function (f) { return f.ret.d1; }, RET),
    P("w1", "1 semana", "Rentabilidad", function (f) { return f.ret.w1; }, RET),
    P("m1", "1 mes", "Rentabilidad", function (f) { return f.ret.m1; }, RET),
    P("m3", "3 meses", "Rentabilidad", function (f) { return f.ret.m3; }, RET),
    P("m6", "6 meses", "Rentabilidad", function (f) { return f.ret.m6; }, RET),
    P("ytd", "Año", "Rentabilidad", function (f) { return f.ret.ytd; }, RET),
    P("y1", "1 año", "Rentabilidad", function (f) { return f.ret.y1; }, RET),
    P("y3", "3 años", "Rentabilidad", function (f) { return f.ret.y3; }, RET),
    P("y5", "5 años", "Rentabilidad", function (f) { return f.ret.y5; }, RET),
    P("y10", "10 años", "Rentabilidad", function (f) { return f.ret.y10; }, RET),
    P("rmed", "Rent. media 3 años", "Rentabilidad", function (f) { return f.rmed; }, { u: "%", d: 2 }),
    P("sh1", "Sharpe 1 año", "Ratios", function (f) { return f.sharpe[0]; }),
    P("sh3", "Sharpe 3 años", "Ratios", function (f) { return f.sharpe[1]; }),
    P("sh5", "Sharpe 5 años", "Ratios", function (f) { return f.sharpe[2]; }),
    P("so1", "Sortino 1 año", "Ratios", function (f) { return f.sortino[0]; }),
    P("so3", "Sortino 3 años", "Ratios", function (f) { return f.sortino[1]; }),
    P("so5", "Sortino 5 años", "Ratios", function (f) { return f.sortino[2]; }),
    P("mar1", "MAR 1 año", "Ratios", function (f) { return f.mar[0]; }),
    P("mar3", "MAR 3 años", "Ratios", function (f) { return f.mar[1]; }),
    P("mar5", "MAR 5 años", "Ratios", function (f) { return f.mar[2]; }),
    P("alpha", "Alpha 3 años", "Ratios", function (f) { return f.alpha; }),
    P("score", "Score", "Ratios", function (f) { return scoDe(f); }),
    P("scorec", "Score vs. categoría", "Ratios", function (f) { return scoDif(f); }),
    P("beta", "Beta 3 años", "Ratios", function (f) { return f.beta; }),
    P("r2", "R² 3 años", "Ratios", function (f) { return f.r2; }, { d: 1 }),
    P("vol1", "Vol. 1 año", "Riesgo", function (f) { return f.vol[0]; }, { u: "%", d: 1 }),
    P("vol3", "Vol. 3 años", "Riesgo", function (f) { return f.vol[1]; }, { u: "%", d: 1 }),
    P("vol5", "Vol. 5 años", "Riesgo", function (f) { return f.vol[2]; }, { u: "%", d: 1 }),
    P("ddmax", "Caída máxima histórica", "Riesgo", function (f) { return f.dd[4]; }, { u: "%", d: 1 }),
    P("dd1", "Caída máxima 1 año", "Riesgo", function (f) { return f.dd[0]; }, { u: "%", d: 1 }),
    P("dd3", "Caída máxima 3 años", "Riesgo", function (f) { return f.dd[1]; }, { u: "%", d: 1 }),
    P("dd5", "Caída máxima 5 años", "Riesgo", function (f) { return f.dd[2]; }, { u: "%", d: 1 }),
    P("worst1", "Peor mes 1 año", "Riesgo", function (f) { return f.worst && f.worst[0]; }, { u: "%", d: 1 }),
    P("worst3", "Peor mes 3 años", "Riesgo", function (f) { return f.worst && f.worst[1]; }, { u: "%", d: 1 }),
    P("worst5", "Peor mes 5 años", "Riesgo", function (f) { return f.worst && f.worst[2]; }, { u: "%", d: 1 }),
    P("pos1", "Meses en positivo 1 año", "Riesgo", function (f) { return f.pos && f.pos[0]; }, { u: "%", d: 0 }),
    P("neg1", "Meses en negativo 1 año", "Riesgo", function (f) { return f.pos && isNum(f.pos[0]) ? 100 - Math.round(f.pos[0]) : null; }, { u: "%", d: 0 }),
    P("pos3", "Meses en positivo 3 años", "Riesgo", function (f) { return f.pos && f.pos[1]; }, { u: "%", d: 0 }),
    P("neg3", "Meses en negativo 3 años", "Riesgo", function (f) { return f.pos && isNum(f.pos[1]) ? 100 - Math.round(f.pos[1]) : null; }, { u: "%", d: 0 }),
    P("pos5", "Meses en positivo 5 años", "Riesgo", function (f) { return f.pos && f.pos[2]; }, { u: "%", d: 0 }),
    P("neg5", "Meses en negativo 5 años", "Riesgo", function (f) { return f.pos && isNum(f.pos[2]) ? 100 - Math.round(f.pos[2]) : null; }, { u: "%", d: 0 }),
    P("top10", "Peso top 10", "Otros", function (f) { return f.top10; }, { u: "%", d: 1 })
  ];
  var GROUPS = ["Rentabilidad", "Ratios", "Riesgo", "Distribución", "Cartera", "Otros"];
  var DEFAULTS = {
    rf: ["score", "d1", "dur", "cal", "ytd", "y1", "y3", "y5", "y10", "vol1"],
    rv: ["score", "d1", "m1", "ytd", "y3", "sh3", "mar3", "alpha", "vol3"],
    ucits: ["score", "d1", "m1", "ytd", "y3", "sh3", "mar3", "alpha", "vol3"],
    usa: ["score", "d1", "m1", "ytd", "y3", "sh3", "mar3", "alpha", "vol3"]
  };
  function metricsFor(t) { if (t === "ucits" || t === "usa") t = "rv"; return METRICS.filter(function (m) { return !m.only || m.only === t; }); }
  function metric(k) { for (var i = 0; i < METRICS.length; i++) if (METRICS[i].k === k) return METRICS[i]; return null; }
  function fmtMetric(m, v, signed) {
    if (m.txt) return esc(v || "–");
    if (m.u === "%") return pct(v, signed, m.d == null ? 1 : m.d);
    return dec(v, m.d == null ? 2 : m.d);
  }
  function cell(f, m) {
    var v = m.v(f);
    if (m.txt) return '<span class="muted">' + esc(v || "–") + "</span>";
    if (m.u === "%" && m.sg) return ret(v, m.d);
    return '<span class="num">' + fmtMetric(m, v) + "</span>";
  }
  function loadCols(t) {
    var ok = metricsFor(t).map(function (m) { return m.k; }), saved = null;
    try { saved = JSON.parse(localStorage.getItem(STORE + t + "4") || "null"); } catch (e) { saved = null; }
    if (Array.isArray(saved)) {
      var n0 = saved.length; // una lista vacía guardada es una elección válida (Vaciar todas)
      saved = saved.filter(function (k) { return ok.indexOf(k) !== -1; });
      if (saved.length || n0 === 0) return saved;
    }
    return DEFAULTS[t].slice();
  }
  function saveCols(t) { try { localStorage.setItem(STORE + t + "4", JSON.stringify(state[t].cols)); } catch (e) { /* sin almacenamiento */ } }

  var state = {
    rf: { view: "list", g: null, cat: null, q: "", sort: "n", dir: 1, pick: false, cols: loadCols("rf") },
    rv: { view: "list", g: null, cat: null, q: "", sort: "n", dir: 1, pick: false, cols: loadCols("rv") },
    ucits: { view: "list", g: null, cat: null, q: "", sort: "n", dir: 1, pick: false, cols: loadCols("ucits") },
    usa: { view: "list", g: null, cat: null, q: "", sort: "n", dir: 1, pick: false, cols: loadCols("usa") },
    cx: "vol1", cy: "y1", front: true
  };

  function cols(t) {
    return state[t].cols.map(metric).filter(Boolean).map(function (m) {
      return { k: m.k, l: m.l, v: m.v, r: function (f) { return cell(f, m); } };
    });
  }

  // Señales de ETF (momentum y base), calculadas una vez con los datos cargados
  var ETFSIG = null;
  function etfSigMap() {
    if (!ETFSIG) {
      var S = etfSenales(ETFF); ETFSIG = { mom: {}, base: {}, nmom: S.nmom, nbase: S.nbase };
      S.mom.top.concat(S.mom.rest).forEach(function (x) { ETFSIG.mom[x.f.id] = x.s; });
      S.base.top.concat(S.base.rest).forEach(function (x) { ETFSIG.base[x.f.id] = x.s; });
    }
    return ETFSIG;
  }
  // Filtro inteligente (filtro.js): renta variable, renta fija y ETF
  function aiCan(t) { return (t === "rv" || t === "rf" || t === "ucits" || t === "usa") && !!window.FILTRO; }
  function aiRes(t) {
    var s = state[t]; if (!aiCan(t) || !s.ai) return null;
    var key = s.aiq || "";
    if (!s.aic || s.aic.key !== key) {
      var r = window.FILTRO.run(ofType(t), t, "", s.aiq || "", FUNDS.concat(ETFF)), m = {};
      r.rows.forEach(function (x, i) { x.o = -i; m[x.f.id] = x; });
      s.aic = { key: key, r: r, m: m };
    }
    return s.aic;
  }
  // Ideas de lo que se puede escribir: al pulsar una, pasa a la caja
  var AIID = {
    rv: ["Perfil conservador", "Perfil moderado", "Perfil equilibrado", "Perfil agresivo", "El mejor de cada categoría", "Top 5 por Sharpe", "Los 5 que menos cayeron en 2022", "Los 5 que más han subido este año", "Positivos en 2022", "Más rentables a 10 años", "Rentabilidad a 5 años mayor de 12 %", "Volatilidad menor de 11 %", "Caída máxima menor del 10 %", "Consistentes a largo plazo", "Globales sin tecnología", "Value europeo", "Dividendo", "Tecnología", "Pequeñas compañías", "Emergentes y Asia", "Estados Unidos", "Temáticos y sectoriales", "5 estrellas", "PER menor de 15"],
    rf: ["Perfil conservador", "Perfil moderado", "Perfil agresivo", "El mejor de cada categoría", "Top 5 por Sharpe", "Los 5 que menos cayeron en 2022", "Los 5 que más han subido este año", "Más rentables a 5 años", "Rentabilidad a 3 años mayor de 4 %", "Volatilidad menor de 3 %", "Caída máxima menor del 3 %", "Corto plazo", "Duración menor de 3", "Grado de inversión", "High yield", "Crédito corporativo", "Flexibles", "Sin emergentes", "Consistentes", "4 estrellas o más"],
    ucits: ["Perfil conservador", "Perfil moderado", "Perfil equilibrado", "Perfil agresivo", "El mejor de cada categoría", "Top 5 por Sharpe", "Los 5 que más han subido este año", "Los 5 que menos cayeron en 2022", "Más rentables a 5 años", "Volatilidad menor de 10 %", "Dividendo", "Value", "Momentum", "Globales", "Emergentes", "España, Italia o Alemania", "Bancos europeos", "Defensa", "Semiconductores", "Ciberseguridad", "Salud", "Energía", "Uranio y nuclear", "Oro", "Materias primas", "Renta fija"],
    usa: ["Perfil conservador", "Perfil moderado", "Perfil equilibrado", "Perfil agresivo", "El mejor de cada categoría", "Top 5 por Sharpe", "Los 5 que más han subido este año", "Los 5 que menos cayeron en 2022", "Más rentables a 5 años", "Volatilidad menor de 12 %", "Dividendo", "Value", "Crecimiento", "Momentum", "Pequeñas compañías", "Emergentes", "Europa", "España, Alemania o Japón", "Tecnología", "Semiconductores", "Ciberseguridad", "Finanzas", "Energía", "Uranio", "Salud", "Oro o plata"]
  };
  function renderAi(t) {
    var s = state[t], el = document.getElementById("aipan"); if (!el) return;
    el.innerHTML = '<div class="aig"><p class="label">Ideas</p><div class="chips">' + AIID[t].map(function (x) {
      return '<button type="button" class="chip" data-aix="' + esc(x) + '">' + esc(x) + "</button>";
    }).join("") + '</div></div><div class="aig"><p class="label">Qué busco</p><input id="aiq" type="search" autocomplete="off" aria-label="Describe lo que buscas" placeholder="Escríbelo con tus palabras o pulsa una idea" value="' + esc(s.aiq || "") + '"></div><div id="aist" class="aist" aria-live="polite"></div>';
    var q = document.getElementById("aiq"), bs = el.querySelectorAll("[data-aix]");
    function put(v) {
      s.aiq = v; s.sort = "fit"; s.dir = -1;
      bs.forEach(function (b) { b.setAttribute("aria-pressed", String(b.getAttribute("data-aix") === v)); });
      renderBody(t);
    }
    q.addEventListener("input", function () { put(q.value); });
    bs.forEach(function (b) {
      var x = b.getAttribute("data-aix"); b.setAttribute("aria-pressed", String(s.aiq === x));
      b.addEventListener("click", function () { q.value = s.aiq === x ? "" : x; put(q.value); });
    });
  }
  function aiStatus(t, n) {
    var el = document.getElementById("aist"), a = aiRes(t); if (!el || !a) return;
    // Solo se avisa si algo no se ha entendido o si nada cumple todo lo pedido
    var h = (a.r.aprox ? "<p>" + (a.r.like ? "No hay ninguno muy parecido" : "Ninguno cumple todo lo que pides") + "; estos son los más cercanos.</p>" : "") +
      (a.r.no.length ? '<p class="aino">No he entendido: ' + esc(a.r.no.join(", ")) + ".</p>" : "");
    el.innerHTML = h; el.hidden = !h;
  }
  function filtered(t) {
    var s = state[t], sg = t === "etf" && s.sig ? etfSigMap()[s.sig] : null;
    var ai = aiRes(t);
    return ofType(t).filter(function (f) { return (!ai || ai.m[f.id]) && (!s.g || f.g === s.g) && (!s.cat || f.c === s.cat) && (!sg || sg[f.id] !== undefined) && matches(f, s.q); });
  }
  function sorted(t, list) {
    var s = state[t], c = cols(t).filter(function (x) { return x.k === s.sort; })[0];
    var ai = aiRes(t), get = s.sort === "fit" ? function (f) { return ai && ai.m[f.id] ? ai.m[f.id].o : null; } : s.sort === "sc" ? function (f) { var m = etfSigMap()[s.sig]; return m ? m[f.id] : null; } : s.sort === "st" ? function (f) { return f.stars || null; } : s.sort === "n" ? function (f) { return f.n; } : c ? c.v : function (f) { return f.n; };
    return list.slice().sort(function (a, b) {
      var x = get(a), y = get(b);
      var nx = x == null || x === "" || (typeof x === "number" && !isNum(x));
      var ny = y == null || y === "" || (typeof y === "number" && !isNum(y));
      if (nx && ny) return 0;
      if (nx) return 1;
      if (ny) return -1;
      if (typeof x === "string") return s.dir * x.localeCompare(y, "es");
      return s.dir * (x - y);
    });
  }

  function viewList(t) {
    var s = state[t];
    setTitle(CATS[t].title);
    var groups = {};
    ofType(t).forEach(function (f) { groups[f.g] = (groups[f.g] || 0) + 1; });
    var cc = {};
    ofType(t).forEach(function (f) { if (f.c) cc[f.c] = (cc[f.c] || 0) + 1; });
    var cats = Object.keys(cc).sort(function (a, b) { return a.localeCompare(b, "es"); });

    app.innerHTML =
      '<div class="topbar"><a href="#/">← Inicio</a></div>' +
      '<div class="page-head"><h1>' + esc(CATS[t].title) + '</h1><div class="tools">' +
      '<div class="seg" role="group" aria-label="Vista">' +
      '<button type="button" data-view="list" aria-pressed="' + (s.view === "list") + '">Lista</button>' +
      '<button type="button" data-view="chart" aria-pressed="' + (s.view === "chart") + '">Gráfico</button></div></div></div>' +
      '<div class="catsel"><span class="muted" id="catlb">Categoría</span><button type="button" id="catsel" role="combobox" aria-haspopup="listbox" aria-expanded="false" aria-controls="catlist" aria-labelledby="catlb catsel"></button></div>' +
      '<div class="catlist" id="catlist" role="listbox" aria-labelledby="catlb" hidden>' + [""].concat(cats).map(function (c, i) {
        return '<div role="option" id="cato' + i + '" data-cat="' + esc(c) + '">' + (c ? esc(c) + " (" + cc[c] + ")" : "Todas (" + ofType(t).length + ")") + "</div>";
      }).join("") + "</div>" +
      "" +
      '<div class="filters"><div class="search">' + icon() +
      '<input id="q" type="search" placeholder="Buscar por nombre o ISIN" value="' + esc(s.q) + '" aria-label="Buscar fondo" autocomplete="off"></div>' +
      (s.view === "list" ? '<button type="button" class="chip" id="allBtn" aria-pressed="' + allCols(t) + '">Todos los campos</button><button type="button" class="chip" id="pickBtn" aria-expanded="' + s.pick + '">Columnas</button><button type="button" class="chip" id="defBtn" title="Volver a las columnas predefinidas">Predefinidas</button>' : "") + (aiCan(t) ? '<button type="button" class="chip" id="aiBtn" aria-pressed="' + !!s.ai + '">Filtro inteligente</button>' : "") + "</div>" +
      (aiCan(t) ? '<div class="aipan" id="aipan"' + (s.ai ? "" : " hidden") + "></div>" : "") +
      '<div class="picker" id="picker"' + (s.pick && s.view === "list" ? "" : " hidden") + "></div>" +
      '<div id="body"></div>' + footer(t);

    app.querySelectorAll("[data-view]").forEach(function (b) {
      b.addEventListener("click", function () { s.view = b.getAttribute("data-view"); viewList(t); });
    });
    app.querySelectorAll("[data-sig]").forEach(function (b) {
      b.addEventListener("click", function () {
        s.sig = b.getAttribute("data-sig");
        if (s.sig) { s.sort = "sc"; s.dir = -1; } else if (s.sort === "sc") { s.sort = "n"; s.dir = 1; }
        viewList(t);
      });
    });
    var aib = document.getElementById("aiBtn");
    if (aib) {
      if (s.ai) renderAi(t);
      aib.addEventListener("click", function () {
        s.ai = !s.ai;
        if (s.ai) { s.sort = "fit"; s.dir = -1; } else if (s.sort === "fit") { s.sort = "n"; s.dir = 1; }
        viewList(t);
        if (s.ai && window.innerWidth > 760) document.getElementById("aiq").focus();
      });
    }
    bindCat(t);
    var q = document.getElementById("q");
    q.addEventListener("input", function () { s.q = q.value; renderBody(t); });
    var ab = document.getElementById("allBtn");
    if (ab) {
      ab.addEventListener("click", function () {
        if (allCols(t)) s.cols = (s.prev || DEFAULTS[t]).slice();
        else {
          s.prev = s.cols.slice();
          s.cols = s.cols.concat(metricsFor(t).map(function (m) { return m.k; }).filter(function (k) { return s.cols.indexOf(k) === -1; }));
        }
        if (s.sort !== "n" && s.sort !== "st" && s.sort !== "sc" && s.sort !== "fit" && s.cols.indexOf(s.sort) === -1) { s.sort = "n"; s.dir = 1; }
        saveCols(t); viewList(t);
      });
    }
    var db = document.getElementById("defBtn");
    if (db) db.addEventListener("click", function () { s.cols = DEFAULTS[t].slice(); s.prev = null; s.sort = s.ai ? "fit" : "n"; s.dir = s.ai ? -1 : 1; saveCols(t); viewList(t); });
    var pb = document.getElementById("pickBtn");
    if (pb) {
      pb.addEventListener("click", function () {
        s.pick = !s.pick;
        pb.setAttribute("aria-expanded", String(s.pick));
        document.getElementById("picker").hidden = !s.pick;
        if (s.pick) renderPicker(t);
      });
      if (s.pick) renderPicker(t);
    }
    renderBody(t);
  }

  // Desplegable de categoría: con las flechas la lista de debajo cambia al momento, abierto o cerrado
  function bindCat(t) {
    var s = state[t], bt = document.getElementById("catsel"), li = document.getElementById("catlist"), op = [].slice.call(li.children), typed = "", tm;
    function idx() { for (var i = 0; i < op.length; i++) if (op[i].getAttribute("data-cat") === (s.cat || "")) return i; return 0; }
    function paint() {
      var k = idx(); bt.textContent = op[k].textContent; bt.setAttribute("aria-activedescendant", op[k].id);
      op.forEach(function (o, i) { o.setAttribute("aria-selected", String(i === k)); });
      if (!li.hidden) { var o = op[k]; if (o.offsetTop < li.scrollTop) li.scrollTop = o.offsetTop; else if (o.offsetTop + o.offsetHeight > li.scrollTop + li.clientHeight) li.scrollTop = o.offsetTop + o.offsetHeight - li.clientHeight; }
    }
    function open(v) { li.hidden = !v; bt.setAttribute("aria-expanded", String(v)); paint(); }
    function pick(i) { i = Math.max(0, Math.min(op.length - 1, i)); if (i === idx()) return; s.cat = op[i].getAttribute("data-cat") || null; paint(); renderBody(t); }
    bt.addEventListener("click", function () { open(li.hidden); bt.focus(); });
    bt.addEventListener("blur", function () { open(false); });
    li.addEventListener("mousedown", function (e) { e.preventDefault(); }); // el foco sigue en el botón
    li.addEventListener("click", function (e) { var o = e.target.closest("[data-cat]"); if (o) { pick(op.indexOf(o)); open(false); } });
    bt.addEventListener("keydown", function (e) {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      var k = e.key, i = idx();
      if (k === "ArrowDown") pick(i + 1); else if (k === "ArrowUp") pick(i - 1); else if (k === "PageDown") pick(i + 6); else if (k === "PageUp") pick(i - 6);
      else if (k === "Home") pick(0); else if (k === "End") pick(op.length - 1);
      else if (k === "Escape" && !li.hidden) open(false);
      else if (k.length === 1 && (k !== " " || typed)) { // escribir las primeras letras
        clearTimeout(tm); typed += norm(k); tm = setTimeout(function () { typed = ""; }, 700);
        for (var j = 0; j < op.length; j++) if (norm(op[j].textContent).indexOf(typed) === 0) { pick(j); break; }
      } else return;
      e.preventDefault(); e.stopPropagation();
    });
    paint();
  }

  function allCols(t) { return state[t].cols.length >= metricsFor(t).length; }
  function renderPicker(t) {
    var s = state[t], el = document.getElementById("picker"), ms = metricsFor(t);
    if (!el) return;
    el.innerHTML = GROUPS.map(function (g) {
      var l = ms.filter(function (m) { return m.g === g; });
      if (!l.length) return "";
      return '<div class="pgroup"><p class="label">' + g + '</p><div class="chips">' + l.map(function (m) {
        return '<button type="button" class="chip" data-col="' + m.k + '" aria-pressed="' + (s.cols.indexOf(m.k) !== -1) + '">' + esc(m.l) + "</button>";
      }).join("") + "</div></div>";
    }).join("") + '<div class="chips"><button type="button" class="chip" id="clearCols" title="Quitar todas las columnas para elegir solo las que quieras">Vaciar todas</button><button type="button" class="chip" id="resetCols">Restablecer columnas</button></div>';
    el.querySelectorAll("[data-col]").forEach(function (b) {
      b.addEventListener("click", function () {
        var k = b.getAttribute("data-col"), i = s.cols.indexOf(k);
        if (i !== -1) s.cols.splice(i, 1); else s.cols.push(k);
        if (s.sort !== "n" && s.sort !== "st" && s.sort !== "sc" && s.sort !== "fit" && s.cols.indexOf(s.sort) === -1) { s.sort = "n"; s.dir = 1; }
        saveCols(t); renderPicker(t); renderBody(t);
      });
    });
    document.getElementById("clearCols").addEventListener("click", function () {
      s.cols = []; s.prev = null; s.sort = "n"; s.dir = 1; saveCols(t); renderPicker(t); renderBody(t);
    });
    document.getElementById("resetCols").addEventListener("click", function () {
      s.cols = DEFAULTS[t].slice(); s.sort = "n"; s.dir = 1; saveCols(t); renderPicker(t); renderBody(t);
    });
  }

  // ---------- trayectoria aproximada (a partir de rentabilidades por periodo) ----------
  var HZ = [["y10", 10, 1], ["y5", 5, 1], ["y3", 3, 1], ["y1", 1, 0], ["m6", 0.5, 0], ["m3", 0.25, 0], ["m1", 1 / 12, 0], ["w1", 1 / 52, 0]];
  var TPER = [["1M", 1 / 12], ["3M", 0.25], ["6M", 0.5], ["1A", 1], ["3A", 3], ["5A", 5]];

  // ---------- panel lateral de detalle ----------
  function closePanel() {
    var p = document.getElementById("dpanel"); if (p) p.remove();
    document.body.classList.remove("pn-open");
    [].forEach.call(document.querySelectorAll("tr.rowsel"), function (r) { r.classList.remove("rowsel"); });
  }
  document.addEventListener("keydown", function (e) { if (e.key === "Escape") closePanel(); });
  document.addEventListener("click", function (e) {
    var b = e.target && e.target.closest && e.target.closest(".moretx"); if (!b) return;
    var p = b.previousElementSibling; if (!p) return;
    var open = p.classList.toggle("clamp"); b.textContent = open ? "Ver más" : "Ver menos";
  });

  function norm(t) { return String(t || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, ""); }
  function gInName(f) {
    var nm = " " + norm(f.n).replace(/[^a-z0-9&]+/g, " ") + " ", toks = norm(f.g).replace(/[^a-z0-9&]+/g, " ").split(" ");
    if (norm(f.g).replace(/[^a-z0-9&]+/g, " ").trim() && nm.indexOf(" " + norm(f.g).replace(/[^a-z0-9&]+/g, " ").trim() + " ") !== -1) return true;
    for (var i = 0; i < toks.length; i++) {
      var t = toks[i];
      if (t.length < 3 || GSTOP[t] || /^\d+$/.test(t)) continue;
      if (nm.indexOf(" " + t + " ") !== -1) return true;
    }
    return false;
  }
  function gLine(f) { return (gInName(f) ? "" : esc(f.g)) + (f.c ? (gInName(f) ? "" : " · ") + esc(f.c) : ""); }
  function renderBody(t) {
    var s = state[t], body = document.getElementById("body");
    var list = filtered(t), old = body.querySelector(".table-wrap"), keep = old ? [old.scrollLeft, old.scrollTop] : null, ab = document.getElementById("allBtn");
    if (ab) ab.setAttribute("aria-pressed", String(allCols(t)));
    var ai = aiRes(t); if (ai) aiStatus(t, list.length);
    if (!list.length) { body.innerHTML = '<div class="table-wrap"><div class="empty">Sin resultados</div></div>'; return; }
    if (s.view === "chart") {
      body.innerHTML = axisBar(t) + chart(t, list);
      ["cx", "cy"].forEach(function (id) {
        var el = document.getElementById(id);
        el.addEventListener("change", function () { state[id] = el.value; renderBody(t); document.getElementById(id).focus(); });
      });
      var pz = document.getElementById("plazo"), fr = document.getElementById("front");
      pz.addEventListener("change", function () { if (pz.value) { state.cx = "vol" + pz.value; state.cy = "y" + pz.value; } renderBody(t); });
      fr.addEventListener("change", function () { state.front = fr.checked; renderBody(t); });
      bindChart(t);
      return;
    }
    var c = cols(t), rows = sorted(t, list);
    function th(k, l, first) {
      var on = s.sort === k;
      return '<th scope="col"' + (on ? ' aria-sort="' + (s.dir > 0 ? "ascending" : "descending") + '"' : "") + '><button type="button" data-sort="' + k + '">' +
        l + (on ? (s.dir > 0 ? " ↑" : " ↓") : "") + "</button></th>";
    }
    body.innerHTML = '<div class="table-wrap"><table><thead><tr>' + th("n", "Fondo") + (ai ? '<th scope="col" class="aiw">Motivo</th>' : "") + th("st", "Morningstar") + (t === "etf" && s.sig ? th("sc", "Puntuación") : "") +
      c.map(function (x) { return th(x.k, x.l); }).join("") + "</tr></thead><tbody>" +
      rows.map(function (f, ri) {
        return '<tr data-id="' + esc(f.id) + '" tabindex="0"><td class="fund"><div class="fw"><span class="flogo" aria-hidden="true">' + logoOrInit(f.g) + '</span><span class="ftxt"><b>' + esc(f.n) +
          (f.idx ? '<span class="tag">Indexado</span>' : "") + "</b><small>" + gLine(f) + (gLine(f) ? " · " : "") + vlTag(f).replace(/^\s*·\s*/, "") +
          "</small></span></div></td>" +
          (ai ? '<td class="aiw"><span>' + esc((ai.m[f.id].pros.join(", ") || "sin datos que destaquen").replace(/^./, function (c) { return c.toUpperCase(); })) + "</span>" + (ai.m[f.id].contra.length ? '<small>En contra: ' + esc(ai.m[f.id].contra.join("; ")) + "</small>" : "") + "</td>" : "") +
          '<td class="mst">' + (f.stars ? '<span role="img" aria-label="' + f.stars + ' de 5 estrellas">' + stars(f.stars) + "</span>" : '<span class="muted">–</span>') + "</td>" +
          
          (t === "etf" && s.sig ? '<td class="num"><b>' + esc(String(etfSigMap()[s.sig][f.id])) + "</b></td>" : "") +
          c.map(function (x) { return "<td>" + x.r(f) + "</td>"; }).join("") + "</tr>";
      }).join("") + "</tbody></table></div>";
    if (keep) { var tw = body.querySelector(".table-wrap"); tw.scrollLeft = keep[0]; tw.scrollTop = keep[1]; }
    body.querySelectorAll("[data-sort]").forEach(function (b) {
      b.addEventListener("click", function () {
        var k = b.getAttribute("data-sort");
        if (s.sort === k) s.dir = -s.dir; else { s.sort = k; s.dir = k === "n" || k === "cal" ? 1 : -1; }
        renderBody(t);
      });
    });
    body.querySelectorAll("tbody tr").forEach(function (tr) {
      function go(e) {
        var id = tr.getAttribute("data-id");
        location.hash = "#/fondo/" + encodeURIComponent(id);
      }
      tr.addEventListener("click", go);
      tr.addEventListener("keydown", function (e) { if (e.key === "Enter") go(e); });
    });
  }

  // ---------- gráfico ----------
  function ticks(min, max, n) {
    var span = max - min || 1, raw = span / n, mag = Math.pow(10, Math.floor(Math.log10(raw)));
    var step = [1, 2, 5, 10].map(function (m) { return m * mag; }).filter(function (s) { return s >= raw; })[0];
    var out = [], v = Math.ceil(min / step) * step;
    for (; v <= max + 1e-9; v += step) out.push(Math.round(v * 1e6) / 1e6);
    return out;
  }
  function dd(arr) {
    return arr.reduce(function (a, v) { var s = String(v).split(".")[1]; return Math.max(a, s ? s.length : 0); }, 0);
  }
  function axisBar(t) {
    var ms = metricsFor(t).filter(function (m) { return !m.txt; });
    function sel(id, label, cur) {
      return '<label class="axis"><span class="muted">' + label + '</span><select id="' + id + '" aria-label="' + label + '">' +
        GROUPS.map(function (g) {
          var l = ms.filter(function (m) { return m.g === g; });
          return l.length ? '<optgroup label="' + g + '">' + l.map(function (m) {
            return '<option value="' + m.k + '"' + (m.k === cur ? " selected" : "") + ">" + esc(m.l) + "</option>";
          }).join("") + "</optgroup>" : "";
        }).join("") + "</select></label>";
    }
    var pl = { "1": ["vol1", "y1"], "3": ["vol3", "y3"], "5": ["vol5", "y5"] }, cur = "";
    Object.keys(pl).forEach(function (k) { if (state.cx === pl[k][0] && state.cy === pl[k][1]) cur = k; });
    var plazo = '<label class="axis"><span class="muted">Plazo (volatilidad y rentabilidad)</span><select id="plazo" aria-label="Plazo">' +
      '<option value=""' + (cur ? "" : " selected") + ">Personalizado</option>" +
      Object.keys(pl).map(function (k) { return '<option value="' + k + '"' + (cur === k ? " selected" : "") + ">" + k + (k === "1" ? " año" : " años") + "</option>"; }).join("") + "</select></label>";
    return '<div class="axes">' + plazo + sel("cx", "Eje X", state.cx) + sel("cy", "Eje Y", state.cy) +
      '<label class="axis frontchk"><input type="checkbox" id="front"' + (state.front ? " checked" : "") + '> <span>Frontera eficiente</span></label></div>';
  }
  function chart(t, list) {
    var mx = metric(state.cx) || metric("vol1"), my = metric(state.cy) || metric("y1");
    var pts = list.filter(function (f) { return isNum(mx.v(f)) && isNum(my.v(f)); });
    if (!pts.length) return '<div class="table-wrap"><div class="empty">No hay datos suficientes para este gráfico</div></div>';
    var narrow = window.innerWidth < 760, W = narrow ? 520 : 1100, H = narrow ? 640 : 760, L = 58, R = 24, T = 24, B = 46;
    var xs = pts.map(mx.v), ys = pts.map(my.v);
    // los ejes se ajustan a los datos para aprovechar todo el espacio
    function span(a) { return (Math.max.apply(null, a) - Math.min.apply(null, a)) || 1; }
    function lo(a) { var m = Math.min.apply(null, a), v = m - span(a) * 0.07; return m >= 0 ? Math.max(0, v) : v; }
    function hi(a) { return Math.max.apply(null, a) + span(a) * 0.07; }
    var x0 = lo(xs), x1 = hi(xs), y0 = lo(ys), y1 = hi(ys);
    function X(v) { return L + (v - x0) / (x1 - x0) * (W - L - R); }
    function Y(v) { return H - B - (v - y0) / (y1 - y0) * (H - T - B); }
    function lab(m, v, d) { return nf(v, d) + (m.u === "%" ? "%" : ""); }
    var g = "", ty = ticks(y0, y1, 5), tx = ticks(x0, x1, 6), dy = dd(ty), dx = dd(tx);
    ty.forEach(function (v) {
      g += '<line x1="' + L + '" x2="' + (W - R) + '" y1="' + Y(v) + '" y2="' + Y(v) + '" stroke="' + (v === 0 ? "#bdbdbd" : "#e0e0e0") + '"/>' +
        '<text x="' + (L - 8) + '" y="' + (Y(v) + 4) + '" text-anchor="end" fill="#111114" font-size="11">' + lab(my, v, dy) + "</text>";
    });
    tx.forEach(function (v) {
      g += '<text x="' + X(v) + '" y="' + (H - B + 18) + '" text-anchor="middle" fill="#111114" font-size="11">' + lab(mx, v, dx) + "</text>";
    });
    if (x0 < 0) g += '<line y1="' + T + '" y2="' + (H - B) + '" x1="' + X(0) + '" x2="' + X(0) + '" stroke="#111114"/>';
    g += '<text x="' + (L + (W - L - R) / 2) + '" y="' + (H - 6) + '" text-anchor="middle" fill="#111114" font-size="11">' + esc(mx.l) + "</text>";
    g += '<text transform="translate(10 ' + (T + (H - T - B) / 2) + ') rotate(-90)" text-anchor="middle" fill="#111114" font-size="11">' + esc(my.l) + "</text>";
    var fr = [], note = "";
    if (state.front) {
      if (!state[t].cat) note = "La frontera eficiente solo se calcula dentro de una misma categoría: elige una categoría en el desplegable de arriba.";
      else if (pts.length < 3) note = "Hay menos de 3 fondos con datos en esta categoría, así que no se dibuja la frontera.";
      else if (mx.g === "Riesgo" && my.g !== "Riesgo") {
        var srt = pts.slice().sort(function (a, b) { return mx.v(a) - mx.v(b) || my.v(b) - my.v(a); }), best = -Infinity;
        srt.forEach(function (f) { if (my.v(f) > best) { fr.push(f); best = my.v(f); } });
        if (fr.length > 1) {
          g += '<polygon class="efarea" points="' + fr.map(function (f) { return X(mx.v(f)).toFixed(1) + "," + Y(my.v(f)).toFixed(1); }).join(" ") + " " + X(mx.v(fr[fr.length - 1])).toFixed(1) + "," + Y(y0).toFixed(1) + " " + X(mx.v(fr[0])).toFixed(1) + "," + Y(y0).toFixed(1) + '"/>';
        }
        g += '<polyline class="efline" fill="none" points="' + fr.map(function (f) { return X(mx.v(f)).toFixed(1) + "," + Y(my.v(f)).toFixed(1); }).join(" ") + '"/>';
      } else note = "La frontera eficiente necesita un eje X de riesgo (volatilidad) y un eje Y de rentabilidad.";
    }
    var efIds = {}; fr.forEach(function (f) { efIds[f.id] = 1; });
    g += '<defs><clipPath id="lgclip"><circle r="11"/></clipPath></defs>';
    // separa las bolas que se pisan; una línea fina señala el dato exacto de las que se mueven
    var pos = {};
    pts.forEach(function (f, i) { var x = X(mx.v(f)), y = Y(my.v(f)); pos[f.id] = { x0: x, y0: y, x: x + Math.cos(i * 2.4) * 0.5, y: y + Math.sin(i * 2.4) * 0.5 }; });
    var P = pts.map(function (f) { return pos[f.id]; }), GAP = 27;
    for (var it = 0; it < 300; it++) {
      var moved = false;
      for (var i = 0; i < P.length; i++) for (var j = i + 1; j < P.length; j++) {
        var ax = P[j].x - P[i].x, ay = P[j].y - P[i].y, d = Math.sqrt(ax * ax + ay * ay) || 0.01;
        if (d >= GAP) continue;
        var push = (GAP - d) / 2 / d; moved = true;
        P[i].x -= ax * push; P[i].y -= ay * push; P[j].x += ax * push; P[j].y += ay * push;
      }
      P.forEach(function (p) { p.x = Math.max(L + 12, Math.min(W - R - 12, p.x)); p.y = Math.max(T, Math.min(H - B - 12, p.y)); });
      if (!moved) break;
    }
    P.forEach(function (p) {
      if (Math.abs(p.x - p.x0) + Math.abs(p.y - p.y0) > 5) g += '<line x1="' + p.x0.toFixed(1) + '" y1="' + p.y0.toFixed(1) + '" x2="' + p.x.toFixed(1) + '" y2="' + p.y.toFixed(1) + '" stroke="#8a8f98" stroke-width="1"/><circle cx="' + p.x0.toFixed(1) + '" cy="' + p.y0.toFixed(1) + '" r="2" fill="#8a8f98"/>';
    });
    pts.slice().sort(function (p, q) { return (efIds[p.id] ? 1 : 0) - (efIds[q.id] ? 1 : 0); }).forEach(function (f) {
      var src = logoSrc(f.g), ef = !!efIds[f.id];
      g += '<g class="dot' + (ef ? " ef" : "") + '" tabindex="0" role="link" aria-label="' + esc(f.n) + '" data-id="' + esc(f.id) + '" transform="translate(' + pos[f.id].x.toFixed(1) + " " + pos[f.id].y.toFixed(1) + ')">' +
        (ef ? '<circle class="dhalo" r="17"/>' : "") + '<circle class="dbg" r="11"/><text class="dini" y="3" text-anchor="middle">' + esc(initials(f.g)) + "</text>" +
        (src ? '<image href="' + esc(src) + '" x="-11" y="-11" width="22" height="22" clip-path="url(#lgclip)" preserveAspectRatio="xMidYMid slice" referrerpolicy="no-referrer" onerror="this.style.display=\'none\'"/>' : "") + '<circle class="dring" r="11"/></g>';
    });
    return '<div class="chart-card"><svg class="disp" viewBox="0 0 ' + W + " " + H + '" role="img" aria-label="' + esc(my.l) + " frente a " + esc(mx.l) + '">' + g + "</svg>" +
      '<div class="tip" id="tip"></div>' +
      '<div class="legend"><span>Cada punto lleva el icono de su gestora</span><span>' + pts.length + " de " + list.length + " fondos con datos</span>" + (fr.length ? '<span><i class="efi"></i>Frontera eficiente</span><span><i class="efring"></i>Fondo en la frontera</span>' : "") + "</div>" +
      (fr.length ? '<div class="eflist"><b>Fondos en la frontera (menos riesgo a más riesgo):</b> ' + fr.map(function (f) { return '<a href="#/fondo/' + encodeURIComponent(f.id) + '">' + esc(f.n) + "</a> (" + nf(mx.v(f), 1) + "%, " + nf(my.v(f), 1) + "%)"; }).join(" · ") +
        '<p class="note">Un fondo está en la frontera cuando ningún otro ofrece más rentabilidad con igual o menos volatilidad, dentro de los fondos que se muestran (respeta el filtro de categoría). Es una comparación de datos pasados, no una recomendación.</p></div>' : "") + (note ? '<p class="note">' + esc(note) + "</p>" : "") + "</div>";
  }
  function bindChart() {
    var card = document.querySelector(".chart-card"), tip = document.getElementById("tip");
    if (!card) return;
    card.querySelectorAll(".dot").forEach(function (d) {
      var f = byId(d.getAttribute("data-id"));
      function show(e) {
        var box = card.getBoundingClientRect(), r = d.getBoundingClientRect();
        var mx = metric(state.cx), my = metric(state.cy);
        tip.innerHTML = "<b>" + esc(f.n) + "</b><br>" + esc(f.g) + "<br>" + esc(my.l) + " " + fmtMetric(my, my.v(f), my.sg) + "<br>" + esc(mx.l) + " " + fmtMetric(mx, mx.v(f), mx.sg);
        tip.style.display = "block";
        tip.style.left = Math.min(r.left - box.left + 14, box.width - 270) + "px";
        tip.style.top = (r.top - box.top - 64) + "px";
      }
      d.addEventListener("mouseenter", show);
      d.addEventListener("focus", show);
      d.addEventListener("mouseleave", function () { tip.style.display = "none"; });
      d.addEventListener("blur", function () { tip.style.display = "none"; });
      d.addEventListener("click", function () { location.hash = "#/fondo/" + encodeURIComponent(f.id); });
      d.addEventListener("keydown", function (e) { if (e.key === "Enter") location.hash = "#/fondo/" + encodeURIComponent(f.id); });
    });
  }

  // ---------- visión general ----------
  function viewOverview(t) {
    setTitle(CATS[t].title + " · Visión general");
    var by = {};
    ofType(t).forEach(function (f) { (by[f.c] = by[f.c] || []).push(f); });
    var rows = Object.keys(by).map(function (c) {
      var l = by[c], ys = l.filter(function (f) { return isNum(f.ret.ytd); });
      var avg = ys.length ? ys.reduce(function (a, f) { return a + f.ret.ytd; }, 0) / ys.length : null;
      var best = ys.slice().sort(function (a, b) { return b.ret.ytd - a.ret.ytd; })[0];
      return { c: c, n: l.length, avg: avg, best: best };
    }).sort(function (a, b) { return b.n - a.n || a.c.localeCompare(b.c, "es"); });
    app.innerHTML =
      '<div class="topbar"><a href="#/' + t + '">← ' + esc(CATS[t].title) + '</a></div>' +
      '<div class="page-head"><h1>Visión general</h1></div>' +
      '<p class="muted" style="margin:-8px 0 20px">' + esc(CATS[t].title) + " por categoría Morningstar. Rentabilidad del año: media simple de los fondos de la categoría.</p>" +
      '<div class="ov">' + rows.map(function (r) {
        return '<div class="ov-row"><div><b>' + esc(r.c) + "</b><small>" + r.n + (r.n === 1 ? " fondo" : " fondos") + "</small></div>" +
          '<div><small>Media del año</small>' + ret(r.avg) + "</div>" +
          '<div><small>Mejor del año</small>' + (r.best ? ret(r.best.ret.ytd) : "–") + "</div>" +
          "<div>" + (r.best ? '<a href="#/fondo/' + encodeURIComponent(r.best.id) + '">' + esc(r.best.n) + "</a>" : "") + "</div></div>";
      }).join("") + "</div>" + footer(t);
  }

  // ---------- ficha ----------
  function kpi(l, v, hi) { return '<div class="kpi' + (hi ? " hi" : "") + '"><small>' + l + "</small><span>" + v + "</span></div>"; }
  function bar(label, v, max, kind, text) {
    var w = isNum(v) ? Math.min(100, Math.abs(v) / (max || 1) * 100) : 0;
    return '<div class="bar"><span>' + esc(label) + '</span><div class="track"><div class="fill ' + (kind || "") + '" style="width:' + w.toFixed(1) + '%"></div></div><span class="v num">' + text + "</span></div>";
  }
  function fact(k, v) { return "<dt>" + esc(k) + "</dt><dd>" + v + "</dd>"; }
  function money(s) {
    var m = /^([\d,]+(?:\.\d+)?)\s*([A-Z]{3})$/.exec(String(s || "").trim());
    if (!m) return esc(s);
    return nf(parseFloat(m[1].replace(/,/g, "")), 2) + " M " + m[2];
  }
  function money2(s) {
    var m = /^([A-Z]{3})\s*([\d,]+(?:\.\d+)?)$/.exec(String(s || "").trim());
    return m ? nf(parseFloat(m[2].replace(/,/g, "")), 2) + " " + m[1] : esc(s);
  }
  // gestora solo si no aparece ya en el nombre del fondo
  function gshow(f) {
    var nz = function (t) { return String(t || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, " ").trim(); };
    var n = " " + nz(f.n) + " ", g = nz(f.g), w = g.split(" ")[0];
    return !g || n.indexOf(" " + g + " ") !== -1 || (w.length > 1 && n.indexOf(" " + w + " ") !== -1) ? "" : esc(f.g);
  }
  function stars(n) { return n ? "★".repeat(n) + '<span class="muted">' + "★".repeat(5 - n) + "</span>" : null; }


  function medianOf(a) { a = a.filter(isNum).sort(function (x, y) { return x - y; }); if (!a.length) return null; var m = a.length >> 1; return a.length % 2 ? a[m] : (a[m - 1] + a[m]) / 2; }
  function peersOf(f) {
    var pool = ofType(pg(f));
    var same = pool.filter(function (x) { return x.c === f.c; });
    var kind = f.t === "etf" ? CATS[pg(f)].title : f.t === "rf" ? "fondos de renta fija" : "fondos de renta variable";
    if (same.length >= 4) return { list: same, short: "su categoría", long: "su categoría (" + same.length + " " + (f.t === "etf" ? "ETF" : "fondos") + ")" };
    return { list: pool, short: "los " + kind + " de la web", long: "los " + kind + " de la web (" + pool.length + ")" };
  }
  function viewFund(id) {
    var f = byId(id);
    if (!f) { viewNotFound("fondo"); return; }
    setTitle(f.n);
    var r = f.ret, html = '<div class="fundpg">', TB = { res: "", ris: "", car: "", dat: "" };
    html += '<div class="topbar"><a href="#/' + pg(f) + '">← ' + esc(CATS[pg(f)].title) + '</a></div>';
    var fsg = ESP.map(function (p) { var n = esSig(f, p); return n === null ? "" : '<span class="fsg' + esLvl(n) + (n < 0 ? " neg" : "") + '" title="' + p[1] + ": " + esSg(n) + ' sigmas"><em>' + p[3] + "</em>" + esSg(n) + "</span>"; }).join("");
    var vd = (function () {
      var p = [], y = r.ytd, m = r.m1, k3 = f.sharpe && isNum(f.sharpe[1]) ? 1 : 0, sh = f.sharpe && f.sharpe[k3], v = f.vol && f.vol[k3];
      if (isNum(y)) p.push("En lo que va de año " + (y >= 0 ? "gana " : "pierde ") + nf(Math.abs(y), 1) + "%" + (isNum(m) ? (y >= 0) === (m >= 0) ? ", y el último mes " + (m >= 0 ? "suma " : "cae ") + nf(Math.abs(m), 1) + "%" : ", aunque el último mes " + (m >= 0 ? "suma " : "cae ") + nf(Math.abs(m), 1) + "%" : ""));
      if (isNum(r.y3)) { var pe0 = peersOf(f), md0 = medianOf(pe0.list.map(function (x) { return x.ret && x.ret.y3; })); p.push("a 3 años rinde un " + nf(r.y3, 1) + "% anual" + (isNum(md0) && pe0.list.length > 2 ? ", frente al " + nf(md0, 1) + "% de la mediana de " + pe0.short : "")); }
      if (isNum(sh)) p.push((k3 ? (isNum(r.y3) ? "en ese mismo plazo " : "a 3 años ") : "a 1 año ") + "su rentabilidad ajustada por riesgo es " + (sh >= 1 ? "alta" : sh >= 0.5 ? "aceptable" : "baja") + " (Sharpe " + nf(sh, 2) + ")" + (isNum(v) ? " con una volatilidad del " + nf(v, 1) + "%" : ""));
      var w = esSig(f, ESP[0]);
      var t = p.length ? p[0] + (p.length > 1 ? "; " + p.slice(1).join("; ") : "") + "." : "";
      if (w !== null && Math.abs(w) >= SIG_MIN) t += " En los últimos 7 días se ha movido de forma poco común (" + esSg(w) + " sigmas).";
      return t;
    })();
    html += '<header class="fhero"><span class="flogo big">' + logoOrInit(f.g) + '</span><div class="fhm"><h1 class="h1star">' + esc(f.full) + ' <span class="isin" data-isin="' + esc(f.id) + '" title="Copiar ISIN" role="button" tabindex="0">' + esc(f.id) + "</span></h1>" +
      '<p class="fchips"><a class="fchip" href="#/gestora/' + encodeURIComponent(f.g) + '">' + esc(f.g) + '</a><a class="fchip alt" href="#/categoria/' + encodeURIComponent(f.c) + '">' + esc(f.c) + '</a>' + (f.t === "rv" ? "" : '<span class="fchip ' + f.t + '">' + tipoTxt(f) + "</span>") +
      (f.stars ? '<span class="fchip star">' + "★".repeat(f.stars) + "</span>" : "") + (f.idx ? '<span class="fchip">Indexado</span>' : "") + "</p>" + (vd ? '<p class="fverd">' + esc(vd) + "</p>" : "") +
      (fsg ? '<p class="fsgs"><a class="sgbox" href="#/estado">Sigmas</a>' + fsg + "</p>" : "") + "</div></header>";
    html += '<div class="row tools2" id="fundtools"></div><div class="kpis kpiret">' +
      [["Último mes", r.m1], ["Año", r.ytd], ["1 año", r.y1], ["3 años", r.y3], ["5 años", r.y5], ["10 años", r.y10]].filter(function (x) { return isNum(x[1]); }).map(function (x) { return kpi(x[0], ret(x[1])); }).join("") + "</div>";
    html += '<p class="note">Rentabilidad de la clase en euros. A 3, 5 y 10 años, anualizada. Valor liquidativo a ' + esc(f.nd) + ". La rentabilidad de la semana cubre los 7 días naturales hasta esa fecha.</p>";

    var docs = [["xray", "X-Ray", "Morningstar"], ["ms", "Morningstar", "Ficha online"]]
      .filter(function (d) { return safeUrl(f[d[0]]); })
      .map(function (d) { return '<a class="doc" href="' + esc(f[d[0]]) + '" target="_blank" rel="noopener noreferrer">' + d[1] + "<small>" + d[2] + "</small></a>"; });
    (function () {
      var pool = ofType(pg(f));
      var L0 = pool.filter(function (x) { return x.c === f.c; });
      function rk0(fn) { var v = fn(f); if (!isNum(v)) return null; var c = 0, t = 0; L0.forEach(function (x) { var w = fn(x); if (isNum(w)) { t++; if (w > v) c++; } }); return c + 1 + " de " + t; }
      var r1 = L0.length >= 3 ? rk0(function (x) { return x.ret && x.ret.y1; }) : null, r3 = L0.length >= 3 ? rk0(function (x) { return x.sharpe && x.sharpe[1]; }) : null;
      var resumenCat = (r1 || r3) ? [r1 ? "Rentabilidad 1 año: " + r1 : "", r3 ? "Sharpe 3 años: " + r3 : ""].filter(Boolean).join(" · ") : "Morningstar";
      var top = pool.filter(function (x) { return x !== f && x.c === f.c && x.sharpe && isNum(x.sharpe[1]); }).sort(function (a, b) { return b.sharpe[1] - a.sharpe[1]; }).slice(0, CMP_MAX - 1);
      docs.push('<a class="doc" href="' + (top.length ? hashFor([f.id].concat(top.map(function (x) { return x.id; }))) : "#/comparar/" + encodeURIComponent(f.id)) + '">Comparar con su categoría<small>' + resumenCat + "</small></a>");
    })();
    if (false && PF.length) docs.push('<span class="doc addpf">Añadir a cartera<small><select id="addpf" aria-label="Cartera">' + PF.map(function (p) { return '<option value="' + esc(p.id) + '">' + esc(p.name) + "</option>"; }).join("") + '</select> <button type="button" id="addpfBtn" class="btn sm">Añadir</button></small></span>');
    html += '<div class="docs">' + docs.join("") + "</div>";

    // Rentabilidad por año
    if (f.ann && f.ann.some(isNum)) {
      var years = [], base = f.y0 - 1;
      f.ann.forEach(function (v, i) { years.push([i === 0 ? f.y0 + " (" + String(f.nd || "").slice(0, 5) + ")" : String(base - (i - 1)), v]); });
      var mx = Math.max.apply(null, years.map(function (y) { return isNum(y[1]) ? Math.abs(y[1]) : 0; })) || 1;
      var yv = years.filter(function (y) { return isNum(y[1]); }).reverse(), CW = Math.max(260, Math.min(560, years.filter(function (y) { return isNum(y[1]); }).length * 70 + 20)), CH = 180, cb = 190, cmax = Math.max.apply(null, yv.map(function (y) { return Math.abs(y[1]); })) || 1, cneg = yv.some(function (y) { return y[1] < 0; }), base = cneg ? 96 : 150, ph = cneg ? 50 : 118, cwd = (CW - 20) / yv.length;
      TB.res += '<section class="block"><h3>Rentabilidad por año</h3>' + yearBars(yv, Math.max(300, Math.min(560, yv.length * 80 + 20)), 210, 11, "Rentabilidad por año") + '<p class="note">* Año en curso hasta ' + esc(String(f.nd || "").slice(0, 5)) + ".</p></section>";
    }

    // Composición
    var mix = f.mix, labels = ["Acciones", "Bonos", "Efectivo", "Otros"], colors = ["#851a2e", "#d98f9f", "#d5d2d8", "#9a949e"];
    if (mix.some(isNum)) {
      var tot = mix.reduce(function (a, v) { return a + (isNum(v) && v > 0 ? v : 0); }, 0) || 1;
      var odd = mix.some(function (v) { return isNum(v) && v < 0; }) || Math.abs(mix.reduce(function (a, v) { return a + (isNum(v) ? v : 0); }, 0) - 100) > 2;
      TB.car += '<section class="block"><h3>Asignación de activos</h3><div class="donutw"><div class="donut" role="img" aria-label="Composición" style="background:conic-gradient(' + (function () { var acc = 0; return mix.map(function (v, i) { if (!(isNum(v) && v > 0)) return null; var a0 = acc; acc += v / tot * 100; return segG(colors[i], a0, acc); }).filter(Boolean).join(","); })() + ')"><i>' + nf(Math.max(mix[0] || 0, mix[1] || 0), 0) + "%" + '<small>' + (mix[0] >= mix[1] ? "Acciones" : "Bonos") + '</small></i></div><div class="keys">' + mix.map(function (v, i) {
        return isNum(v) && Math.abs(v) >= 0.05 ? '<span style="--c:' + colors[i] + '">' + labels[i] + " <b>" + pct(v, false, 1) + "</b></span>" : "";
      }).join("") + "</div></div>" +
        (odd ? '<p class="note">Posiciones netas: pueden incluir derivados y apalancamiento, por lo que no suman 100%.</p>' : "") +
        '</section><section class="block"><h3>Posiciones</h3><dl class="facts">' +
        (isNum(f.top10) ? fact("Peso de las 10 mayores posiciones", pct(f.top10, false, 1)) : "") +
        (isNum(f.nEq) && f.nEq > 0 ? fact("Posiciones en renta variable", nf(f.nEq, 0)) : "") +
        (isNum(f.nBo) && f.nBo > 0 ? fact("Posiciones en renta fija", nf(f.nBo, 0)) : "") + "</dl></section>";
    }

    // Riesgo
    var rows = [
      ["Variabilidad", null],
      ["Volatilidad", f.vol, function (v) { return pct(v, false, 1); }],
      ["Rentabilidad ajustada al riesgo", null],
      ["Ratio de Sharpe", f.sharpe, function (v) { return dec(v); }],
      ["Ratio MAR", f.mar, function (v) { return dec(v); }],
      ["Pérdidas", null],
      ["Peor mes", f.worst, function (v) { return pct(v, false, 1); }, 1],
      ["Caída máxima", [f.dd[0], f.dd[1], f.dd[2]], function (v) { return pct(v, false, 1); }, 1],
      ["Constancia", null],
      ["Meses en positivo", f.pos, function (v) { return pct(v, false, 0); }]
    ].filter(function (x, i, arr) { return x[1] ? x[1].some(isNum) : (arr[i + 1] && arr[i + 1][1] && arr[i + 1][1].some(isNum)); });
    // un titulo de grupo sin filas debajo no se muestra
    rows = rows.filter(function (x, i, arr) { return x[1] || (arr[i + 1] && arr[i + 1][1]); });
    if (rows.length) {
      TB.ris += '<section class="block wide"><h3>Riesgo</h3><div class="rkwrap"><div class="rkl"><table class="rtable rtable2"><thead><tr><th scope="col"></th><th scope="col">1 año</th><th scope="col">3 años</th><th scope="col">5 años</th></tr></thead><tbody>' +
        rows.map(function (x) {
          if (!x[1]) return '<tr class="rgrp"><th scope="rowgroup" colspan="4">' + x[0] + "</th></tr>";
          return "<tr><th scope=\"row\">" + x[0] + "</th>" + x[1].map(function (v) { return '<td class="num' + (x[3] && isNum(v) && v < 0 ? " neg" : "") + '">' + (isNum(v) ? x[2](v) : "–") + "</td>"; }).join("") + "</tr>";
        }).join("") +
        '</tbody></table></div><div class="rkr"><h4 class="subr">Otros indicadores</h4><dl class="facts rkfacts">' +
        (isNum(f.alpha) ? fact("Alpha 3 años", dec(f.alpha)) : "") + (isNum(f.beta) ? fact("Beta 3 años", dec(f.beta)) : "") +
        (isNum(f.r2) ? fact("R² 3 años", dec(f.r2, 1)) : "") +
        (f.mrent ? fact("Rentabilidad Morningstar", esc(f.mrent)) : "") + (f.mris ? fact("Riesgo Morningstar", esc(f.mris)) : "") + "</dl></div></div></section>";
    }

    // Específico por tipo
    if (f.t === "rf" && (isNum(f.dur) || isNum(f.vto) || isNum(f.tir) || f.cal)) {
      TB.car += '<section class="block"><h3>Cartera de bonos</h3><dl class="facts">' +
        (isNum(f.tir) ? fact("TIR", pct(f.tir, false, 2)) : "") + (isNum(f.dur) ? fact("Duración, años", dec(f.dur, 2)) : "") + (isNum(f.vto) ? fact("Vencimiento medio, años", dec(f.vto, 1)) : "") +
        (f.cal ? fact("Calidad crediticia media", esc(f.cal)) : "") + "</dl></section>";
    }
    if (f.t !== "rf" && (f.cap.some(isNum) || f.reg || f.sec || isNum(f.per))) {
      var cl = ["Gigante", "Grande", "Mediana", "Pequeña", "Micro"], capm = Math.max.apply(null, f.cap.map(function (v) { return isNum(v) ? v : 0; })) || 1;
      TB.car += '<section class="block"><h3>Tamaño de las empresas</h3>' + (f.cap.some(isNum) ? '<div class="bars">' + f.cap.map(function (v, i) {
        return isNum(v) ? bar(cl[i], v, capm, "", pct(v, false, 1)) : "";
      }).join("") + "</div>" : '<p class="note">Sin datos.</p>') + "</section>" +
        '<section class="block"><h3>Valoración y exposición</h3><dl class="facts">' +
        (isNum(f.per) ? fact("PER", dec(f.per, 1)) : "") + (isNum(f.pcf) ? fact("Precio / flujo de caja", dec(f.pcf, 1)) : "") +
        (isNum(f.gro) ? fact("Crecimiento esperado", pct(f.gro, false, 1)) : "") +
        (f.reg ? fact("Región principal", esc(f.reg[0]) + " " + pct(f.reg[1], false, 1)) : "") +
        (f.sec ? fact("Sector principal", esc(f.sec[0]) + " " + pct(f.sec[1], false, 1)) : "") + "</dl></section>";
    }

    TB.res += '<section class="block"><h3>Evolución reciente</h3><dl class="facts">' +
      [["1 día", r.d1], ["1 semana", r.w1], ["1 mes", r.m1], ["3 meses", r.m3], ["6 meses", r.m6]].map(function (x) {
        return fact(x[0], ret(x[1]));
      }).join("") +
      '<dt class="fsep" aria-hidden="true"></dt><dd class="fsep" aria-hidden="true"></dd>' +
      (f.cre ? fact("Fecha de creación", esc(f.cre)) : "") +
      (f.aum ? fact("Patrimonio del fondo", money(f.aum)) : "") +
      (f.nav ? fact("Valor liquidativo", money2(f.nav) + ' <span class="muted">(' + esc(f.nd) + ")</span>") : "") + "</dl></section>";

    TB.res += scoHtml(f);

    // Datos generales
    var cm = (window.COMMENTS && window.COMMENTS[f.id]) || [];
    TB.res += '<section class="block fwide"><h3>Comentarios de la gestora</h3>' + (cm.length
      ? cm.map(function (c) { return '<div class="comment"><p class="cm-h"><b>' + esc(c.d || "") + "</b>" + (c.s ? " · " + esc(c.s) : "") + '</p>' + (c.secs ? '<div class="cm-secs">' + c.secs.map(function (x) { return '<div class="cm-sec"><h4>' + esc(x.h) + "</h4><p>" + esc(x.t) + "</p></div>"; }).join("") + "</div>" : '<p class="cm-t">' + esc(c.t || "") + "</p>") + "</div>"; }).join("")
      : '<p class="muted">Todavía no hay comentarios de la gestora para este fondo.</p>') + "</section>";
    var TABS = [["res", "Resumen"], ["ris", "Riesgo"], ["car", "Cartera"]].filter(function (t) { return TB[t[0]]; });
    html += '<nav class="mstabs" role="tablist">' + TABS.map(function (t, i) { return '<button type="button" role="tab" data-tab="' + t[0] + '" class="' + (i ? "" : "on") + '">' + t[1] + "</button>"; }).join("") + "</nav>";
    TABS.forEach(function (t, i) { html += '<div class="mspanel' + (i ? "" : " on") + '" id="tab-' + t[0] + '"><div class="grid2">' + TB[t[0]] + "</div></div>"; });
    html += "</div>" + footer(pg(f));
    app.innerHTML = html;
    Array.prototype.forEach.call(app.querySelectorAll(".mstabs button"), function (bt) {
      bt.addEventListener("click", function () {
        Array.prototype.forEach.call(app.querySelectorAll(".mstabs button"), function (x) { x.classList.toggle("on", x === bt); });
        Array.prototype.forEach.call(app.querySelectorAll(".mspanel"), function (p) { p.classList.toggle("on", p.id === "tab-" + bt.getAttribute("data-tab")); });
      });
    });
    var ft = document.getElementById("fundtools");
    var ICN = { c: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">', Compartir: '<circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="M8.6 10.5l6.8-4M8.6 13.5l6.8 4"/>', Correo: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 7l9 6 9-6"/>', "Descargar PDF": '<path d="M12 3v12M7 11l5 5 5-5M5 21h14"/>' };
    if (ft) { ft.appendChild(shareBtn(f)); ft.appendChild(mailBtn(function () { return fundMail(f); })); ft.appendChild(deckBtn(function () { deckFund(f); })); }
    if (ft) Array.prototype.forEach.call(ft.querySelectorAll("button"), function (bt) { var k = bt.textContent.trim(); if (ICN[k] && !bt.querySelector(".bic")) { bt.insertAdjacentHTML("afterbegin", '<span class="bic">' + ICN.c + ICN[k] + "</svg></span>"); bt.classList.add("withic"); if (!bt.querySelector(".bl")) { Array.prototype.forEach.call(bt.childNodes, function (n) { if (n.nodeType === 3 && n.textContent.trim()) { var sp = document.createElement("span"); sp.className = "bl"; sp.textContent = n.textContent; bt.replaceChild(sp, n); } }); } } });
    var apb = document.getElementById("addpfBtn");
    if (apb) apb.addEventListener("click", function () {
      var p = pfById(document.getElementById("addpf").value);
      if (!p) return;
      if (p.lines.some(function (l) { return l.id === f.id; })) { apb.textContent = "Ya está"; return; }
      p.lines.push({ id: f.id, w: Math.max(0, Math.round((100 - sumW(p)) * 100) / 100) });
      savePf(); apb.textContent = "Añadido";
    });
  }

  function viewNotFound(kind) {
    setTitle("No encontrado");
    var msg = { fondo: "Este fondo no está en la web. Puede que haya salido de la selección o que el enlace esté incompleto.", cartera: "Esta cartera no está guardada en este navegador. Las carteras solo se guardan en el dispositivo donde se crearon.", stock: "Esta ficha de stock no está publicada." }[kind] || "Esta página no existe o el enlace no está completo.";
    app.innerHTML = '<div class="topbar"><a href="#/">← Inicio</a></div><h1>No encontrado</h1><p class="sub">' + esc(msg) + '</p>' +
      '<div class="box nf"><p>Puedes buscar el fondo con el buscador (atajo /) o ir a una de estas secciones:</p><p class="nfl"><a href="#/rv">Renta variable</a><a href="#/rf">Renta fija</a><a href="#/ucits">ETF Ucits</a><a href="#/usa">ETF Pro</a></p></div>' + footer("rv");
  }

  // ---------- utilidades comunes de comparador y carteras ----------
  var BETTER = {
    hi: "tir w1 m1 m3 m6 ytd y1 y3 y5 y10 rmed sh1 sh3 sh5 so1 so3 so5 mar1 mar3 mar5 alpha score scorec ddmax dd1 dd3 dd5 worst1 worst3 worst5 pos1 pos3 pos5".split(" "),
    lo: "vol1 vol3 vol5 neg1 neg3 neg5".split(" ")
  };
  var CMP_MAX = 4;
  var CMP_HIDE = "ddmax so1 so3 so5 rmed sh5 mar5 worst1 pos1 neg1 neg3 neg5".split(" "); // métricas que no salen en el comparador
  // Plazo común para la caída máxima: 3 años si todos los fondos lo tienen; si no, 1 año. Nunca se mezclan plazos distintos
  function cmpDd(fs) {
    var i = fs.every(function (f) { return f.dd && isNum(f.dd[1]); }) ? 1 : 0;
    return { l: "Caída máxima " + (i ? "3 años" : "1 año"), v: function (f) { return f.dd && isNum(f.dd[i]) ? f.dd[i] : null; } };
  }
  var CMP_MONTH = "worst3 pos3 worst5 pos5".split(" "); // van juntas en "Comportamiento mensual"
  var CMP_NOBAR = "beta r2 dur top10".split(" ");
  var CMP_COLORS = ["#851a2e", "#3b3b3b", "#1e7a4a", "#c27c0e"];
  var Y0 = FUNDS.concat(ETFF).reduce(function (a, f) { return Math.max(a, f.y0 || 0); }, 0) || new Date().getFullYear(), YEARS = [7, 6, 5, 4, 3, 2, 1, 0].map(function (k) { return Y0 - k; });

  function annOf(f, y) { var v = f.ann && f.ann[f.y0 - y]; return isNum(v) ? v : null; }
  function yearLabel(y) { return y === Y0 ? Y0 + " (" + String(META.annDate || "").slice(0, 5) + ")" : String(y); }
  function download(name, text, type) {
    var b = new Blob([text], { type: type }), u = URL.createObjectURL(b), a = document.createElement("a");
    a.href = u; a.download = name; document.body.appendChild(a); a.click(); a.remove();
    setTimeout(function () { URL.revokeObjectURL(u); }, 1000);
  }
  function parseNum(s) {
    var n = parseFloat(String(s == null ? "" : s).replace(",", "."));
    return isFinite(n) ? n : null;
  }
  function pickList(q, exclude, make) {
    var hits = FUNDS.filter(function (f) { return exclude.indexOf(f.id) === -1 && matches(f, q); }).slice(0, 8);
    return hits.length ? '<div class="list">' + hits.map(make).join("") + "</div>" : '<div class="list"><div class="empty">Sin resultados</div></div>';
  }
  function bars(items, max, signed) {
    return '<div class="bars">' + items.map(function (x) {
      return bar(x[0], x[1], max, signed ? (x[1] < 0 ? "neg" : "pos") : "", signed ? '<span class="' + cls(x[1]) + '">' + pct(x[1], true, 1) + "</span>" : pct(x[1], false, 1));
    }).join("") + "</div>";
  }

  // ---------- comparador ----------
  function hashFor(ids) { return "#/comparar" + (ids.length ? "/" + ids.map(encodeURIComponent).join(",") : ""); }


  /* ---- Correo y PDF ---- */
  var MESES = ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"];
  function mailClean(t) {
    return String(t == null ? "" : t).replace(/[\u2014\u2013\u2212]/g, ",").replace(/(^|[\s(])-(?=\d)/g, "$1menos ").replace(/\s[-\/]\s/g, ", ").replace(/[-\/]/g, " ").replace(/ {2,}/g, " ").replace(/ +,/g, ",").replace(/[ \t]+\n/g, "\n");
  }
  function dlong(d) { var m = /^(\d{1,2})\/(\d{1,2})\/(\d{4})$/.exec(d || ""); return m ? (+m[1]) + " de " + MESES[+m[2] - 1] + " de " + m[3] : (d || ""); }
  function plainP(v, d) { return isNum(v) ? pct(v, false, d == null ? 1 : d) : "sin dato"; }
  function wAvgF(lines, fn) {
    var tw = 0, r = 0;
    lines.forEach(function (l) { var f = byId(l.id), v = f ? fn(f) : null; if (f && l.w > 0 && isNum(v)) { tw += l.w; r += l.w * v; } });
    return tw ? r / tw : null;
  }
  function mailYear() { var m = /(\d{4})$/.exec((META && (META.rv || META.rf)) || ""); return m ? +m[1] : new Date().getFullYear(); }
  function volWord(v) { return !isNum(v) ? "" : v < 5 ? "baja" : v < 12 ? "moderada" : "elevada"; }
  function shWord(v) { return !isNum(v) ? "" : v >= 1 ? "muy buena" : v >= 0.5 ? "buena" : v > 0 ? "moderada" : "floja"; }
  function linesText(lines, amount) {
    return lines.map(function (l, i) {
      var f = byId(l.id); if (!f) return "";
      return (i + 1) + ". " + f.full + " (" + f.g + ")\n   Peso " + nf(l.w, 1) + "%" + (amount > 0 ? ", " + nf(amount * l.w / 100, 0) + " €" : "") + ", " + f.c + ". Rentabilidad a 1 año: " + plainP(f.ret.y1) + ".";
    }).filter(Boolean).join("\n");
  }
  var MAIL_PIE = "\n\nComo siempre, te recuerdo que la rentabilidad pasada no garantiza resultados futuros. Esta información es orientativa, no constituye asesoramiento personalizado.";
  function pick(a) { return a[Math.floor(Math.random() * a.length)]; }
  function fundQ(f) {
    var r = f.ret, n = 0, t = 0;
    [[r.y1, 0], [r.ytd, 0], [r.y3, 0], [f.sharpe && f.sharpe[0], 0.5], [f.alpha, 0]].forEach(function (x) { if (isNum(x[0])) { t++; if (x[0] > x[1]) n++; } });
    return t < 3 ? 0 : n / t >= 0.8 ? 1 : n / t <= 0.4 ? -1 : 0;
  }
  var ACOMP = [
    "Mi idea es que cualquier decisión se tome con calma y con sentido para ti, sin prisas. Lo importante no es acertar con un fondo concreto, sino que tu cartera te permita dormir tranquilo y avanzar hacia tus objetivos.",
    "Quiero que tengas claro que no se trata solo de elegir un producto: me interesa que encaje con tu situación, con tu horizonte y con la tranquilidad que necesitas. Si algo cambia en tu vida o en tus planes, lo ajustamos.",
    "Seguiré pendiente de la evolución y te iré informando de lo relevante, para que no tengas que estar pendiente tú. Tu confianza es lo que más valoro y mi trabajo es cuidarla.",
    "Prefiero que tomemos las decisiones juntos y con toda la información sobre la mesa, tanto lo bueno como lo que conviene vigilar. Así estarás siempre al tanto de lo que tienes y de por qué lo tienes."];
  function listJoin(a) { return a.length < 2 ? a.join("") : a.slice(0, -1).join(", ") + " y " + a[a.length - 1]; }
  function fundMail(f) {
    var r = f.ret, rf = f.t === "rf", y = mailYear(), L = [], v1 = f.vol && f.vol[0], sh = f.sharpe && f.sharpe[0];
    var q = fundQ(f), fi = pick([
      "Como te comentaba, te hago llegar la información de " + f.full + ", un fondo de " + f.g + " de la categoría " + f.c + ", para que puedas verlo con calma.",
      "Te escribo para compartir contigo la información de " + f.full + ", un fondo de " + f.g + " de la categoría " + f.c + ".",
      "Te envío la ficha de " + f.full + ", fondo de " + f.g + " (categoría " + f.c + "), para que la puedas revisar con tranquilidad."]);
    if (q > 0) fi += " " + pick(["Es un fondo cuyos números recientes acompañan.", "Tiene un comportamiento que me parece interesante destacar."]);
    if (q < 0) fi += " " + pick(["Te lo planteo con una visión de medio y largo plazo, que es donde tiene más sentido valorarlo.", "Conviene analizarlo con perspectiva y dentro del conjunto de tu cartera."]);
    L.push("Hola,", "", fi + " Los datos están actualizados a " + dlong(f.nd) + ".", "");
    var p = [];
    if (isNum(r.y3)) p.push("En los últimos tres años ha ofrecido una rentabilidad anualizada del " + plainP(r.y3) + (isNum(r.y5) ? " (y del " + plainP(r.y5) + " anual a cinco años)" : ""));
    if (isNum(r.y1)) p.push(r.y1 < 0 ? "en el último año ha cedido un " + plainP(Math.abs(r.y1)) + (isNum(r.ytd) ? (r.ytd < 0 ? " y en lo que va de año cede un " + plainP(Math.abs(r.ytd)) : ", con un " + plainP(r.ytd) + " en lo que va de año") : "") : "en el último año acumula un " + plainP(r.y1) + (isNum(r.ytd) ? ", con un " + plainP(r.ytd) + " en lo que va de año" : ""));
    var sent = p.length ? p.join(", y ").replace(/^./, function (c) { return c.toUpperCase(); }) + "." : "";
    if (isNum(v1)) sent += " Lo ha hecho con una volatilidad " + volWord(v1) + " (" + plainP(v1) + " a un año)" + (isNum(sh) ? " y una relación entre rentabilidad y riesgo " + shWord(sh) + " (Sharpe de " + nf(sh, 2) + ")" : "") + ".";
    if (f.stars) sent += " Morningstar lo califica con " + f.stars + (f.stars === 1 ? " estrella" : " estrellas") + ".";
    if (sent) L.push(pick(["En pocas palabras", "Resumen", "Lo esencial"]), sent.trim(), "");
    var st = [];
    if (isNum(r.y3) && r.y3 > 0) st.push("una rentabilidad anualizada positiva del " + plainP(r.y3) + " a tres años");
    if (isNum(r.y5) && r.y5 > 0) st.push("un " + plainP(r.y5) + " anual a cinco años");
    if (isNum(r.y10) && r.y10 > 0) st.push("un " + plainP(r.y10) + " anual a diez años");
    if (f.pos && isNum(f.pos[0]) && f.pos[0] >= 50) st.push("meses positivos en el " + nf(f.pos[0], 0) + "% de los últimos doce");
    if (isNum(f.alpha) && f.alpha > 0) st.push("un alpha positivo de " + nf(f.alpha, 2) + " frente a su referencia");
    if (isNum(sh) && sh >= 0.5) st.push("una buena relación entre rentabilidad y riesgo (Sharpe de " + nf(sh, 2) + ")");
    if (isNum(f.beta) && f.beta < 0.8) st.push("una beta contenida de " + nf(f.beta, 2) + ", que suele amortiguar las caídas del mercado");
    if (f.stars >= 4) st.push("una calificación de " + f.stars + " estrellas de Morningstar");
    var bestY = null; (f.ann || []).forEach(function (v, i) { if (i >= 1 && i <= 5 && isNum(v) && v > 0 && (!bestY || v > bestY.v)) bestY = { v: v, y: y - i }; });
    if (bestY) st.push("un " + plainP(bestY.v) + " en " + bestY.y + ", su mejor año reciente");
    st = st.slice(0, q < 0 ? 4 : 3);
    if (st.length) L.push(pick(["Puntos a favor", "Lo que más me gusta", "Aspectos positivos"]), "Entre sus puntos fuertes, destaca " + listJoin(st) + ".", "");
    L.push(pick(["Cómo ha evolucionado", "Evolución", "Rentabilidades"]));
    L.push("• Última semana: " + plainP(r.w1) + ", último mes: " + plainP(r.m1) + ", tres meses: " + plainP(r.m3), "• Seis meses: " + plainP(r.m6) + ", en el año: " + plainP(r.ytd) + ", un año: " + plainP(r.y1));
    L.push("• Tres años: " + plainP(r.y3) + " anual, cinco años: " + plainP(r.y5) + " anual" + (isNum(r.y10) ? ", diez años: " + plainP(r.y10) + " anual" : ""));
    var yrs = [];
    (f.ann || []).forEach(function (v, i) { if (i >= 1 && i <= 5 && isNum(v)) yrs.push((y - i) + " (" + plainP(v) + ")"); });
    if (yrs.length) L.push("• Año a año: " + listJoin(yrs));
    L.push("");
    var bad = [];
    if (f.dd && isNum(f.dd[4])) bad.push("su caída máxima histórica ha sido del " + plainP(Math.abs(f.dd[4])));
    if (f.worst && isNum(f.worst[0])) bad.push(f.worst[0] < 0 ? "el peor mes del último año supuso un retroceso del " + plainP(Math.abs(f.worst[0])) : "no ha tenido meses negativos en el último año");
    if (f.pos && isNum(f.pos[0])) bad.push("ha cerrado en positivo el " + nf(f.pos[0], 0) + "% de los meses del último año");
    var risk = bad.length ? pick(["Para hacerte una idea de cómo se comporta cuando vienen mal dadas, ", "Mirando también la parte de riesgo, ", "En cuanto al comportamiento en momentos complicados, "]) + listJoin(bad) + "." : "";
    if (isNum(f.beta)) risk += " Su beta a tres años es de " + nf(f.beta, 2) + (f.beta < 0.8 ? ", lo que indica que suele amortiguar las caídas del mercado." : f.beta > 1.1 ? ", por lo que tiende a amplificar los movimientos del mercado." : ", es decir, sigue al mercado de cerca.");
    var w = [];
    if (isNum(v1) && v1 >= 15) w.push("su volatilidad es elevada y puede registrar oscilaciones amplias a corto plazo");
    if (isNum(f.top10) && f.top10 >= 45) w.push("la cartera está concentrada, con pocas posiciones explicando buena parte del resultado");
    if (isNum(f.alpha) && f.alpha < 0) w.push("en tres años ha quedado algo por debajo de su referencia (alpha de " + nf(f.alpha, 2) + ")");
    if (w.length) risk += (q > 0 ? " Como en toda inversión, conviene recordar que " : " Conviene tener presente que ") + listJoin(w) + ".";
    if (risk && q < 0) risk += " Son oscilaciones normales en este tipo de activos y el objetivo del fondo es a medio y largo plazo.";
    if (risk) L.push(pick(["Qué conviene tener presente", "Riesgo y comportamiento", "Para tener en cuenta"]), risk.trim(), "");
    var inside = [];
    if (rf) {
      if (isNum(f.dur)) inside.push("una duración de " + nf(f.dur, 2) + " años");
      if (f.cal) inside.push("una calidad crediticia media " + f.cal);
      if (isNum(f.tir)) inside.push("una rentabilidad al vencimiento (TIR) del " + plainP(f.tir, 2));
    } else {
      if (f.reg && f.reg[0]) inside.push("un " + nf(f.reg[1], 0) + "% en " + f.reg[0]);
      if (f.sec && f.sec[0]) inside.push("un " + nf(f.sec[1], 0) + "% en el sector " + String(f.sec[0]).toLowerCase());
      if (isNum(f.per)) inside.push("un PER medio de " + nf(f.per, 1));
    }
    var insTxt = inside.length ? "La cartera tiene " + listJoin(inside) + "." : "";
    if (isNum(f.top10)) insTxt += (insTxt ? " " : "") + "Las diez mayores posiciones suponen el " + nf(f.top10, 0) + "% del total.";
    if (insTxt) L.push("Qué lleva dentro", insTxt, "");
    var cm = (window.COMMENTS && window.COMMENTS[f.id]) || [];
    if (cm.length && cm[0].t) L.push("Lo que dice la gestora (" + (cm[0].d || "último comentario") + ")", cm[0].t, "");
    var d = ["ISIN " + f.id];
    if (f.aum) d.push("patrimonio de " + String(f.aum).replace(/\s*[A-Z]{3}$/, "").replace(".", ",") + " millones de " + (/USD$/.test(f.aum) ? "dólares" : "euros"));
    if (f.cre) d.push("creado el " + dlong(f.cre));
    L.push(pick(["Si te parece bien, lo comentamos con calma y vemos qué papel podría jugar en tu cartera según tu perfil y tu horizonte de inversión. Quedo a tu disposición para cualquier duda.", "Cuando quieras lo vemos con más detalle y valoramos si encaja con tu perfil y tus objetivos. Quedo a tu disposición.", "Si te interesa, lo repasamos juntos y vemos cómo podría encajar en tu cartera. Cualquier duda, me dices."]));
    return { subject: "Información del fondo " + f.full, body: mailClean(L.join("\n")) + MAIL_PIE, chart: function () { return mcFund(f); } };
  }
  function pfMail(name, amount, lines, extra) {
    var L = [], fs = lines.map(function (l) { return { l: l, f: byId(l.id) }; }).filter(function (x) { return x.f; }), tw = 0, rfW = 0, gs = {}, idx = 0;
    lines.forEach(function (l) { tw += l.w; });
    fs.forEach(function (x) { if (x.f.t === "rf") rfW += x.l.w; gs[x.f.g] = 1; if (x.f.idx) idx++; });
    var ng = Object.keys(gs).length;
    var pa = wAvgF(lines, function (f) { return f.ret.ytd; }), pb = wAvgF(lines, function (f) { return f.ret.y1; }), pq = isNum(pa) && isNum(pb) ? (pa > 0 && pb > 0 ? 1 : pa < 0 || pb < 0 ? -1 : 0) : 0;
    var pi = pick(["Te hago llegar la propuesta de cartera", "Te comparto la propuesta de cartera", "Te envío la propuesta de cartera"]) + " \"" + (name || "Cartera") + "\"" + (amount > 0 ? " para un importe de " + nf(amount, 0) + " euros" : "") + ", que he preparado con datos a " + dlong(META && (META.rv || META.rf)) + ".";
    if (pq > 0) pi += " " + pick(["Los datos recientes acompañan a la propuesta.", "Su comportamiento reciente es positivo."]);
    if (pq < 0) pi += " " + pick(["Está pensada con un horizonte de medio y largo plazo, que es donde tiene más sentido valorarla.", "Te la presento con perspectiva, ya que su objetivo va más allá del corto plazo."]);
    L.push("Hola,", "", pi, "");
    var intro = "Está formada por " + fs.length + " fondos de " + ng + (ng === 1 ? " gestora" : " gestoras diferentes");
    if (tw > 0) intro += ", con un " + nf(rfW / tw * 100, 0) + "% en renta fija y un " + nf((tw - rfW) / tw * 100, 0) + "% en renta variable";
    intro += idx ? "." : ", todos de gestión activa.";
    L.push(pick(["Cómo está construida", "Estructura", "Cómo está planteada"]), intro + (extra ? "\n" + extra.replace(/^Perfil:?\s*([^.\n]*)\.?/i, "El perfil de inversión es $1.").replace(/^El perfil de inversión es (\S+?)ora\./, "El perfil de inversión es $1or.").replace(/^El perfil de inversión es (\S+?)ada\./, "El perfil de inversión es $1ado.") : ""), "");
    L.push("Composición", linesText(lines, amount), "");
    var a = wAvgF(lines, function (f) { return f.ret.ytd; }), b = wAvgF(lines, function (f) { return f.ret.y1; }), c = wAvgF(lines, function (f) { return f.ret.y3; }), v = wAvgF(lines, function (f) { return f.vol && f.vol[0]; }), sh = wAvgF(lines, function (f) { return f.sharpe && f.sharpe[0]; });
    var perf = "Con los datos actuales, la rentabilidad media ponderada de los fondos se sitúa en el " + plainP(a) + " en el año, del " + plainP(b) + " a un año y del " + plainP(c) + " anual a tres años";
    if (isNum(v)) perf += ", con una volatilidad media del " + plainP(v) + (isNum(sh) ? " y un Sharpe medio de " + nf(sh, 2) : "");
    perf += ".";
    var ps = [], npos = fs.filter(function (x) { return isNum(x.f.ret.y1) && x.f.ret.y1 > 0; }).length;
    if (isNum(c) && c > 0) ps.push("una rentabilidad media anualizada del " + plainP(c) + " a tres años");
    if (npos && npos >= fs.length / 2) ps.push(npos + " de los " + fs.length + " fondos con rentabilidad positiva en el último año");
    if (ng >= 3) ps.push("diversificación entre " + ng + " gestoras");
    if (isNum(sh) && sh >= 0.5) ps.push("una buena relación entre rentabilidad y riesgo (Sharpe medio de " + nf(sh, 2) + ")");
    if (!ps.length && fs.length) ps.push("una cartera construida con fondos de gestión activa y seguimiento cercano");
    if (ps.length) L.push(pick(["Puntos a favor", "Lo más destacable", "Aspectos positivos"]), "Entre los puntos fuertes de la propuesta, destaca " + listJoin(ps.slice(0, 4)) + ".", "");
    L.push(pick(["Cómo se ha comportado", "Evolución de la cartera", "Resultados hasta ahora"]), perf, "");
    var sorted = fs.slice().sort(function (p, q) { return q.l.w - p.l.w; }), best = null, worst = null;
    fs.forEach(function (x) { if (isNum(x.f.ret.y1)) { if (!best || x.f.ret.y1 > best.f.ret.y1) best = x; if (!worst || x.f.ret.y1 < worst.f.ret.y1) worst = x; } });
    var P = [];
    if (sorted.length) P.push("La mayor posición es " + sorted[0].f.full + ", con un " + nf(sorted[0].l.w, 1) + "% de la cartera.");
    if (best) P.push("El fondo que mejor ha funcionado en el último año es " + best.f.full + " (" + plainP(best.f.ret.y1) + ").");
    if (worst && worst !== best) P.push(pq > 0 ? "El de comportamiento más contenido es " + worst.f.full + " (" + plainP(worst.f.ret.y1) + ")." : "El fondo con un comportamiento más moderado en el último año es " + worst.f.full + " (" + plainP(worst.f.ret.y1) + "), que seguimos con atención.");
    if (Math.abs(tw - 100) > 0.5) P.push("Ten en cuenta que los pesos suman " + nf(tw, 1) + "%.");
    L.push(pick(["A tener en cuenta", "Detalles de la cartera", "Para valorar"]), P.join(" ") + (pq < 0 ? " Es una cartera pensada para el medio y largo plazo, y los movimientos recientes entran dentro de lo esperable." : ""), "");
    L.push(pick(["Si te parece, la repasamos juntos y la ajustamos a tu perfil de riesgo y a tus objetivos. Quedo a tu disposición para cualquier duda.", "Cuando te venga bien la comentamos con calma y la adaptamos a lo que necesites. Quedo a tu disposición.", "Si te encaja, la vemos juntos y afinamos lo que haga falta. Cualquier duda, me dices."]));
    return { subject: "Propuesta de cartera: " + (name || ""), body: mailClean(L.join("\n")) + MAIL_PIE, chart: function () { return mcPf(name, amount, fs.filter(function (x) { return x.l.w > 0; }), tw, rfW); } };
  }
  /* ---- Gráficos para los correos ---- */
  var MC = { br: "#851a2e", bl: "#111114", ink: "#111114", mut: "#111114", trk: "rgba(10,10,10,.14)", pos: "#1f7a4d", neg: "#111114", line: "rgba(10,10,10,.14)" };
  function mcCanvas(h) { var c = document.createElement("canvas"); c.width = 1200; c.height = h; var g = c.getContext("2d"); g.fillStyle = "#fff"; g.fillRect(0, 0, 1200, h); return [c, g]; }
  function mcRR(g, x, y, w, h, r) { r = Math.min(r, h / 2, w / 2); g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); }
  function mcTitle(g, t, sub) {
    g.fillStyle = MC.br; g.fillRect(0, 0, 1200, 14);
    g.fillStyle = MC.ink; g.font = "bold 40px Arial, sans-serif"; g.textAlign = "left"; g.fillText(t.length > 50 ? t.slice(0, 48) + "…" : t, 50, 78);
    g.fillStyle = MC.mut; g.font = "24px Arial, sans-serif"; g.fillText(sub, 50, 114);
    g.fillStyle = MC.line; g.fillRect(50, 138, 1100, 2);
  }
  function mcFoot(g, H, txt) {
    g.fillStyle = MC.line; g.fillRect(50, H - 62, 1100, 2);
    g.fillStyle = MC.mut; g.font = "19px Arial, sans-serif"; g.textAlign = "left"; g.fillText(txt, 50, H - 28);
    g.fillStyle = MC.br; g.font = "bold 19px Arial, sans-serif"; g.textAlign = "right"; g.fillText("RENTA 4 BANCO", 1150, H - 28);
  }
  function mcFund(f) {
    var y = mailYear(), items = [];
    (f.ann || []).forEach(function (v, i) { if (i <= 5 && isNum(v)) items.push([i === 0 ? "Año actual" : String(y - i), v]); });
    var sub = "Rentabilidad año a año";
    if (items.length < 3) { items = [["1 mes", f.ret.m1], ["3 meses", f.ret.m3], ["6 meses", f.ret.m6], ["En el año", f.ret.ytd], ["1 año", f.ret.y1], ["3 años anual", f.ret.y3]].filter(function (p) { return isNum(p[1]); }); sub = "Rentabilidad por periodos"; }
    items.reverse();
    var H = 190 + items.length * 64 + 90, cg = mcCanvas(H), c = cg[0], g = cg[1];
    mcTitle(g, f.full, sub + " · " + f.g);
    var mn = 0, mx = 1; items.forEach(function (p) { mn = Math.min(mn, p[1]); mx = Math.max(mx, p[1]); });
    var x0 = 250, w = 640, k = w / (mx - mn), zx = x0 + (-mn) * k;
    items.forEach(function (p, i) {
      var yy = 170 + i * 64, bw = Math.max(6, Math.abs(p[1]) * k), bx = p[1] < 0 ? zx - bw : zx;
      g.fillStyle = MC.ink; g.font = "26px Arial, sans-serif"; g.textAlign = "right"; g.fillText(p[0], x0 - 24, yy + 34);
      g.fillStyle = MC.trk; mcRR(g, x0, yy + 8, w, 34, 17); g.fill();
      g.fillStyle = p[1] < 0 ? MC.neg : MC.pos; mcRR(g, bx, yy + 8, bw, 34, 17); g.fill();
      g.fillStyle = p[1] < 0 ? MC.neg : MC.pos; g.font = "bold 28px Arial, sans-serif"; g.textAlign = "left"; g.fillText((p[1] > 0 ? "+" : "") + nf(p[1], 1) + "%", x0 + w + 22, yy + 36);
    });
    if (mn < 0) { g.fillStyle = MC.ink; g.fillRect(zx - 1, 162, 2, items.length * 64 + 4); }
    mcFoot(g, H, "Datos a " + dlong(f.nd) + ". La rentabilidad pasada no garantiza resultados futuros.");
    return c.toDataURL("image/png");
  }
  function mcPf(name, amount, fs, tw, rfW) {
    var H = Math.max(700, 200 + fs.length * 58 + 90), cg = mcCanvas(H), c = cg[0], g = cg[1];
    mcTitle(g, name || "Cartera", "Composición" + (amount > 0 ? " · " + nf(amount, 0) + " €" : "") + " · " + fs.length + " fondos");
    var cx = 270, cy = 380, R = 160, rfp = tw ? rfW / tw : 0, a0 = -Math.PI / 2;
    function arc(a, b, col) { g.beginPath(); g.moveTo(cx, cy); g.arc(cx, cy, R, a, b); g.closePath(); g.fillStyle = col; g.fill(); }
    if (rfp > 0) arc(a0, a0 + rfp * 2 * Math.PI, MC.br);
    if (rfp < 1) arc(a0 + rfp * 2 * Math.PI, a0 + 2 * Math.PI, MC.bl);
    g.beginPath(); g.arc(cx, cy, R * 0.6, 0, 2 * Math.PI); g.fillStyle = "#fff"; g.fill();
    g.fillStyle = MC.ink; g.textAlign = "center"; g.font = "bold 58px Arial, sans-serif"; g.fillText(String(fs.length), cx, cy + 14); g.font = "20px Arial, sans-serif"; g.fillStyle = MC.mut; g.fillText("FONDOS", cx, cy + 46);
    g.textAlign = "left"; g.font = "24px Arial, sans-serif";
    g.fillStyle = MC.br; mcRR(g, 80, 600, 20, 20, 5); g.fill(); g.fillStyle = MC.ink; g.fillText("Renta fija " + nf(rfp * 100, 0) + "%", 112, 618);
    g.fillStyle = MC.bl; mcRR(g, 80, 640, 20, 20, 5); g.fill(); g.fillStyle = MC.ink; g.fillText("Renta variable " + nf(100 - rfp * 100, 0) + "%", 112, 658);
    var mx = 1; fs.forEach(function (x) { mx = Math.max(mx, x.l.w); });
    fs.slice().sort(function (p, q) { return q.l.w - p.l.w; }).forEach(function (x, i) {
      var yy = 176 + i * 58, bx = 540, bw = 470, nm = x.f.full.length > 40 ? x.f.full.slice(0, 39) + "…" : x.f.full;
      g.fillStyle = MC.ink; g.font = "21px Arial, sans-serif"; g.textAlign = "left"; g.fillText(nm, bx, yy + 14);
      g.fillStyle = MC.trk; mcRR(g, bx, yy + 24, bw, 14, 7); g.fill();
      g.fillStyle = x.f.t === "rf" ? MC.br : MC.bl; mcRR(g, bx, yy + 24, Math.max(10, x.l.w / mx * bw), 14, 7); g.fill();
      g.fillStyle = MC.ink; g.font = "bold 24px Arial, sans-serif"; g.textAlign = "right"; g.fillText(nf(x.l.w, 1) + "%", 1150, yy + 36);
    });
    mcFoot(g, H, "Información orientativa, no es asesoramiento personalizado.");
    return c.toDataURL("image/png");
  }
  function mcBlock(g, y, title, rows, max, hasPrev) {
    g.fillStyle = MC.br; g.font = "bold 22px Arial, sans-serif"; g.textAlign = "left"; g.fillText(title.toUpperCase(), 50, y);
    g.fillStyle = MC.br; g.fillRect(50, y + 10, 1100, 2);
    var bx = 400, bw = 520, mx = max || 0;
    if (!max) rows.forEach(function (r) { mx = Math.max(mx, r.v, isNum(r.p) ? r.p : 0); });
    mx = max || mx * 1.12;
    rows.forEach(function (r, i) {
      var cy = y + 52 + i * 52;
      g.fillStyle = MC.ink; g.font = "24px Arial, sans-serif"; g.textAlign = "left"; g.fillText(r.n, 50, cy + 8);
      g.fillStyle = MC.trk; mcRR(g, bx, cy - 10, bw, 22, 11); g.fill();
      g.fillStyle = r.c; mcRR(g, bx, cy - 10, Math.max(8, r.v / mx * bw), 22, 11); g.fill();
      if (isNum(r.p)) { var px = bx + Math.min(r.p, mx) / mx * bw; g.fillStyle = MC.ink; g.fillRect(px - 1.5, cy - 17, 3, 36); }
      g.fillStyle = MC.ink; g.font = "bold 26px Arial, sans-serif"; g.fillText(r.t, bx + bw + 24, cy + 9);
    });
    return y + 52 + rows.length * 52 + 18;
  }
  function mailHtml(text, url) {
    var ff = "font-family:Arial,Helvetica,sans-serif;color:#111114;", h = '<div style="max-width:640px;' + ff + '"><div style="height:6px;background:#2f5bea;border-radius:3px;margin:0 0 18px"></div>', blocks = text.split(/\n\s*\n/), shown = false;
    blocks.forEach(function (bl, i) {
      var ls = bl.split("\n").filter(function (x) { return x.trim(); });
      if (!ls.length) return;
      var head = ls.length > 1 && ls[0].length <= 42 && !/[.:]$/.test(ls[0]) && !/^[\u2022\u00b7]/.test(ls[0]) && !/^\d+\./.test(ls[0]);
      var small = /^Como siempre, te recuerdo/.test(ls[0]);
      var inner = (head ? '<div style="font-size:12px;font-weight:700;letter-spacing:.09em;text-transform:uppercase;color:#2f5bea;margin:0 0 5px">' + esc(ls[0]) + "</div>" : "") +
        (head ? ls.slice(1) : ls).map(function (x) { return /^[\u2022\u00b7]/.test(x) ? '<div style="padding-left:14px;text-indent:-14px;margin:2px 0">' + esc(x) + "</div>" : esc(x); }).join("<br>");
      h += '<div style="margin:0 0 16px;font-size:' + (small ? "12px;color:#111114;border-top:1px solid rgba(10,10,10,.16);padding-top:12px" : "14.5px") + ';line-height:1.55">' + inner + "</div>";
      if (!shown && url && (i >= 2 || i === blocks.length - 1)) { shown = true; h += '<div style="margin:4px 0 20px"><img src="' + url + '" width="600" alt="Gráfico" style="display:block;max-width:100%;height:auto;border:1px solid rgba(10,10,10,.16);border-radius:10px"></div>'; }
    });
    return h + "</div>";
  }
  function mailModal(m) {
    var ov = document.getElementById("mailov");
    if (ov) ov.remove();
    ov = document.createElement("div"); ov.id = "mailov"; ov.className = "mov"; ov.setAttribute("role", "dialog"); ov.setAttribute("aria-label", "Redactar correo");
    ov.innerHTML = '<div class="mbox"><div class="mhd"><b>Correo</b><button type="button" class="gx" id="mclose">Cerrar</button></div>' +
      '<label class="mlb">Asunto<input class="inp" id="msub" maxlength="200"></label><label class="mlb">Mensaje<textarea class="inp" id="mbody" rows="16"></textarea></label>' + (m.chart ? '<div class="mlb">Gráfico del correo<img id="mimg" alt="Gráfico" style="display:block;width:100%;max-width:560px;border:1px solid rgba(10,10,10,.16);border-radius:8px;margin-top:6px"></div>' : "") +
      '<div class="row">' + (m.chart ? '<button type="button" class="btn" id="mcopyr">Copiar con gráfico</button>' : "") + '<button type="button" class="btn' + (m.chart ? " ghost" : "") + '" id="mcopy">Copiar mensaje</button>' + (m.chart ? '<a class="btn ghost" id="mdl" href="#" download="grafico.png">Descargar gráfico</a>' : "") + '<button type="button" class="btn ghost" id="mcopys">Copiar asunto</button><a class="btn ghost" id="mopen" href="#">Abrir en mi correo</a></div>' +
      '<p class="note" id="mnote">Puedes editar el texto antes de copiarlo. Sin destinatario: añádelo en tu correo.</p></div>';
    document.body.appendChild(ov);
    var sub = ov.querySelector("#msub"), body = ov.querySelector("#mbody"), note = ov.querySelector("#mnote");
    sub.value = m.subject; body.value = m.body;
    function close() { ov.remove(); document.removeEventListener("keydown", esc2); }
    function esc2(e) { if (e.key === "Escape") close(); }
    document.addEventListener("keydown", esc2);
    ov.addEventListener("click", function (e) { if (e.target === ov) close(); });
    ov.querySelector("#mclose").addEventListener("click", close);
    function copy(txt, msg) {
      function ok() { note.textContent = msg; }
      function fb() { body.focus(); body.select(); try { document.execCommand("copy"); ok(); } catch (x) { note.textContent = "No se pudo copiar, selecciona el texto y cópialo a mano."; } }
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(txt).then(ok, fb); else fb();
    }
    ov.querySelector("#mcopy").addEventListener("click", function () { copy(body.value, "Mensaje copiado."); });
    if (m.chart) {
      var url = ""; try { url = m.chart(); } catch (x) { url = ""; }
      var im = ov.querySelector("#mimg"), dl = ov.querySelector("#mdl"), cr = ov.querySelector("#mcopyr");
      if (url) { im.src = url; dl.href = url; } else { im.style.display = "none"; }
      cr.addEventListener("click", function () {
        var tx = body.value, h = mailHtml(body.value, url);
        function fb() { note.textContent = "Tu navegador no permite copiar con formato. Usa Copiar mensaje y Descargar gráfico, y adjunta la imagen."; }
        if (navigator.clipboard && window.ClipboardItem) {
          navigator.clipboard.write([new ClipboardItem({ "text/html": new Blob([h], { type: "text/html" }), "text/plain": new Blob([tx], { type: "text/plain" }) })]).then(function () { note.textContent = "Copiado con el gráfico. Pégalo en tu correo (si no sale la imagen, usa Descargar gráfico y adjúntala)."; }, fb);
        } else fb();
      });
    }
    ov.querySelector("#mcopys").addEventListener("click", function () { copy(sub.value, "Asunto copiado."); });
    ov.querySelector("#mopen").addEventListener("click", function (e) {
      e.preventDefault();
      var b = body.value, cut = b.length > 1800;
      if (cut) b = b.slice(0, 1800) + "...";
      location.href = "mailto:?subject=" + encodeURIComponent(sub.value) + "&body=" + encodeURIComponent(b);
      if (cut) note.textContent = "El mensaje es largo: tu correo solo recibe el principio. Usa Copiar mensaje para llevarlo entero.";
    });
    body.focus();
  }
  function mailBtn(fn, cls) {
    var b = document.createElement("button"); b.type = "button"; b.className = cls || "btn ghost"; b.textContent = "Correo";
    b.addEventListener("click", function () { mailModal(fn()); });
    return b;
  }
  function shareBtn(f) {
    var b = document.createElement("button"); b.type = "button"; b.className = "btn ghost"; b.innerHTML = '<span class="bl">Compartir</span>';
    b.addEventListener("click", function () {
      var url = location.origin + location.pathname + "#/fondo/" + encodeURIComponent(f.id), txt = f.full + " (" + f.g + ")";
      function copied() { var l = b.querySelector(".bl"); if (l) { l.textContent = "Enlace copiado"; setTimeout(function () { l.textContent = "Compartir"; }, 2200); } }
      function fb() {
        var t = document.createElement("textarea"); t.value = url; t.style.position = "fixed"; t.style.opacity = "0"; document.body.appendChild(t); t.select();
        try { document.execCommand("copy"); copied(); } catch (e) { window.prompt("Copia el enlace:", url); } document.body.removeChild(t);
      }
      if (navigator.share) { navigator.share({ title: txt, url: url }).catch(function () { /* cancelado */ }); }
      else if (navigator.clipboard && navigator.clipboard.writeText) { navigator.clipboard.writeText(url).then(copied, fb); }
      else fb();
    });
    return b;
  }

  /* ---- Presentación en PDF (formato cliente) ---- */
  function dkp(v, d) { return isNum(v) ? nf(v, d == null ? 1 : d) + "%" : "n.d."; }
  function dkv(v, d) { return '<b class="' + (isNum(v) && v < 0 ? "ng" : "") + '">' + dkp(v, d) + "</b>"; }
  function dkDate() { return new Date().toLocaleDateString("es-ES", { day: "numeric", month: "long", year: "numeric" }); }
  function dkFoot(n) { return '<div class="dk-ft"><span>Datos a ' + esc(META && (META.rv || META.rf) || "") + '</span><span>' + n + "</span></div>"; }
  function dkSlide(title, sub, body, n) {
    return '<section class="dk-s"><div class="dk-top"><div><h2>' + esc(title) + "</h2>" + (sub ? "<p>" + esc(sub) + "</p>" : "") + '</div><span class="dk-bd">Renta 4 Banco</span></div><div class="dk-body">' + body + "</div>" + dkFoot(n) + "</section>";
  }
  function dkCover(kicker, title, sub, stats) {
    return '<section class="dk-s dk-cv"><div class="dk-sh1"></div><div class="dk-sh2"></div><div class="dk-cvt"><div class="dk-k">' + esc(kicker) + "</div><h1>" + esc(title) + "</h1><p>" + esc(sub) + "</p></div>" +
      (stats && stats.length ? '<div class="dk-cst">' + stats.map(function (s) { return "<div><b>" + esc(s[1]) + "</b><span>" + esc(s[0]) + "</span></div>"; }).join("") + "</div>" : "") + '<div class="dk-lg">Renta 4 Banco</div></section>';
  }
  function dkKpi(l, v, neg) { return '<div class="dk-kpi"><span>' + esc(l) + '</span><b class="' + (neg ? "ng" : "") + '">' + esc(v) + "</b></div>"; }
  function dkIdeas(f) {
    var r = f.ret, rf = f.t === "rf", out = [], v1 = f.vol && f.vol[0], sh = f.sharpe && f.sharpe[0], dd = f.dd && f.dd[4];
    var a = [];
    if (isNum(r.y3)) a.push(dkp(r.y3) + " anual a tres años");
    if (isNum(r.y1)) a.push(r.y1 < 0 ? "ajuste del " + dkp(Math.abs(r.y1)) + " en el último año" : dkp(r.y1) + " en el último año");
    if (a.length) out.push(["Rentabilidad", listJoin(a)]);
    var b = [];
    if (rf) {
      if (isNum(f.dur)) b.push("duración de " + nf(f.dur, 2) + " años");
      if (f.cal) b.push("calidad " + f.cal);
      if (isNum(f.tir)) b.push("TIR " + dkp(f.tir, 2));
    } else {
      if (f.reg && f.reg[0]) b.push(nf(f.reg[1], 0) + "% en " + f.reg[0]);
      if (f.sec && f.sec[0]) b.push(nf(f.sec[1], 0) + "% en " + String(f.sec[0]).toLowerCase());
    }
    if (b.length) out.push(["Posicionamiento", listJoin(b)]);
    var c = [];
    if (isNum(v1)) c.push("volatilidad " + volWord(v1) + " (" + dkp(v1) + ")");
    if (isNum(sh)) c.push("Sharpe " + nf(sh, 2));
    if (isNum(dd)) c.push("caída máxima " + dkp(Math.abs(dd)));
    if (c.length) out.push(["Riesgo", listJoin(c)]);
    return out;
  }
  function dkCard(f, chip, logo) {
    return '<div class="dk-card">' + (logo ? '<div class="dk-ch">' + fLogo(f.g, true) + "<div>" : "") + "<h3>" + esc(f.full) + '</h3><small>' + esc(f.g) + " · ISIN " + esc(f.id) + (chip ? ' <u>' + esc(chip) + "</u>" : "") + "</small>" + (logo ? "</div></div>" : "") + dkIdeas(f).map(function (t) { return "<p><i>" + t[0] + "</i>" + esc(t[1]) + "</p>"; }).join("") + "</div>";
  }
  function dkLegal(n) {
    return dkSlide("Aviso legal", "Información importante", '<div class="dk-legal"><p>Este documento tiene carácter meramente informativo y no constituye asesoramiento personalizado, recomendación de inversión ni oferta o solicitud de compra o venta de ningún instrumento financiero.</p>' +
      "<p>Las rentabilidades pasadas no garantizan resultados futuros. El valor de las inversiones puede subir o bajar y es posible recuperar un importe inferior al invertido.</p>" +
      "<p>Los datos proceden de las fuentes que se citan en cada página, pueden contener errores y corresponden a la fecha indicada. Las carteras y los fondos que aparecen son ejemplos de análisis y su idoneidad depende del perfil de riesgo, la situación financiera y los objetivos de cada cliente.</p>" +
      "<p>Antes de invertir, consulta la documentación legal de cada fondo (folleto y documento de datos fundamentales) y valora con tu asesor si encaja contigo.</p></div>", n);
  }
  function dkPrint(html, src) {
    var old = document.getElementById("deck"); if (old) old.remove();
    var d = document.createElement("div"); d.id = "deck"; d.innerHTML = html + dkLegal(0); document.body.appendChild(d);
    var ss = d.querySelectorAll(".dk-s"), i, sp;
    for (i = 0; i < ss.length; i++) {
      sp = ss[i].querySelectorAll(".dk-ft span");
      if (sp.length > 1) { sp[1].textContent = (i + 1) + " / " + ss.length; if (src) sp[0].textContent = src; }
    }
    var st = document.createElement("style"); st.id = "deckpage"; st.textContent = "@media print{@page{size:A4 landscape;margin:0}}"; document.head.appendChild(st);
    document.body.classList.add("pd");
    function done() { document.body.classList.remove("pd"); d.remove(); st.remove(); window.removeEventListener("afterprint", done); }
    window.addEventListener("afterprint", done);
    // se espera a los iconos (como mucho 3 segundos) antes de abrir la impresión
    var pend = [].slice.call(d.querySelectorAll("img")).filter(function (im) { return !im.complete; }), left = pend.length, sent = false;
    function go() { if (!sent && d.parentNode) { sent = true; window.print(); } }
    function one() { if (--left === 0) setTimeout(go, 150); }
    pend.forEach(function (im) { im.addEventListener("load", one); im.addEventListener("error", one); });
    setTimeout(go, left ? 3000 : 150);
  }
  function deckBtn(fn) {
    var b = document.createElement("button"); b.type = "button"; b.className = "btn ghost"; b.textContent = "Descargar PDF";
    b.addEventListener("click", fn); return b;
  }
  function deckPortfolio(name, prof, amount, lines) {
    var fs = lines.map(function (l) { return { l: l, f: byId(l.id) }; }).filter(function (x) { return x.f && x.l.w > 0; }), tw = 0, rfW = 0, n = 2, S = [];
    fs.forEach(function (x) { tw += x.l.w; if (x.f.t === "rf") rfW += x.l.w; });
    var a = wAvgF(lines, function (f) { return f.ret.ytd; }), b = wAvgF(lines, function (f) { return f.ret.y1; }), c3 = wAvgF(lines, function (f) { return f.ret.y3; }), v = wAvgF(lines, function (f) { return f.vol && f.vol[0]; }), sh = wAvgF(lines, function (f) { return f.sharpe && f.sharpe[0]; });
    var sub = (prof ? "Perfil " + prof.toLowerCase().replace(/a$/, "o") + " · " : "") + (amount > 0 ? nf(amount, 0) + " € · " : "") + dkDate();
    S.push(dkCover("Propuesta de cartera", name || "Cartera", sub, [["Rentabilidad 3 años anual", dkp(c3)], ["Volatilidad media", dkp(v)], ["Fondos", String(fs.length)]]));
    var rfp = tw ? rfW / tw * 100 : 0, mxw = 1;
    fs.forEach(function (x) { mxw = Math.max(mxw, x.l.w); });
    var rows = fs.slice().sort(function (p, q) { return q.f.t === p.f.t ? q.l.w - p.l.w : (p.f.t === "rf" ? -1 : 1); }).map(function (x) {
      return "<tr><td><b>" + esc(x.f.full) + "</b><small>ISIN " + esc(x.f.id) + " · " + esc(x.f.g) + " · " + esc(x.f.c) + '</small></td><td class="w"><div class="dk-pb"><i style="width:' + (x.l.w / mxw * 100) + '%;background:' + (x.f.t === "rf" ? "#851a2e" : "#111114") + '"></i></div><b>' + nf(x.l.w, 1) + "%</b></td>" + (amount > 0 ? '<td class="r">' + nf(amount * x.l.w / 100, 0) + " €</td>" : "") + '<td class="r">' + dkv(x.f.ret.y1) + "</td></tr>";
    }).join("");
    S.push(dkSlide("Composición de la cartera", fs.length + " fondos de gestión activa",
      '<div class="dk-two dk-comp"><div class="dk-l"><table class="dk-t"><thead><tr><th>Fondo</th><th>Peso</th>' + (amount > 0 ? '<th class="r">Importe</th>' : "") + '<th class="r">1 año</th></tr></thead><tbody>' + rows + '</tbody></table></div>' +
      '<div class="dk-r"><div class="dk-dn" style="background:conic-gradient(#851a2e 0 ' + rfp + "%,#111114 " + rfp + '% 100%)"><i><b>' + nf(fs.length, 0) + "</b>fondos</i></div>" +
      '<div class="dk-lgd"><span><u style="background:#851a2e"></u>Renta fija<b>' + nf(rfp, 0) + '%</b></span><span><u style="background:#111114"></u>Renta variable<b>' + nf(100 - rfp, 0) + "%</b></span></div></div></div>", n++)
      // con muchos fondos se compactan las filas para que la composición entre en una página
      .replace('class="dk-s"', 'class="dk-s' + (fs.length > 15 ? " dk-one-page dk-c3" : fs.length > 10 ? " dk-one-page dk-c2" : fs.length > 6 ? " dk-one-page dk-c1" : "") + '"'));
    // Análisis de la cartera: composición, peso por categoría, rentabilidad por año y métricas ponderadas (siempre en la presentación)
    (function () {
      var pp = { lines: lines.filter(function (l) { return l.w > 0 && byId(l.id); }) };
      var labs = MIXL, cols = ["#111114", "#851a2e", "#bfc3c9", "#b7791f", "#ececef"];
      var mix = mixAll(pp);
      var blk = "";
      if (mix.some(isNum)) {
        var pos = mix.reduce(function (q, v) { return q + (isNum(v) && v > 0 ? v : 0); }, 0) || 1, ac = 0;
        var gr = mix.map(function (v, i) { if (!(isNum(v) && v > 0)) return null; var a0 = ac; ac += v / pos * 100; return cols[i] + " " + a0.toFixed(2) + "% " + ac.toFixed(2) + "%"; }).filter(Boolean).join(",");
        blk += '<div class="dk-qb"><h4 class="dk-h4">Composición</h4><div class="dk-qd"><div class="dk-dn dk-dns" style="background:conic-gradient(' + gr + ')"><i><b>' + nf(Math.max(mix[0] || 0, mix[1] || 0), 0) + "%</b>" + (mix[0] >= mix[1] ? "acciones" : "bonos") + '</i></div><div class="dk-lgd">' +
          mix.map(function (v, i) { return isNum(v) && Math.abs(v) >= 0.05 ? '<span><u style="background:' + cols[i] + '"></u>' + labs[i] + "<b>" + dkp(v) + "</b></span>" : ""; }).join("") + "</div></div></div>";
      }
      var cw = {}; pp.lines.forEach(function (l) { var f = byId(l.id); cw[f.c] = (cw[f.c] || 0) + l.w; });
      var it = Object.keys(cw).map(function (c) { return [c, cw[c]]; }).sort(function (p, q) { return q[1] - p[1]; }).slice(0, 9), im = it.length ? it[0][1] : 1;
      blk += '<div class="dk-qb"><h4 class="dk-h4">Peso por categoría</h4>' + it.map(function (x) { return '<div class="dk-br dk-bq"><span>' + esc(x[0]) + '</span><div><i style="width:' + (x[1] / im * 100) + '%;background:#111114"></i></div><b>' + dkp(x[1]) + "</b></div>"; }).join("") + "</div>";
      var yr = YEARS.map(function (yy) { var a = wAvg(pp, function (f) { return annOf(f, yy); }); return a.cov > 0.999 && isNum(a.v) ? [yearLabel(yy).replace(/ \(.*$/, "*"), a.v] : null; }).filter(Boolean), ym = Math.max.apply(null, yr.map(function (x) { return Math.abs(x[1]); })) || 1;
      if (yr.length) blk += '<div class="dk-qb"><h4 class="dk-h4">Rentabilidad por año</h4>' + yr.map(function (x) { return '<div class="dk-br dk-bq dk-by"><span>' + esc(x[0]) + '</span><div><i style="width:' + Math.max(2, Math.abs(x[1]) / ym * 100) + "%;background:" + (x[1] < 0 ? "#111114" : "#1f7a4d") + '"></i></div><b>' + dkp(x[1]) + "</b></div>"; }).join("") + '<p class="dk-nt">Solo años con dato de todos los fondos. * Año en curso.</p></div>';
      var mt = [["Rentabilidad 3 años", "y3", true], ["Rentabilidad 5 años", "y5", true], ["Volatilidad 3 años", "vol3"], ["Sharpe 3 años", "sh3"], ["Sortino 1 año", "so1"], ["MAR 1 año", "mar1"]].map(function (x) {
        var m = metric(x[1]); if (!m) return ""; var a = wAvg(pp, m.v); if (a.v === null) return "";
        return dkKpi(x[0], x[2] ? (a.v > 0 ? "+" : "") + nf(a.v, 2) + "%" : fmtMetric(m, a.v), x[2] && a.v < 0);
      }).join("");
      if (mt) blk += '<div class="dk-qb"><h4 class="dk-h4">Otras métricas ponderadas</h4><div class="dk-kpis dk-k3">' + mt + "</div></div>";
      if (blk) S.push(dkSlide("Análisis de la cartera", "Composición, categorías, rentabilidad por año y métricas ponderadas", '<div class="dk-q">' + blk + "</div>", n++));
    })();
    // Tabla de rentabilidad y riesgo por fondo con el total de la cartera (siempre en la presentación)
    (function () {
      var MM = [
        ["Rentabilidad", "Año", function (f) { return f.ret.ytd; }, 1], ["Rentabilidad", "1 año", function (f) { return f.ret.y1; }, 1], ["Rentabilidad", "3 años", function (f) { return f.ret.y3; }, 1], ["Rentabilidad", "5 años", function (f) { return f.ret.y5; }, 1],
        ["Volatilidad", "1 año", function (f) { return f.vol && f.vol[0]; }], ["Volatilidad", "3 años", function (f) { return f.vol && f.vol[1]; }], ["Volatilidad", "5 años", function (f) { return f.vol && f.vol[2]; }],
        ["Caída máxima", "3 años", function (f) { return f.dd && f.dd[1]; }], ["Caída máxima", "5 años", function (f) { return f.dd && f.dd[2]; }],
        ["Sharpe", "1 año", function (f) { return f.sharpe && f.sharpe[0]; }, 0, 1]
      ];
      function cell(m, v, tot) {
        if (!isNum(v)) return '<td class="r">n.d.</td>';
        var t = m[4] ? nf(v, 2) : m[3] ? (v > 0 ? "+" : "") + nf(v, 2) + "%" : nf(v, 1) + "%";
        return '<td class="r' + (m[3] ? (v < 0 ? " ng" : " pg") : "") + '">' + (tot ? "<b>" + t + "</b>" : t) + "</td>";
      }
      var h1 = "", h2 = "";
      MM.forEach(function (m, i) {
        var first = !i || MM[i - 1][0] !== m[0];
        if (first) h1 += '<th class="r bg" colspan="' + MM.filter(function (z) { return z[0] === m[0]; }).length + '">' + m[0] + "</th>";
        h2 += '<th class="r' + (first ? " bg" : "") + '">' + m[1] + "</th>";
      });
      var ord = fs.slice().sort(function (p, q) { return q.f.t === p.f.t ? q.l.w - p.l.w : (p.f.t === "rf" ? -1 : 1); }), body = "", lastT = "";
      ord.forEach(function (x) {
        if (x.f.t !== lastT) { lastT = x.f.t; body += '<tr class="gr"><td colspan="' + (MM.length + 1) + '">' + (lastT === "rf" ? "Renta fija" : "Renta variable") + "</td></tr>"; }
        body += "<tr><td><b>" + esc(x.f.full) + "</b><small>" + nf(x.l.w, 1) + "% de la cartera</small></td>" + MM.map(function (m, i) { return cell(m, m[2](x.f)).replace("<td", "<td" + (!i || MM[i - 1][0] !== m[0] ? ' data-g="1"' : "")); }).join("") + "</tr>";
      });
      var tot = '<tr class="tt"><td><b>Total cartera</b></td>' + MM.map(function (m) { return cell(m, wAvgF(lines, m[2]), true); }).join("") + "</tr>";
      var cls = fs.length > 12 ? " dk-one-page dk-r3" : fs.length > 8 ? " dk-one-page dk-r2" : fs.length > 4 ? " dk-one-page dk-r1" : "";
      S.push(dkSlide("Rentabilidad y riesgo por fondo", "Rentabilidades a 3 y 5 años anualizadas. Total: media ponderada por peso",
        '<table class="dk-t dk-rt"><thead><tr><th rowspan="2">Fondo</th>' + h1 + "</tr><tr>" + h2 + "</tr></thead><tbody>" + body + tot + "</tbody></table>" +
        '<p class="dk-nt">La volatilidad y el Sharpe del total se estiman con las correlaciones entre fondos. La caída máxima del total es una media ponderada.</p>', n++)
        .replace('class="dk-s"', 'class="dk-s' + cls + '"'));
    })();
    // ideas clave: hasta 9 fondos por página (compacto), para que la presentación tenga pocas páginas
    for (var i = 0; i < fs.length; i += 9) {
      var chunk = fs.slice(i, i + 9);
      S.push(dkSlide("Ideas clave por fondo", "", '<div class="dk-grid' + (chunk.length > 6 ? " dk-g9" : "") + '">' + chunk.map(function (x) { return dkCard(x.f, nf(x.l.w, 1) + "%"); }).join("") + "</div>", n++));
    }
    dkPrint(S.join(""));
  }
  function deckFund(f) {
    var r = f.ret, y = mailYear(), v1 = f.vol && f.vol[0], sh = f.sharpe && f.sharpe[0], S = [];
    S.push(dkCover("Ficha de fondo", f.full, "ISIN " + f.id + " · " + f.g + " · " + f.c + " · " + dkDate(), [["3 años anual", dkp(r.y3)], ["Volatilidad", dkp(v1)], ["Sharpe", isNum(sh) ? nf(sh, 2) : "n.d."]]));
    var yrs = (f.ann || []).map(function (v, i) { return { y: i === 0 ? "Año actual" : String(y - i), v: v }; }).filter(function (o, i) { return i <= 5 && isNum(o.v); }), mxv = 1;
    yrs.forEach(function (o) { mxv = Math.max(mxv, Math.abs(o.v)); });
    S.push(dkSlide(f.full, "ISIN " + f.id + " · " + f.g + " · " + f.c,
      '<div class="dk-kpis">' + dkKpi("En el año", dkp(r.ytd), r.ytd < 0) + dkKpi("Último año", dkp(r.y1), r.y1 < 0) + dkKpi("3 años anual", dkp(r.y3), r.y3 < 0) + dkKpi("5 años anual", dkp(r.y5), r.y5 < 0) + dkKpi("Volatilidad", dkp(v1)) + dkKpi("Sharpe", isNum(sh) ? nf(sh, 2) : "n.d.") + "</div>" +
      '<div class="dk-two"><div class="dk-l"><h4 class="dk-h4">Año a año</h4>' + yrs.map(function (o) { return '<div class="dk-br"><span>' + o.y + '</span><div><i style="width:' + Math.max(2, Math.abs(o.v) / mxv * 100) + "%;background:" + (o.v < 0 ? "#111114" : "#1f7a4d") + '"></i></div><b>' + dkp(o.v) + "</b></div>"; }).join("") +
      '</div><div class="dk-r"><div class="dk-card dk-one"><h3>Ideas clave</h3>' + dkIdeas(f).map(function (t) { return "<p><i>" + t[0] + "</i>" + esc(t[1]) + "</p>"; }).join("") + "</div></div></div>", 2));
    dkPrint(S.join(""));
  }
  function deckCompare(fs) {
    var S = [], n = 2, DD = cmpDd(fs);
    S.push(dkCover("Comparativa de fondos", fs.length + " fondos", fs.map(function (f) { return f.full + " (" + f.id + ")"; }).join("\n")));
    var rows = [["Categoría", function (f) { return esc(f.c); }],
      ["En el año", function (f) { return dkv(f.ret.ytd); }], ["1 año", function (f) { return dkv(f.ret.y1); }], ["3 años anual", function (f) { return dkv(f.ret.y3); }], ["5 años anual", function (f) { return dkv(f.ret.y5); }],
      ["Volatilidad", function (f) { return dkp(f.vol && f.vol[0]); }], ["Sharpe", function (f) { return f.sharpe && isNum(f.sharpe[0]) ? nf(f.sharpe[0], 2) : "n.d."; }],
      [DD.l, function (f) { var v = DD.v(f); return dkp(v === null ? null : Math.abs(v)); }],
      ["Morningstar", function (f) { return f.stars ? f.stars + " estrellas" : "n.d."; }]];
    var avail = [];
    cmpSections(fs).forEach(function (x) { x[1].forEach(function (it) { if (x[0] !== CMP_VIS_T) avail.push(it); }); });
    if (avail.some(function (it) { return !cmpOn(it.k); })) { // campos elegidos a mano
      rows = [];
      avail.filter(function (it) { return cmpOn(it.k); }).forEach(function (it) {
        if (it.k === "info") rows.push(["Categoría", function (f) { return esc(f.c); }], ["Morningstar", function (f) { return f.stars ? f.stars + " estrellas" : "n.d."; }]);
        else rows.push([esc(it.l), function (f) {
          var v = it.m.v(f);
          if (it.k === "pos3" || it.k === "pos5") return isNum(v) ? Math.round(v) + "% positivos, " + (100 - Math.round(v)) + "% negativos" : "n.d.";
          return (it.m.txt ? v : isNum(v)) ? cell(f, it.m) : "n.d.";
        }]);
      });
    }
    // todas las filas en una sola página: la altura de fila se ajusta al número de campos
    var rh = Math.max(14, Math.min(34, Math.floor(550 / Math.max(1, rows.length))));
    var fz = rh >= 28 ? 13 : rh >= 23 ? 12 : rh >= 19 ? 11 : rh >= 17 ? 10 : 9;
    var pad = Math.max(0, Math.floor((rh - 1 - fz * 1.25) / 2 * 10) / 10);
    S.push(dkSlide("Comparativa", "Datos a " + (META && (META.rv || META.rf) || ""),
      '<table class="dk-t dk-cmp" style="--fz:' + fz + "px;--pad:" + pad + 'px"><thead><tr><th></th>' + fs.map(function (f) { return '<th><div>' + fLogo(f.g, true) + "<span>" + esc(f.full) + "<small>" + esc(f.g) + "</small><small>ISIN " + esc(f.id) + "</small></span></div></th>"; }).join("") + "</tr></thead><tbody>" +
      rows.map(function (r) { return "<tr><td><b>" + r[0] + "</b></td>" + fs.map(function (f) { return '<td class="r">' + r[1](f) + "</td>"; }).join("") + "</tr>"; }).join("") + "</tbody></table>", n++).replace('class="dk-s"', 'class="dk-s dk-one-page"'));
    S.push(dkSlide("Ideas clave por fondo", "", '<div class="dk-grid dk-g' + Math.min(fs.length, 3) + '">' + fs.map(function (f) { return dkCard(f, "", true); }).join("") + "</div>", n++));
    dkPrint(S.join(""));
  }


  /* ---- comparador: peticion escrita libremente ("los 4 fondos con menor sharpe") ---- */
  // Ideas y frases del filtro inteligente llevadas al comparador
  var cmpT = "rv", CMPEX = { rv: ["Menos volátiles", "Menor caída máxima", "Mejor alpha", "Más rentables a 3 años", "Más rentables a 1 mes"], rf: ["Menos volátiles", "Más rentables a 3 años"], ucits: ["Menos volátiles", "Más rentables a 3 años"], usa: ["Menos volátiles", "Más rentables a 3 años"] };
  function cmpRun(t, txt) { return window.FILTRO ? window.FILTRO.run(ofType(t), t, "", txt, FUNDS.concat(ETFF)) : { rows: [], ok: [], no: [], aprox: false }; }
  function cmpIdeas(t) {
    return AIID[t].concat(CMPEX[t]).map(function (x) {
      x = x.replace(/^Los 5 que/, "Los " + CMP_MAX + " que").replace(/^Top 5 por/, "Top " + CMP_MAX + " por");
      var r = cmpRun(t, x); return [x, r.aprox ? [] : r.rows.slice(0, CMP_MAX).map(function (y) { return y.f.id; })];
    }).filter(function (q) { return q[1].length; });
  }
  function cmpAskAi(txt) {
    var n = norm(txt), t = /\bucits\b/.test(n) ? "ucits" : /\betfs?\b/.test(n) && /\b(pro|usa|americanos?|ee\.? ?uu\.?)\b/.test(n) ? "usa" : /\betfs?\b/.test(n) ? (cmpT === "usa" ? "usa" : "ucits") : /\b(renta fija|rf|bonos)\b/.test(n) ? "rf" : /\b(renta variable|rv|acciones)\b/.test(n) ? "rv" : cmpT;
    // pedir lo peor («menor Sharpe», «más volátiles») lo resuelve el buscador de siempre
    if (!/\b(peor(es)?|(menor(es)?|mas baj[oa]s?|menos) (sharpe|sortino|alpha|rentab[a-z]*)|menos rentables|mas volatil(es)?|(mayor|mas) (volatilidad|riesgo|caida)|tir|mar)\b/.test(n)) {
      var q = n.replace(/\b(compara(me|r)?|renta variable|renta fija|rv|rf|etfs?|ucits|pro|usa)\b/g, " "), r = cmpRun(t, q);
      if (r.ok.length && !r.no.length && r.rows.length) return { ids: r.rows.slice(0, CMP_MAX).map(function (y) { return y.f.id; }), note: "" };
    }
    return cmpAsk(txt);
  }
  function cmpAsk(txt) {
    var t = " " + String(txt || "").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9%., ]/g, " ") + " ";
    var NUMW = { un: 1, uno: 1, una: 1, dos: 2, tres: 3, cuatro: 4, cinco: 5, seis: 6, siete: 7, ocho: 8 }, k = 0, m;
    if ((m = t.match(/\b(\d+)\b\s*(fondos?|etfs?|productos?|mejores|peores|primeros)/)) || (m = t.match(/\b(un|uno|una|dos|tres|cuatro|cinco|seis|siete|ocho)\b\s*(fondos?|etfs?|mejores|peores|primeros)/))) k = NUMW[m[1]] || parseInt(m[1], 10);
    else if ((m = t.match(/\b(top|primeros?)\s*(\d+)/))) k = parseInt(m[2], 10);
    var over = k > CMP_MAX; if (!k) k = CMP_MAX; k = Math.max(2, Math.min(CMP_MAX, k));
    var asc = /\b(menor|menores|menos|peor|peores|mas bajo|mas bajos|baja|bajos|minim[oa]s?|inferior)\b/.test(t) && !/\bmenos (cae|caen|caida)/.test(t);
    var best = /\b(mejor|mejores|top)\b/.test(t), worst = /\b(peor|peores)\b/.test(t);
    var key = null, yr = /\b10 anos\b/.test(t) ? 10 : /\b5 anos\b/.test(t) ? 5 : /\b(1 ano|un ano|12 meses)\b/.test(t) ? 1 : /\b3 anos\b/.test(t) ? 3 : 0;
    var mo = /\b(1 mes|un mes|mensual)\b/.test(t) ? "m1" : /\b3 meses\b/.test(t) ? "m3" : /\b6 meses\b/.test(t) ? "m6" : /\b(semana|semanal)\b/.test(t) ? "w1" : /\b(este ano|en el ano|ytd|en 20\d\d)\b/.test(t) ? "ytd" : "";
    var lowerBetter = false;
    if (/sharpe/.test(t)) key = "sh" + (yr || 3);
    else if (/sortino/.test(t)) key = "so" + (yr || 3);
    else if (/\bmar\b/.test(t)) key = "mar" + (yr || 3);
    else if (/alpha/.test(t)) key = "alpha";
    else if (/beta/.test(t)) key = "beta";
    else if (/volatil|riesgo|vol\./.test(t)) { key = "vol" + (yr || 3); lowerBetter = true; }
    else if (/caida|drawdown|perdida maxima/.test(t)) key = "dd" + (yr === 1 || yr === 5 ? yr : 3);
    else if (/peor mes/.test(t)) key = "worst" + (yr || 3);
    else if (/\btir\b/.test(t)) key = "tir";
    else if (/duracion/.test(t)) key = "dur";
    else if (/rentab|suben|sube|subido|ganan|gana|rinde|rendimiento|fuertes|retorno/.test(t)) key = mo || (yr ? "y" + yr : "ytd");
    else if (mo) key = mo;
    if (!key) return { err: "No he entendido qué quieres ordenar. Prueba con, por ejemplo: «los 4 fondos con mayor alpha», «los 3 ETF con menor volatilidad» o «las 4 rentabilidades más altas a 5 años»." };
    var met = null; METRICS.forEach(function (x) { if (x.k === key) met = x; });
    if (!met) return { err: "Esa medida no está disponible en el comparador." };
    if (lowerBetter) asc = worst ? false : (best || asc || !/\b(mayor|mayores|mas altos?|alta)\b/.test(t));
    var pool = FUNDS.filter(function (x) { return !x.idx; }).concat(ETFF), ty = "";
    if (/\b(renta variable|rv|acciones)\b/.test(t)) ty = "rv"; else if (/\b(renta fija|rf|bonos)\b/.test(t)) ty = "rf"; else if (/\bucits\b/.test(t)) ty = "ucits"; else if (/\betfs?\b.*\b(usa|americanos?|estados unidos|ee\.? ?uu)\b/.test(t)) ty = "usa"; else if (/\betfs?\b/.test(t)) ty = "etf";
    if (ty) pool = pool.filter(function (x) { return x.t === ty; });
    else if (!/\betf/.test(t) && !/\b(todos|todo)\b/.test(t)) pool = pool.filter(function (x) { return x.t !== "etf"; });
    if (/\b5 estrellas\b/.test(t)) pool = pool.filter(function (x) { return x.stars === 5; });
    else if (/\b4 estrellas\b/.test(t)) pool = pool.filter(function (x) { return x.stars === 4; });
    var ids = pool.filter(function (x) { return isNum(met.v(x)); }).sort(function (a, b) { return asc ? met.v(a) - met.v(b) : met.v(b) - met.v(a); }).slice(0, k).map(function (x) { return x.id; });
    if (ids.length < 2) return { err: "No hay suficientes fondos con dato de «" + met.l + "» para esa búsqueda." };
    return { ids: ids, note: (over ? "El comparador admite hasta " + CMP_MAX + " fondos a la vez. " : "") + "Mostrando los " + ids.length + " con " + (asc ? "menor " : "mayor ") + met.l.toLowerCase() + (ty ? " en " + (ty === "rv" ? "renta variable" : ty === "rf" ? "renta fija" : "ETF") : "") + "." };
  }
  function viewCompare(raw) {
    setTitle("Comparador de fondos");
    var ids = (raw ? raw.split(",") : []).map(function (x) { try { return decodeURIComponent(x); } catch (e) { return x; } })
      .filter(function (id, i, a) { return byId(id) && a.indexOf(id) === i; }).slice(0, CMP_MAX);
    var fs = ids.map(byId);
    var h = '<div class="topbar"><a href="#/">← Inicio</a></div><div class="cmphead"><h1>Comparador de fondos</h1>' + (fs.length ? '<a class="cmpclose" href="' + hashFor([]) + '" title="Cerrar la comparación y elegir otra" aria-label="Cerrar comparación">Cerrar comparación <b>×</b></a>' : "") + "</div>";
    if (!fs.length) h += '<div class="sel">' + fs.map(function (f, i) {
      var rest = ids.filter(function (x) { return x !== f.id; });
      return '<a class="selchip" href="' + hashFor(rest) + '" style="--c:' + CMP_COLORS[i] + '" title="Quitar de la comparación">' + fLogo(f.g) + esc(f.full) + " <b>×</b></a>";
    }).join("") + "</div>";
    if (ids.length < CMP_MAX) {
      h += '<div class="search tight">' + icon() + '<input id="cq" type="search" autocomplete="off" placeholder="Añadir fondo por nombre o ISIN" aria-label="Añadir fondo"></div><div class="results cmpres" id="cres"></div>';
    }
    // las mismas ideas del filtro inteligente: cada una compara sus 4 primeros
    var QS = cmpIdeas(cmpT);
    h += fs.length ? cmpPicker(fs) + '<div id="cmpbody"' + (fs.length === 1 ? ' class="uno"' : "") + '>' + cmpBody(fs) + "</div>" : '<form id="cmpask" class="row cmpask" autocomplete="off"><input id="cmpaskq" class="inp" type="search" style="flex:1;min-width:240px" placeholder="Escribe lo que quieres comparar: value europeo con poca volatilidad, los 4 con mayor alpha…" aria-label="Escribe qué fondos quieres comparar"><button class="btn" type="submit">Comparar</button></form><p class="note" id="cmpaskmsg" role="status" style="margin:6px 0 0"></p><p class="muted" style="margin-top:20px">Añade al menos 2 fondos para compararlos, o pulsa una idea y se comparan los ' + CMP_MAX + ' primeros:</p><div class="seg cmpt" role="group" aria-label="Grupo">' + ["rv", "rf", "ucits", "usa"].map(function (t) { return '<button type="button" data-cmpt="' + t + '" aria-pressed="' + (cmpT === t) + '">' + CATS[t].title + "</button>"; }).join("") + '</div><div class="cmpqs">' + QS.map(function (q) { return '<a class="btn ghost" href="' + hashFor(q[1]) + '">' + esc(q[0]) + "</a>"; }).join("") + "</div>";
    app.innerHTML = h + footer("rv");
    app.querySelectorAll("[data-cmpt]").forEach(function (b) {
      b.addEventListener("click", function () { var q = document.getElementById("cmpaskq"), v = q ? q.value : "", t = b.getAttribute("data-cmpt"); cmpT = t; viewCompare(raw); q = document.getElementById("cmpaskq"); if (q) q.value = v; app.querySelector('[data-cmpt="' + t + '"]').focus(); });
    });
    var askF = document.getElementById("cmpask");
    if (askF) askF.addEventListener("submit", function (e) {
      e.preventDefault();
      var r = cmpAskAi(document.getElementById("cmpaskq").value), msg = document.getElementById("cmpaskmsg");
      if (r.err) { msg.textContent = r.err; return; }
      msg.textContent = r.note; location.hash = hashFor(r.ids);
    });
    if (fs.length) cmpWire(fs);
    if (fs.length >= 2) {
      var cb = deckBtn(function () { deckCompare(fs); }); var tb = document.createElement("div"); tb.className = "row tools2"; tb.appendChild(cb);
      var lk = document.createElement("button"); lk.type = "button"; lk.className = "btn ghost"; lk.textContent = "Copiar enlace de esta comparación"; tb.appendChild(lk);
      lk.addEventListener("click", function () {
        var u = location.href, ok = function () { lk.textContent = "Enlace copiado"; setTimeout(function () { lk.textContent = "Copiar enlace de esta comparación"; }, 2200); }, fb = function () { try { window.prompt("Copia este enlace:", u); } catch (e) { /* sin aviso */ } };
        if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(u).then(ok, fb); else fb();
      });
      app.appendChild(tb);
    }
    var cq = document.getElementById("cq");
    if (cq) {
      var mk = function (f) { return '<a href="' + hashFor(ids.concat(f.id)) + '">' + fLogo(f.g) + "<div>" + esc(f.full) + "<small>" + esc(f.g) + " · " + esc(f.c) + "</small></div></a>"; };
      var sug = function () {
        var res = document.getElementById("cres");
        if (!res || !fs.length) return;
        var same = ofType(pg(fs[0])).filter(function (f) { return ids.indexOf(f.id) === -1 && f.c === fs[0].c; }).slice(0, 8), tit = (fs[0].t === "etf" ? "ETF" : "Fondos") + " de la misma categoría (" + esc(fs[0].c) + ")";
        if (!same.length) { same = ofType(pg(fs[0])).filter(function (f) { return ids.indexOf(f.id) === -1; }).slice(0, 8); tit = fs[0].t === "etf" ? "Otros " + esc(CATS[pg(fs[0])].title) : fs[0].t === "rf" ? "Otros fondos de renta fija" : "Otros fondos de renta variable"; }
        res.innerHTML = same.length ? '<p class="note" style="margin:10px 0 4px">' + tit + "</p>" + '<div class="list">' + same.map(mk).join("") + "</div>" : "";
      };
      cq.addEventListener("input", function () {
        var v = cq.value.trim(), res = document.getElementById("cres");
        if (!v) { sug(); return; }
        res.innerHTML = pickList(v, ids, mk);
      });
      var box = document.getElementById("cres");
      if (!fs.length) sug();
      else {
        cq.addEventListener("focus", sug);
        box.addEventListener("mousedown", function (e) { e.preventDefault(); });
        cq.addEventListener("blur", function (e) { if (!e.relatedTarget || !box.contains(e.relatedTarget)) { box.innerHTML = ""; cq.value = ""; } });
      }
    }
  }

  /* ---- campos elegidos en el comparador (se recuerdan en este navegador) ---- */
  var CMP_STORE = "cf_cmp_off", CMP_VIS_T = "Resumen y gráficos", cmpOpen = false, cmpScatY = 3;
  var CMP_PRE = [["Todo", null],
    ["Esencial", "info cards scat chart ytd y1 y3 y5 score sh3 vol3 dd3".split(" ")],
    ["3 y 5 años", "info cards scat chart y3 y5 sh3 mar3 alpha beta r2 vol3 vol5 dd3 dd5 worst3 pos3 worst5 pos5".split(" ")],
    ["Riesgo", "info cards scat sh1 sh3 mar3 beta vol1 vol3 vol5 dd1 dd3 dd5 worst3 pos3 worst5 pos5".split(" ")]];
  var cmpOff = (function () { try { var v = JSON.parse(localStorage.getItem(CMP_STORE) || "[]"); return Array.isArray(v) ? v : []; } catch (e) { return []; } })();
  function cmpOn(k) { return cmpOff.indexOf(k) === -1; }
  function cmpSections(fs) {
    function shown(m) { return fs.some(function (f) { var v = m.v(f); return m.txt ? !!v : isNum(v); }); }
    function item(m) { return { k: m.k, m: m, l: m.k === "pos3" ? "Meses 3 años" : m.k === "pos5" ? "Meses 5 años" : m.l }; }
    var secs = [["General", [{ k: "info", l: "Categoría y rating" }]]];
    GROUPS.forEach(function (g) {
      secs.push([g, METRICS.filter(function (m) { return m.g === g && CMP_HIDE.indexOf(m.k) === -1 && CMP_MONTH.indexOf(m.k) === -1 && shown(m); }).map(item)]);
      if (g === "Riesgo") secs.push(["Comportamiento mensual", CMP_MONTH.map(metric).filter(shown).map(item)]);
    });
    var vis = [{ k: "cards", l: "Tarjetas resumen" }];
    if (cmpPts(fs, 3).length || cmpPts(fs, 5).length) vis.push({ k: "scat", l: "Rentabilidad frente a riesgo" });
    if (cmpChart(fs)) vis.push({ k: "chart", l: "Rentabilidad por año" });
    secs.push([CMP_VIS_T, vis]);
    return secs.filter(function (x) { return x[1].length; });
  }
  function cmpPicker(fs) {
    return '<div class="cmpf" id="cmpf"><div class="cmpf-top"><span class="cmpf-t">Vista</span><div class="cmpf-pre" role="group" aria-label="Vistas rápidas">' +
      CMP_PRE.map(function (v, i) { return '<button type="button" data-pre="' + i + '">' + v[0] + "</button>"; }).join("") +
      '</div><button type="button" class="cmpf-more" aria-controls="cmpfb" aria-expanded="' + cmpOpen + '">Elegir campos <b id="cmpfn"></b></button></div>' +
      '<div class="cmpf-body" id="cmpfb"' + (cmpOpen ? "" : " hidden") + '><div class="cmpf-bar"><span>Pulsa un campo para mostrarlo u ocultarlo, o el título de un bloque para cambiarlo entero. El PDF usa la misma selección.</span><button type="button" class="btn ghost sm" data-all="1">Marcar todos</button><button type="button" class="btn ghost sm" data-all="0">Quitar todos</button></div>' +
      cmpSections(fs).map(function (sec, i) {
        return '<div class="cmpf-sec"><button type="button" class="cmpf-h" data-sec="' + i + '">' + sec[0] + '</button><div class="cmpf-list">' +
          sec[1].map(function (it) { return '<button type="button" class="cf" data-k="' + it.k + '">' + esc(it.l) + "</button>"; }).join("") + "</div></div>";
      }).join("") + "</div></div>";
  }
  function cmpWire(fs) {
    var box = document.getElementById("cmpf"), body = document.getElementById("cmpbody"), secs = cmpSections(fs), all = [];
    if (!box) return;
    secs.forEach(function (sec) { sec[1].forEach(function (it) { all.push(it.k); }); });
    function inPre(i, k) { return !CMP_PRE[i][1] || CMP_PRE[i][1].indexOf(k) !== -1; }
    function paint() {
      [].forEach.call(box.querySelectorAll(".cf"), function (b) { b.setAttribute("aria-pressed", cmpOn(b.getAttribute("data-k")) ? "true" : "false"); });
      [].forEach.call(box.querySelectorAll("[data-pre]"), function (b) {
        var i = +b.getAttribute("data-pre");
        b.setAttribute("aria-pressed", all.every(function (k) { return cmpOn(k) === inPre(i, k); }) ? "true" : "false");
      });
      document.getElementById("cmpfn").textContent = all.filter(cmpOn).length + " de " + all.length;
    }
    function apply(off) {
      cmpOff = off;
      try { localStorage.setItem(CMP_STORE, JSON.stringify(cmpOff)); } catch (e) { /* sin almacenamiento */ }
      paint();
      body.innerHTML = cmpBody(fs);
    }
    function set(keys, on) {
      var off = cmpOff.filter(function (k) { return keys.indexOf(k) === -1; });
      apply(on ? off : off.concat(keys));
    }
    box.addEventListener("click", function (e) {
      var b = e.target.closest ? e.target.closest("button") : null;
      if (!b) return;
      if (b.classList.contains("cmpf-more")) { cmpOpen = !cmpOpen; b.setAttribute("aria-expanded", cmpOpen); document.getElementById("cmpfb").hidden = !cmpOpen; }
      else if (b.hasAttribute("data-pre")) { var i = +b.getAttribute("data-pre"); apply(cmpOff.filter(function (k) { return all.indexOf(k) === -1; }).concat(all.filter(function (k) { return !inPre(i, k); }))); }
      else if (b.hasAttribute("data-k")) { var k = b.getAttribute("data-k"); set([k], !cmpOn(k)); }
      else if (b.hasAttribute("data-sec")) { var ks = secs[+b.getAttribute("data-sec")][1].map(function (it) { return it.k; }); set(ks, !ks.every(cmpOn)); }
      else if (b.hasAttribute("data-all")) set(all, b.getAttribute("data-all") === "1");
    });
    body.addEventListener("click", function (e) {
      var b = e.target.closest ? e.target.closest("[data-scy]") : null;
      if (!b) return;
      cmpScatY = +b.getAttribute("data-scy");
      body.innerHTML = cmpBody(fs);
    });
    paint();
  }
  function cmpBody(fs) {
    var g = (cmpOn("scat") ? cmpScatter(fs) : "") + (cmpOn("chart") ? cmpChart(fs) : "");
    return (cmpOn("cards") ? cmpCards(fs) : "") + cmpTable(fs) + (g ? '<div class="cmpgs">' + g + "</div>" : "");
  }
  function cmpCards(fs) {
    var ids = fs.map(function (f) { return f.id; });
    function top(fn, dir) {
      var v = fs.map(fn).filter(isNum);
      return v.length > 1 ? (dir > 0 ? Math.max.apply(null, v) : Math.min.apply(null, v)) : null;
    }
    var gy3 = function (f) { return f.ret.y3; }, gv = function (f) { return f.vol && f.vol[1]; }, DD = cmpDd(fs), gd = DD.v;
    var by = top(gy3, 1), bv = top(gv, -1), bd = top(gd, 1);
    return '<div class="cmpcards" style="--n:' + fs.length + '">' + fs.map(function (f, i) {
      var rest = ids.filter(function (x) { return x !== f.id; }), has3 = isNum(f.ret.y3), big = has3 ? f.ret.y3 : f.ret.y1, badges = [];
      if (by !== null && gy3(f) === by) badges.push("Más rentable a 3 años");
      if (bv !== null && gv(f) === bv) badges.push("Menor volatilidad");
      if (bd !== null && gd(f) === bd) badges.push("Menor " + DD.l.charAt(0).toLowerCase() + DD.l.slice(1));
      function stat(l, v, c) { return "<div><dt>" + l + '</dt><dd class="' + (c || "") + '">' + v + "</dd></div>"; }
      return '<article class="cmpc" style="--c:' + CMP_COLORS[i] + '"><a class="cmpc-x" href="' + hashFor(rest) + '" title="Quitar de la comparación" aria-label="Quitar ' + esc(f.n) + '">×</a>' +
        '<div class="cmpc-h">' + fLogo(f.g) + '<div><a class="cmpc-n" href="#/fondo/' + encodeURIComponent(f.id) + '">' + esc(f.n) + "</a><small>" + esc(f.g) + "</small></div></div>" +
        (cmpOn("info") ? '<div class="cmpc-i"><span class="cat">' + esc(f.c) + '</span><span class="cst">' + (f.stars ? stars(f.stars) : '<span class="muted">Sin rating</span>') + "</span></div>" : "") +
        '<div class="cmpc-big"><b class="' + (isNum(big) ? cls(big) : "") + '">' + pct(big, true, 2) + "</b><span>" + (has3 ? "Rentabilidad anual a 3 años" : "Rentabilidad a 1 año") + "</span></div>" +
        "<dl>" + stat("5 años anual", pct(f.ret.y5, true, 1), isNum(f.ret.y5) ? cls(f.ret.y5) : "") + stat("Volatilidad 3 años", pct(gv(f), false, 1)) + stat(DD.l, pct(gd(f), false, 1)) + "</dl>" +
        '<div class="cmpc-b">' + badges.map(function (b) { return "<span>" + b + "</span>"; }).join("") + "</div></article>";
    }).join("") + "</div>";
  }
  function cmpPts(fs, y) {
    var out = [];
    fs.forEach(function (f, i) {
      var r = y === 3 ? f.ret.y3 : f.ret.y5, v = f.vol && f.vol[y === 3 ? 1 : 2];
      if (isNum(r) && isNum(v)) out.push({ f: f, i: i, r: r, v: v });
    });
    return out;
  }
  function cmpScatter(fs) {
    var y = cmpScatY;
    if (!cmpPts(fs, y).length) y = y === 3 ? 5 : 3;
    var pts = cmpPts(fs, y);
    if (!pts.length) return "";
    var rs = pts.map(function (p) { return p.r; }), xhi = Math.max.apply(null, pts.map(function (p) { return p.v; })) * 1.18 || 1;
    var lo = Math.min(0, Math.min.apply(null, rs) * 1.3), hi = Math.max(1, Math.max.apply(null, rs) * 1.2);
    function X(v) { return (v / xhi * 100).toFixed(2); }
    function Y(v) { return ((v - lo) / (hi - lo) * 100).toFixed(2); }
    var tx = ticks(0, xhi, 5), ty = ticks(lo, hi, 5);
    var grid = ty.map(function (v) { return '<i class="sgy' + (v === 0 ? " sz" : "") + '" style="bottom:' + Y(v) + '%"><span>' + nf(v, dd(ty)) + "%</span></i>"; }).join("") +
      tx.map(function (v) { return '<i class="sgx" style="left:' + X(v) + '%"><span>' + nf(v, dd(tx)) + "%</span></i>"; }).join("");
    var miss = fs.filter(function (f) { return !pts.some(function (p) { return p.f === f; }); });
    return '<div class="chart-card cmpg"><div class="cmpg-h"><p class="label">Rentabilidad frente a riesgo</p><div class="cmpg-seg">' + [3, 5].map(function (n) {
      return '<button type="button" data-scy="' + n + '" aria-pressed="' + (n === y) + '"' + (cmpPts(fs, n).length ? "" : " disabled") + ">" + n + " años</button>";
    }).join("") + '</div></div><p class="scat-ay">↑ Rentabilidad anual</p><div class="scat"><div class="scat-plot">' + grid + pts.map(function (p) {
      return '<a class="sp" href="#/fondo/' + encodeURIComponent(p.f.id) + '" style="--c:' + CMP_COLORS[p.i] + ";left:" + X(p.v) + "%;bottom:" + Y(p.r) + '%" title="' + esc(p.f.n) + ": rentabilidad " + pct(p.r, true, 2) + ", volatilidad " + pct(p.v, false, 1) + '">' + fLogo(p.f.g) + "</a>";
    }).join("") + '</div></div><p class="scat-ax">Volatilidad (riesgo) →</p><ul class="scat-l">' + pts.map(function (p) {
      return '<li style="--c:' + CMP_COLORS[p.i] + '"><i></i><span>' + esc(p.f.n) + '</span><b class="' + cls(p.r) + '">' + pct(p.r, true, 2) + "</b><small>Vol. " + pct(p.v, false, 1) + "</small></li>";
    }).join("") + "</ul>" + (miss.length ? '<p class="note">Sin datos a ' + y + " años: " + esc(miss.map(function (f) { return f.n; }).join(", ")) + ".</p>" : "") + "</div>";
  }

  function cmpTable(fs) {
    var n = fs.length, ids = fs.map(function (f) { return f.id; });
    var head = '<tr><th scope="col" class="lb"><span class="cmpkey"><i></i>Mejor de la fila</span></th>' + fs.map(function (f, i) {
      var rest = ids.filter(function (x) { return x !== f.id; });
      return '<th scope="col" class="ch" style="--c:' + CMP_COLORS[i] + '"><a class="cq" href="' + hashFor(rest) + '" title="Quitar de la comparación" aria-label="Quitar ' + esc(f.n) + '">×</a>' +
        '<div class="cmph"><span class="flogo">' + logoOrInit(f.g) + '</span><div><a class="cn" href="#/fondo/' + encodeURIComponent(f.id) + '">' + esc(f.n) + "</a><small>" + esc(f.g) + "</small></div></div></th>";
    }).join("") + "</tr>";
    var rows = !cmpOn("info") || cmpOn("cards") ? "" : '<tr class="info"><td class="lb">Categoría y rating Morningstar</td>' + fs.map(function (f) {
      return '<td><span class="cat">' + esc(f.c) + '</span><span class="cst">' + (f.stars ? stars(f.stars) : '<span class="muted">Sin rating</span>') + "</span></td>";
    }).join("") + "</tr>";
    var secs = cmpSections(fs).filter(function (x) { return x[0] !== "General" && x[0] !== CMP_VIS_T; })
      .map(function (x) { return [x[0], x[1].filter(function (it) { return cmpOn(it.k); }).map(function (it) { return it.m; })]; });
    secs.forEach(function (sec) {
      if (!sec[1].length) return;
      var shut = !!cmpShut[sec[0]];
      rows += '</tbody><tbody class="csec' + (shut ? " shut" : "") + '"><tr class="grp"><th colspan="' + (n + 1) + '" scope="colgroup"><button type="button" class="csect" data-sec="' + esc(sec[0]) + '" aria-expanded="' + !shut + '"><span>' + cmpIcon(sec[0]) + sec[0] + '</span><i class="chev" aria-hidden="true"></i></button></th></tr>';
      sec[1].forEach(function (m) {
        var vals = fs.map(function (f) { return m.v(f); });
        var dir = BETTER.hi.indexOf(m.k) !== -1 ? 1 : BETTER.lo.indexOf(m.k) !== -1 ? -1 : 0;
        var nums = m.txt ? [] : vals.filter(isNum), best = null;
        if (dir && nums.length > 1) best = dir > 0 ? Math.max.apply(null, nums) : Math.min.apply(null, nums);
        var split = m.k === "pos3" || m.k === "pos5";
        var two = (m.g === "Rentabilidad" || m.g === "Ratios") && nums.some(function (v) { return v < 0; }); // barras a ambos lados del cero
        var max = nums.length && CMP_NOBAR.indexOf(m.k) === -1 ? Math.max.apply(null, nums.map(Math.abs)) : 0;
        var label = split ? "Meses " + (m.k === "pos3" ? "3" : "5") + " años<small>En positivo y en negativo</small>" : esc(m.l);
        rows += '<tr><td class="lb">' + label + "</td>" + fs.map(function (f, i) {
          var v = vals[i], inner;
          if (split && isNum(v)) {
            var p = Math.round(v);
            inner = '<span class="cv msv"><span class="pos"><b>' + p + '%</b> ▲</span><span class="neg">▼ <b>' + (100 - p) + '%</b></span></span><span class="msplit"><u style="width:' + p + '%"></u></span>';
          } else {
            inner = '<span class="cv">' + cell(f, m) + "</span>";
            if (max > 0) inner += '<span class="cbar' + (two ? " two" : "") + '">' + (isNum(v) ? '<u class="' + (v < 0 ? "dn" : "") + '" style="width:' + Math.max(2, Math.abs(v) / max * (two ? 50 : 100)).toFixed(1) + '%"></u>' : "") + "</span>";
          }
          return '<td style="--c:' + CMP_COLORS[i] + '"' + (best !== null && v === best ? ' class="best"' : "") + ">" + inner + "</td>";
        }).join("") + "</tr>";
      });
    });
    if (!rows) rows = '<tr class="info"><td colspan="' + (n + 1) + '">No hay campos seleccionados. Marca alguno en Elegir campos.</td></tr>';
    return '<div class="cmpx" style="--n:' + n + '"><table><colgroup><col class="lbc">' + fs.map(function () { return "<col>"; }).join("") + "</colgroup><thead>" + head + "</thead><tbody>" + rows + "</tbody></table></div>";
  }

  // cada bloque de la tabla se puede plegar y desplegar
  var cmpShut = {};
  document.addEventListener("click", function (e) {
    var b = e.target.closest ? e.target.closest(".csect") : null;
    if (!b) return;
    var k = b.getAttribute("data-sec"), shut = !cmpShut[k];
    cmpShut[k] = shut; b.setAttribute("aria-expanded", String(!shut)); b.closest("tbody").classList.toggle("shut", shut);
  });
  function cmpIcon(t) {
    var P = { "Rentabilidad": "M3 17l6-6 4 4 8-8M15 7h6v6", "Ratios": "M12 3v18M5 21h14M4 7h16M7 7l-3 7h6zM17 7l-3 7h6z", "Riesgo": "M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z", "Comportamiento mensual": "M4 6h16v15H4zM4 10h16M8 3v5M16 3v5", "Cartera": "M12 3l9 5-9 5-9-5zM3 13l9 5 9-5" };
    return '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="' + (P[t] || "M5 12h.01M12 12h.01M19 12h.01") + '"/></svg>';
  }
  function cmpChart(fs) { // rentabilidad año a año, en color según el resultado
    var ys = YEARS.slice().reverse().filter(function (y) { return fs.some(function (f) { return annOf(f, y) !== null; }); });
    if (!ys.length) return "";
    return '<div class="chart-card cmpg"><div class="cmpg-h"><p class="label">Rentabilidad por año</p></div><table class="heat"><thead><tr><th scope="col">Año</th>' + fs.map(function (f, i) {
      return '<th scope="col" style="--c:' + CMP_COLORS[i] + '" title="' + esc(f.n) + '">' + fLogo(f.g) + "<span>" + esc(f.n) + "</span></th>";
    }).join("") + "</tr></thead><tbody>" + ys.map(function (y) {
      var vs = fs.map(function (f) { return annOf(f, y); }), nums = vs.filter(isNum), best = nums.length > 1 ? Math.max.apply(null, nums) : null;
      return '<tr><th scope="row">' + esc(yearLabel(y)) + "</th>" + vs.map(function (v) {
        if (v === null) return '<td class="nd">–</td>';
        var a = (0.1 + Math.min(1, Math.abs(v) / 40) * 0.45).toFixed(2);
        return '<td class="' + (v === best ? "best" : "") + '" style="background:rgba(' + (v < 0 ? "110,106,118," : "31,140,85,") + a + ')">' + pct(v, true, 1) + "</td>";
      }).join("") + "</tr>";
    }).join("") + '</tbody></table></div>';
  }

  // ---------- carteras (se guardan solo en este navegador) ----------
  var PF_KEY = "cf_carteras";
  // ISIN sustituidos: las carteras ya guardadas o exportadas pasan solas al nuevo (Man Dynamic Income: clase D H por DB H)
  function newIsin(t) { return String(t).replace(/IE00008TZ2E8/g, "IE000WFG9PJ8"); }
  function loadPf() {
    try { var v = JSON.parse(newIsin(localStorage.getItem(PF_KEY) || "[]")); return Array.isArray(v) ? v : []; } catch (e) { return []; }
  }
  var PF = loadPf();
  try { if (navigator.storage && navigator.storage.persist) navigator.storage.persist(); } catch (e) { /* sin soporte */ }
  function savePf() { try { localStorage.setItem(PF_KEY, JSON.stringify(PF)); } catch (e) { /* sin almacenamiento */ } }
  function uid() { return "p" + Date.now().toString(36) + Math.random().toString(36).slice(2, 6); }
  function pfById(id) { return PF.filter(function (p) { return p.id === id; })[0] || null; }
  function sumW(p) { return p.lines.reduce(function (a, l) { return a + (isNum(l.w) ? l.w : 0); }, 0); }
  // Composición de una cartera sobre el 100% del peso. Si algún fondo no trae su reparto de activos, su peso va aparte como "Sin datos"
  var MIXL = ["Acciones", "Bonos", "Efectivo", "Otros", "Sin datos"];
  function mixAll(p) {
    var tot = sumW(p) || 1, o = [0, 0, 0, 0, 0], any = false, miss = [];
    p.lines.forEach(function (l) {
      var f = byId(l.id); if (!f || !(l.w > 0)) return;
      if (!f.mix || !f.mix.some(isNum)) { o[4] += l.w; miss.push(f.n); return; }
      any = true; f.mix.forEach(function (v, i) { if (isNum(v)) o[i] += l.w * v / 100; });
    });
    var r = any ? o.map(function (v) { return v / tot * 100; }) : [null, null, null, null, null];
    r.miss = any ? miss : []; return r;
  }
  function mixNote(m) { return m.miss.length ? '<p class="mixmiss">Sin datos: la hoja no trae el reparto de activos de ' + esc(m.miss.join(", ")) + ".</p>" : ""; }
  // ---------- riesgo de la cartera con diversificación ----------
  // La volatilidad de una cartera no es la media de la de sus fondos: depende de cuánto se mueven a la vez.
  // 1) Estimada: volatilidades de la hoja y correlaciones (las de las rentabilidades anuales, suavizadas con una referencia por tipo de activo).
  // 2) Real: con el histórico diario propio (historico.js), en cuanto hay RIE_MIN semanas seguidas.
  var RIE_MIN = 26, CORRC = {}, RFI = {};
  function corrFondos(a, b) {
    if (a.id === b.id) return 1;
    var k = a.id < b.id ? a.id + b.id : b.id + a.id; if (k in CORRC) return CORRC[k];
    var ka = bucketOf(a), kb = bucketOf(b), oro = function (f) { return /Oro|Metales/.test(f.c); }, c0 = estCorr(ka, kb), xs = [], ys = [];
    if (oro(a) !== oro(b)) c0 = 0.25; else if (ka === "sec" && kb === "sec" && a.c !== b.c) c0 = 0.6;
    YEARS.forEach(function (y) { var u = annOf(a, y), v = annOf(b, y); if (u !== null && v !== null) { xs.push(u); ys.push(v); } });
    var r = xs.length >= 5 ? pearson(xs, ys) : null, w = xs.length / (xs.length + 12);
    return (CORRC[k] = r === null ? c0 : w * r + (1 - w) * c0);
  }
  function pfVol(p, i) {
    var tot = sumW(p), L = p.lines.map(function (l) { var f = byId(l.id); return f && l.w > 0 && f.vol && isNum(f.vol[i]) ? { f: f, w: l.w, v: f.vol[i] } : null; }).filter(Boolean);
    var c = L.reduce(function (a, x) { return a + x.w; }, 0); if (!c) return { v: null, cov: 0 };
    var q = 0; L.forEach(function (x) { L.forEach(function (y) { q += x.w * y.w * x.v * y.v * corrFondos(x.f, y.f); }); });
    return { v: Math.sqrt(Math.max(0, q)) / c, cov: tot ? c / tot : 0 };
  }
  // tipo sin riesgo que llevan implícito los Sharpe de la hoja (mediana), para que el de la cartera sea comparable
  function rfImp(i) {
    if (i in RFI) return RFI[i];
    var k = ["y1", "y3", "y5"][i];
    return (RFI[i] = medianOf(FUNDS.map(function (f) { return f.ret && isNum(f.ret[k]) && f.vol && f.vol[i] > 3 && f.vol[i] < 16 && f.sharpe && isNum(f.sharpe[i]) ? f.ret[k] - f.sharpe[i] * f.vol[i] : null; })) || 0);
  }
  function pfSharpe(p, i) {
    var k = ["y1", "y3", "y5"][i], q = { lines: p.lines.filter(function (l) { var f = byId(l.id); return f && l.w > 0 && f.vol && isNum(f.vol[i]) && isNum(f.ret[k]); }) };
    var v = pfVol(q, i), r = wAvg(q, function (f) { return f.ret[k]; }), tot = sumW(p);
    return v.v ? { v: (r.v - rfImp(i)) / v.v, cov: tot ? sumW(q) / tot : 0 } : { v: null, cov: 0 };
  }
  // fondo ficticio con el que se reconoce si lo que se pide promediar es una volatilidad o un Sharpe
  var RSV = [987654321.1, 987654322.1, 987654323.1], RSS = [987654324.1, 987654325.1, 987654326.1], RSF = { ret: {}, vol: RSV, sharpe: RSS, dd: [], mix: [], worst: [], pos: [], sortino: [], mar: [], score: [], ann: [] };
  function riskAsk(get) { var x; try { x = get(RSF); } catch (e) { return null; } var i = RSV.indexOf(x); if (i > -1) return ["v", i]; i = RSS.indexOf(x); return i > -1 ? ["s", i] : null; }
  // riesgo real con el histórico: rentabilidades semanales (viernes a viernes) de la cartera con pesos constantes
  function pfReal(p) {
    var H = window.HIST || {}, tot = sumW(p), L = p.lines.filter(function (l) { return l.w > 0 && H[l.id]; }), c = L.reduce(function (a, l) { return a + l.w; }, 0);
    if (!tot || c / tot < 0.9) return { n: 0 };
    function num(d) { return d.getFullYear() * 10000 + (d.getMonth() + 1) * 100 + d.getDate(); }
    function at(id, d) { // nivel del último dato entre ese viernes y los 4 días anteriores
      var h = H[id], t = num(d), a = new Date(d); a.setDate(a.getDate() - 4); var m = num(a);
      for (var i = h[0].length - 1; i >= 0; i--) if (h[0][i] <= t) return h[0][i] >= m ? h[1][i] : null;
      return null;
    }
    var fr = new Date(); fr.setHours(12, 0, 0, 0); fr.setDate(fr.getDate() - ((fr.getDay() + 2) % 7));
    var R = [], prev = null, ini = null, fin = null, skip = 0;
    for (var k = 0; k < 160; k++) {
      var lv = L.map(function (l) { return at(l.id, fr); }), ok = lv.every(function (x) { return x !== null; });
      if (!ok) { if (prev || ++skip > 3) break; } else {
        if (prev) R.unshift(L.reduce(function (a, l, i) { return a + l.w / c * (prev[i] / lv[i] - 1); }, 0)); else fin = new Date(fr);
        prev = lv; ini = new Date(fr);
      }
      fr.setDate(fr.getDate() - 7);
    }
    var n = R.length, o = { n: n, ini: ini, fin: fin }; if (n < 2) return o;
    var mu = R.reduce(function (a, x) { return a + x; }, 0) / n, sd = Math.sqrt(R.reduce(function (a, x) { return a + (x - mu) * (x - mu); }, 0) / (n - 1));
    var lvl = 1, mx = 1, dd = 0; R.forEach(function (x) { lvl *= 1 + x; mx = Math.max(mx, lvl); dd = Math.min(dd, lvl / mx - 1); });
    o.vol = sd * Math.sqrt(52) * 100; o.dd = dd * 100; o.ret = (lvl - 1) * 100; return o;
  }
  // bloque que enseña el efecto de la diversificación
  var VER_DIVERSIF = false; // bloque retirado el 2/1/2027 a petición de Daniel; con true vuelve a salir
  function riskBlock(p) {
    if (!VER_DIVERSIF) return "";
    var i = pfVol(p, 1).cov >= 0.6 ? 1 : 0, v = pfVol(p, i); if (v.v === null || p.lines.length < 2) return "";
    var s = 0, c = 0; p.lines.forEach(function (l) { var f = byId(l.id); if (f && l.w > 0 && f.vol && isNum(f.vol[i])) { s += l.w * f.vol[i]; c += l.w; } });
    var m = s / c, real = pfReal(p), pl = i ? "3 años" : "1 año", ok = real.n >= RIE_MIN;
    function fila(l, x, col) { return '<div class="rdv"><span>' + l + '</span><i><u style="width:' + (x / m * 100).toFixed(1) + "%;background:" + col + ' !important"></u></i><b>' + pct(x, false, 1) + "</b></div>"; }
    function fe(d) { return ("0" + d.getDate()).slice(-2) + "/" + ("0" + (d.getMonth() + 1)).slice(-2) + "/" + d.getFullYear(); }
    return '<section class="block rdb"><h3>Efecto de la diversificación</h3>' + fila("Media de los fondos", m, "#9a949e") + fila("Cartera (estimada)", v.v, "#851a2e") +
      (ok ? fila("Cartera (real, " + real.n + " semanas)", real.vol, "#3aa070") : "") +
      '<p class="rdt">' + (m - v.v >= 0.05 ? "Volatilidad a " + pl + ": combinar estos fondos resta " + nf(m - v.v, 1) + " puntos de riesgo." : "Volatilidad a " + pl + ": estos fondos se mueven casi a la vez, así que apenas diversifican.") +
      (ok ? " Caída máxima real desde el " + fe(real.ini) + ": " + pct(real.dd, false, 1) + "." : " El riesgo real se mostrará cuando haya " + RIE_MIN + " semanas de histórico propio" + (real.n ? " (van " + real.n + ")" : "") + ".") + "</p>" +
      '<p class="note">La volatilidad estimada combina la de cada fondo con la correlación entre ellos. La correlación sale de sus rentabilidades anuales (pocos datos) suavizada con una referencia por tipo de activo, así que es orientativa. La real se calcula con las rentabilidades semanales guardadas en esta web.</p></section>';
  }
  function wAvg(p, get) {
    var ask = riskAsk(get); if (ask) return ask[0] === "v" ? pfVol(p, ask[1]) : pfSharpe(p, ask[1]);
    var s = 0, c = 0, tot = sumW(p);
    p.lines.forEach(function (l) {
      var f = byId(l.id);
      if (!f || !(l.w > 0)) return;
      var v = get(f);
      if (isNum(v)) { s += l.w * v; c += l.w; }
    });
    return { v: c ? s / c : null, cov: tot ? c / tot : 0 };
  }
  function maxFunds(amount) {
    if (!isNum(amount) || amount <= 0) return null;
    if (amount < 60000) return { n: 6, note: amount >= 50000 ? " (el tramo de 50.000 a 60.000 no está definido, se aplica el de menos de 50.000)" : "" };
    if (amount <= 100000) return { n: 8, note: "" };
    if (amount <= 300000) return { n: 10, note: "" };
    if (amount <= 1000000) return { n: 15, note: "" };
    return { n: null, note: " (por encima de 1.000.000 no hay tramo definido)" };
  }
  function cleanPf(o) {
    if (!o || typeof o.name !== "string" || !Array.isArray(o.lines)) return null;
    o = JSON.parse(newIsin(JSON.stringify(o)));
    var lines = o.lines.filter(function (l) { return l && typeof l.id === "string" && byId(l.id); }).slice(0, 40).map(function (l) {
      var w = parseNum(l.w);
      return { id: l.id, w: w === null ? 0 : Math.max(0, Math.min(100, w)) };
    });
    var a = parseNum(o.amount);
    var out = { id: uid(), name: o.name.slice(0, 80) || "Cartera", amount: a !== null && a > 0 ? a : null, lines: lines };
    if (Array.isArray(o.out)) {
      var ou = o.out.filter(function (x) { return x && typeof x.n === "string" && isNum(x.w) && x.w > 0; }).slice(0, 40).map(function (x) { return isNum(x.v) && x.v > 0 ? { n: x.n.slice(0, 80), w: x.w, v: x.v } : { n: x.n.slice(0, 80), w: x.w }; });
      if (ou.length) out.out = ou;
    }
    var B = o.base;
    if (B && Array.isArray(B.lines)) out.base = { t: String(B.t || ""), amount: parseNum(B.amount), lines: B.lines.filter(function (l) { return l && byId(l.id) && isNum(l.w); }).map(function (l) { return isNum(l.v) ? { id: l.id, w: l.w, v: l.v } : { id: l.id, w: l.w }; }) };
    return out;
  }

  // Importar la cartera desde un PDF de Morningstar (ISIN o nombre del fondo + peso o importe)
  function loadPdfJs() {
    if (window.pdfjsLib) return Promise.resolve(window.pdfjsLib);
    return new Promise(function (ok, ko) {
      var sc = document.createElement("script");
      sc.src = "https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js";
      sc.onload = function () { window.pdfjsLib.GlobalWorkerOptions.workerSrc = "https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js"; ok(window.pdfjsLib); };
      sc.onerror = ko; document.head.appendChild(sc);
    });
  }
  function pdfLines(file) {
    return loadPdfJs().then(function (lib) {
      return file.arrayBuffer().then(function (buf) { return lib.getDocument({ data: buf }).promise; });
    }).then(function (doc) {
      var out = [], chain = Promise.resolve();
      for (var n = 1; n <= doc.numPages; n++) (function (n) {
        chain = chain.then(function () { return doc.getPage(n); }).then(function (pg) { return pg.getTextContent(); }).then(function (tc) {
          var rows = {};
          tc.items.forEach(function (it) { var y = Math.round(it.transform[5] / 3); (rows[y] = rows[y] || []).push(it); });
          Object.keys(rows).map(Number).sort(function (a, b) { return b - a; }).forEach(function (y) {
            out.push(rows[y].sort(function (a, b) { return a.transform[4] - b.transform[4]; }).map(function (i) { return i.str; }).join(" ").replace(/\s+/g, " ").trim());
          });
        });
      })(n);
      return chain.then(function () { return out; });
    });
  }
  function pdfNums(t) {
    var res = [], re = /(-?\d{1,3}(?:[.\s]\d{3})*(?:,\d+)?|-?\d+(?:[.,]\d+)?)(\s?%)?/g, m;
    while ((m = re.exec(t))) {
      var raw = m[1].replace(/\s/g, ""), v = /,/.test(raw) ? parseFloat(raw.replace(/\./g, "").replace(",", ".")) : /^-?\d{1,3}(\.\d{3})+$/.test(raw) ? parseFloat(raw.replace(/\./g, "")) : parseFloat(raw);
      if (isFinite(v)) res.push({ v: v, pct: !!m[2], dec: /[.,]\d{1,4}$/.test(raw) && !/^-?\d{1,3}(\.\d{3})+$/.test(raw) });
    }
    return res;
  }
  function cmp(s) { return norm(s).replace(/[^a-z0-9]/g, ""); }
  function fmtPct(v) { return nf(v, 2) + " %"; }
  // Formato X-Ray de Morningstar: lista "Posiciones de Cartera" (nombres completos) + tabla "Las 10 mayores posiciones" (pesos)
  function xrayImport(L) {
    var iPos = -1, i;
    for (i = 0; i < L.length; i++) if (/Total\s+\d+\s+Posiciones/i.test(L[i])) { iPos = i; break; }
    if (iPos < 0) return null;
    var names = [], types = "Fondo|Acci[oó]n|Acciones|Bono|Bonos|ETF|Efectivo|Otro|Plan de pensiones";
    for (i = iPos + 1; i < L.length; i++) {
      var ln = L[i];
      if (/©|Informe a fecha|Descargo/.test(ln)) break;
      var m = new RegExp("^(.*?)\\s+(?:" + types + ")\\s+(?:\\d{1,2}\\s+\\S+\\s+\\d{4}|no disponible)", "i").exec(ln);
      if (m) {
        var wm = /(\d{1,3},\d{1,2})\s*$/.exec(ln);
        names.push({ n: m[1].trim(), w: wm ? parseNum(wm[1]) : null });
      } else if (names.length && /^[A-Za-zÀ-ÿ.()€ -]{1,25}$/.test(ln.trim()) && !/^(Q{3,5}|-)$/.test(ln.trim())) names[names.length - 1].n += " " + ln.trim();
    }
    if (!names.length) return null;
    var wr = [];
    L.forEach(function (ln) {
      var m = /^\s*(\d{1,2})\s+(.+?)\s+(\d{1,3},\d{2})\s+(-|\d[\d.,]*)\s+(-|\d[\d.,]*)(?:\s|$)/.exec(ln);
      if (m) wr.push({ n: m[2].trim(), w: parseNum(m[3]) });
    });
    var pos = names.map(function (o) { return { n: o.n, c: cmp(o.n), w: o.w, f: null }; });
    wr.forEach(function (r) {
      var trunc = /(\.\.\.|…)\s*$/.test(r.n), c = cmp(r.n.replace(/(\.\.\.|…)\s*$/, "")), hit = pos.filter(function (p) { return p.w === null && (trunc ? p.c.indexOf(c) === 0 : p.c === c); });
      if (hit.length) hit[0].w = r.w;
    });
    pos.forEach(function (p) {
      var best = null;
      FUNDS.forEach(function (f) { var fc = cmp(f.full); if (fc.length >= 15 && p.c.slice(-fc.length) === fc && (!best || fc.length > cmp(best.full).length)) best = f; });
      p.f = best;
    });
    var known = pos.reduce(function (a, p) { return a + (p.w || 0); }, 0), now = pos.filter(function (p) { return p.w === null; });
    var rest = Math.max(0, 100 - known), est = now.length ? rest / now.length : 0, lines = [], miss = [], estim = [], seen = {}, outw = [];
    pos.forEach(function (p) {
      var w = p.w === null ? est : p.w;
      if (p.f && !seen[p.f.id]) { seen[p.f.id] = 1; lines.push({ id: p.f.id, w: Math.round(w * 100) / 100 }); if (p.w === null) estim.push(p.f.n); }
      else if (!p.f) { miss.push(p.n + (p.w === null ? "" : " (" + fmtPct(p.w) + ")")); if (w > 0) outw.push({ n: p.n.slice(0, 80), w: Math.round(w * 100) / 100 }); }
    });
    var dt = /Informe a fecha de\s+(\d{1,2}\s+\S+\s+\d{4})/.exec(L.join("\n"));
    return { lines: lines, amount: null, miss: miss, out: outw, est: estim, total: pos.length, estW: est, date: dt ? dt[1] : "" };
  }
  function legacyImport(L) {
    return (function () {
      var found = {}, order = [], miss = [];
      L.forEach(function (ln, i) {
        var f = null, isin = (ln.match(/\b[A-Z]{2}[A-Z0-9]{9}\d\b/g) || []).filter(function (x) { return byId(x); })[0];
        if (isin) f = byId(isin);
        else { var nl = norm(ln); f = FUNDS.filter(function (x) { return [x.full, x.n].some(function (t) { t = norm(t || ""); return t.length > 12 && nl.indexOf(t) !== -1; }); })[0] || null; }
        if (!f) {
          var other = ln.match(/\b[A-Z]{2}[A-Z0-9]{9}\d\b/);
          if (other && miss.indexOf(other[0]) === -1) miss.push(other[0]);
          return;
        }
        var txt = ln.replace(/\b[A-Z]{2}[A-Z0-9]{9}\d\b/g, " "), nums = pdfNums(txt);
        if (!nums.length && L[i + 1]) nums = pdfNums(L[i + 1].replace(/\b[A-Z]{2}[A-Z0-9]{9}\d\b/g, " "));
        var pc = nums.filter(function (x) { return x.pct && x.v > 0 && x.v <= 100; })[0] ||
          nums.filter(function (x) { return !x.pct && x.v > 0 && x.v <= 100 && x.dec; })[0];
        var am = nums.filter(function (x) { return !x.pct && x.v >= 100; })[0];
        if (!found[f.id]) { found[f.id] = { id: f.id, w: pc ? pc.v : null, a: am ? am.v : null }; order.push(f.id); }
      });
      var rows = order.map(function (k) { return found[k]; });
      var tot = rows.reduce(function (a, r) { return a + (r.a || 0); }, 0), haveAmt = rows.every(function (r) { return r.a; });
      rows.forEach(function (r) { if (r.w === null) r.w = haveAmt && tot ? r.a / tot * 100 : 0; });
      var sw = rows.reduce(function (a, r) { return a + r.w; }, 0);
      if (sw > 110) rows.forEach(function (r) { r.w = r.w / sw * 100; });
      return { sumw: Math.min(sw, 100), lines: rows.slice(0, 40).map(function (r) { return { id: r.id, w: Math.round(r.w * 100) / 100 }; }), amount: haveAmt && tot ? tot : null, miss: miss };
    })();
  }

  // Importar posiciones pegadas desde una tabla (Nombre - ISIN, participaciones, precio, valor)
  function esNum(t) { // admite 35.656,56 (espanol) y 35,656.56 (ingles); si hay los dos signos, el ultimo es el decimal
    var raw = t.replace(/\s/g, ""), c = raw.lastIndexOf(","), d = raw.lastIndexOf(".");
    if (c >= 0 && d >= 0) raw = c > d ? raw.replace(/\./g, "").replace(",", ".") : raw.replace(/,/g, "");
    else if (c >= 0) raw = /^-?\d{1,3}(,\d{3}){2,}$/.test(raw) ? raw.replace(/,/g, "") : raw.replace(",", ".");
    else if (/^-?\d{1,3}(\.\d{3})+$/.test(raw)) raw = raw.replace(/\./g, "");
    var v = parseFloat(raw);
    return isFinite(v) ? v : null;
  }
  function impOf(p, l) {
    if (l.v && l.w === l.w0) return l.v;
    return p.amount ? p.amount * l.w / 100 : null;
  }
  function addTablePf(r, name, msg) {
    if (!r.total) { msg.textContent = "No he encontrado posiciones. Cada línea necesita el ISIN y, después, participaciones, precio y valor."; return false; }
    if (!r.lines.length) { msg.textContent = "Ningún fondo de la tabla está en la web." + (r.miss.length ? " Sin reconocer: " + r.miss.slice(0, 8).join("; ") + "." : ""); return false; }
    var p = { id: uid(), name: (name || "Cartera importada").slice(0, 80), amount: r.amount, lines: r.lines.map(function (l) { return l.v ? { id: l.id, w: l.w, v: l.v, w0: l.w } : { id: l.id, w: l.w }; }) };
    if (r.out && r.out.length) p.out = r.out;
    p.base = snapPf(p);
    PF.push(p); savePf(); viewPortfolios();
    var m = document.getElementById("pfmsg"), sum = p.lines.reduce(function (a, l) { return a + l.w; }, 0);
    m.textContent = "Cartera «" + p.name + "» creada con " + p.lines.length + (p.lines.length === 1 ? " fondo" : " fondos") + " de " + r.total + " posiciones, valor total " + nf(r.amount, 2) + " €. Pesos: " +
      p.lines.map(function (l) { return byId(l.id).n + " " + (l.v ? nf(l.v, 2) + " € " : "") + "(" + fmtPct(l.w) + ")"; }).join("; ") + ". Comprobación: suma de importes " + nf(p.lines.reduce(function (x, l) { return x + (l.v || 0); }, 0) + 0, 2) + " €" + (r.miss.length ? " (" + r.miss.length + " sin reconocer no entran en la suma)" : "") +
      (!r.fileTotal ? "" : Math.abs(r.fileTotal - r.amount) < 1 ? ". El total leído coincide con la fila TOTAL del archivo" : ". OJO: la fila TOTAL del archivo dice " + nf(r.fileTotal, 2) + " € y lo leído suma " + nf(r.amount, 2) + " €, revisa las cifras") + "." +
      (r.miss.length ? " No están en la web y no se han importado: " + r.miss.join("; ") + "." : "");
    return true;
  }

  function loadXlsx() {
    if (window.XLSX) return Promise.resolve(window.XLSX);
    return new Promise(function (ok, ko) {
      var sc = document.createElement("script");
      sc.src = "https://cdn.jsdelivr.net/npm/xlsx@0.18.5/dist/xlsx.full.min.js";
      sc.onload = function () { ok(window.XLSX); }; sc.onerror = ko; document.head.appendChild(sc);
    });
  }
  function cellNum(c) {
    if (typeof c === "number") return isFinite(c) ? c : null;
    if (c == null) return null;
    var t = String(c).replace(/[^\d.,\-]/g, "");
    return /\d/.test(t) ? esNum(t) : null;
  }
  // Excel: una posición por fila; el ISIN puede ir en su propia columna o al final del nombre. El valor es la columna "Valor" o "Importe" (si no, la última cifra).
  function excelImport(rows) {
    var col = -1, ents = [];
    rows.forEach(function (r) {
      if (!r) return;
      var hdr = r.map(function (c) { return String(c == null ? "" : c).toLowerCase(); });
      var ix = hdr.findIndex(function (t) { return /^(valor|importe|valoraci|market value|saldo)/.test(t.trim()); });
      if (ix >= 0 && !r.some(function (c) { return /\b[A-Z]{2}[A-Z0-9]{9}\d\b/.test(String(c == null ? "" : c)); })) col = ix;
    });
    rows.forEach(function (r) {
      if (!r) return;
      var isin = null, nm = "";
      r.forEach(function (c) {
        var m = /\b[A-Z]{2}[A-Z0-9]{9}\d\b/.exec(String(c == null ? "" : c));
        if (m && !isin) { isin = m[0]; nm = String(c).slice(0, m.index).replace(/[\s\-–]+$/, "").trim(); }
      });
      if (!isin) return;
      if (!nm) nm = String(r.filter(function (c) { return typeof c === "string" && /[A-Za-zÀ-ÿ]{3}/.test(c) && !/\b[A-Z]{2}[A-Z0-9]{9}\d\b/.test(c); })[0] || "").trim();
      var v = col >= 0 ? cellNum(r[col]) : null;
      if (!(v > 0)) {
        var nums = r.map(function (c) { return typeof c === "number" ? c : (/^[\s\d.,\-]+(\s*(EUR|€))?$/i.test(String(c == null ? "" : c)) ? cellNum(c) : null); }).filter(function (x) { return x !== null && x > 0; });
        v = nums.length ? nums[nums.length - 1] : null;
      }
      if (v > 0) ents.push({ isin: isin, n: nm, v: v });
    });
    var fileTotal = null;
    rows.forEach(function (r) {
      if (!r || !r.some(function (c) { return /^\s*total\b/i.test(String(c == null ? "" : c)); })) return;
      var v = col >= 0 ? cellNum(r[col]) : null;
      if (v > 0) fileTotal = v;
    });
    var rowsBy = {}, order = [], totAll = 0, lines = [], miss = [], outw = [];
    ents.forEach(function (e) { if (!rowsBy[e.isin]) { rowsBy[e.isin] = { isin: e.isin, n: e.n, v: 0 }; order.push(e.isin); } rowsBy[e.isin].v += e.v; totAll += e.v; });
    order.forEach(function (k) {
      var r = rowsBy[k], f = byId(k);
      if (f) lines.push({ id: f.id, w: Math.round(r.v / totAll * 10000) / 100, v: r.v });
      else { miss.push((r.n || "Sin nombre") + " (" + r.isin + ", " + nf(r.v / totAll * 100, 1) + " %)"); outw.push({ n: (r.n || r.isin).slice(0, 80), w: Math.round(r.v / totAll * 10000) / 100, v: r.v }); }
    });
    return { lines: lines, amount: totAll > 0 ? Math.round(totAll * 100) / 100 : null, miss: miss, out: outw, total: order.length, fileTotal: fileTotal };
  }
  function excelRows(file) {
    return loadXlsx().then(function (X) {
      return file.arrayBuffer().then(function (buf) {
        var b = new Uint8Array(buf), bin = (b[0] === 0x50 && b[1] === 0x4b) || (b[0] === 0xd0 && b[1] === 0xcf), txt = null, wb, out = [];
        if (!bin) {
          if ((b[0] === 0xff && b[1] === 0xfe) || (b[0] === 0xfe && b[1] === 0xff)) txt = new TextDecoder(b[0] === 0xff ? "utf-16le" : "utf-16be").decode(b);
          else try { txt = new TextDecoder("utf-8", { fatal: true }).decode(b); } catch (e) { txt = new TextDecoder("windows-1252").decode(b); }
        }
        // raw: las cifras de texto llegan tal cual y las convierte esNum (si no, 35.656,56 se leia como 35,66)
        wb = bin ? X.read(buf, { type: "array" }) : X.read(txt, { type: "string", raw: true });
        wb.SheetNames.forEach(function (n) { out = out.concat(X.utils.sheet_to_json(wb.Sheets[n], { header: 1, raw: true, defval: null })); });
        return out;
      });
    });
  }

  function importPdf(file) {
    return pdfLines(file).then(function (L) {
      return xrayImport(L) || legacyImport(L);
    });
  }

  function viewPortfolios() {
    setTitle("Carteras");
    var h = '<div class="topbar"><a href="#/">← Inicio</a></div><h1>Carteras</h1>' +
      '';
    h += '<div class="pf-grid">' + (PF.length ? PF.map(function (p) {
      var a = wAvg(p, function (f) { return f.ret.ytd; });
      return '<a class="pfcard" href="#/cartera/' + encodeURIComponent(p.id) + '"><b>' + esc(p.name) + "</b><small>" + p.lines.length +
        (p.lines.length === 1 ? " fondo" : " fondos") + (p.amount ? " · " + nf(p.amount, 0) + " €" : "") + "</small><span>" +
        (a.v === null ? '<span class="muted">Sin datos</span>' : ret(a.v) + ' <small>en el año</small>') + "</span></a>";
    }).join("") : '<div class="empty box">Todavía no hay carteras. Crea la primera aquí abajo' + '.</div>') + "</div>";
    h += '<form class="newpf" id="newpf"><p class="label">Nueva cartera</p><div class="row">' +
      '<input class="inp grow" id="npn" placeholder="Nombre (por ejemplo, Cartera moderada)" maxlength="80" required aria-label="Nombre de la cartera">' +
      '<input class="inp amt" id="npa" type="number" min="0" step="1000" placeholder="Importe (€), opcional" aria-label="Importe en euros">' +
      '<button class="btn" type="submit">Crear cartera</button></div></form>';
    h += '<div class="row tools2">' +
      (PF.length ? '<button class="btn" id="pfexp" type="button">Exportar carteras</button>' : "") + '<label class="btn ghost" for="pfxls">Importar Excel</label><input id="pfxls" type="file" accept=".xlsx,.xls,.csv,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet,application/vnd.ms-excel" hidden>' +
            '<label class="btn ghost" for="pfimp">Importar (JSON)</label><input id="pfimp" type="file" accept="application/json,.json" hidden>' +
      '<label class="btn ghost" for="pfpdf">Importar PDF de Morningstar</label><input id="pfpdf" type="file" accept="application/pdf,.pdf" hidden></div><p class="note" id="pfmsg"></p>';
    app.innerHTML = h + footer("rv");

    document.getElementById("newpf").addEventListener("submit", function (e) {
      e.preventDefault();
      var name = document.getElementById("npn").value.trim();
      if (!name) return;
      var a = parseNum(document.getElementById("npa").value), p = { id: uid(), name: name, amount: a !== null && a > 0 ? a : null, lines: [] };
      PF.push(p); savePf();
      location.hash = "#/cartera/" + encodeURIComponent(p.id);
    });
    document.getElementById("pfxls").addEventListener("change", function (e) {
      var file = e.target.files && e.target.files[0], msg = document.getElementById("pfmsg");
      if (!file) return;
      msg.textContent = "Leyendo el Excel…";
      excelRows(file).then(function (rows) {
        addTablePf(excelImport(rows), file.name.replace(/\.[^.]+$/, "").slice(0, 80) || "Cartera importada", msg);
      }).catch(function () { msg.textContent = "No se ha podido leer el Excel. Comprueba que el archivo no esté protegido y que tienes conexión (la lectura usa la librería SheetJS)."; });
    });
    var pfe = document.getElementById("pfexp");
    if (pfe) pfe.addEventListener("click", function () {
      download("carteras-" + new Date().toISOString().slice(0, 10) + ".json", JSON.stringify({ version: 1, carteras: PF }, null, 1), "application/json");
    });
    document.getElementById("pfpdf").addEventListener("change", function (e) {
      var file = e.target.files && e.target.files[0], msg = document.getElementById("pfmsg");
      if (!file) return;
      msg.textContent = "Leyendo el PDF…";
      importPdf(file).then(function (r) {
        if (!r.lines.length) { msg.textContent = "No he encontrado ningún fondo de la web en el PDF (busco el ISIN o el nombre del fondo)." + (r.miss.length ? " Sin reconocer: " + r.miss.slice(0, 8).join(", ") + "." : ""); return; }
        var p = { id: uid(), name: r.date ? "Cartera Morningstar " + r.date : (file.name.replace(/\.pdf$/i, "").slice(0, 80) || "Cartera importada"), amount: r.amount, lines: r.lines };
        if (r.out && r.out.length) p.out = r.out;
        p.base = snapPf(p);
        PF.push(p); savePf(); viewPortfolios();
        var m = document.getElementById("pfmsg"), sum = r.lines.reduce(function (a, l) { return a + l.w; }, 0);
        m.textContent = "Cartera «" + p.name + "» creada con " + r.lines.length + (r.lines.length === 1 ? " fondo" : " fondos") + (r.total ? " de " + r.total + " posiciones del PDF" : "") + ". Pesos: " +
          r.lines.map(function (l) { var f = byId(l.id); return f.n + " " + fmtPct(l.w); }).join("; ") + " (suman " + fmtPct(sum) + ")." +
          (r.miss && r.miss.length ? " No están en la web y no se han importado: " + r.miss.join("; ") + "." : "") +
          (r.est && r.est.length ? " Sin peso en el PDF (estimado repartiendo el resto, " + fmtPct(r.estW) + " cada uno): " + r.est.join("; ") + "." : "");
      }).catch(function () { msg.textContent = "No se ha podido leer el PDF. Comprueba que no esté protegido y que tienes conexión (la lectura usa la librería pdf.js)."; });
    });
    document.getElementById("pfimp").addEventListener("change", function (e) {
      var file = e.target.files && e.target.files[0], msg = document.getElementById("pfmsg");
      if (!file) return;
      var rd = new FileReader();
      rd.onload = function () {
        try {
          var data = JSON.parse(String(rd.result)), list = (data && data.carteras) || data;
          if (!Array.isArray(list)) throw new Error("formato");
          var ok = list.map(cleanPf).filter(Boolean);
          PF = PF.concat(ok); savePf();
          msg.textContent = ok.length + (ok.length === 1 ? " cartera importada." : " carteras importadas.");
          viewPortfolios();
          document.getElementById("pfmsg").textContent = ok.length + (ok.length === 1 ? " cartera importada." : " carteras importadas.");
        } catch (err) { msg.textContent = "No se ha podido leer el archivo. Usa un JSON exportado desde esta página."; }
      };
      rd.readAsText(file);
    });
  }

  function viewPortfolio(id) {
    var p = pfById(id);
    if (!p) { viewNotFound("cartera"); return; }
    setTitle(p.name);
    var h = '<div class="topbar pftop"><a href="#/carteras">← Carteras</a><span class="pfacts"><button class="btn" type="button" id="pfcli">Vista para el cliente</button> <button class="btn ghost danger" type="button" id="pfdel0">Eliminar cartera</button></span></div>' +
      '<div class="pfhead"><input class="inp big" id="pfname" value="' + esc(p.name) + '" maxlength="80" aria-label="Nombre de la cartera">' +
      '<label class="amtl"><span class="muted">Importe (€)</span><input class="inp amt" id="pfamt" type="number" min="0" step="1000" value="' + (p.amount || "") + '" placeholder="Opcional"></label></div>' +
      '<nav class="pftabs" role="tablist" aria-label="Bloques de la cartera"><button type="button" role="tab" data-pt="car" class="on" aria-selected="true">Fondos y composición</button><button type="button" role="tab" data-pt="ret" aria-selected="false">Rentabilidad y riesgo</button><button type="button" role="tab" data-pt="cmb" aria-selected="false">Análisis de cambios <i id="pfnch" hidden></i></button><button type="button" role="tab" data-pt="prf" aria-selected="false">Perfil y traspasos</button></nav><div id="pt-car">' +
      '<div class="search tight">' + icon() + '<input id="pq" type="search" autocomplete="off" placeholder="Añadir fondo por nombre o ISIN" aria-label="Añadir fondo a la cartera"></div><div class="results" id="pres"></div>' +
      '<div id="pftable"></div><div id="pfmix"></div></div><div id="pt-ret" hidden><div id="pfsum"></div><div id="pfrk"></div></div><div id="pt-cmb" hidden></div><div id="pt-prf" hidden></div>' +
      '<div class="row tools2">' +
      '<span id="pfpdfslot"></span>' +
      '<button class="btn ghost" type="button" id="pfdup">Duplicar</button>' +
      '<button class="btn ghost danger" type="button" id="pfdel">Eliminar cartera</button></div>';
    app.innerHTML = '<div class="fundpg pfpg">' + h + "</div>" + footer("rv");

    var pdfb = deckBtn(function () { var nm = document.getElementById("pfname"), am = document.getElementById("pfamt"); deckPortfolio(nm && nm.value || p.name, "", am && am.value ? +am.value : 0, p.lines); });
    var mailb = mailBtn(function () {
      var nm = document.getElementById("pfname"), am = document.getElementById("pfamt"), name = nm && nm.value || p.name;
      return mailOfChange() ? chMail(name, p) : pfMail(name, am && am.value ? +am.value : 0, p.lines);
    });
    function mailOfChange() { return tab === "cmb" && !!p.base && sumW(p) > 0 && pfChanged(pfDiff(p)).length > 0; }
    document.getElementById("pfcli").addEventListener("click", function () { window.CLIENTE.go({ lines: p.lines, amount: p.amount }); });
    var slot = document.getElementById("pfpdfslot"); slot.replaceWith(pdfb); pdfb.parentNode.insertBefore(mailb, pdfb);
    function save() { savePf(); }
    var tab = "car";
    function drawChanges() {
      var badge = document.getElementById("pfnch"), box = document.getElementById("pt-cmb");
      if (!box) return;
      var n = p.base ? pfChanged(pfDiff(p)).length : 0;
      badge.textContent = n; badge.hidden = !n;
      mailb.textContent = mailOfChange() ? "Correo del cambio" : "Correo";
      if (tab !== "cmb") return;
      box.innerHTML = p.base ? changesHtml(p) : '<div class="empty box chempty">Esta cartera no tiene guardada su versión original. Vuelve a importar el Excel o fija la cartera actual como punto de partida: a partir de ahí se compararán los cambios.<br><button class="btn" type="button" id="chfix">Fijar la actual como original</button></div>';
      var fix = document.getElementById("chfix");
      if (fix) fix.addEventListener("click", function () {
        if (p.base && fix.getAttribute("data-sure") !== "1") { fix.setAttribute("data-sure", "1"); fix.textContent = "Pulsa otra vez para confirmar"; return; }
        p.base = snapPf(p); save(); drawChanges();
      });
    }
    // perfil de destino: uno solo; se recuerda en cada cartera
    var psel = p.tgt ? [p.tgt] : null;
    function drawProfile() {
      var box = document.getElementById("pt-prf");
      if (!box || tab !== "prf") return;
      var keep = window.pageYOffset, res = prfView(p, psel);
      box.innerHTML = res.html; box.__chosen = res.chosen;
      box.querySelectorAll("[data-prf]").forEach(function (b) {
        b.addEventListener("click", function () {
          var id = b.getAttribute("data-prf");
          psel = [id]; p.tgt = id; savePf(); drawProfile();
          var nb = box.querySelector('[data-prf="' + id + '"]'); if (nb) nb.focus({ preventScroll: true });
          window.scrollTo(0, keep);
        });
      });
      var ps = document.getElementById("prfsel");
      if (ps) ps.addEventListener("change", function () { var y = window.pageYOffset; psel = [ps.value]; p.tgt = ps.value; savePf(); drawProfile(); var n = document.getElementById("prfsel"); if (n) n.focus({ preventScroll: true }); window.scrollTo(0, y); });
      box.querySelectorAll("[data-mk]").forEach(function (b) {
        b.addEventListener("click", function () {
          var m = prfModelos().filter(function (x) { return x.id === b.getAttribute("data-mk"); })[0], B = prfBase(p);
          if (!m) return;
          var c = cleanPf({ name: p.name + " (" + m.n + ")", amount: B && B.eur ? Math.round(B.tot * 100) / 100 : p.amount, lines: m.lines.map(function (l) { return { id: l.id, w: l.w }; }), base: snapPf(p) });
          PF.push(c); savePf(); location.hash = "#/cartera/" + encodeURIComponent(c.id);
        });
      });
    }
    app.querySelectorAll("[data-pt]").forEach(function (bt) {
      bt.addEventListener("click", function () {
        tab = bt.getAttribute("data-pt");
        app.querySelectorAll("[data-pt]").forEach(function (o) { var on = o === bt; o.classList.toggle("on", on); o.setAttribute("aria-selected", String(on)); });
        ["car", "ret", "cmb", "prf"].forEach(function (k) { document.getElementById("pt-" + k).hidden = tab !== k; });
        drawChanges(); drawProfile();
        window.dispatchEvent(new Event("resize"));
      });
    });
    function renderTable() {
      var t = document.getElementById("pftable");
      if (!p.lines.length) { t.innerHTML = '<div class="table-wrap" style="margin-top:14px"><div class="empty">Busca un fondo arriba y añádelo para empezar.</div></div>'; document.getElementById("pfsum").innerHTML = ""; document.getElementById("pfrk").innerHTML = ""; document.getElementById("pfmix").innerHTML = ""; setCmp(); drawChanges(); return; }
      t.innerHTML = '<div class="table-wrap" style="margin-top:14px"><table><thead><tr><th scope="col">Fondo</th><th scope="col">Morningstar</th><th scope="col">Peso %</th><th scope="col">Importe</th><th scope="col">1 mes</th><th scope="col">3 meses</th><th scope="col">Año</th><th scope="col">3 años</th><th scope="col">Vol. 3a</th><th scope="col">Sharpe 3a</th><th scope="col">Alpha 3a</th><th scope="col">Caída 3a</th><th scope="col">Aporta al año</th><th scope="col"><span class="sr">Quitar</span></th></tr></thead><tbody>' +
        p.lines.map(function (l, i) {
          var f = byId(l.id);
          return '<tr data-i="' + i + '" class="pfrow" style="--c:' + (f.t === "rf" ? "#851a2e" : "#111114") + '"><td class="fund"><div class="pfn"><span class="pfl">' + logoOrInit(f.g) + '</span><div class="pft"><a href="#/fondo/' + encodeURIComponent(f.id) + '"><b>' + esc(f.n) + (f.idx ? '<span class="tag">Indexado</span>' : "") + "</b></a><small>" + esc(f.g) + " · " + esc(f.c) + vlTag(f) + "</small></div></div></td>" +
            '<td class="pfs">' + (f.stars ? '<span role="img" aria-label="' + f.stars + ' de 5 estrellas">' + stars(f.stars) + "</span>" : "–") + "</td>" +
            '<td class="pfw"><input class="inp w" type="number" min="0" max="100" step="0.5" value="' + (l.w || 0) + '" data-w="' + i + '" aria-label="Peso de ' + esc(f.n) + '"><span class="wbar"><i style="width:' + Math.min(100, l.w || 0) + '%"></i></span></td>' +
            '<td class="num" data-imp="' + i + '"></td><td>' + ret(f.ret.m1) + "</td><td>" + ret(f.ret.m3) + "</td><td>" + ret(f.ret.ytd) + "</td><td>" + ret(f.ret.y3, 1) + '</td><td class="num">' + (f.vol && isNum(f.vol[1]) ? pct(f.vol[1], false, 1) : "–") + '</td><td class="num">' + (f.sharpe && isNum(f.sharpe[1]) ? dec(f.sharpe[1]) : "–") + '</td><td class="num">' + (isNum(f.alpha) ? dec(f.alpha) : "–") + '</td><td class="num">' + (f.dd && isNum(f.dd[1]) ? pct(f.dd[1], false, 1) : "–") + '</td><td class="num" data-ap="' + i + '"></td>' +
            '<td><button type="button" class="x" data-del="' + i + '" aria-label="Quitar ' + esc(f.n) + '">×</button></td></tr>';
        }).join("") + '</tbody><tfoot><tr><td><b>Cartera</b></td><td></td><td class="num" id="tw"></td><td class="num" id="ti"></td><td id="tm1"></td><td id="tm3"></td><td id="ty"></td><td id="t1"></td><td class="num" id="tv"></td><td class="num" id="ts"></td><td class="num" id="tal"></td><td class="num" id="tdd"></td><td class="num" id="ta"></td><td></td></tr></tfoot></table></div>' + outNote(p);
      t.querySelectorAll("[data-w]").forEach(function (inp) {
        inp.addEventListener("input", function () {
          var w = parseNum(inp.value);
          p.lines[+inp.getAttribute("data-w")].w = w === null ? 0 : Math.max(0, Math.min(100, w));
          var wb = inp.parentNode.querySelector(".wbar i"); if (wb) wb.style.width = Math.min(100, p.lines[+inp.getAttribute("data-w")].w) + "%";
          save(); refresh();
        });
      });
      t.querySelectorAll("[data-del]").forEach(function (b) {
        b.addEventListener("click", function () { p.lines.splice(+b.getAttribute("data-del"), 1); save(); renderTable(); });
      });
      refresh(); setCmp();
    }
    function setCmp() {
      var ids = p.lines.slice(0, CMP_MAX).map(function (l) { return l.id; });
      var cm = document.getElementById("pfcmp"); if (cm) cm.setAttribute("href", hashFor(ids));
    }
    function refresh() {
      var tot = sumW(p);
      p.lines.forEach(function (l, i) {
        var f = byId(l.id), im = document.querySelector('[data-imp="' + i + '"]'), ap = document.querySelector('[data-ap="' + i + '"]');
        if (im) { var iv = impOf(p, l); im.textContent = iv !== null ? nf(iv, 2) + " €" : "–"; }
        if (ap) ap.innerHTML = isNum(f.ret.ytd) ? ret(f.ret.ytd * l.w / 100) : '<span class="muted">–</span>';
      });
      var y = wAvg(p, function (f) { return f.ret.ytd; }), y1 = wAvg(p, function (f) { return f.ret.y3; }),
        v = wAvg(p, function (f) { return f.vol && f.vol[1]; }), s = wAvg(p, function (f) { return f.sharpe && f.sharpe[1]; }),
        al = wAvg(p, function (f) { return f.alpha; }), dd = wAvg(p, function (f) { return f.dd && f.dd[1]; });
      var q = function (id) { return document.getElementById(id); };
      if (!q("tw")) return;
      q("tw").textContent = nf(tot, 1) + "%";
      q("ti").textContent = p.amount ? nf(p.lines.reduce(function (a, l) { return a + (impOf(p, l) || 0); }, 0), 2) + " €" : "–";
      q("tm1").innerHTML = ret(wAvg(p, function (f) { return f.ret.m1; }).v); q("tm3").innerHTML = ret(wAvg(p, function (f) { return f.ret.m3; }).v); q("ty").innerHTML = ret(y.v); q("t1").innerHTML = ret(y1.v, 1); q("tal").textContent = al.v === null ? "–" : dec(al.v); q("tdd").textContent = dd.v === null ? "–" : pct(dd.v, false, 1);
      q("tv").textContent = pct(v.v, false, 1); q("ts").textContent = dec(s.v);
      q("ta").innerHTML = y.v === null ? "–" : ret(y.v * tot / 100);
      if (q("aptrfrv")) q("aptrfrv").innerHTML = aportaRfRv(p);
      document.getElementById("pfsum").innerHTML = summary(p, false, "ret");
      document.getElementById("pfrk").innerHTML = summary(p, false, "risk");
      document.getElementById("pfmix").innerHTML = summary(p, false, "mix") + overlapHtml(p);
      drawChanges(); drawProfile();
    }

    document.getElementById("pfname").addEventListener("input", function (e) { p.name = e.target.value.slice(0, 80) || "Cartera"; save(); });
    document.getElementById("pfamt").addEventListener("input", function (e) {
      var a = parseNum(e.target.value); p.amount = a !== null && a > 0 ? a : null; save(); refresh();
    });
    var pq = document.getElementById("pq");
    pq.addEventListener("input", function () {
      var v = pq.value.trim(), res = document.getElementById("pres");
      if (!v) { res.innerHTML = ""; return; }
      res.innerHTML = pickList(v, p.lines.map(function (l) { return l.id; }), function (f) {
        return '<a href="#" data-add="' + esc(f.id) + '">' + esc(f.n) + "<small>" + esc(f.g) + " · " + esc(f.c) + "</small></a>";
      });
      res.querySelectorAll("[data-add]").forEach(function (a) {
        a.addEventListener("click", function (e) {
          e.preventDefault();
          if (p.lines.length >= 40) return;
          var rest = Math.max(0, Math.round((100 - sumW(p)) * 100) / 100);
          p.lines.push({ id: a.getAttribute("data-add"), w: rest });
          save(); pq.value = ""; res.innerHTML = ""; renderTable();
        });
      });
    });
    var csvb = document.getElementById("pfcsv");
    if (csvb) csvb.addEventListener("click", function () {
      var rows = [["ISIN", "Fondo", "Gestora", "Peso (%)", "Importe (EUR)"]].concat(p.lines.map(function (l) {
        var f = byId(l.id);
        return [f.id, f.full, f.g, String(l.w).replace(".", ","), p.amount ? String(Math.round(impOf(p, l) * 100) / 100).replace(".", ",") : ""];
      }));
      var csv = "﻿" + rows.map(function (r) { return r.map(function (c) { return '"' + String(c).replace(/"/g, '""') + '"'; }).join(";"); }).join("\r\n");
      download((p.name || "cartera").replace(/[^\w\-]+/g, "_") + ".csv", csv, "text/csv;charset=utf-8");
    });
    document.getElementById("pfdup").addEventListener("click", function () {
      var c = cleanPf({ name: p.name + " (copia)", amount: p.amount, lines: p.lines, out: p.out, base: p.base });
      PF.push(c); save(); location.hash = "#/cartera/" + encodeURIComponent(c.id);
    });
    ["pfdel0", "pfdel"].forEach(function (bid) {
      var del = document.getElementById(bid);
      if (!del) return;
      del.addEventListener("click", function () {
        if (del.getAttribute("data-sure") !== "1") {
          del.setAttribute("data-sure", "1"); del.textContent = "Pulsa otra vez para eliminar";
          setTimeout(function () { if (del.isConnected) { del.removeAttribute("data-sure"); del.textContent = "Eliminar cartera"; } }, 4000);
          return;
        }
        PF = PF.filter(function (x) { return x.id !== p.id; }); savePf(); location.hash = "#/carteras";
      });
    });
    renderTable();
  }

  // fondos de la X-Ray o del Excel que no están en la web: no entran en las cifras, pero se guardan para calcular los traspasos
  function outNote(p) {
    var o = (p.out || []).filter(function (x) { return x && x.w > 0; });
    if (!o.length) return "";
    return '<p class="chwarn">Fuera de la web (' + nf(o.reduce(function (a, x) { return a + x.w; }, 0), 1) + " % de la cartera): " + o.map(function (x) { return esc(x.n) + " " + nf(x.w, 1) + " %"; }).join("; ") + ". No entran en las cifras de esta pestaña; se tienen en cuenta en Perfil y traspasos.</p>";
  }
  function aportaRfRv(p) {
    var A = { rf: { w: 0, y: 0, y1: 0 }, rv: { w: 0, y: 0, y1: 0 } };
    p.lines.forEach(function (l) {
      var f = byId(l.id); if (!f) return;
      var a = A[f.t === "rf" ? "rf" : "rv"];
      a.w += l.w; if (isNum(f.ret.ytd)) a.y += f.ret.ytd * l.w / 100; if (isNum(f.ret.y1)) a.y1 += f.ret.y1 * l.w / 100;
    });
    var tw = A.rf.w + A.rv.w, ty = A.rf.y + A.rv.y, t1 = A.rf.y1 + A.rv.y1;
    function card(n, a, col) {
      var share = ty ? Math.max(0, Math.min(100, a.y / ty * 100)) : 0;
      return '<div class="apc" style="--c:' + col + '"><div class="apt"><span>' + n + '</span><small>' + fmtPct(a.w) + ' del peso</small></div><div class="apv">' + ret(a.y) + '<small>aporta en el año</small></div>' +
        '<div class="apbar"><i style="width:' + share.toFixed(1) + '%"></i></div><div class="apf"><span>' + (ty ? nf(share, 0) + " % de la rentabilidad del año" : "–") + "</span><span>1 año: <b>" + ret(a.y1) + "</b></span></div></div>";
    }
    return '<section class="block apw"><h3>Aportación por tipo de activo</h3><div class="aptot">Cartera: <b>' + ret(ty) + "</b> en el año · <b>" + ret(t1) + "</b> en 1 año · peso " + fmtPct(tw) + '</div><div class="apgrid">' + card("Renta fija", A.rf, "#851a2e") + card("Renta variable", A.rv, "#111114") + "</div></section>";
  }

  // ---------- perfil más cercano y traspasos hasta la cartera modelo ----------
  // Compara la cartera (la del X-Ray) con las seis carteras modelo, marca los dos perfiles más parecidos
  // y calcula los traspasos para dejarla igual que la cartera modelo del perfil que se elija.
  function isEtf(f) { return !!f && f.t === "etf"; }
  function prfModelos() {
    return ((window.MODELOS && window.MODELOS.p) || []).map(function (m) {
      var ls = m.lines.filter(function (l) { return byId(l.id); }).map(function (l) { return { id: l.id, w: l.w, b: l.b }; });
      return { id: m.id, n: m.n, t: m.t, o: m.o, lines: ls, rv: ls.reduce(function (a, l) { return RVB.indexOf(l.b) !== -1 ? a + l.w : a; }, 0) };
    });
  }
  // posiciones actuales: fondos de la web y fondos que no están en la web (solo nombre y peso)
  function prfBase(p) {
    var pos = [], T = 0;
    p.lines.forEach(function (l) {
      var f = byId(l.id);
      if (f && l.w > 0) { pos.push({ id: f.id, f: f, name: f.n, w0: l.w, v: impOf(p, l), b: bucketOf(f) }); T += l.w; }
    });
    (p.out || []).forEach(function (o) {
      if (o && o.w > 0) { pos.push({ id: null, f: null, name: o.n, w0: o.w, v: o.v > 0 ? o.v : (p.amount ? p.amount * o.w / 100 : null), b: null }); T += o.w; }
    });
    if (!pos.length || !(T > 0)) return null;
    var eur = pos.every(function (x) { return x.v > 0; }), tot = eur ? pos.reduce(function (a, x) { return a + x.v; }, 0) : 10000;
    var rvW = 0, clsW = 0, unkW = 0;
    pos.forEach(function (x) {
      x.amt = eur ? x.v : tot * x.w0 / T; x.w = x.amt / tot * 100;
      if (x.f) { clsW += x.w; if (RVB.indexOf(x.b) !== -1) rvW += x.w; } else unkW += x.w;
    });
    return { pos: pos, T: T, eur: eur, tot: tot, rvW: rvW, clsW: clsW, unkW: unkW, rv: clsW > 0 ? rvW / clsW * 100 : null, etf: pos.some(function (x) { return isEtf(x.f); }) };
  }
  // perfiles ordenados de más a menos parecidos: primero la diferencia de renta variable, y a igualdad lo que habría que mover
  function prfRank(B, M) {
    var cur = {};
    B.pos.forEach(function (x) { if (x.id) cur[x.id] = (cur[x.id] || 0) + x.w; });
    return M.map(function (m, i) {
      var ov = 0; m.lines.forEach(function (l) { ov += Math.min(cur[l.id] || 0, l.w); });
      return { m: m, i: i, d: B.rv === null ? 0 : Math.round(Math.abs(B.rv - m.rv) * 10) / 10, ov: ov, move: Math.round((100 - ov) * 10) / 10 };
    }).sort(function (a, b) { return (a.d - b.d) || (a.move - b.move) || (a.i - b.i); });
  }
  function prfTransfers(B, m) {
    var etf = {}, L = B.pos.map(function (x) {
      var nav = B.eur && x.f ? navOf(x.f) : null;
      if (isEtf(x.f)) etf[x.name] = 1;
      return { id: x.id, name: x.name, bucket: x.b, amt: x.amt, nav: nav, units: nav ? x.amt / nav : null, w: x.w };
    });
    var rows = gcTransfers(L, { lines: m.lines.map(function (l) { return { id: l.id, w: l.w }; }) }, B.tot);
    rows.forEach(function (r) { if (etf[r.from]) r.kind = "Venta de ETF"; });
    return { rows: rows, moved: rows.reduce(function (s, r) { return s + r.amt; }, 0) };
  }
  function prfPl(k, s, pl) { return k + " " + (k === 1 ? s : pl); }
  function prfSection(B, r, tag) {
    var m = r.m, tr = prfTransfers(B, m), cur = {}, tg = {}, items = [];
    B.pos.forEach(function (x) { if (x.id) cur[x.id] = 1; });
    m.lines.forEach(function (l) { tg[l.id] = l.w; });
    B.pos.forEach(function (x) { items.push({ name: x.name, f: x.f, c: x.w, t: x.id ? (tg[x.id] || 0) : 0 }); });
    m.lines.forEach(function (l) { if (!cur[l.id]) items.push({ name: byId(l.id).n, f: byId(l.id), c: 0, t: l.w }); });
    var n = { "in": 0, out: 0, up: 0, down: 0, same: 0, fuera: 0 };
    items.forEach(function (d) {
      d.dw = Math.round((d.t - d.c) * 100) / 100;
      d.k = d.c <= 0 && d.t > 0 ? "in" : d.c > 0 && d.t <= 0 ? "out" : Math.abs(d.dw) < 0.05 ? "same" : d.dw > 0 ? "up" : "down";
      n[d.k]++; if (d.k === "out" && !d.f) n.fuera++;
    });
    var movedPct = B.tot ? tr.moved / B.tot * 100 : 0, parts = [];
    if (n.out) parts.push((n.out === 1 ? "sale " : "salen ") + prfPl(n.out, "fondo", "fondos") + (n.fuera ? " (" + n.fuera + " fuera de la web)" : ""));
    if (n["in"]) parts.push((n["in"] === 1 ? "entra " : "entran ") + n["in"]);
    if (n.up + n.down) parts.push(prfPl(n.up + n.down, "cambia de peso", "cambian de peso"));
    var h = '<h2 class="gh">Dejarla como ' + esc(m.n) + (tag ? ' <span class="chtag in">' + tag + "</span>" : "") + "</h2>" +
      '<p class="muted">' + esc(m.t) + ". Renta variable " + nf(m.rv, 0) + " %. " + esc(m.o) + "</p>";
    if (!tr.rows.length) return h + '<section class="block chsec"><p>La cartera ya coincide con la cartera modelo: no hacen falta traspasos.</p></section>';
    h += '<section class="block chsec"><h3>Traspasos necesarios</h3><p>Para dejarla como <b>' + esc(m.n) + "</b> hay que mover el <b>" + nf(movedPct, 0) + " %</b> de la cartera" + (B.eur ? " (" + nf(tr.moved, 0) + " €)" : "") + ": " + parts.join(", ") + ".</p>" +
      '<div class="table-wrap"><table class="trtab"><thead><tr><th scope="col">Nº</th><th scope="col" class="lf">Traspasar desde</th>' + (B.eur ? '<th scope="col">Participaciones aprox.</th><th scope="col">Importe aprox.</th>' : '<th scope="col">Peso de la cartera</th>') + '<th scope="col" class="lf">Hacia</th><th scope="col">Tipo</th></tr></thead><tbody>' +
      tr.rows.map(function (x, i) {
        return "<tr><td>" + (i + 1) + '</td><td class="fund"><b>' + esc(x.from) + "</b></td>" +
          (B.eur ? '<td class="num">' + (x.units === null ? "n.d." : nf(x.units, x.units % 1 ? 2 : 0)) + '</td><td class="num">' + nf(x.amt, 0) + " €</td>" : '<td class="num">' + nf(x.amt / B.tot * 100, 1) + " %</td>") +
          '<td class="fund"><b>' + esc(x.to) + "</b></td><td>" + x.kind + "</td></tr>";
      }).join("") + '</tbody><tfoot><tr><td></td><td class="fund">Total movido</td>' + (B.eur ? '<td></td><td class="num">' + nf(tr.moved, 0) + " €</td>" : '<td class="num">' + nf(movedPct, 1) + " %</td>") + "<td></td><td>" + (B.eur ? nf(movedPct, 0) + " % de la cartera" : "") + "</td></tr></tfoot></table></div>" +
      '<p class="note">Cada traspaso sale de un fondo y entra en otro, de modo que lo que se vende cubre lo que se compra. ' + (B.eur ? "Participaciones e importes aproximados con el último valor liquidativo; la X-Ray no trae las participaciones, así que en las salidas totales conviene poner las reales de la posición. " : "No hay importe en la cartera: escríbelo arriba para ver euros y participaciones. ") +
      "Antes de ordenar, hay que revisar el diferimiento fiscal de cada traspaso (sobre todo en fondos extranjeros), las comisiones de reembolso, los importes mínimos y las plusvalías latentes.</p></section>";

    // cómo queda cada fondo
    var rank = { out: 0, down: 1, "in": 2, up: 3, same: 4 };
    items.sort(function (a, b) { return rank[a.k] - rank[b.k] || b.t - a.t || b.c - a.c; });
    h += '<section class="block chsec"><h3>Cómo queda la cartera</h3><div class="table-wrap"><table class="chtable"><thead><tr><th scope="col">Fondo</th><th scope="col">Movimiento</th><th scope="col">Peso actual</th><th scope="col">Peso en el perfil</th><th scope="col">Diferencia</th>' + (B.eur ? '<th scope="col">Importe objetivo</th>' : "") + "</tr></thead><tbody>" +
      items.map(function (d) {
        return '<tr class="' + (d.k === "same" ? "chsame" : "") + '"><td>' + (d.f ? '<a href="#/fondo/' + encodeURIComponent(d.f.id) + '">' + esc(d.name) + "</a>" : esc(d.name) + "<small>Fuera de la web</small>") + '</td><td><span class="chtag ' + d.k + '">' + CHK[d.k] + "</span></td><td>" + pct(d.c, false, 1) + "</td><td><b>" + pct(d.t, false, 1) + "</b></td><td>" + (d.k === "same" ? "–" : pct(d.dw, true, 2)) + "</td>" + (B.eur ? "<td>" + nf(B.tot * d.t / 100, 0) + " €</td>" : "") + "</tr>";
      }).join("") + "</tbody></table></div></section>";

    // antes y después
    var cl = { lines: B.pos.filter(function (x) { return x.f; }).map(function (x) { return { id: x.id, w: x.w }; }) }, tl = { lines: m.lines.map(function (l) { return { id: l.id, w: l.w }; }) };
    var partial = B.unkW >= 0.05, MET = [["Rentabilidad del año", function (f) { return f.ret.ytd; }, "r"], ["Rentabilidad 1 año", function (f) { return f.ret.y1; }, "r"], ["Rentabilidad 3 años (anualizada)", function (f) { return f.ret.y3; }, "r"], ["Volatilidad 1 año", function (f) { return f.vol[0]; }, "p"], ["Sharpe 1 año", function (f) { return f.sharpe[0]; }, "d"]];
    function fm(k, v) { return v === null || v === undefined ? "–" : k === "r" ? ret(v) : k === "p" ? pct(v, false, 1) : dec(v); }
    var rows = [["Renta variable (por categorías)", pct(B.rvW, false, 1), pct(m.rv, false, 1)], ["Renta fija", pct(B.clsW - B.rvW, false, 1), pct(100 - m.rv, false, 1)]];
    if (partial) rows.push(["Fuera de la web", pct(B.unkW, false, 1), "–"]);
    rows.push(["Número de fondos", String(B.pos.length), String(m.lines.length)]);
    MET.forEach(function (x) { rows.push([x[0] + (partial ? " *" : ""), fm(x[2], wAvg(cl, x[1]).v), fm(x[2], wAvg(tl, x[1]).v)]); });
    h += '<section class="block chsec"><h3>Antes y después</h3><div class="table-wrap"><table class="chtable"><thead><tr><th scope="col"></th><th scope="col">Cartera actual</th><th scope="col">' + esc(m.n) + "</th></tr></thead><tbody>" +
      rows.map(function (x) { return "<tr><td>" + x[0] + "</td><td>" + x[1] + "</td><td><b>" + x[2] + "</b></td></tr>"; }).join("") + '</tbody></table></div><p class="note">Medias ponderadas con los datos de cada fondo; las rentabilidades pasadas aplican los pesos actuales a los fondos, no son las del cliente.' + (partial ? " * La cartera actual se calcula solo con los fondos que están en la web." : "") + '</p><div class="prf-act"><button type="button" class="btn" data-mk="' + esc(m.id) + '">Guardar como cartera nueva</button></div></section>';
    return h;
  }
  function prfView(p, sel) {
    var M = prfModelos(), B = prfBase(p);
    if (!M.length) return { html: '<div class="empty box chempty">No hay carteras modelo cargadas.</div>', chosen: [] };
    if (!B) return { html: '<div class="empty box chempty">Añade fondos a la cartera, o importa el X-Ray, para ver a qué perfil se parece y qué traspasos hacen falta.</div>', chosen: [] };
    var R = prfRank(B, M), top = B.rv === null ? [R[0].m.id] : R.slice(0, 2).map(function (x) { return x.m.id; });
    // se estudia un único perfil: el elegido o, si todavía no se ha elegido, el más cercano
    var chosen = (sel || []).filter(function (id) { return M.some(function (m) { return m.id === id; }); }).slice(0, 1);
    if (!chosen.length) chosen = [top[0]];
    var h = '<div class="kpis chk">' + kpi("Renta variable", pct(B.rvW, false, 0), true) + kpi("Renta fija", pct(B.clsW - B.rvW, false, 0)) + (B.unkW >= 0.05 ? kpi("Fuera de la web", pct(B.unkW, false, 0)) : "") + kpi("Fondos", String(B.pos.length)) + kpi("Importe", B.eur ? nf(B.tot, 0) + " €" : "Sin importe") + "</div>";
    if (Math.abs(B.T - 100) >= 0.5) h += '<p class="chwarn">Los pesos de la cartera suman ' + nf(B.T, 1) + " %. Se calcula sobre ese total como si fuera el 100 %.</p>";
    if (B.unkW >= 0.05) h += '<p class="chwarn">El ' + nf(B.unkW, 1) + " % de la cartera está en fondos que no están en la web (" + esc(B.pos.filter(function (x) { return !x.f; }).map(function (x) { return x.name; }).join("; ")) + "). No se pueden clasificar: no cuentan para el parecido con los perfiles y en los traspasos se venden por completo.</p>";
    if (!B.eur) h += '<p class="chwarn">No hay importe en la cartera, así que los traspasos salen en porcentaje. Escribe el importe arriba para ver euros y participaciones.</p>';
    if (B.etf) h += '<p class="chwarn">Hay ETF en la cartera. Los ETF no se traspasan: se venden en bolsa y se compra el fondo nuevo.</p>';
    h += '<section class="block chsec"><h3>A qué perfil se parece</h3><div class="table-wrap"><table class="chtable"><thead><tr><th scope="col">Perfil</th><th scope="col">Renta variable</th><th scope="col">Diferencia</th><th scope="col">Fondos en común</th><th scope="col">Habría que mover</th></tr></thead><tbody>' +
      R.map(function (x) {
        var tag = B.rv === null ? "" : top[0] === x.m.id ? ' <span class="chtag in">Más cercano</span>' : top[1] === x.m.id ? ' <span class="chtag in">Segundo</span>' : "";
        return '<tr><td><button type="button" class="chip" data-prf="' + esc(x.m.id) + '" aria-pressed="' + (chosen.indexOf(x.m.id) !== -1) + '">' + esc(x.m.n) + "</button>" + tag + "</td><td>" + pct(x.m.rv, false, 0) + "</td><td>" + (B.rv === null ? "–" : pct(x.d, false, 0)) + "</td><td>" + pct(x.ov, false, 0) + "</td><td>" + pct(x.move, false, 0) + (B.eur ? " <small>" + nf(B.tot * x.move / 100, 0) + " €</small>" : "") + "</td></tr>";
      }).join("") + '</tbody></table></div><p class="note">Los dos perfiles más cercanos son los que menos se alejan en renta variable (por categorías, solo con los fondos que están en la web) y, a igualdad, los que menos obligan a mover.</p></section>';
    h += '<div class="mdsel prfto"><label for="prfsel">Cambiar la cartera a</label><select class="inp mdsel-s" id="prfsel">' + M.map(function (m) { return '<option value="' + esc(m.id) + '"' + (m.id === chosen[0] ? " selected" : "") + ">" + esc(m.n) + "</option>"; }).join("") + "</select></div>";
    R.filter(function (x) { return chosen.indexOf(x.m.id) !== -1; }).forEach(function (x) {
      h += prfSection(B, x, B.rv === null ? "" : top[0] === x.m.id ? "Más cercano" : top[1] === x.m.id ? "Segundo más cercano" : "");
    });
    return { html: h, chosen: chosen };
  }

  // ---------- análisis de cambios frente a la cartera original ----------
  function snapPf(p) {
    return { t: new Date().toISOString(), amount: p.amount, lines: p.lines.map(function (l) { return l.v && l.w === l.w0 ? { id: l.id, w: l.w, v: l.v } : { id: l.id, w: l.w }; }) };
  }
  function pfDiff(p) {
    var B = p.base, old = {}, now = {}, ids = [];
    B.lines.forEach(function (l) { if (byId(l.id)) { old[l.id] = l; ids.push(l.id); } });
    p.lines.forEach(function (l) { now[l.id] = l; if (!old[l.id]) ids.push(l.id); });
    var sameAmt = (p.amount || 0) === (B.amount || 0);
    return ids.map(function (id) {
      var a = old[id], b = now[id], w0 = a ? a.w : 0, w1 = b ? b.w : 0, dw = Math.round((w1 - w0) * 100) / 100;
      var e0 = a ? (a.v ? a.v : (B.amount ? B.amount * a.w / 100 : null)) : (B.amount ? 0 : null);
      var e1 = b ? impOf(p, b) : (p.amount ? 0 : null);
      if (a && b && !dw && sameAmt && e0 !== null) e1 = e0;
      var de = e0 !== null && e1 !== null ? Math.round((e1 - e0) * 100) / 100 : null;
      if (de !== null && Math.abs(de) < 0.005) de = 0;
      var k = (!a || w0 <= 0) && w1 > 0 ? "in" : w0 > 0 && w1 <= 0 ? "out" : dw > 0 ? "up" : dw < 0 ? "down" : "same";
      return { f: byId(id), w0: w0, w1: w1, dw: dw, e0: e0, e1: e1, de: de, k: k };
    });
  }
  function pfChanged(D) { return D.filter(function (d) { return d.k !== "same" || d.de; }); }
  var CHK = { "in": "Entra", out: "Sale", up: "Sube", down: "Baja", same: "Sin cambio de peso" };
  function eur(v, signed) { return isNum(v) ? (signed && v > 0 ? "+" : "") + nf(v, 2) + " €" : "–"; }
  function pp(v) { return isNum(v) ? (v > 0 ? "+" : "") + nf(v, 2) + " pp" : "–"; }
  // sentido: 1 mejor si sube, -1 mejor si baja, 0 neutro
  function chDelta(a, b, sense, unit) {
    if (!isNum(a) || !isNum(b)) return '<span class="muted">–</span>';
    var d = Math.round((b - a) * 100) / 100;
    if (!d) return '<span class="chd">=</span>';
    var c = !sense ? "" : d * sense > 0 ? " good" : " bad";
    return '<span class="chd' + c + '">' + (d > 0 ? "▲ +" : "▼ ") + nf(d, 2) + (unit ? " " + unit : "") + "</span>";
  }
  // participaciones aproximadas del importe movido (solo valor liquidativo en euros)
  function chUnits(d) {
    var m = /^EUR\s*([\d.,]+)/.exec(String(d.f.nav || "")), v = m ? parseFloat(m[1].replace(/,/g, "")) : 0;
    return v > 0 && d.de ? Math.abs(d.de) / v : null;
  }
  function chMetrics() {
    return [
      { n: "Rentabilidad del año", g: function (f) { return f.ret.ytd; }, s: 1, pc: 1 },
      { n: "Rentabilidad 1 mes", g: function (f) { return f.ret.m1; }, s: 1, pc: 1 },
      { n: "Rentabilidad 1 año", g: function (f) { return f.ret.y1; }, s: 1, pc: 1 },
      { n: "Rentabilidad 3 años (anualizada)", g: function (f) { return f.ret.y3; }, s: 1, pc: 1 },
      { n: "Rentabilidad 5 años (anualizada)", g: function (f) { return f.ret.y5; }, s: 1, pc: 1 },
      { n: "Volatilidad 1 año", g: function (f) { return f.vol[0]; }, s: -1, pc: 1 },
      { n: "Volatilidad 3 años", g: function (f) { return f.vol[1]; }, s: -1, pc: 1 },
      { n: "Caída máxima 3 años", g: function (f) { return f.dd && f.dd[1]; }, s: 1, pc: 1 },
      { n: "Sharpe 1 año", g: function (f) { return f.sharpe[0]; }, s: 1 },
      { n: "Sharpe 3 años", g: function (f) { return f.sharpe[1]; }, s: 1 },
      { n: "Sortino 1 año", g: function (f) { return f.sortino && f.sortino[0]; }, s: 1 },
      { n: "Ratio MAR 1 año", g: function (f) { return f.mar && f.mar[0]; }, s: 1 }
    ];
  }
  function chLegend() { return '<div class="chleg"><span><i class="a"></i>Original</span><span><i class="b"></i>Nueva</span></div>'; }
  // barras horizontales emparejadas: [nombre, antes, ahora]
  function chPairs(items) {
    var mx = Math.max.apply(null, items.map(function (x) { return Math.max(Math.abs(x[1] || 0), Math.abs(x[2] || 0)); })) || 1;
    function bar(c, v) { return '<div class="chb"><span><i class="' + c + '" style="width:' + (Math.max(0, v) / mx * 100).toFixed(1) + '%"></i></span><b>' + pct(v, false, 1) + "</b></div>"; }
    return chLegend() + items.map(function (x) { return '<div class="chp"><div class="chpn"><span>' + esc(x[0]) + "</span>" + chDelta(x[1], x[2], 0, "pp") + "</div>" + bar("a", x[1]) + bar("b", x[2]) + "</div>"; }).join("");
  }
  // columnas emparejadas por periodo: [etiqueta, antes, ahora]
  function chColumns(items, label) {
    var W = 560, H = 260, mx = Math.max.apply(null, items.map(function (x) { return Math.max(Math.abs(x[1]), Math.abs(x[2])); })) || 1;
    var neg = items.some(function (x) { return x[1] < 0 || x[2] < 0; }), base = neg ? 130 : 205, ph = neg ? 92 : 165, cw = (W - 20) / items.length, bw = Math.min(30, cw * 0.36);
    return chLegend() + '<svg viewBox="0 0 ' + W + " " + H + '" width="100%" role="img" aria-label="' + label + '"><line x1="10" x2="' + (W - 10) + '" y1="' + base + '" y2="' + base + '" stroke="#111114"/>' + items.map(function (x, k) {
      var cx = 10 + k * cw + cw / 2;
      return [1, 2].map(function (j) {
        var v = x[j], h = Math.max(1.5, Math.abs(v) / mx * ph), bx = cx + (j === 1 ? -bw - 1 : 1), up = v >= 0;
        return '<rect x="' + bx.toFixed(1) + '" y="' + (up ? base - h : base).toFixed(1) + '" width="' + bw.toFixed(1) + '" height="' + h.toFixed(1) + '" rx="2" fill="' + (j === 1 ? "#b4b7c0" : "#851a2e") + '"><title>' + (j === 1 ? "Original: " : "Nueva: ") + pct(v, true, 2) + "</title></rect>" +
          '<text x="' + (bx + bw / 2).toFixed(1) + '" y="' + (up ? base - h - (j === 1 ? 5 : 17) : base + h + (j === 1 ? 13 : 25)).toFixed(1) + '" text-anchor="middle" font-size="10.5" font-weight="700" fill="' + (j === 1 ? "#666a73" : "#851a2e") + '">' + nf(v, 1) + "</text>";
      }).join("") + '<text x="' + cx.toFixed(1) + '" y="' + (H - 4) + '" text-anchor="middle" font-size="11" fill="#111114">' + esc(x[0]) + "</text>";
    }).join("") + "</svg>";
  }
  function changesHtml(p) {
    var D = pfDiff(p), C = pfChanged(D), B = p.base;
    var when = new Date(B.t), whenTxt = isNaN(when) ? "" : " guardada el " + when.toLocaleDateString("es-ES", { day: "2-digit", month: "2-digit", year: "numeric" });
    var bar = '<div class="chbar"><span>Comparada con la cartera original' + whenTxt + '.</span>' + (C.length ? '<button class="btn ghost sm" type="button" id="chfix">Tomar la actual como original</button>' : "") + "</div>";
    if (!C.length) return bar + '<div class="empty box chempty">Todavía no hay cambios. Modifica pesos, añade o quita fondos en la pestaña Cartera y aquí verás lo que supone.</div>';
    var a = { lines: B.lines.filter(function (l) { return byId(l.id); }) }, b = { lines: p.lines };
    function both(g) { return [wAvg(a, g), wAvg(b, g)]; }
    var h = bar, tw0 = sumW(a), tw1 = sumW(b);
    if (Math.abs(tw1 - 100) >= 0.05) h += '<p class="chwarn">Los pesos de la cartera nueva suman ' + nf(tw1, 2) + "% (" + (tw1 < 100 ? "falta " + nf(100 - tw1, 2) + "% por asignar" : "sobra " + nf(tw1 - 100, 2) + "%") + "). Las medias se calculan sobre el peso asignado.</p>";
    if (Math.abs(tw0 - 100) >= 0.05) h += '<p class="note">Los pesos de la cartera original suman ' + nf(tw0, 2) + "%.</p>";

    var M = chMetrics().map(function (m) { var r = both(m.g); return { m: m, a: r[0], b: r[1] }; });
    function row(n) { return M.filter(function (x) { return x.m.n === n; })[0]; }
    h += '<div class="kpis chk">' + ["Rentabilidad del año", "Rentabilidad 1 año", "Volatilidad 1 año", "Sharpe 1 año"].map(function (n) {
      var r = row(n), fm = function (v) { return r.m.pc ? pct(v, n.indexOf("Rent") === 0, 2) : dec(v); };
      return '<div class="kpi"><small>' + n + "</small><span>" + fm(r.b.v) + '</span><em class="ksub">Antes ' + fm(r.a.v) + "</em>" + chDelta(r.a.v, r.b.v, r.m.s, r.m.pc ? "pp" : "") + "</div>";
    }).join("") + "</div>";

    // resumen en frases
    var n = { "in": 0, out: 0, up: 0, down: 0 }; C.forEach(function (d) { if (n[d.k] !== undefined) n[d.k]++; });
    var buy = 0, sell = 0, wb = 0, ws = 0, hasE = C.every(function (d) { return d.de !== null; });
    C.forEach(function (d) { if (d.de > 0) buy += d.de; else if (d.de < 0) sell -= d.de; if (d.dw > 0) wb += d.dw; else ws -= d.dw; });
    function plural(k, s, pl) { return k + " " + (k === 1 ? s : pl); }
    var parts = [];
    if (n.in) parts.push(plural(n.in, "fondo entra", "fondos entran"));
    if (n.out) parts.push(plural(n.out, "sale", "salen"));
    if (n.up) parts.push(plural(n.up, "sube de peso", "suben de peso"));
    if (n.down) parts.push(plural(n.down, "baja de peso", "bajan de peso"));
    var S = [];
    S.push("<b>Movimientos:</b> " + (parts.join(", ") || "cambia el importe de la cartera") + ". " + (hasE ? "Compras por " + eur(buy) + " y ventas por " + eur(sell) + "." : "Se compra un " + pct(wb, false, 2) + " y se vende un " + pct(ws, false, 2) + " del peso."));
    function share(q, t) { return q.lines.reduce(function (s, l) { var f = byId(l.id); return s + (f.t === t ? l.w : 0); }, 0); }
    function rep(t) { var x = share(a, t), y = share(b, t); return Math.abs(y - x) < 0.005 ? "se mantiene en el " + pct(x, false, 2) : "pasa del " + pct(x, false, 2) + " al " + pct(y, false, 2); }
    S.push("<b>Reparto:</b> la renta variable " + rep("rv") + " y la renta fija " + rep("rf") + ".");
    var r1 = row("Rentabilidad 1 año");
    if (isNum(r1.a.v) && isNum(r1.b.v)) {
      var d1 = r1.b.v - r1.a.v, amt = p.amount || B.amount;
      S.push("<b>Rentabilidad:</b> con los nuevos pesos, la rentabilidad a 1 año habría sido " + (Math.abs(d1) < 0.005 ? "la misma." : nf(Math.abs(d1), 2) + " puntos " + (d1 > 0 ? "mayor" : "menor") + (amt ? " (unos " + nf(Math.abs(d1) * amt / 100, 0) + " € sobre " + nf(amt, 0) + " €)." : ".")));
    }
    var rv = row("Volatilidad 1 año"), rs = row("Sharpe 1 año");
    function mov(r, u) { var d = Math.round((r.b.v - r.a.v) * 100) / 100; return !d ? "se mantiene en " + nf(r.b.v, 2) + u : (d > 0 ? "sube" : "baja") + " de " + nf(r.a.v, 2) + u + " a " + nf(r.b.v, 2) + u; }
    if (isNum(rv.a.v) && isNum(rv.b.v) && isNum(rs.a.v) && isNum(rs.b.v)) S.push("<b>Riesgo:</b> la volatilidad " + mov(rv, "%") + " y el Sharpe " + mov(rs, "") + ".");
    h += '<section class="block chsec"><h3>Qué supone el cambio</h3><ul class="chsum"><li>' + S.join("</li><li>") + "</li></ul></section>";

    // cambio de peso por fondo
    var mxd = Math.max.apply(null, C.map(function (d) { return Math.abs(d.dw); })) || 1;
    var ord = C.slice().sort(function (x, y) { return y.dw - x.dw; });
    h += '<section class="block chsec"><h3>Cambio de peso por fondo</h3>' + ord.map(function (d) {
      var w = (Math.abs(d.dw) / mxd * 50).toFixed(1);
      return '<div class="chw"><div class="chwn"><b>' + esc(d.f.n) + '</b><small><span class="chtag ' + d.k + '">' + CHK[d.k] + "</span> " + pct(d.w0, false, 2) + " → " + pct(d.w1, false, 2) + '</small></div><div class="chwb"><i class="' + (d.dw < 0 ? "neg" : "pos") + '" style="width:' + w + '%"></i></div><div class="chwv ' + cls(d.dw) + '">' + pp(d.dw) + "</div></div>";
    }).join("") + "</section>";

    // operaciones
    var rank = { out: 0, down: 1, "in": 2, up: 3, same: 4 };
    function parts_(d) {
      var u = chUnits(d);
      if (u === null) return "–";
      if (d.k === "out") return "Total";
      return (d.de > 0 ? "+" : "-") + nf(u, 2);
    }
    h += '<section class="block chsec"><h3>Detalle de las operaciones</h3><div class="table-wrap"><table class="chtable"><thead><tr><th scope="col">Fondo</th><th scope="col">Movimiento</th><th scope="col">Peso antes</th><th scope="col">Peso ahora</th><th scope="col">Importe antes</th><th scope="col">Importe ahora</th><th scope="col">Compra o venta</th><th scope="col">Particip. aprox.</th></tr></thead><tbody>' +
      D.slice().sort(function (x, y) { return rank[x.k] - rank[y.k]; }).map(function (d) {
        return '<tr class="' + (d.k === "same" && !d.de ? "chsame" : "") + '"><td><a href="#/fondo/' + encodeURIComponent(d.f.id) + '">' + esc(d.f.n) + '</a></td><td><span class="chtag ' + d.k + '">' + CHK[d.k] + "</span></td><td>" + pct(d.w0, false, 2) + "</td><td><b>" + pct(d.w1, false, 2) + "</b></td><td>" + eur(d.e0) + "</td><td><b>" + eur(d.e1) + '</b></td><td class="' + cls(d.de) + '">' + (d.de ? eur(d.de, true) : "–") + "</td><td>" + parts_(d) + "</td></tr>";
      }).join("") + "</tbody>" + (hasE ? '<tfoot><tr><td colspan="6"><b>Neto</b> (compras ' + eur(buy) + ", ventas " + eur(sell) + ')</td><td class="' + cls(Math.round((buy - sell) * 100) / 100) + '"><b>' + eur(Math.round((buy - sell) * 100) / 100, true) + "</b></td><td></td></tr></tfoot>" : "") + '</table></div><p class="note">Participaciones estimadas con el último valor liquidativo publicado en la web; en fondos con valor liquidativo en otra divisa no se calculan. Confírmalas con la posición real antes de ordenar traspasos.</p></section>';

    // comparativa cuantitativa
    h += '<section class="block chsec"><h3>Comparativa cuantitativa</h3><div class="table-wrap"><table class="chtable"><thead><tr><th scope="col">Medida</th><th scope="col">Original</th><th scope="col">Nueva</th><th scope="col">Diferencia</th></tr></thead><tbody>' +
      M.filter(function (r) { return isNum(r.a.v) || isNum(r.b.v); }).map(function (r) {
        var partial = (isNum(r.a.v) && r.a.cov < 0.999) || (isNum(r.b.v) && r.b.cov < 0.999);
        var fm = function (v) { return r.m.pc ? pct(v, /^(Rent|Caída)/.test(r.m.n), 2) : dec(v); };
        return "<tr><td>" + r.m.n + (partial ? " *" : "") + "</td><td>" + fm(r.a.v) + "</td><td><b>" + fm(r.b.v) + "</b></td><td>" + chDelta(r.a.v, r.b.v, r.m.s, r.m.pc ? "pp" : "") + "</td></tr>";
      }).join("") + "<tr><td>Número de fondos</td><td>" + a.lines.filter(function (l) { return l.w > 0; }).length + "</td><td><b>" + b.lines.filter(function (l) { return l.w > 0; }).length + '</b></td><td></td></tr></tbody></table></div><p class="note">Verde mejora, rojo empeora. Medias ponderadas por peso con datos de los fondos; la volatilidad y la caída máxima no tienen en cuenta las correlaciones. Las rentabilidades pasadas aplican los pesos a los fondos, no son la rentabilidad obtenida por el cliente. * Algún fondo no tiene ese dato.</p></section>';

    // lo que se vende frente a lo que se compra
    function side(title, list) {
      if (!list.length) return "";
      var q = { lines: list.map(function (d) { return { id: d.f.id, w: Math.abs(d.de !== null && hasE ? d.de : d.dw) }; }) };
      function av(g) { return wAvg(q, g).v; }
      var cols = [function (f) { return f.ret.ytd; }, function (f) { return f.ret.y1; }, function (f) { return f.ret.y3; }, function (f) { return f.vol[0]; }, function (f) { return f.sharpe[0]; }];
      function cells(get) { return cols.map(function (c, i) { var v = get(c); return "<td>" + (i < 3 ? ret(v) : i === 4 ? dec(v) : pct(v, false, 2)) + "</td>"; }).join(""); }
      return '<h4 class="chh4">' + title + '</h4><div class="table-wrap"><table class="chtable"><thead><tr><th scope="col">Fondo</th><th scope="col">' + (hasE ? "Importe movido" : "Peso movido") + '</th><th scope="col">Año</th><th scope="col">1 año</th><th scope="col">3 años</th><th scope="col">Vol. 1 año</th><th scope="col">Sharpe 1 año</th></tr></thead><tbody>' +
        list.map(function (d, i) { return "<tr><td>" + esc(d.f.n) + "<small>" + esc(d.f.c) + "</small></td><td>" + (hasE ? eur(q.lines[i].w) : pct(q.lines[i].w, false, 2)) + "</td>" + cells(function (c) { return c(d.f); }) + "</tr>"; }).join("") +
        '</tbody><tfoot><tr><td><b>Media ponderada</b></td><td><b>' + (hasE ? eur(sumW(q)) : pct(sumW(q), false, 2)) + "</b></td>" + cells(av) + "</tr></tfoot></table></div>";
    }
    function dir(d) { return d.de !== null && hasE ? d.de : d.dw; }
    var sold = C.filter(function (d) { return dir(d) < 0; }), bought = C.filter(function (d) { return dir(d) > 0; });
    h += '<section class="block chsec"><h3>Lo que se vende frente a lo que se compra</h3>' + side("Se vende", sold) + side("Se compra", bought) + "</section>";

    // gráficos
    h += '<div class="grid2 chgrid">';
    var per = [["Año", "Rentabilidad del año"], ["1 mes", "Rentabilidad 1 mes"], ["1 año", "Rentabilidad 1 año"], ["3 años", "Rentabilidad 3 años (anualizada)"], ["5 años", "Rentabilidad 5 años (anualizada)"]].map(function (x) { var r = row(x[1]); return isNum(r.a.v) && isNum(r.b.v) ? [x[0], r.a.v, r.b.v] : null; }).filter(Boolean);
    if (per.length) h += '<section class="block"><h3>Rentabilidad por plazo (%)</h3>' + chColumns(per, "Rentabilidad por plazo antes y después") + "</section>";
    var yrs = YEARS.map(function (y) { var r = both(function (f) { return annOf(f, y); }); return r[0].cov > 0 && r[1].cov > 0 ? [y === Y0 ? Y0 + "*" : String(y), r[0].v, r[1].v] : null; }).filter(Boolean);
    if (yrs.length) h += '<section class="block"><h3>Rentabilidad por año (%)</h3>' + chColumns(yrs, "Rentabilidad por año antes y después") + '<p class="note">Cada año se calcula con los fondos que tienen dato ese año. * Hasta ' + esc(String(META.annDate || "").slice(0, 5)) + ".</p></section>";
    var m0 = mixAll(a), m1 = mixAll(b), mi = MIXL.map(function (l, i) { return [l, m0[i] || 0, m1[i] || 0]; }).filter(function (x) { return Math.abs(x[1]) >= 0.05 || Math.abs(x[2]) >= 0.05; });
    if (mi.length) h += '<section class="block"><h3>Composición por activo</h3>' + chPairs(mi) + "</section>";
    function group(key) {
      var o = {};
      [a, b].forEach(function (q, j) { q.lines.forEach(function (l) { var k = byId(l.id)[key]; (o[k] = o[k] || [0, 0])[j] += l.w; }); });
      return Object.keys(o).map(function (k) { return [k, o[k][0], o[k][1]]; }).filter(function (x) { return x[1] > 0 || x[2] > 0; }).sort(function (x, y) { return Math.max(y[1], y[2]) - Math.max(x[1], x[2]); });
    }
    h += '<section class="block"><h3>Peso por categoría</h3>' + chPairs(group("c")) + "</section>";
    return h + "</div>";
  }

  // correo sobre el cambio propuesto y sus implicaciones
  function chMail(name, p) {
    var D = pfDiff(p), C = pfChanged(D), B = p.base;
    var a = { lines: B.lines.filter(function (l) { return byId(l.id); }) }, b = { lines: p.lines };
    var hasE = C.every(function (d) { return d.de !== null; }), amt = p.amount;
    function dir(d) { return hasE ? d.de : d.dw; }
    var sold = C.filter(function (d) { return dir(d) < 0; }).sort(function (x, y) { return (y.k === "out") - (x.k === "out") || Math.abs(dir(y)) - Math.abs(dir(x)); }), bought = C.filter(function (d) { return dir(d) > 0; });
    function p2(v) { return pct(v, false, 2); }
    function eu(v) { return nf(Math.abs(v), 0) + " €"; }
    var M = chMetrics().map(function (m) { return { m: m, a: wAvg(a, m.g), b: wAvg(b, m.g) }; });
    function full(r) { return isNum(r.a.v) && isNum(r.b.v) && r.a.cov > 0.999 && r.b.cov > 0.999; }
    var USE = [["Rentabilidad del año", "Rentabilidad en el año", "la rentabilidad en el año"], ["Rentabilidad 1 año", "Rentabilidad a 1 año", "la rentabilidad a 1 año"], ["Rentabilidad 3 años (anualizada)", "Rentabilidad anual a 3 años", "la rentabilidad anual a 3 años"], ["Rentabilidad 5 años (anualizada)", "Rentabilidad anual a 5 años", "la rentabilidad anual a 5 años"],
      ["Volatilidad 1 año", "Volatilidad a 1 año", "la volatilidad"], ["Caída máxima 3 años", "Caída máxima en 3 años", "la caída máxima"], ["Sharpe 1 año", "Sharpe a 1 año", "el Sharpe a 1 año"], ["Sharpe 3 años", "Sharpe a 3 años", "el Sharpe a 3 años"]];
    var rows = [], missing = [];
    USE.forEach(function (u) {
      var r = M.filter(function (x) { return x.m.n === u[0]; })[0];
      var dd = u[0] === "Caída máxima 3 años", x = dd ? Math.abs(r.a.v) : r.a.v, z = dd ? Math.abs(r.b.v) : r.b.v;
      if (full(r)) rows.push({ n: u[1], s: u[2], a: x, b: z, raw: z - x, d: Math.round((z - x) * 100) / 100, sense: dd ? -1 : r.m.s, pc: r.m.pc });
      else missing.push(u[2]);
    });
    function val(r, v) { return r.pc ? p2(v) : nf(v, 2); }

    function fundLine(d) {
      var f = d.f, t = "• " + f.n + " (" + f.c + "): ", u = chUnits(d), money = "";
      if (hasE && d.de < 0 && d.k !== "out") money = u !== null ? " (traspaso de unas " + nf(u, 2) + " participaciones, alrededor de " + eu(d.de) + ")" : " (unos " + eu(d.de) + ", las participaciones se confirmarán al ordenar)";
      else if (hasE && d.de) money = " (unos " + eu(d.de) + ")";
      if (d.k === "out") t += "salida total, hoy pesa un " + p2(d.w0) + money + ".";
      else if (d.k === "in") t += "nueva posición con un " + p2(d.w1) + money + ".";
      else if (d.k === "same") t += "mantiene su peso del " + p2(d.w1) + " y " + (d.de < 0 ? "se reduce" : "aumenta") + " su importe" + money + ".";
      else t += (d.dw < 0 ? "baja" : "sube") + " del " + p2(d.w0) + " al " + p2(d.w1) + money + ".";
      var s = [];
      if (isNum(f.ret.y1)) s.push("rentabilidad a 1 año " + p2(f.ret.y1));
      if (isNum(f.vol && f.vol[0])) s.push("volatilidad " + p2(f.vol[0]));
      if (isNum(f.sharpe && f.sharpe[0])) s.push("Sharpe " + nf(f.sharpe[0], 2));
      return t + (s.length && d.k !== "same" ? "\n   En cifras: " + s.join(", ") + "." : "");
    }

    var cart = "la cartera \"" + (name || p.name) + "\"" + (amt > 0 ? " (importe de " + nf(amt, 0) + " euros)" : "");
    var L = ["Hola,", "", pick(["Te escribo para proponerte unos cambios en " + cart, "He revisado " + cart + " y quiero proponerte unos cambios"]) + ". Te detallo qué cambiaría y lo que supone, con datos a " + dlong(META && (META.rv || META.rf)) + ".", ""];
    if (sold.length) L.push("Lo que se vende", sold.map(fundLine).join("\n"), "");
    if (bought.length) L.push("Lo que se compra", bought.map(fundLine).join("\n"), "");

    // implicaciones en la composición
    var I = [];
    function share(q, t) { return q.lines.reduce(function (s, l) { var f = byId(l.id); return s + (f && f.t === t ? l.w : 0); }, 0); }
    function rep(t) { var x = share(a, t), y = share(b, t); return Math.abs(y - x) < 0.005 ? "se mantiene en el " + p2(x) : "pasa del " + p2(x) + " al " + p2(y); }
    I.push("• Reparto: la renta variable " + rep("rv") + " y la renta fija " + rep("rf") + ".");
    function shifts(key, min) {
      var o = {};
      [a, b].forEach(function (q, j) { q.lines.forEach(function (l) { var f = byId(l.id); if (!f) return; (o[f[key]] = o[f[key]] || [0, 0])[j] += l.w; }); });
      return Object.keys(o).map(function (k) { return [k, o[k][0], o[k][1]]; }).filter(function (x) { return Math.abs(x[2] - x[1]) >= min; })
        .sort(function (x, y) { return Math.abs(y[2] - y[1]) - Math.abs(x[2] - x[1]); }).slice(0, 4)
        .map(function (x) { return x[0] + " del " + p2(x[1]) + " al " + p2(x[2]); });
    }
    var sc = shifts("c", 0.5);
    if (sc.length) I.push("• Por categorías: " + listJoin(sc) + ".");
    var n0 = a.lines.filter(function (l) { return l.w > 0; }).length, n1 = b.lines.filter(function (l) { return l.w > 0; }).length;
    I.push("• Número de fondos: " + (n0 === n1 ? "se mantiene en " + n1 : "pasa de " + n0 + " a " + n1) + ".");
    L.push("Cómo cambia la composición", I.join("\n"), "");

    if (rows.length) {
      L.push("Antes y después", rows.map(function (r) { return "• " + r.n + ": " + (r.d ? "pasa del " + val(r, r.a) + " al " + val(r, r.b) : "se mantiene en el " + val(r, r.b)) + "."; }).join("\n"), "");
    }

    // años naturales completos con dato en todos los fondos
    var yrs = YEARS.filter(function (y) { return y < mailYear(); }).map(function (y) {
      var x = wAvg(a, function (f) { return annOf(f, y); }), z = wAvg(b, function (f) { return annOf(f, y); });
      return x.cov > 0.999 && z.cov > 0.999 ? { y: y, a: x.v, b: z.v } : null;
    }).filter(Boolean).sort(function (x, y) { return x.y - y.y; });
    if (yrs.length) L.push("Año a año", yrs.map(function (r) { return "• " + r.y + ": actual " + p2(r.a) + ", propuesta " + p2(r.b) + "."; }).join("\n"), "");

    // balance: lo que mejora y lo que empeora
    var up = [], down = [], flat = [];
    rows.forEach(function (r) {
      if (!r.sense) return;
      if (Math.abs(r.d) < 0.05) { flat.push(r.s); return; }
      var t = r.s + " (" + nf(Math.abs(r.d), 2) + (r.pc ? " puntos " : " ") + (r.d > 0 ? "más" : "menos") + ")";
      (r.d * r.sense > 0 ? up : down).push(t);
    });
    var won = yrs.filter(function (r) { return r.b - r.a > 0.005; }).length, lost = yrs.filter(function (r) { return r.a - r.b > 0.005; }).length;
    var bal = [];
    if (up.length) bal.push("Con los datos disponibles mejora " + listJoin(up) + ".");
    else if (rows.length) bal.push("Con los datos disponibles ninguna de las medidas comparadas mejora de forma apreciable.");
    if (down.length) bal.push((up.length ? "A cambio, empeora " : "Empeora ") + listJoin(down) + ".");
    if (flat.length) bal.push("Apenas hay diferencia en " + listJoin(flat) + ".");
    if (yrs.length) bal.push("Aplicando los pesos a los " + yrs.length + " años completos con datos, la propuesta habría rentado más en " + won + " y menos en " + lost + ".");
    var r1 = rows.filter(function (r) { return r.n === "Rentabilidad a 1 año"; })[0];
    if (r1 && r1.d && amt > 0) bal.push("En euros, la diferencia a 1 año equivale a unos " + eu(r1.raw * amt / 100) + (r1.d > 0 ? " más" : " menos") + " sobre el importe de la cartera.");
    if (missing.length) bal.push("No comparo " + listJoin(missing) + " porque algún fondo no tiene ese dato.");
    L.push("Qué supone el cambio", bal.join(" "), "");

    var end = [];
    var tw = sumW(b);
    if (Math.abs(tw - 100) >= 0.05) end.push("Los pesos propuestos suman " + p2(tw) + ".");
    if (hasE) end.push("Los importes y las participaciones son aproximados y se confirmarán con tu posición real antes de ordenar los traspasos.");
    if (end.length) L.push("A tener en cuenta", end.join(" "), "");
    L.push(pick(["Si te parece, lo comentamos y, con tu visto bueno, preparo los cambios. Quedo a tu disposición para cualquier duda.", "Cuando te venga bien lo vemos juntos antes de hacer nada. Quedo a tu disposición para cualquier duda."]));
    return { subject: mailClean("Cambios propuestos en tu cartera: " + (name || p.name || "")), body: mailClean(L.join("\n")) + MAIL_PIE, chart: function () { return mcChanges(name || p.name, rows, C); } };
  }
  function mcChanges(name, rows, C) {
    var H = 190 + 62 + rows.length * 48 + 70 + C.length * 82 + 90, cg = mcCanvas(H), c = cg[0], g = cg[1];
    mcTitle(g, name || "Cartera", "Cambios propuestos: cartera actual frente a propuesta");
    function text(t, x, y, col, font, al) { g.fillStyle = col; g.font = font; g.textAlign = al || "left"; g.fillText(t, x, y); }
    var y = 188, F = "24px Arial, sans-serif", FB = "bold 24px Arial, sans-serif", FH = "bold 20px Arial, sans-serif";
    text("LA CARTERA", 50, y, MC.br, FH); text("ACTUAL", 720, y, MC.mut, FH, "right"); text("PROPUESTA", 920, y, MC.br, FH, "right"); text("CAMBIO", 1150, y, MC.mut, FH, "right");
    g.fillStyle = MC.br; g.fillRect(50, y + 12, 1100, 2); y += 56;
    rows.forEach(function (r) {
      function v(x) { return r.pc ? pct(x, false, 2) : nf(x, 2); }
      text(r.n, 50, y, MC.ink, F); text(v(r.a), 720, y, MC.mut, F, "right"); text(v(r.b), 920, y, MC.ink, FB, "right");
      text(r.d ? (r.d > 0 ? "+" : "") + nf(r.d, 2) : "=", 1150, y, !r.d || !r.sense ? MC.mut : r.d * r.sense > 0 ? MC.pos : MC.neg, FB, "right");
      g.fillStyle = MC.line; g.fillRect(50, y + 15, 1100, 1); y += 48;
    });
    y += 38;
    text("PESO DE LOS FONDOS QUE CAMBIAN", 50, y, MC.br, FH); text("gris: actual · granate: propuesta", 1150, y, MC.mut, "19px Arial, sans-serif", "right");
    g.fillStyle = MC.br; g.fillRect(50, y + 12, 1100, 2); y += 48;
    var mx = 1; C.forEach(function (d) { mx = Math.max(mx, d.w0, d.w1); });
    C.slice().sort(function (p, q) { return q.dw - p.dw; }).forEach(function (d) {
      var nm = d.f.n.length > 42 ? d.f.n.slice(0, 41) + "…" : d.f.n;
      text(nm, 50, y + 16, MC.ink, "22px Arial, sans-serif");
      [[d.w0, "#b4b7c0", MC.mut, 0], [d.w1, MC.br, MC.ink, 30]].forEach(function (z) {
        g.fillStyle = MC.trk; mcRR(g, 580, y - 4 + z[3], 450, 20, 10); g.fill();
        if (z[0] > 0) { g.fillStyle = z[1]; mcRR(g, 580, y - 4 + z[3], Math.max(8, z[0] / mx * 450), 20, 10); g.fill(); }
        text(nf(z[0], 2) + "%", 1150, y + 14 + z[3], z[2], "bold 21px Arial, sans-serif", "right");
      });
      y += 82;
    });
    mcFoot(g, H, "La rentabilidad pasada no garantiza resultados futuros.");
    return c.toDataURL("image/png");
  }

  // Perfil de riesgo y rentabilidad de la cartera: rentabilidad anualizada y abanico de resultados a partir de los datos históricos de sus fondos
  function riskProfile(p) {
    function grp(sel) {
      var ls = p.lines.filter(function (l) { var f = byId(l.id); return f && l.w > 0 && sel(f); });
      var q = { lines: ls }, r = wAvg(q, function (f) { return f.ret && f.ret.y3; }), v = wAvg(q, function (f) { return f.vol && f.vol[1]; }), w = sumW(q);
      return r.v !== null && v.v !== null && w > 0 && r.cov > 0.6 && v.cov > 0.6 ? { r: r.v, v: v.v, w: w } : null;
    }
    var P = grp(function () { return true; });
    if (!P) return "";
    var tot = sumW(p) || 1, items = [];
    // solo las seis carteras por perfil (las carteras modelo, con sus fondos y pesos)
    prfModelos().forEach(function (m) {
      var q = { lines: m.lines.map(function (l) { return { id: l.id, w: l.w }; }) }, r = wAvg(q, function (f) { return f.ret && f.ret.y3; }), v = wAvg(q, function (f) { return f.vol && f.vol[1]; });
      if (r.v !== null && v.v !== null && r.cov > 0.6 && v.cov > 0.6) items.push({ n: m.n, g: { r: r.v, v: v.v, w: sumW(q) }, soft: true });
    });
    if (!items.length) { // sin carteras modelo: la cartera con sus referencias de renta fija y renta variable
      var rf = grp(function (f) { return f.t === "rf"; }), rv = grp(function (f) { return f.t !== "rf"; });
      items.push({ n: "Cartera", g: P });
      if (rf && rv) { items.push({ n: "Renta fija", g: rf, soft: true }); items.push({ n: "Renta variable", g: rv, soft: true }); }
    }
    items.sort(function (a, b) { return a.g.v - b.g.v; });
    // fondos sueltos
    var dots = [];
    p.lines.forEach(function (l) { var f = byId(l.id); if (f && l.w > 0 && f.ret && isNum(f.ret.y3) && f.vol && isNum(f.vol[1])) dots.push({ f: f, w: l.w, r: f.ret.y3, v: f.vol[1] }); });
    var lo = 0, hi = 0;
    items.forEach(function (it) { lo = Math.min(lo, it.g.r - 2.5 * it.g.v); hi = Math.max(hi, it.g.r + 2.5 * it.g.v); });
    dots.forEach(function (d) { lo = Math.min(lo, d.r); hi = Math.max(hi, d.r); });
    var span = hi - lo, st = span <= 20 ? 5 : span <= 45 ? 10 : span <= 90 ? 20 : 50;
    lo = Math.floor(lo / st) * st; hi = Math.ceil(hi / st) * st;
    var many = items.length > 3, W = many ? 640 : 520, H = 400, L = 60, Rr = W - 12, T = 22, B = 316;
    function X(i) { return L + (Rr - L) * (i + 0.5) / items.length; }
    function Y(r) { return B - (r - lo) / (hi - lo) * (B - T); }
    var svg = '<svg class="rpsvg" viewBox="0 0 ' + W + " " + H + '" width="100%" role="img" aria-label="Perfil de riesgo y rentabilidad de las carteras por perfil" style="display:block;max-width:' + (many ? 700 : 620) + 'px;margin:0 auto"><defs><clipPath id="rpLoss"><rect x="' + L + '" y="' + Y(0).toFixed(1) + '" width="' + (Rr - L) + '" height="' + Math.max(0, B - Y(0)).toFixed(1) + '"/></clipPath></defs>';
    for (var t = lo; t <= hi + 1e-9; t += st) {
      svg += '<line x1="' + L + '" x2="' + Rr + '" y1="' + Y(t).toFixed(1) + '" y2="' + Y(t).toFixed(1) + '" stroke="' + (t === 0 ? "#b9b9c1" : "#ececf0") + '"' + (t === 0 ? ' stroke-dasharray="4 4"' : "") + '/>' +
        '<text x="' + (L - 8) + '" y="' + (Y(t) + 4).toFixed(1) + '" text-anchor="end" font-size="11" fill="#6b6b75">' + (t > 0 ? "+" : "") + t + '%</text>';
    }
    items.forEach(function (it, ix) {
      var cx = X(ix), sd = it.g.v, mu = it.g.r, n = 36, a = it.soft ? 20 : 28, pts = [], i, y;
      for (i = 0; i <= n; i++) { y = mu - 2.4 * sd + 4.8 * sd * i / n; pts.push([cx + a * Math.exp(-Math.pow((y - mu) / sd, 2) / 2), Y(y)]); }
      var left = pts.map(function (q) { return [2 * cx - q[0], q[1]]; }).reverse(), d = "M" + pts.concat(left).map(function (q) { return q[0].toFixed(1) + " " + q[1].toFixed(1); }).join(" L") + " Z";
      var cw = (Rr - L) / items.length;
      svg += '<g class="rpg" role="img" tabindex="0" data-n="' + esc(it.n) + '" data-r="' + mu.toFixed(2) + '" data-v="' + sd.toFixed(2) + '" aria-label="' + esc(it.n) + ": rentabilidad " + (mu > 0 ? "+" : "") + nf(mu, 1) + "% anual, volatilidad " + nf(sd, 1) + '%">' +
        '<rect class="rphit" x="' + (cx - cw / 2).toFixed(1) + '" y="' + T + '" width="' + cw.toFixed(1) + '" height="' + (B + 56 - T) + '" fill="#851a2e" fill-opacity="0"/>' +
        '<path d="' + d + '" fill="' + (it.soft ? "rgba(133,26,46,.06)" : "rgba(133,26,46,.14)") + '" stroke="#851a2e" stroke-opacity="' + (it.soft ? ".45" : "1") + '" stroke-width="' + (it.soft ? 1.2 : 1.8) + '"/>' +
        '<path d="' + d + '" fill="#8d8d96" fill-opacity=".5" clip-path="url(#rpLoss)"/>' +
        '<line x1="' + cx.toFixed(1) + '" x2="' + cx.toFixed(1) + '" y1="' + Y(mu - 2 * sd).toFixed(1) + '" y2="' + Y(mu + 2 * sd).toFixed(1) + '" stroke="#851a2e" stroke-opacity=".45"/>' +
        '<circle cx="' + cx.toFixed(1) + '" cy="' + Y(mu).toFixed(1) + '" r="' + (it.soft ? 4 : 6) + '" fill="#3aa070" stroke="#fff" stroke-width="1.5"/>' +
        '<text x="' + cx.toFixed(1) + '" y="' + (B + 20) + '" text-anchor="middle" font-size="' + (it.soft ? 11.5 : 13) + '" fill="#111114">' + it.n + '</text>' +
        '<text x="' + cx.toFixed(1) + '" y="' + (B + 36) + '" text-anchor="middle" font-size="11" fill="#6b6b75">' + (mu > 0 ? "+" : "") + nf(mu, 1) + "% anual</text>" +
        '<text x="' + cx.toFixed(1) + '" y="' + (B + 52) + '" text-anchor="middle" font-size="11" fill="#6b6b75">' + (many ? "vol. " : "volatilidad ") + nf(sd, 1) + "%</text></g>";
    });
    svg += '<text transform="translate(10 ' + ((T + B) / 2) + ') rotate(-90)" text-anchor="middle" font-size="11.5" fill="#6b6b75">Rentabilidad anual</text>' +
      '<path d="M' + (L + 70) + ' ' + (H - 6) + 'H' + (Rr - 70) + 'm-7 -4l7 4 -7 4" fill="none" stroke="#8d8d96" stroke-width="1.4"/><text x="' + ((L + Rr) / 2) + '" y="' + (H - 12) + '" text-anchor="middle" font-size="11.5" fill="#6b6b75">Más riesgo</text></svg>';
    var leg = '<p class="rk-leg"><span><i style="background:#3aa070;border-radius:50%"></i>Rentabilidad anualizada a 3 años</span><span><i style="background:rgba(133,26,46,.14);border:1px solid #851a2e;border-radius:50%"></i>Abanico orientativo (media ± 2 volatilidades)</span><span><i style="background:#8d8d96;opacity:.6"></i>Zona de pérdidas</span></p>';
    return '<section class="block rpf"><h3>Perfil de riesgo y rentabilidad</h3>' + leg + (many ? '<p class="rp-hint">Desliza hacia los lados para ver todas las carteras.</p>' : "") + '<div class="rpscroll' + (many ? " many" : "") + '">' + svg + "</div>" +
      '<p class="note">Las seis carteras por perfil son las carteras modelo, con sus fondos y pesos. Con los datos históricos de sus fondos, a 3 años. La rentabilidad es la media anualizada ponderada por peso y el abanico se calcula con la volatilidad estimada de la cartera, que tiene en cuenta la diversificación entre fondos. Es una estimación histórica, no una previsión.</p></section>';
  }
  function summary(p, noRisk, part) {
    var tot = sumW(p), n = p.lines.length;
    var y = wAvg(p, function (f) { return f.ret.ytd; }), y1 = wAvg(p, function (f) { return f.ret.y1; }),
      v = wAvg(p, function (f) { return f.vol[0]; }), s = wAvg(p, function (f) { return f.sharpe[0]; });
    function kc(l, a, hi) { return a.v === null ? "" : '<div class="kpi' + (hi ? " hi" : "") + '"><small>' + l + "</small><span>" + ret(a.v) + "</span>" + (a.cov < 0.999 ? '<em class="ksub">' + nf(a.cov * 100, 0) + "% del peso</em>" : "") + "</div>"; }
    var y3 = wAvg(p, metric("y3").v), y5 = wAvg(p, metric("y5").v);
    var h = '<h2 class="rsec">Rentabilidad</h2><div class="kpis">' + kpi("Rentabilidad del año", ret(y.v), true) + kpi("Rentabilidad 1 año", ret(y1.v), true) + kc("Rentabilidad 3 años", y3) + kc("Rentabilidad 5 años", y5) + "</div>" +
      '<div id="aptrfrv">' + aportaRfRv(p) + "</div>";
    h += '<p class="note">Rentabilidades: medias ponderadas por el peso de cada fondo. Rentabilidad pasada, no garantiza resultados futuros.</p>';

    // Comprobaciones
    var ck = [];
    if (Math.abs(tot - 100) < 0.05) ck.push(["ok", "Los pesos suman 100%."]);
    else ck.push(["warn", "Los pesos suman " + nf(tot, 1) + "%, no 100%."]);
    var mf = maxFunds(p.amount);
    if (mf && mf.n !== null) ck.push([n <= mf.n ? "ok" : "warn", n + (n === 1 ? " fondo" : " fondos") + ": el máximo para " + nf(p.amount, 0) + " € es " + mf.n + "." + mf.note]);
    else if (mf) ck.push(["info", "Importe de " + nf(p.amount, 0) + " €" + mf.note + "."]);
    else ck.push(["info", "Indica el importe para comprobar el número máximo de fondos."]);
    var idx = p.lines.filter(function (l) { return byId(l.id).idx; }).map(function (l) { return byId(l.id).n; });
    ck.push(idx.length ? ["warn", "Incluye fondos indexados: " + idx.join(", ") + "."] : ["ok", "No incluye fondos indexados."]);
    var byCat = {};
    p.lines.forEach(function (l) { var f = byId(l.id); (byCat[f.c] = byCat[f.c] || []).push(f.n); });
    Object.keys(byCat).filter(function (c) { return byCat[c].length > 1; }).forEach(function (c) {
      ck.push(["info", byCat[c].length + " fondos en la categoría " + c + ": posible solapamiento."]);
    });
    var sorted = p.lines.slice().sort(function (a, b) { return b.w - a.w; });
    if (sorted.length) {
      var top3 = sorted.slice(0, 3).reduce(function (a, l) { return a + l.w; }, 0);
      ck.push(["info", "Mayor posición: " + byId(sorted[0].id).n + " (" + nf(sorted[0].w, 1) + "%). Las tres mayores suman " + nf(top3, 1) + "%."]);
    }
    var missing = p.lines.filter(function (l) { var f = byId(l.id); return !isNum(f.ret.y1) || !isNum(f.vol[0]); }).map(function (l) { return byId(l.id).n; });
    if (missing.length) ck.push(["warn", "Faltan datos de 1 año en: " + missing.join(", ") + ". Las medias usan solo los fondos con dato."]);

    if (part === "mix") return analysisBlocks(p, noRisk, part);
    if (part === "risk") {
      function km(l, k) { var m = metric(k), a = wAvg(p, m.v); return a.v === null ? "" : '<div class="kpi"><small>' + l + "</small><span>" + fmtMetric(m, a.v) + "</span>" + (a.cov < 0.999 ? '<em class="ksub">' + nf(a.cov * 100, 0) + "% del peso</em>" : "") + "</div>"; }
      return '<h2 class="rsec">Riesgo</h2><div class="kpis kprk">' + kpi("Volatilidad 1 año", pct(v.v, false, 1)) + km("Volatilidad 3 años", "vol3") + kpi("Sharpe 1 año", dec(s.v)) + km("Sharpe 3 años", "sh3") + km("Sortino 1 año", "so1") + km("MAR 1 año", "mar1") + "</div>" + analysisBlocks(p, noRisk, part) +
        '<p class="note">Volatilidad y Sharpe: estimados con las correlaciones entre fondos, no como media. Sortino y MAR: medias ponderadas por el peso de cada fondo.</p>';
    }
    return h + analysisBlocks(p, noRisk, part);
  }
  function analysisBlocks(p, noRisk, part) {
    var h = "", wantMix = !part || part === "mix", wantRet = !part || part === "ret", wantRisk = !part || part === "risk";
    h += '<div class="grid2">';
    // Composición
    var labels = MIXL, colors = ["#851a2e", "#d98f9f", "#d5d2d8", "#9a949e", "#f1f1f3"];
    var mix = mixAll(p);
    if (wantMix && mix.some(isNum)) {
      var pos = mix.reduce(function (a, x) { return a + (isNum(x) && x > 0 ? x : 0); }, 0) || 1, acc0 = 0;
      var grad = mix.map(function (v, i) { if (!(isNum(v) && v > 0)) return null; var a0 = acc0; acc0 += v / pos * 100; return segG(colors[i], a0, acc0); }).filter(Boolean).join(",");
      h += '<section class="block"><h3>Composición</h3><div class="donutw"><div class="donut" role="img" aria-label="Composición de la cartera" style="background:conic-gradient(' + grad + ')"><i>' + nf(Math.max(mix[0] || 0, mix[1] || 0), 0) + "%<small>" + (mix[0] >= mix[1] ? "Acciones" : "Bonos") + '</small></i></div><ul class="legv">' + mix.map(function (x, i) {
        return isNum(x) && Math.abs(x) >= 0.05 ? '<li style="--c:' + colors[i] + '"><span>' + labels[i] + "</span><b>" + pct(x, false, 1) + "</b></li>" : "";
      }).join("") + "</ul></div>" + mixNote(mix) + "</section>";
    }
    // Por categoría
    var cw = {};
    p.lines.forEach(function (l) { var f = byId(l.id); cw[f.c] = (cw[f.c] || 0) + l.w; });
    var ctp = {};
    p.lines.forEach(function (l) { var f = byId(l.id); ctp[f.c] = f.t === "rf" ? 0 : 1; });
    var items = Object.keys(cw).map(function (c) { return [c, cw[c]]; }).sort(function (a, b) { return (p.m ? ctp[a[0]] - ctp[b[0]] : 0) || b[1] - a[1]; });
    if (wantMix) h += '<section class="block"><h3>Peso por categoría</h3>' + bars(items, Math.max.apply(null, items.map(function (x) { return x[1]; })) || 1, false) + "</section>";
    // Por año
    var yrs = YEARS.map(function (yy) { var a = wAvg(p, function (f) { return annOf(f, yy); }); return a.cov > 0 ? [yearLabel(yy), a.v] : null; }).filter(function (x) { return x && isNum(x[1]); });
    if (wantRet && yrs.length) {
      h += '<section class="block"><h3>Rentabilidad por año</h3>' + yearBars(yrs, 560, 250, 12, "Rentabilidad por año de la cartera") + '<p class="note">Cada año se calcula con los fondos que tienen dato ese año. * Año en curso.</p></section>';
    }
    if (wantRisk) h += riskBlock(p);
    if (wantRisk && !noRisk) h += riskProfile(p);
    // Métricas ponderadas
    var mw = [["Rentabilidad 3 años", "y3", true], ["Rentabilidad 5 años", "y5", true], ["Volatilidad 3 años", "vol3"], ["Sharpe 3 años", "sh3"], ["Sortino 1 año", "so1"], ["MAR 1 año", "mar1"]].map(function (x) {
      var m = metric(x[1]), a = wAvg(p, m.v);
      if (a.v === null) return "";
      var txt = x[2] ? pct(a.v, true, 2) : fmtMetric(m, a.v);
      return '<div class="mc"><small>' + x[0] + "</small><b>" + txt + "</b>" + (a.cov < 0.999 ? '<em>' + nf(a.cov * 100, 0) + "% del peso</em>" : "") + "</div>";
    }).join("");
    if (wantRisk && mw && !part) h += '<section class="block' + (noRisk ? " fwide" : "") + '"><h3>Otras métricas ponderadas</h3><div class="mcards">' + mw + "</div></section>";
    return h + "</div>";
  }

  // score de un fondo (score.js): la fórmula de la hoja más alpha y caída máxima, calculado una vez con los datos cargados
  var SCO = null;
  function scoInfo(f) { if (!SCO) SCO = window.SCORE ? window.SCORE(FUNDS.concat(ETFF), FUNDS) : {}; return SCO[f.id] || null; }
  function scoDe(f) { var x = scoInfo(f); return x ? x.n : null; }
  function scoDif(f) { var x = scoInfo(f); return x && isNum(x.m) ? x.n - x.m : null; } // diferencia con la mediana de su categoría
  function sg2(v) { return (v > 0.004 ? "+" : "") + dec(v); }
  function scoHtml(f) {
    var x = scoInfo(f); if (!x) return "";
    var n = x.w.length, th = ["1 año", "3 años", "5 años"].slice(0, n);
    function fila(l, fn, b) { return "<tr><td>" + l + "</td>" + x.w.map(function (w, i) { var v = fn(x.h[i], w); return '<td class="num">' + (b ? "<b>" + v + "</b>" : v) + "</td>"; }).join("") + "</tr>"; }
    // las notas de 90 caracteres o más se pliegan y no se ven: aquí van cortas
    return '<section class="block fwide" id="fscore"><h3>Score: ' + dec(x.n) + '</h3><table class="rtable"><thead><tr><th scope="col"></th>' + th.map(function (t) { return '<th scope="col">' + t + "</th>"; }).join("") + "</tr></thead><tbody>" +
      fila("Rentabilidad anualizada", function (h) { return pct(h.r, false, 2); }) + fila("Sharpe", function (h) { return dec(h.s); }) +
      (x.a === null ? "" : fila("Alpha 3 años", function () { return dec(x.a); })) + fila("Caída máxima", function (h) { return isNum(h.d) ? pct(h.d, false, 1) : "–"; }) +
      fila("Score del plazo", function (h) { return dec(h.t); }, 1) + (n > 1 ? fila("Peso en el total", function (h, w) { return nf(w * 100, 0) + "%"; }) : "") + "</tbody></table>" +
      (isNum(x.m) ? '<p class="note">' + (x.pos ? "Puesto " + x.pos + " de " + x.de + " en " : "Frente a ") + esc(x.con) + ". Mediana: " + dec(x.m) + ".</p>" : "") +
      (x.y === 5 ? '<p class="note">Por tener 5 años de historia, el total se multiplica por 1,15.</p>' : x.y === 1 ? '<p class="note">Por tener menos de 3 años de historia, cuenta el 60%.</p>' : "") + "</section>";
  }
  // orden de los fondos: el score
  function rankScore(f) { var n = scoDe(f); return n === null ? -99 : n; }

  // ---------- categorías ----------
  var cs = { cat: null, sort: "ytd", dir: -1, pick: false };



  // ---------- construcción de cartera ----------
  var BUCKETS = [
    { k: "corto", n: "RF corto plazo y monetario", g: "Renta fija", d: "Mercado monetario, liquidez y baja volatilidad" },
    { k: "corp", n: "RF corporativa y flexible", g: "Renta fija", d: "Crédito de calidad y gestión flexible" },
    { k: "hy", n: "RF high yield y emergente", g: "Renta fija", d: "Más rentabilidad y más riesgo de crédito" },
    { k: "eur", n: "RV Europa y zona euro", g: "Renta variable", d: "" },
    { k: "usa", n: "RV Estados Unidos", g: "Renta variable", d: "" },
    { k: "glob", n: "RV Global", g: "Renta variable", d: "Global, dividendo, pequeñas y medianas" },
    { k: "em", n: "RV emergentes y Asia", g: "Renta variable", d: "" },
    { k: "sec", n: "RV sectorial y temática", g: "Renta variable", d: "Tecnología, infraestructura, industria, defensa, recursos" }
  ];
  var BPROF = {
    conservadormas: { n: "Conservador+", rv: [0, 5], r: { corto: [20, 50], corp: [55, 80], hy: [0, 10], eur: [0, 0], usa: [0, 5], glob: [0, 5], em: [0, 0], sec: [0, 5] }, w: { corto: 30, corp: 70, hy: 0, eur: 0, usa: 0, glob: 0, em: 0, sec: 0 } },
    conservador: { n: "Conservador", rv: [15, 30], r: { corto: [15, 40], corp: [40, 65], hy: [0, 10], eur: [0, 10], usa: [0, 10], glob: [5, 20], em: [0, 5], sec: [0, 5] }, w: { corto: 25, corp: 40, hy: 5, eur: 5, usa: 5, glob: 20, em: 0, sec: 0 } },
    moderado: { n: "Moderado", rv: [30, 50], r: { corto: [5, 30], corp: [30, 55], hy: [0, 10], eur: [5, 15], usa: [5, 20], glob: [10, 25], em: [0, 10], sec: [0, 10] }, w: { corto: 15, corp: 30, hy: 5, eur: 10, usa: 10, glob: 20, em: 5, sec: 5 } },
    equilibrado: { n: "Equilibrado", rv: [55, 70], r: { corto: [0, 10], corp: [25, 50], hy: [0, 10], eur: [5, 15], usa: [5, 15], glob: [15, 35], em: [0, 10], sec: [0, 25] }, w: { corto: 0, corp: 40, hy: 0, eur: 10, usa: 8, glob: 22, em: 7, sec: 13 } },
    dinamico: { n: "Agresivo", rv: [70, 90], r: { corto: [0, 10], corp: [5, 25], hy: [0, 10], eur: [5, 20], usa: [5, 25], glob: [15, 50], em: [0, 15], sec: [0, 30] }, w: { corto: 5, corp: 10, hy: 5, alt: 0, eur: 15, usa: 20, glob: 30, em: 10, sec: 5 } },
    agresivomas: { n: "Agresivo+", rv: [90, 100], r: { corto: [0, 0], corp: [0, 10], hy: [0, 0], eur: [5, 20], usa: [5, 25], glob: [20, 50], em: [0, 15], sec: [0, 40] }, w: { corto: 0, corp: 0, hy: 0, eur: 14, usa: 14, glob: 38, em: 10, sec: 24 } }
  };
  var RVB = ["eur", "usa", "glob", "em", "sec"];
  // Los pesos de cada perfil salen de su cartera modelo (modelos.js), para que haya una sola definición
  ((window.MODELOS && window.MODELOS.p) || []).forEach(function (m) {
    Object.keys(BPROF).forEach(function (k) {
      if (BPROF[k].n !== m.n) return;
      var w = {}; BUCKETS.forEach(function (b) { w[b.k] = 0; }); m.lines.forEach(function (l) { w[l.b] += l.w; });
      BPROF[k].w = w; BPROF[k].d = m.o; BPROF[k].m = m.lines;
    });
  });
  function bucketOf(f) {
    if (f.t === "rf") return /Corto Plazo|Monetario/.test(f.c) ? "corto" : /High Yield|Emergente/.test(f.c) ? "hy" : "corp";
    if (/Mixtos/.test(f.c)) return "corp";
    if (/Emergente|Asia|Japón/.test(f.c) || /\bJapan\b|\bJapón\b/.test(f.n)) return "em"; // los de Japón, aunque Morningstar los ponga en "Sector Otros"
    if (/Sector|Temáticas/.test(f.c)) return "sec";
    if (/USA/.test(f.c)) return "usa";
    if (/Europa|Zona Euro/.test(f.c)) return "eur";
    return "glob";
  }
  function candidates(k) {
    return FUNDS.filter(function (f) { return !f.idx && bucketOf(f) === k; })
      .sort(function (a, b) { return rankScore(b) - rankScore(a); });
  }
  var CAND_TOP = 5;
  var bld = null;
  function bldReset(profile, keep) {
    var pr = BPROF[profile];
    // se empieza con los fondos y pesos de la cartera modelo del perfil. mw: pesos de partida (se reajustan solos);
    // fw: pesos que fija a mano el usuario
    bld = { profile: profile, name: keep ? bld.name : "", amount: keep ? bld.amount : null, w: {}, sel: {}, fw: {}, mw: {} };
    (pr.m || []).forEach(function (l) { bld.mw[l.id] = l.w; });
    BUCKETS.forEach(function (b) { bld.w[b.k] = pr.w[b.k]; bld.sel[b.k] = bldModelo(b.k); });
  }
  // fondos de la cartera modelo del perfil elegido en una categoría
  function bldModelo(k) { return (BPROF[bld.profile].m || []).filter(function (l) { return l.b === k && byId(l.id); }).map(function (l) { return l.id; }); }
  function bldLines() {
    var lines = [];
    BUCKETS.forEach(function (b) {
      var w = bld.w[b.k] || 0, ids = bld.sel[b.k];
      if (!(w > 0) || !ids.length) return;
      var fw = bld.fw || {}, fixed = ids.filter(function (id) { return fw[id] > 0; }), free = ids.filter(function (id) { return !(fw[id] > 0); });
      var fs = fixed.reduce(function (a, id) { return a + fw[id]; }, 0), ws = {};
      if (!free.length) fixed.forEach(function (id) { ws[id] = fw[id] / fs * w; });
      else {
        // lo que queda se reparte en la proporción de la cartera modelo; un fondo añadido cuenta como la media de los demás
        var k = fs > w ? w / fs : 1, rest = Math.max(0, w - fs * k), mw = bld.mw || {}, con = ids.filter(function (id) { return mw[id] > 0; });
        var med = con.length ? con.reduce(function (a, id) { return a + mw[id]; }, 0) / con.length : 1, pes = function (id) { return mw[id] > 0 ? mw[id] : med; };
        var sp = free.reduce(function (a, id) { return a + pes(id); }, 0);
        fixed.forEach(function (id) { ws[id] = fw[id] * k; }); free.forEach(function (id) { ws[id] = rest * pes(id) / sp; });
      }
      var used = 0;
      ids.forEach(function (id, i) {
        var x = i === ids.length - 1 ? Math.round((w - used) * 10) / 10 : Math.round(ws[id] * 10) / 10;
        used += x; if (x > 0) lines.push({ id: id, w: x });
      });
    });
    return lines;
  }
  // composición final de la cartera construida: cada fondo con su peso, importe, rentabilidad y riesgo
  function bldFinal(lines, amount) {
    var q = { lines: lines }, amt = amount > 0 ? amount : 0, tw = lines.reduce(function (a, l) { return a + l.w; }, 0), partial = false;
    function money0(v) { return nf(v, 0) + " €"; }
    function wcell(w) { return '<td class="num bfw"><b>' + nf(w, 1) + '%</b><i><u style="width:' + Math.min(100, w) + '%"></u></i></td>'; }
    var groups = ["Renta fija", "Renta variable"].map(function (g) {
      var rows = lines.map(function (l) { var f = byId(l.id); return { l: l, f: f, k: bucketOf(f) }; })
        .filter(function (x) { return BUCKETS.some(function (b) { return b.k === x.k && b.g === g; }); })
        .sort(function (a, b) { return b.l.w - a.l.w; });
      return { n: g, c: g === "Renta fija" ? "g-rf" : "g-rv", rows: rows, w: rows.reduce(function (a, x) { return a + x.l.w; }, 0) };
    }).filter(function (g) { return g.rows.length; });
    function name(x, extra) { return '<td class="fund"><div class="bfn"><span class="flogo" aria-hidden="true">' + logoOrInit(x.f.g) + '</span><span class="ftxt"><b><a href="#/fondo/' + encodeURIComponent(x.f.id) + '">' + esc(x.f.n) + "</a></b><small>" + extra + "</small></span></div></td>"; }
    // 2. rentabilidad y riesgo
    var M = [
      { g: "Rentabilidad", l: "Año", v: function (f) { return f.ret.ytd; }, r: 1 }, { g: "Rentabilidad", l: "1 año", v: function (f) { return f.ret.y1; }, r: 1 },
      { g: "Rentabilidad", l: "3 años", v: function (f) { return f.ret.y3; }, r: 1 }, { g: "Rentabilidad", l: "5 años", v: function (f) { return f.ret.y5; }, r: 1 },
      { g: "Volatilidad", l: "1 año", v: function (f) { return f.vol && f.vol[0]; } }, { g: "Volatilidad", l: "3 años", v: function (f) { return f.vol && f.vol[1]; } }, { g: "Volatilidad", l: "5 años", v: function (f) { return f.vol && f.vol[2]; } },
      { g: "Caída máxima", l: "3 años", v: function (f) { return f.dd && f.dd[1]; } }, { g: "Caída máxima", l: "5 años", v: function (f) { return f.dd && f.dd[2]; } },
      { g: "Sharpe", l: "1 año", v: function (f) { return f.sharpe && f.sharpe[0]; }, d: 1 }
    ];
    function val(m, v) { return !isNum(v) ? '<span class="muted">–</span>' : m.r ? ret(v) : '<span class="num">' + (m.d ? dec(v) : pct(v, false, 1)) + "</span>"; }
    var h1 = "", h2 = "";
    M.forEach(function (m, i) {
      var first = !i || M[i - 1].g !== m.g;
      if (first) h1 += '<th scope="colgroup" class="bfh" colspan="' + M.filter(function (z) { return z.g === m.g; }).length + '">' + m.g + "</th>";
      h2 += '<th scope="col"' + (first ? ' class="bfs"' : "") + ">" + m.l + "</th>";
    });
    function cells(fn) { return M.map(function (m, i) { return "<td" + (!i || M[i - 1].g !== m.g ? ' class="bfs"' : "") + ">" + fn(m) + "</td>"; }).join(""); }
    function extraCells(x) {
      var de = amt * x.l.w / 100, u = amt ? chUnits({ f: x.f, de: de }) : null;
      return wcell(x.l.w) + (amt ? '<td class="num">' + money0(de) + '</td><td class="num">' + (u ? nf(u, 2) : "–") + "</td>" : "") +
        '<td class="mst">' + (x.f.stars ? stars(x.f.stars) : '<span class="muted">–</span>') + "</td>";
    }
    var t2 = groups.map(function (g) {
      return '<tr class="bfg ' + g.c + '"><td>' + g.n + "</td>" + wcell(g.w) + (amt ? '<td class="num"><b>' + money0(amt * g.w / 100) + "</b></td><td></td>" : "") + '<td></td><td colspan="' + M.length + '"></td></tr>' +
        g.rows.map(function (x) { return '<tr class="' + g.c + '">' + name(x, esc(bname(x.k)) + (gshow(x.f) ? " · " + gshow(x.f) : "")) + extraCells(x) + cells(function (m) { return val(m, m.v(x.f)); }) + "</tr>"; }).join("");
    }).join("");
    var tot = cells(function (m) {
      var a = wAvg(q, m.v), part = a.v !== null && a.cov < 0.999;
      if (part) partial = true;
      return val(m, a.v) + (part ? '<small class="bfp">' + nf(a.cov * 100, 0) + "% del peso</small>" : "");
    });
    var nx = amt ? 4 : 2;
    return '<section class="block" style="margin-top:22px" id="bcomp"><h3>Composición, rentabilidad y riesgo</h3><p class="note" style="margin-top:0">' + lines.length + (lines.length === 1 ? " fondo" : " fondos") + (amt ? " · " + money0(amt) : "") + " · Perfil " + esc(BPROF[bld.profile].n.toLowerCase()) +
      (Math.abs(tw - 100) < 0.05 ? "" : ' · <b class="neg">Sin terminar: los pesos suman ' + nf(tw, 1) + "%</b>") + '</p><div class="table-wrap"><table class="bft bfr"><thead><tr><th scope="col" rowspan="2">Fondo</th><th scope="colgroup" class="bfh" colspan="' + nx + '">Cartera</th>' + h1 + '</tr><tr><th scope="col">Peso</th>' +
      (amt ? '<th scope="col">Importe</th><th scope="col">Particip. aprox.</th>' : "") + '<th scope="col">Morningstar</th>' + h2 + "</tr></thead><tbody>" + t2 +
      '</tbody><tfoot><tr><td><b>Total cartera</b></td><td class="num"><b>' + nf(tw, 1) + "%</b></td>" + (amt ? '<td class="num"><b>' + money0(amt * tw / 100) + "</b></td><td></td>" : "") + "<td></td>" + tot + "</tr></tfoot></table></div>" +
      "</section>";
  }
  function bandStyle(r) {
    return "background:linear-gradient(to right,var(--rb1,#fff) 0," + r[0] + "%,var(--rb2,#111114) " + r[0] + "%," + r[1] + "%,var(--rb1,#fff) " + r[1] + "%,var(--rb1,#fff) 100%)";
  }

  // ---------- revisión de las carteras modelo (motor en revision.js) ----------
  var REVF = null;
  function revFichas() { return REVF || (REVF = window.REVISION.fichas(FUNDS.concat(ETFF))); }
  function revLink(f) { return '<a href="#/fondo/' + encodeURIComponent(f.id) + '">' + fLogo(f.g) + "<span>" + esc(f.n) + "</span></a>"; }
  function revHtml(PS) {
    if (!window.REVISION) return { n: 0, html: "" };
    var R = window.REVISION, L = R.revisar(window.MODELOS, revFichas()), G = [], by = {}, tot = {};
    PS.forEach(function (p) { p.lines.forEach(function (l) { tot[l.id] = 1; }); });
    // una fila por fondo y situación, con las carteras en las que pasa
    L.forEach(function (x) {
      var k = x.l.id + "|" + x.estado + "|" + (x.ok[0] ? x.ok[0].f.id : ""); if (!by[k]) G.push(by[k] = { x: x, c: [] }); by[k].c.push(x);
    });
    var ORD = { cambiar: 0, vigilar: 1, mejorable: 2 }, TX = { cambiar: "Cambiar", vigilar: "Vigilar", mejorable: "Mejorable" };
    G.sort(function (a, b) { return ORD[a.x.estado] - ORD[b.x.estado] || b.c.length - a.c.length; });
    function fe(d) { return ("0" + d.getDate()).slice(-2) + "/" + ("0" + (d.getMonth() + 1)).slice(-2) + "/" + d.getFullYear(); }
    function efecto(x, id) { // cómo queda la cartera si se cambia ese fondo con el mismo peso
      var p = PS.filter(function (q) { return q.id === x.p.id; })[0], q = { lines: p.lines.map(function (l) { return l.id === x.l.id ? { id: id, w: l.w, b: l.b } : l; }) };
      return [["y3", "Rent. 3 años", 2], ["vol3", "Volatilidad", 2], ["sh3", "Sharpe", 2]].map(function (m) {
        var g = metric(m[0]).v, a = wAvg(p, g).v, b = wAvg(q, g).v; if (a === null || b === null) return "";
        var u = m[0] === "sh3" ? "" : " %"; return "<span>" + m[1] + " " + nf(a, m[2]) + u + " → " + nf(b, m[2]) + u + "</span>";
      }).join("");
    }
    var rows = G.map(function (g) {
      var x = g.x, f = byId(x.l.id), s = x.s.peor.map(function (t) { return "Desde que entró: " + t; }).concat(x.s.flojo), blq = g.c.filter(function (y) { return y.libre; }), lib = blq.map(function (y) { return y.libre; }).sort(function (a, b) { return b - a; })[0];
      var mot = s.length ? s.join("; ") : "Sin señales malas, pero hay otro de su tipo con mejores datos", alt = "", ef = "";
      mot = mot.charAt(0).toUpperCase() + mot.slice(1);
      if (x.ok.length) {
        var c = x.ok[0], big = g.c.slice().sort(function (a, b) { return b.l.w - a.l.w; })[0];
        alt = '<div class="mdf">' + revLink(byId(c.f.id)) + "</div><small>Calidad " + nf(c.f.nota, 0) + (x.a ? " frente a " + nf(x.a.nota, 0) : "") + (x.a ? ", Sharpe " + nf(c.f.sh3, 2) + " frente a " + nf(x.a.sh3, 2) : "") + "</small>";
        ef = "<small>" + esc(big.p.n) + "</small>" + efecto(big, c.f.id);
      } else if (x.no.length) {
        var d = x.no[0]; alt = '<div class="mdf">' + revLink(byId(d.f.id)) + "</div><small>Calidad " + nf(d.f.nota, 0) + " frente a " + nf(x.a.nota, 0) + ". Tus reglas no lo permiten: " + esc(d.mal.join("; ")) + "</small>";
      } else alt = '<span class="muted">Ninguna mejor de su tipo en la lista</span>';
      return '<tr><th scope="row" class="mdf">' + (f ? revLink(f) : esc(x.l.id)) + "<small>" + g.c.map(function (y) { return esc(y.p.n) + " " + nf(y.l.w, 0) + " %"; }).join(" · ") + '</small></th><td><span class="rve rve-' + x.estado + '">' + TX[x.estado] + "</span>" +
        (lib ? "<small>" + (blq.length === g.c.length ? "Cambiable desde el " : "En " + esc(blq.map(function (y) { return y.p.n; }).join(" y ")) + ", desde el ") + fe(lib) + "</small>" : "") + "</td><td>" + esc(mot) + "</td><td>" + alt + '</td><td class="rvf">' + (ef || '<span class="muted">–</span>') + "</td></tr>";
    }).join("");
    var nt = Object.keys(tot).length, av = {}; G.forEach(function (g) { av[g.x.l.id] = 1; }); var na = Object.keys(av).length, hoy = new Date(), pr = null;
    for (var y = hoy.getFullYear(); !pr; y++) [0, 3, 6, 9].forEach(function (m) { var d = new Date(y, m, 2, 11, 37); if (!pr && d > hoy) pr = d; });
    return { n: G.filter(function (g) { return g.x.estado !== "mejorable"; }).length, html: '<h2 class="sec">Avisos para la próxima revisión</h2><p class="rvp">' + (na ? na + (na === 1 ? " fondo con aviso" : " fondos con aviso") + " de los " + nt + " que usan las carteras. Los demás siguen bien." : "Los " + nt + " fondos de las carteras siguen bien.") + " La próxima revisión trimestral es el " + fe(pr) + ".</p>" +
      (rows ? '<section class="block md-tab md-rev"><div class="table-wrap"><table><thead><tr><th scope="col">Fondo</th><th scope="col">Aviso</th><th scope="col">Qué pasa</th><th scope="col">Alternativa de tu lista</th><th scope="col">Efecto en la cartera</th></tr></thead><tbody>' + rows + "</tbody></table></div></section>" : "") +
      '<p class="note">Cómo se calcula: cada fondo se compara con sus datos del día que entró en la cartera (estrellas, Sharpe, alpha y calidad) y con su categoría. La calidad, de 0 a 100, resume todos los ratios frente a los demás fondos de renta fija o variable de la lista. Solo se propone un fondo del mismo bloque, con más calidad y Sharpe, sin más riesgo y que cumpla las reglas de las carteras. Un fondo nuevo no se cambia hasta pasados 90 días. Es un aviso: aquí no se cambia nada.</p>' };
  }
  // ---------- solapamiento entre los fondos de una cartera ----------
  function overlapHtml(p) {
    if (!window.REVISION) return "";
    var L = p.lines.map(function (l) { return { f: byId(l.id), w: l.w }; }).filter(function (x) { return x.f && x.w > 0; }), tot = sumW(p), P = [], F = revFichas();
    if (L.length < 2 || !tot) return "";
    L.forEach(function (a, i) { L.slice(i + 1).forEach(function (b) { var s = window.REVISION.solape(a.f, b.f); if (s.v >= 0.7) P.push({ a: a, b: b, s: s }); }); });
    P.sort(function (x, y) { return y.s.v - x.s.v; });
    var inv = {}; P.forEach(function (x) { inv[x.a.f.id] = x.a.w; inv[x.b.f.id] = x.b.w; });
    var ids = Object.keys(inv), w = ids.reduce(function (s, k) { return s + inv[k]; }, 0) / tot * 100;
    function pq(x) {
      var s = x.s, t = [s.mismo ? "misma categoría" : "mismo tipo de fondo"], a = x.a.f, b = x.b.f;
      if (s.rg) t.push(a.reg[0] + " " + nf(a.reg[1], 0) + " y " + nf(b.reg[1], 0) + " %");
      if (s.sc) t.push(a.sec[0].toLowerCase() + " " + nf(a.sec[1], 0) + " y " + nf(b.sec[1], 0) + " %");
      t.push(s.r === null ? "poco historial en común" : s.r >= 0.9 ? "se mueven casi igual (correlación " + nf(s.r, 2) + ")" : "correlación " + nf(s.r, 2));
      t = t.join(", "); return t.charAt(0).toUpperCase() + t.slice(1);
    }
    function mejor(x) {
      var a = F.get(x.a.f.id), b = F.get(x.b.f.id), q = a && b && a.nota !== null && b.nota !== null, u = q ? a.nota : rankScore(x.a.f) * 25, v = q ? b.nota : rankScore(x.b.f) * 25;
      if (Math.abs(u - v) < 4) return "Parejos";
      var g = u > v ? x.a.f : x.b.f, m = Math.max(u, v), n = Math.min(u, v);
      return esc(g.n) + "<small>" + (q ? "Calidad " + nf(m, 0) + " frente a " + nf(n, 0) : n < -100 ? "El otro no tiene datos suficientes" : "Score " + nf(m / 25, 2) + " frente a " + nf(n / 25, 2)) + "</small>";
    }
    var h = '<section class="block md-tab md-rev pfov"><h3>Solapamiento entre fondos</h3>';
    if (!P.length) return h + '<p class="rvp">Ningún par de fondos hace lo mismo.</p></section>';
    return h + '<p class="rvp">' + ids.length + " fondos se pisan entre sí y suman el " + nf(w, 0) + ' % de la cartera. Es una estimación: no compara las posiciones de cada fondo, porque la hoja no las trae.</p><div class="table-wrap"><table><thead><tr><th scope="col">Fondos</th><th scope="col">Solapamiento</th><th scope="col">Por qué</th><th scope="col">Mejor de los dos</th></tr></thead><tbody>' +
      P.slice(0, 10).map(function (x) {
        return '<tr><th scope="row" class="mdf">' + [x.a, x.b].map(function (z) { return '<div class="ovl">' + revLink(z.f) + "<small>" + nf(z.w / tot * 100, 0) + " %</small></div>"; }).join("") + '</th><td><span class="ovp">' + nf(Math.min(99, x.s.v * 100), 0) + " %</span><small>" + (x.s.v >= 0.8 ? "Hacen casi lo mismo" : "Se parecen mucho") + "</small></td><td>" + esc(pq(x)) + "</td><td>" + mejor(x) + "</td></tr>";
      }).join("") + "</tbody></table></div>" + (P.length > 10 ? '<p class="rvp">Se muestran los 10 pares con más solapamiento, de ' + P.length + ".</p>" : "") +
      '<p class="note">Cómo se calcula: el solapamiento compara la categoría, la región y el sector principales, los resultados año a año y la volatilidad. No compara las posiciones de cada fondo, porque ese dato no está en la hoja, así que es una estimación. Se muestran los pares a partir del 70 %.</p></section>';
  }

  // ---------- carteras modelo ----------
  var mdSel = null;
  function viewModelos() {
    setTitle("Carteras modelo");
    var MO = window.MODELOS;
    if (!MO) return viewNotFound();
    var BN = MO.buckets, PS = MO.p.map(function (m) { return { id: m.id, name: m.n, amount: null, lines: m.lines.filter(function (l) { return byId(l.id); }), m: m }; });
    if (!mdSel || !PS.some(function (x) { return x.id === mdSel; })) mdSel = PS[Math.min(2, PS.length - 1)].id;
    var order = ["corto", "corp", "hy", "eur", "usa", "glob", "em", "sec"], RFB = ["corto", "corp", "hy"];
    function sum(p, fn) { return p.lines.reduce(function (a, l) { return fn(l) ? a + l.w : a; }, 0); }
    var h = '<div class="topbar"><a href="#/">← Inicio</a></div><h1>Carteras modelo</h1>';
    var hM = "", hR = "";
    // 2. Mi elección
    var rows = "", gtot = { rf: PS.map(function () { return 0; }), rv: PS.map(function () { return 0; }) };
    [["Renta fija", RFB, "rf"], ["Renta variable", ["eur", "usa", "glob", "em", "sec"], "rv"]].forEach(function (g) {
      rows += '<tr class="mdg"><th scope="row" colspan="' + (PS.length + 1) + '">' + g[0] + "</th></tr>";
      g[1].forEach(function (b) {
        var any = PS.some(function (p) { return p.lines.some(function (l) { return l.b === b; }); });
        if (!any) return;
        var tots = PS.map(function (p) { return sum(p, function (l) { return l.b === b; }); });
        tots.forEach(function (v, i) { gtot[g[2]][i] += v; });
        rows += '<tr class="mdb"><th scope="row">' + esc(BN[b]) + "</th>" + tots.map(function (v) { return '<td class="num">' + (v ? nf(v, 0) + "%" : "") + "</td>"; }).join("") + "</tr>";
        var ids = [];
        PS.forEach(function (p) { p.lines.forEach(function (l) { if (l.b === b && ids.indexOf(l.id) === -1) ids.push(l.id); }); });
        ids.forEach(function (id) {
          var f = byId(id);
          rows += '<tr><th scope="row" class="mdf"><a href="#/fondo/' + encodeURIComponent(id) + '">' + fLogo(f.g) + "<span>" + esc(f.n) + "</span></a></th>" + PS.map(function (p) {
            var l = p.lines.filter(function (x) { return x.id === id; })[0];
            return '<td class="num">' + (l ? nf(l.w, 0) + "%" : '<span class="md-no">·</span>') + "</td>";
          }).join("") + "</tr>";
        });
      });
      rows += '<tr class="mdt"><th scope="row">Total ' + g[0].toLowerCase() + "</th>" + gtot[g[2]].map(function (v) { return '<td class="num">' + nf(v, 0) + "%</td>"; }).join("") + "</tr>";
    });
    hM = '<div id="mdmine"><section class="block md-tab"><div class="table-wrap"><table><thead><tr><th scope="col">Fondo</th>' + PS.map(function (p) { return '<th scope="col" class="num"><a class="md-th" href="#md-' + p.id + '" data-md="' + p.id + '">' + esc(p.name) + "</a></th>"; }).join("") + "</tr></thead><tbody>" + rows + "</tbody></table></div></section>" +
      '<p class="note">Pulsa el nombre de una cartera para ver solo sus fondos. Sin fondos indexados, con un máximo de doce fondos por cartera y de dos fondos de renta fija de la misma gestora. Cada fondo pesa entre un 6% y un 15%, salvo en Conservador+.</p>' + '</div>';
    // 3. En detalle
    function selBar(id) {
      return '<div class="mdsel"><label for="' + id + '">Cartera</label><select class="inp mdsel-s" id="' + id + '">' + PS.map(function (p) { return '<option value="' + p.id + '"' + (p.id === mdSel ? " selected" : "") + ">" + esc(p.name) + "</option>"; }).join("") + "</select></div>";
    }
    var hF = selBar("mdsel-f") + '<div class="fundpg" id="mdd-f"></div>', hA = selBar("mdsel-c") + '<div class="fundpg" id="mdd-a"></div>';
    // 4. Rentabilidades
    var cols = [["1 mes", function (f) { return f.ret.m1; }], ["3 meses", function (f) { return f.ret.m3; }], ["6 meses", function (f) { return f.ret.m6; }], ["Año", function (f) { return f.ret.ytd; }], ["1 año", function (f) { return f.ret.y1; }], ["3 años", function (f) { return f.ret.y3; }], ["5 años", function (f) { return f.ret.y5; }]];
    var partial = false;
    var tr = PS.map(function (p) {
      return '<tr><th scope="row"><a href="#md-' + p.id + '" data-md="' + p.id + '" title="' + esc(p.m.o + " Pulsa para ver sus fondos.") + '">' + esc(p.name) + '</a> <span class="rrp">' + nf(100 - p.m.rv, 0) + " % · " + nf(p.m.rv, 0) + " %</span></th>" + cols.map(function (c) {
        var a = wAvg(p, c[1]);
        if (a.v === null) return '<td class="num">–</td>';
        if (a.cov < 0.999) partial = true;
        return '<td class="num">' + ret(a.v, 2) + (a.cov < 0.999 ? "*" : "") + "</td>";
      }).join("") + "</tr>";
    }).join("");
    hR = '<h2 class="sec">Rentabilidades</h2><section class="block md-tab md-rr"><div class="table-wrap"><table><thead><tr><th scope="col">Cartera</th>' + cols.map(function (c) { return '<th scope="col" class="num">' + c[0] + "</th>"; }).join("") + '</tr></thead><tbody>' + tr + "</tbody></table></div></section>" +
      '<p class="note">Media ponderada por peso, con rebalanceo constante. A 3 y 5 años, anualizada. Sin comisiones de gestión de la cartera.' + (partial ? " * Calculado con los fondos que tienen dato." : "") + " Rentabilidades pasadas no garantizan resultados futuros.</p>";
    var MX = [["Volatilidad 3 años", "vol3"], ["Sharpe 3 años", "sh3"], ["Alpha 3 años", "alpha"]], mpart = false;
    var mtr = PS.map(function (p) {
      return '<tr><th scope="row">' + esc(p.name) + "</th>" + MX.map(function (x) {
        var m = metric(x[1]), a = wAvg(p, m.v);
        if (a.v === null) return '<td class="num">–</td>';
        if (a.cov < 0.999) mpart = true;
        return '<td class="num">' + fmtMetric(m, a.v) + (a.cov < 0.999 ? "*" : "") + "</td>";
      }).join("") + "</tr>";
    }).join("");
    hR += '<h3 class="md-sub">Riesgo de cada cartera</h3><section class="block md-tab"><div class="table-wrap"><table><thead><tr><th scope="col">Cartera</th>' + MX.map(function (x) { return '<th scope="col" class="num">' + x[0] + "</th>"; }).join("") + "</tr></thead><tbody>" + mtr + "</tbody></table></div></section>" +
      '<p class="note">Volatilidad y Sharpe estimados con las correlaciones entre fondos. Alpha, media ponderada.' + (mpart ? " * Calculado con los fondos que tienen dato." : "") + "</p>";
    var RV = revHtml(PS);
    var MT = [["rr", "Rentabilidad y riesgo", hR], ["com", "Composición", hA], ["fon", "Fondos", hF], ["cmp", "Comparar", hM], ["rev", "Revisión" + (RV.n ? " (" + RV.n + ")" : ""), RV.html]];
    app.innerHTML = '<div class="mdpg">' + h + '<nav class="pftabs mdtabs" role="tablist" aria-label="Bloques de la página">' + MT.map(function (m, i) { return '<button type="button" role="tab" data-mdt="' + m[0] + '" aria-controls="mdt-' + m[0] + '" aria-selected="' + (i === 0) + '" class="' + (i ? "" : "on") + '">' + m[1] + "</button>"; }).join("") + "</nav>" +
      MT.map(function (m, i) { return '<div class="mdpanel" role="tabpanel" id="mdt-' + m[0] + '"' + (i ? " hidden" : "") + ">" + m[2] + "</div>"; }).join("") + "</div>" + footer("rv");
    function go(t) {
      app.querySelectorAll("[data-mdt]").forEach(function (b) { var on = b.getAttribute("data-mdt") === t; b.classList.toggle("on", on); b.setAttribute("aria-selected", String(on)); });
      MT.forEach(function (m) { document.getElementById("mdt-" + m[0]).hidden = m[0] !== t; });
    }
    app.querySelectorAll("[data-mdt]").forEach(function (b) { b.addEventListener("click", function () { go(b.getAttribute("data-mdt")); }); });
    function fundsTable(p) {
      var C = [["Año", function (f) { return f.ret.ytd; }, 0], ["1 año", function (f) { return f.ret.y1; }, 0], ["3 años", function (f) { return f.ret.y3; }, 0], ["Vol. 3 años", "vol3", 1], ["Sharpe 3 años", "sh3", 1]];
      // primero cada categoría de Morningstar con su peso y debajo sus fondos, de más a menos peso (renta fija antes que renta variable)
      var G = {}, bi = function (l) { return BUCKETS.map(function (b) { return b.k; }).indexOf(l.b); };
      p.lines.forEach(function (l) { var c = byId(l.id).c || "Sin categoría"; var g = G[c] = G[c] || { n: c, i: 99, w: 0, l: [] }; g.i = Math.min(g.i, bi(l)); g.w += l.w; g.l.push(l); });
      var rows = Object.keys(G).map(function (c) { return G[c]; }).sort(function (a, b) { return a.i - b.i || b.w - a.w; }).map(function (g) {
        var ls = g.l.sort(function (x, y) { return y.w - x.w; });
        return '<tr class="mdg"><th scope="rowgroup">' + esc(g.n) + '</th><td class="num">' + nf(g.w, 0) + '%</td><td colspan="' + C.length + '"></td></tr>' + ls.map(function (l) {
        var f = byId(l.id);
        return '<tr><th scope="row" class="mdf"><a href="#/fondo/' + encodeURIComponent(f.id) + '">' + fLogo(f.g) + "<span>" + esc(f.n) + '</span></a></th><td class="num">' + nf(l.w, 0) + "%</td>" + C.map(function (c) {
          if (c[2]) { var m = metric(c[1]), v = m.v(f); return '<td class="num">' + (isNum(v) ? fmtMetric(m, v) : "–") + "</td>"; }
          var v2 = c[1](f); return '<td class="num">' + (isNum(v2) ? ret(v2, 2) : "–") + "</td>";
        }).join("") + "</tr>";
        }).join("");
      }).join("");
      return '<section class="block md-tab md-ft"><div class="table-wrap"><table><thead><tr><th scope="col">Categorías y fondos de la cartera ' + esc(p.name) + '</th><th scope="col" class="num">Peso</th>' + C.map(function (c) { return '<th scope="col" class="num">' + c[0] + "</th>"; }).join("") + "</tr></thead><tbody>" + rows + "</tbody></table></div></section>";
    }
    function drawDetail() {
      var p = PS.filter(function (x) { return x.id === mdSel; })[0];
      document.getElementById("mdd-f").innerHTML = fundsTable(p);
      document.getElementById("mdd-a").innerHTML = analysisBlocks(p, true);
      app.querySelectorAll(".mdsel-s").forEach(function (x) { x.value = mdSel; });
      Array.prototype.forEach.call(document.querySelectorAll("#mdd-a section.block"), function (s) { var t = s.querySelector("h3"); if (t && /métricas/i.test(t.textContent)) s.remove(); });
    }
    drawDetail();
    app.querySelectorAll(".mdsel-s").forEach(function (x) { x.addEventListener("change", function () { mdSel = x.value; drawDetail(); }); });
    app.querySelectorAll("[data-md]").forEach(function (a) {
      a.addEventListener("click", function (e) { e.preventDefault(); mdSel = a.getAttribute("data-md"); drawDetail(); go("fon"); });
    });
  }

  var WZ = ["Perfil y reparto", "Fondos", "Resultado"];
  function viewBuild() {
    setTitle("Construir cartera");
    if (!bld) bldReset("moderado", false);
    var GC = { "Renta fija": "g-rf", "Renta variable": "g-rv" }, GN = { "Renta fija": "Renta fija", "Renta variable": "Renta variable" };
    var h = '<div class="topbar"><a href="#/">← Inicio</a></div><header class="phero"><h1>Construir cartera</h1>' +
      '</header>' +
      '<nav class="wzn" aria-label="Pasos">' + WZ.map(function (t, i) { return '<button type="button" data-wz="' + (i + 1) + '"><i>' + (i + 1) + "</i>" + t + "</button>"; }).join("") + '</nav>' +
      '<section class="wz" data-s="1"><h2 class="wzt" tabindex="-1">Perfil y reparto</h2><div class="bp1">' +
      '<div class="bp1-id"><label class="bp1-f"><span>Nombre de la cartera</span><input class="inp" id="bname" maxlength="80" placeholder="Por ejemplo, Cartera cliente" value="' + esc(bld.name) + '"></label>' +
      '<label class="bp1-f"><span>Importe (€)</span><input class="inp amt" id="bamt" type="number" min="0" step="1000" placeholder="Opcional" value="' + (bld.amount || "") + '"></label></div>' +
      '<div class="bp1-g"><p class="bp1-l">Perfil <small>renta fija / renta variable</small></p><div class="bp1-prof" role="group" aria-label="Perfil">' + Object.keys(BPROF).map(function (k) {
        var rvk = RVB.reduce(function (a, x) { return a + (BPROF[k].w[x] || 0); }, 0);
        return '<button type="button" data-prof="' + k + '" aria-pressed="' + (bld.profile === k) + '" title="' + (100 - rvk) + '% renta fija y ' + rvk + '% renta variable"><b>' + BPROF[k].n + "</b><small>" + (100 - rvk) + " / " + rvk + "</small></button>";
      }).join("") + '</div><p class="bp1-d" id="wzd"></p></div>' +
      '<div class="bp1-g"><p class="bp1-l">Reparto</p><div id="bbands"></div></div></div></section>' +
      '<section class="wz" data-s="2"><h2 class="wzt" tabindex="-1">Ajusta el peso y elige los fondos de cada categoría</h2><p class="note">Ordenados de mejor a peor dentro de cada categoría.</p>';
    var last = "";
    BUCKETS.forEach(function (b) {
      if (b.g !== last) { h += '<div class="bgh ' + GC[b.g] + '"><h2>' + GN[b.g] + '</h2><b data-gt="' + b.g + '"></b></div>'; last = b.g; }
      h += '<div class="bk ' + GC[b.g] + '" id="bk-' + b.k + '"><div class="bkh"><div><b>' + esc(b.n) + "</b>" + (b.d ? "<small>" + esc(b.d) + "</small>" : "") + '</div>' +
        '<div class="bkw"><input class="inp w" type="number" min="0" max="100" step="1" data-n="' + b.k + '" aria-label="Porcentaje de ' + esc(b.n) + '"><span>%</span></div></div>' +
        '<input type="range" min="0" max="100" step="1" class="rng" data-r="' + b.k + '" aria-label="Peso de ' + esc(b.n) + '">' +
        '<p class="bkm"><span data-hq="' + b.k + '"></span><span class="bst" data-st="' + b.k + '"></span></p><div class="cands" id="c-' + b.k + '"></div></div>';
    });
    h += '<div class="row wz3"><button type="button" class="btn ghost" id="bnorm">Ajustar a 100%</button><button type="button" class="btn ghost" id="breset">Valores del perfil</button></div></section><section class="wz" data-s="3"><h2 class="wzt" tabindex="-1">Resultado</h2><nav class="pftabs bres" role="tablist" aria-label="Bloques del resultado"><button type="button" role="tab" data-rt="fon" class="on" aria-selected="true">Fondos y composición</button><button type="button" role="tab" data-rt="ret" aria-selected="false">Rentabilidad y riesgo</button></nav><div id="br-fon"><div id="bfinal"></div><div id="bmix"></div></div><div id="bsum" hidden></div><div class="row tools2"><button type="button" class="btn" id="bsave">Guardar en mis carteras</button>' +
      '<button type="button" class="btn ghost" id="bmail">Correo</button><button type="button" class="btn ghost" id="bpdf">Descargar PDF</button></div></section><div class="wzf"><button type="button" class="btn ghost" id="wzb">Atrás</button><button type="button" class="btn" id="wzs">Siguiente</button></div>';
    app.innerHTML = '<div class="bpage">' + h + "</div>" + footer("rv") + '<div class="bleft-sp"></div><div id="bleft" role="status" aria-live="polite"></div>';

    function total() { return BUCKETS.reduce(function (a, b) { return a + (bld.w[b.k] || 0); }, 0); }
    // aviso fijo con el peso que falta (o sobra) para llegar al 100%
    function drawLeft() {
      var t = total(), d = Math.round((100 - t) * 10) / 10, el = document.getElementById("bleft"), dc = d % 1 ? 1 : 0;
      var n = bldLines().length, mf = maxFunds(bld.amount), mx = mf && mf.n !== null ? mf.n : null;
      el.className = d > 0 ? "falta" : d < 0 ? "sobra" : "ok";
      el.innerHTML = "<div><b>" + (d > 0 ? "Falta " + nf(d, dc) + "% para el 100%" : d < 0 ? "Sobra " + nf(-d, dc) + "%: pasa del 100%" : "Cartera completa al 100%") + "</b><span>Asignado " + nf(t, t % 1 ? 1 : 0) + "% · " + n + (n === 1 ? " fondo" : " fondos") + (mx !== null ? (n > mx ? ' <em class="bmx">máximo ' + mx + "</em>" : " (máximo " + mx + ")") : "") + '</span></div><i><u style="width:' + Math.min(100, t) + '%"></u></i>';
    }
    function drawBands() {
      var pr = BPROF[bld.profile], rv = RVB.reduce(function (a, k) { return a + (bld.w[k] || 0); }, 0);
      var rf = ["corto", "corp", "hy"].reduce(function (a, k) { return a + (bld.w[k] || 0); }, 0);
      var ok = rv >= pr.rv[0] && rv <= pr.rv[1];
      var host = document.getElementById("bbands");
      if (!host.firstChild) {
        var tile = function (c, n, g) { return '<div class="bp1-t ' + c + '"><span class="bp1-n"><i></i>' + n + '</span><b><input type="number" class="bpct" min="0" max="100" step="1" inputmode="numeric" data-g="' + g + '" aria-label="Porcentaje de ' + n.toLowerCase() + '">%</b><span class="bp1-e" data-gm="' + g + '"></span></div>'; };
        host.innerHTML = '<div class="bp1-top">' + tile("g-rf", "Renta fija", "rf") + tile("g-rv", "Renta variable", "rv") + '</div>' +
          '<div class="bp1-sl"><div class="bp1-zone"><span>Recomendado</span></div><input type="range" class="bp1-rng" min="0" max="100" step="1" aria-label="Reparto: porcentaje de renta fija"></div><p class="bp1-msg"></p>';
        var base = null;
        function snap() { base = { w: {}, sel: {} }; BUCKETS.forEach(function (b) { base.w[b.k] = bld.w[b.k] || 0; base.sel[b.k] = bld.sel[b.k].slice(); }); }
        host.querySelectorAll("[data-g]").forEach(function (inp) {
          inp.addEventListener("focus", function () { snap(); inp.select(); });
          inp.addEventListener("input", function () {
            inp.style.width = (Math.max(1, String(inp.value).length) + 0.5) + "ch";
            var v = parseFloat(inp.value);
            if (!isFinite(v)) return;
            if (!base) snap();
            setSplit(inp.getAttribute("data-g"), Math.max(0, Math.min(100, Math.round(v))), base);
          });
          inp.addEventListener("blur", function () { base = null; drawBands(); });
        });
        var rg = host.querySelector(".bp1-rng");
        rg.addEventListener("pointerdown", snap);
        rg.addEventListener("focus", function () { if (!base) snap(); });
        rg.addEventListener("input", function () { if (!base) snap(); setSplit("rf", Math.max(0, Math.min(100, Math.round(+rg.value))), base); });
        rg.addEventListener("change", function () { base = null; });
        rg.addEventListener("blur", function () { base = null; });
      }
      var val = { rf: rf, rv: rv };
      host.querySelectorAll("[data-g]").forEach(function (inp) {
        var g = inp.getAttribute("data-g");
        if (inp !== document.activeElement) inp.value = Math.round(val[g]);
        inp.style.width = (Math.max(1, String(inp.value).length) + 0.5) + "ch";
        host.querySelector('[data-gm="' + g + '"]').textContent = bld.amount ? nf(bld.amount * val[g] / 100, 0) + " €" : "";
      });
      var rg2 = host.querySelector(".bp1-rng"), z = host.querySelector(".bp1-zone"), r0 = pr.rv[0], r1 = pr.rv[1];
      rg2.value = Math.round(rf); rg2.style.setProperty("--p", Math.round(rf));
      z.style.left = "calc(11px + (100% - 22px) * " + (100 - r1) / 100 + ")";
      z.style.width = "calc((100% - 22px) * " + (r1 - r0) / 100 + ")";
      z.hidden = r1 <= r0;
      var msg = host.querySelector(".bp1-msg");
      msg.className = "bp1-msg " + (ok ? "ok" : "bad");
      msg.innerHTML = "Para el perfil " + esc(pr.n.toLowerCase()) + " se recomienda entre " + r0 + " y " + r1 + "% de renta variable. <b>" + (ok ? "Estás dentro de la horquilla." : "Ahora estás fuera de la horquilla.") + "</b>";
    }
    // reparte un porcentaje entre las categorías de un bloque, en la proporción que tenían (o la del perfil si estaban a cero)
    function spread(keys, total, base) {
      var src = base.w, sum = keys.reduce(function (a, k) { return a + src[k]; }, 0);
      if (!sum) { src = BPROF[bld.profile].w; sum = keys.reduce(function (a, k) { return a + (src[k] || 0); }, 0); }
      var parts = keys.map(function (k) { var x = total * (src[k] || 0) / sum; return { k: k, n: Math.floor(x), r: x - Math.floor(x) }; });
      var left = total - parts.reduce(function (a, p) { return a + p.n; }, 0);
      parts.slice().sort(function (a, b) { return b.r - a.r; }).slice(0, left).forEach(function (p) { p.n++; });
      parts.forEach(function (p) { bld.w[p.k] = p.n; bld.sel[p.k] = base.sel[p.k].slice(); });
    }
    function setSplit(g, v, base) {
      var rfk = BUCKETS.map(function (b) { return b.k; }).filter(function (k) { return RVB.indexOf(k) === -1; });
      spread(rfk, g === "rf" ? v : 100 - v, base);
      spread(RVB, g === "rv" ? v : 100 - v, base);
      drawAll();
    }
    function drawBucket(b) {
      var r = BPROF[bld.profile].r[b.k], w = bld.w[b.k] || 0, el = document.getElementById("bk-" + b.k);
      el.querySelector("[data-n]").value = w;
      var rng = el.querySelector("[data-r]"); rng.value = w; rng.setAttribute("style", bandStyle(r));
      el.querySelector("[data-hq]").textContent = "Horquilla del perfil: " + r[0] + " a " + r[1] + "%";
      var st = el.querySelector("[data-st]"), inr = w >= r[0] && w <= r[1];
      st.textContent = w === 0 && r[0] > 0 ? "Por debajo, el mínimo es " + r[0] + "%" : inr ? "Dentro" : w < r[0] ? "Por debajo" : "Por encima";
      st.className = "bst " + (inr ? "in" : "out");
      var box = document.getElementById("c-" + b.k);
      el.classList.toggle("off", !(w > 0));
      if (!(w > 0)) { bld.sel[b.k] = []; box.innerHTML = ""; return; }
      var all = candidates(b.k), more = !!(bld.more && bld.more[b.k]);
      bld.sel[b.k] = bld.sel[b.k].filter(function (id) { return all.some(function (f) { return f.id === id; }); });
      if (!bld.sel[b.k].length && all.length) { var md = bldModelo(b.k).filter(function (id) { return all.some(function (f) { return f.id === id; }); }); bld.sel[b.k] = md.length ? md : [all[0].id]; }
      // se muestran los mejores por puntuación; con "Ver más" toda la categoría, y siempre los ya elegidos
      var cw = {}; bldLines().forEach(function (l) { cw[l.id] = l.w; });
      var cs = more ? all : all.filter(function (f, i) { return i < CAND_TOP || bld.sel[b.k].indexOf(f.id) !== -1; });
      box.innerHTML = cs.length ? '<div class="candh" aria-hidden="true"><span>Fondos propuestos</span><span>Morningstar</span><div><span>Año</span><span>3 años</span><span>Vol. 3a</span><span>Sharpe 3a</span><span>Alpha 3a</span><span>Caída 3a</span></div><span class="cwh">Peso</span></div>' + cs.map(function (f) {
        var on = bld.sel[b.k].indexOf(f.id) !== -1;
        function stat(l, v) { return "<span><small>" + l + "</small><b>" + v + "</b></span>"; }
        return '<label class="cand' + (on ? " on" : "") + '"><input type="checkbox" data-f="' + esc(f.id) + '" data-b="' + b.k + '"' + (on ? " checked" : "") + '><span class="flogo" aria-hidden="true">' + logoOrInit(f.g) + '</span><span class="ct"><b>' + esc(f.n) + "</b><small>" + (gshow(f) ? gshow(f) + " · " : "") + esc(f.c) + "</small>" + '</span><span class="cst"' + (f.stars ? ' role="img" aria-label="' + f.stars + ' de 5 estrellas">' + stars(f.stars) : ">–") + '</span><span class="cm">' +
          stat("Año", ret(f.ret.ytd, 1)) + stat("3 años", ret(f.ret.y3, 1)) + stat("Vol. 3 a.", f.vol && isNum(f.vol[1]) ? pct(f.vol[1], false, 1) : "–") + stat("Sharpe 3 a.", f.sharpe && isNum(f.sharpe[1]) ? dec(f.sharpe[1]) : "–") + stat("Alpha 3 a.", isNum(f.alpha) ? dec(f.alpha) : "–") + stat("Caída 3 a.", f.dd && isNum(f.dd[1]) ? pct(f.dd[1], false, 1) : "–") + "</span>" +
          '<span class="cw">' + (on ? '<input type="number" class="cwi' + (bld.fw[f.id] > 0 ? " fx" : "") + '" data-fw="' + esc(f.id) + '" min="0" max="100" step="0.5" value="' + (cw[f.id] !== undefined ? Math.round(cw[f.id] * 10) / 10 : "") + '" aria-label="Peso de ' + esc(f.n) + ' en la cartera (%)"><i>%</i>' : "") + "</span></label>";
      }).join("") + (all.length > CAND_TOP ? '<button type="button" class="btn ghost candmore" data-more="' + b.k + '">' + (more ? "Ver solo los mejores" : "Ver los " + all.length + " fondos de la categoría") + "</button>" : "") : '<p class="muted">No hay fondos en esta categoría.</p>';
      var mb = box.querySelector("[data-more]");
      if (mb) mb.addEventListener("click", function () { bld.more = bld.more || {}; bld.more[b.k] = !more; drawBucket(b); });
      box.querySelectorAll("[data-fw]").forEach(function (inp) {
        inp.addEventListener("click", function (e) { e.stopPropagation(); });
        inp.addEventListener("change", function () {
          var id = inp.getAttribute("data-fw"), v = parseFloat(String(inp.value).replace(",", ".")), ids = bld.sel[b.k], others = 0, nfree = 0;
          ids.forEach(function (x) { if (x !== id) { if (bld.fw[x] > 0) others += bld.fw[x]; else nfree++; } });
          if (!isFinite(v) || v <= 0) delete bld.fw[id];
          else bld.fw[id] = Math.max(0.5, Math.min(v, nfree ? w - others - 0.5 * nfree : w - others));
          drawBucket(b); drawTotals();
        });
      });
      box.querySelectorAll("[data-f]").forEach(function (c) {
        c.addEventListener("change", function () {
          var id = c.getAttribute("data-f"), list = bld.sel[b.k], i = list.indexOf(id);
          if (c.checked && i === -1) list.push(id); else if (!c.checked && i !== -1) { if (list.length > 1) { list.splice(i, 1); delete bld.fw[id]; } else c.checked = true; }
          drawBucket(b); drawTotals();
        });
      });
    }
    function drawTotals() {
      var lines = bldLines(), n = lines.length;
      drawBands();
      Object.keys(GN).forEach(function (g) {
        var w = BUCKETS.filter(function (b) { return b.g === g; }).reduce(function (a, b) { return a + (bld.w[b.k] || 0); }, 0);
        app.querySelector('[data-gt="' + g + '"]').textContent = nf(w, 0) + "%" + (bld.amount ? " · " + nf(bld.amount * w / 100, 0) + " €" : "");
      });
      drawLeft();
      var tmp = { id: "tmp", name: bld.name, amount: bld.amount, lines: lines };
      document.getElementById("bsum").innerHTML = n ? '<div class="fundpg"><div id="br-ret">' + summary(tmp, true, "ret") + '</div><div id="br-rk">' + summary(tmp, true, "risk") + "</div></div>" : "";
      document.getElementById("bmix").innerHTML = n ? '<div class="fundpg">' + summary(tmp, true, "mix") + "</div>" : "";
      document.getElementById("bfinal").innerHTML = n ? bldFinal(lines, bld.amount) : "";
      showRes();
    }
    function showRes() {
      var t = bld.rtab || "fon";
      app.querySelectorAll("[data-rt]").forEach(function (b) { var on = b.getAttribute("data-rt") === t; b.classList.toggle("on", on); b.setAttribute("aria-selected", String(on)); });
      document.getElementById("br-fon").hidden = t !== "fon";
      document.getElementById("bsum").hidden = t === "fon";
    }
    app.querySelectorAll("[data-rt]").forEach(function (b) { b.addEventListener("click", function () { bld.rtab = b.getAttribute("data-rt"); showRes(); window.dispatchEvent(new Event("resize")); }); });
    function drawAll() { BUCKETS.forEach(drawBucket); drawTotals(); }
    function setW(k, v) { bld.w[k] = Math.max(0, Math.min(100, isFinite(v) ? Math.round(v) : 0)); drawBucket(BUCKETS.filter(function (b) { return b.k === k; })[0]); drawTotals(); }
    app.querySelectorAll("[data-r]").forEach(function (r) { r.addEventListener("input", function () { setW(r.getAttribute("data-r"), parseFloat(r.value)); }); });
    app.querySelectorAll("[data-n]").forEach(function (r) { r.addEventListener("change", function () { setW(r.getAttribute("data-n"), parseFloat(r.value)); }); });
    app.querySelectorAll("[data-prof]").forEach(function (b) { b.addEventListener("click", function () { bldReset(b.getAttribute("data-prof"), true); viewBuild(); }); });
    document.getElementById("bname").addEventListener("input", function (e) { bld.name = e.target.value.slice(0, 80); });
    document.getElementById("bamt").addEventListener("input", function (e) { var a = parseNum(e.target.value); bld.amount = a !== null && a > 0 ? a : null; drawTotals(); });
    document.getElementById("breset").addEventListener("click", function () { bldReset(bld.profile, true); bld.step = 2; viewBuild(); });
    document.getElementById("bnorm").addEventListener("click", function () {
      var t = total(); if (!t) return;
      var keys = BUCKETS.map(function (b) { return b.k; }), sum = 0, big = keys[0];
      keys.forEach(function (k) { bld.w[k] = Math.round(bld.w[k] / t * 100); sum += bld.w[k]; if (bld.w[k] > bld.w[big]) big = k; });
      bld.w[big] += 100 - sum; drawAll();
    });
    document.getElementById("bmail").addEventListener("click", function () { var nm = document.getElementById("bname"), am = document.getElementById("bamt"); mailModal(pfMail(nm && nm.value || bld.name, am && am.value ? +am.value : 0, bldLines(), "Perfil: " + BPROF[bld.profile].n.toLowerCase() + ".")); });
    document.getElementById("bpdf").addEventListener("click", function () { var nm = document.getElementById("bname"), am = document.getElementById("bamt"); deckPortfolio(nm && nm.value || bld.name || "Cartera", BPROF[bld.profile].n, am && am.value ? +am.value : 0, bldLines()); });
    document.getElementById("bsave").addEventListener("click", function () {
      var lines = bldLines();
      if (!lines.length) return;
      var c = cleanPf({ name: bld.name || ("Cartera " + BPROF[bld.profile].n.toLowerCase()), amount: bld.amount, lines: lines });
      PF.push(c); savePf(); location.hash = "#/cartera/" + encodeURIComponent(c.id);
    });
    drawAll();
    // un paso cada vez; se puede saltar a cualquiera desde la barra de arriba
    function step(n, go) {
      bld.step = Math.max(1, Math.min(3, n));
      app.querySelectorAll(".wz").forEach(function (x) { x.hidden = +x.getAttribute("data-s") !== bld.step; });
      app.querySelectorAll("[data-wz]").forEach(function (x) { var k = +x.getAttribute("data-wz"); x.className = k === bld.step ? "on" : k < bld.step ? "ok" : ""; if (k === bld.step) x.setAttribute("aria-current", "step"); else x.removeAttribute("aria-current"); });
      document.getElementById("wzb").hidden = bld.step === 1;
      var s = document.getElementById("wzs"); s.hidden = bld.step === 3; if (bld.step < 3) s.textContent = "Siguiente: " + WZ[bld.step].toLowerCase();
      document.getElementById("bleft").hidden = bld.step < 2;
      window.dispatchEvent(new Event("resize"));
      if (go) { window.scrollTo(0, 0); var t = app.querySelector(".wz:not([hidden]) .wzt"); if (t) t.focus({ preventScroll: true }); }
    }
    (function () { var P = BPROF[bld.profile], rv = RVB.reduce(function (a, k) { return a + (P.w[k] || 0); }, 0); document.getElementById("wzd").textContent = P.d || ""; })();
    app.querySelectorAll("[data-wz]").forEach(function (x) { x.addEventListener("click", function () { step(+x.getAttribute("data-wz"), true); }); });
    document.getElementById("wzb").addEventListener("click", function () { step(bld.step - 1, true); });
    document.getElementById("wzs").addEventListener("click", function () { step(bld.step + 1, true); });
    step(bld.step || 1);
  }

  // ---------- gestión de carteras (análisis de la cartera actual del cliente) ----------
  var gc = { name: "", profile: "moderado", lines: [] };
  function bname(k) { var b = BUCKETS.filter(function (b) { return b.k === k; })[0]; return b ? b.n : "RF corporativa y flexible"; }
  function sumOf(o) { return Object.keys(o).reduce(function (a, k) { return a + o[k]; }, 0); }
  function gcTotal() { return gc.lines.reduce(function (a, l) { return a + gcEff(l); }, 0); }
  function gcLines() {
    var t = gcTotal();
    return gc.lines.map(function (l) {
      var f = l.id ? byId(l.id) : null, amt = gcEff(l), nav = f ? navOf(f) : null;
      // clase en otra divisa: precio en euros implícito en el importe y las participaciones introducidas
      if (f && !nav && l.part > 0 && amt > 0) nav = amt / l.part;
      return { id: f ? f.id : null, name: f ? f.n : l.name, bucket: f ? bucketOf(f) : l.bucket, amt: amt, nav: nav, units: f ? (l.part > 0 ? l.part : (nav && amt > 0 ? amt / nav : null)) : null, w: t && amt > 0 ? amt / t * 100 : 0 };
    }).filter(function (l) { return l.w > 0; });
  }
  function altFor(f, taken) {
    return FUNDS.filter(function (g) { return g.id !== f.id && !g.idx && g.c === f.c && taken.indexOf(g.id) === -1; })
      .sort(function (a, b) { return rankScore(b) - rankScore(a); })[0] || null;
  }
  function topCand(k, taken) {
    return candidates(k).filter(function (g) { return taken.indexOf(g.id) === -1; })[0] || null;
  }
  function posInCat(f) {
    var cat = FUNDS.filter(function (g) { return g.c === f.c; }).sort(function (a, b) { return rankScore(b) - rankScore(a); });
    return [cat.map(function (g) { return g.id; }).indexOf(f.id) + 1, cat.length];
  }
  function gcInfo(L) {
    var taken = L.map(function (l) { return l.id; }).filter(Boolean);
    return L.map(function (l) {
      var f = l.id ? byId(l.id) : null, o = { l: l, f: f, k: l.bucket, v: "Mantener", why: "", alt: null };
      if (!f) {
        o.v = "Sustituir"; o.why = "No está en la web, sin datos para analizarlo";
        o.alt = topCand(l.bucket, taken);
      } else {
        var alt = altFor(f, taken), better = alt && rankScore(alt) > rankScore(f) + 0.3;
        if (f.idx) { o.v = "Sustituir"; o.why = "Fondo indexado"; o.alt = alt || topCand(o.k, taken); }
        else if (better) { o.v = "Sustituir"; o.why = "En su categoría hay un fondo con mejor score"; o.alt = alt; }
        else if ((f.stars && f.stars <= 2) || (isNum(f.sharpe[1]) && f.sharpe[1] < 0)) { o.v = "Revisar"; o.why = f.stars && f.stars <= 2 ? "Rating Morningstar bajo" : "Sharpe a 3 años negativo"; }
        else o.why = "Buena posición dentro de su categoría";
      }
      if (o.alt) taken.push(o.alt.id);
      return o;
    });
  }
  function gcTargets(cur, r) {
    var t = {};
    BUCKETS.forEach(function (b) { t[b.k] = Math.min(r[b.k][1], Math.max(r[b.k][0], cur[b.k] || 0)); });
    for (var i = 0; i < 30; i++) {
      var d = 100 - sumOf(t);
      if (Math.abs(d) < 0.01) break;
      var room = {}, tr = 0, pass;
      for (pass = 0; pass < 2 && tr <= 0; pass++) {
        tr = 0;
        BUCKETS.forEach(function (b) {
          var el = pass === 1 || (cur[b.k] || 0) > 0 || r[b.k][0] > 0;
          room[b.k] = el ? (d > 0 ? r[b.k][1] - t[b.k] : t[b.k] - r[b.k][0]) : 0; tr += room[b.k];
        });
      }
      if (tr <= 0) break;
      BUCKETS.forEach(function (b) { t[b.k] += (d > 0 ? 1 : -1) * Math.min(room[b.k], Math.abs(d) * room[b.k] / tr); });
    }
    return t;
  }
  function gcPropose(info, pr, amount) {
    var lines = {}, order = [];
    function add(id, w, note) {
      if (!lines[id]) { lines[id] = { id: id, w: 0, notes: [] }; order.push(id); }
      lines[id].w += w; if (note) lines[id].notes.push(note);
    }
    info.forEach(function (o) {
      if (o.v === "Sustituir" && o.alt) add(o.alt.id, o.l.w, "Sustituye a " + o.l.name);
      else if (o.f) add(o.f.id, o.l.w, "");
    });
    var taken = order.slice(), cur = {};
    order.forEach(function (id) { var k = bucketOf(byId(id)); cur[k] = (cur[k] || 0) + lines[id].w; });
    var t = gcTargets(cur, pr.r), out = [];
    BUCKETS.forEach(function (b) {
      var ids = order.filter(function (id) { return bucketOf(byId(id)) === b.k; }), tw = t[b.k];
      if (!(tw > 0.05)) return;
      if (!ids.length) {
        var c = topCand(b.k, taken);
        if (c) { taken.push(c.id); out.push({ id: c.id, w: tw, notes: ["Nuevo: cubre " + b.n] }); }
        return;
      }
      var cw = ids.reduce(function (a, id) { return a + lines[id].w; }, 0);
      ids.forEach(function (id) { out.push({ id: id, w: lines[id].w / cw * tw, notes: lines[id].notes }); });
    });
    var mf = maxFunds(amount);
    while (mf && mf.n !== null && out.length > mf.n) {
      out.sort(function (a, b) { return a.w - b.w; });
      var s = out.filter(function (x) { return out.some(function (y) { return y !== x && bucketOf(byId(y.id)) === bucketOf(byId(x.id)); }); })[0];
      if (!s) break;
      var big = out.filter(function (y) { return y !== s && bucketOf(byId(y.id)) === bucketOf(byId(s.id)); }).sort(function (a, b) { return b.w - a.w; })[0];
      big.w += s.w; big.notes = big.notes.concat(["Absorbe a " + byId(s.id).n + " para respetar el máximo de fondos"]);
      out.splice(out.indexOf(s), 1);
    }
    var tot = out.reduce(function (a, x) { return a + x.w; }, 0);
    out.forEach(function (x) { x.w = Math.round(x.w / tot * 1000) / 10; });
    var diff = Math.round((100 - out.reduce(function (a, x) { return a + x.w; }, 0)) * 10) / 10;
    if (out.length) { out.sort(function (a, b) { return b.w - a.w; }); out[0].w = Math.round((out[0].w + diff) * 10) / 10; }
    return { lines: out, targets: t, cur: cur };
  }

  // ---------- correlaciones y comentario de gestión ----------
  function pearson(xs, ys) {
    var n = xs.length, mx = 0, my = 0, i;
    for (i = 0; i < n; i++) { mx += xs[i]; my += ys[i]; }
    mx /= n; my /= n;
    var sxy = 0, sxx = 0, syy = 0;
    for (i = 0; i < n; i++) { sxy += (xs[i] - mx) * (ys[i] - my); sxx += (xs[i] - mx) * (xs[i] - mx); syy += (ys[i] - my) * (ys[i] - my); }
    return sxx > 0 && syy > 0 ? sxy / Math.sqrt(sxx * syy) : null;
  }
  function estCorr(ka, kb) {
    var rv = function (k) { return RVB.indexOf(k) !== -1; };
    if (ka === kb) return ka === "corto" ? 0.8 : 0.85;
    if (rv(ka) && rv(kb)) return (ka === "sec" || kb === "sec" || ka === "em" || kb === "em") ? 0.7 : 0.85;
    if (ka === "alt" || kb === "alt") return 0.35;
    if (!rv(ka) && !rv(kb)) return (ka === "corto" || kb === "corto") ? 0.35 : (ka === "hy" || kb === "hy") ? 0.55 : 0.65;
    return (ka === "hy" || kb === "hy") ? 0.5 : 0.25;
  }
  function corrPair(a, b) {
    if (a.id && b.id) {
      var fa = byId(a.id), fb = byId(b.id), xs = [], ys = [];
      for (var y = Y0; y >= Y0 - 7; y--) {
        var x1 = annOf(fa, y), x2 = annOf(fb, y);
        if (x1 !== null && x2 !== null) { xs.push(x1); ys.push(x2); }
      }
      if (xs.length >= 5) { var r = pearson(xs, ys); if (r !== null) return { v: r, est: false, n: xs.length }; }
    }
    return { v: estCorr(a.bucket, b.bucket), est: true, n: 0 };
  }
  function heat(v) {
    return v >= 0 ? "rgba(133,26,46," + (Math.max(0, v) * 0.5).toFixed(2) + ")" : "rgba(30,122,74," + (Math.min(1, -v) * 0.5).toFixed(2) + ")";
  }
  function gcCorr(L) {
    var n = L.length, M = [], high = [], i, j;
    for (i = 0; i < n; i++) { M.push([]); for (j = 0; j < n; j++) M[i].push(i === j ? { v: 1, est: false, n: 0 } : (j < i ? M[j][i] : corrPair(L[i], L[j]))); }
    var avg = L.map(function (l, i) {
      var s = 0, c = 0;
      for (j = 0; j < n; j++) if (j !== i) { s += M[i][j].v * L[j].w; c += L[j].w; }
      return c ? s / c : null;
    });
    var wavg = 0, wsum = 0;
    for (i = 0; i < n; i++) if (avg[i] !== null) { wavg += avg[i] * L[i].w; wsum += L[i].w; }
    wavg = wsum ? wavg / wsum : null;
    for (i = 0; i < n; i++) for (j = i + 1; j < n; j++) if (M[i][j].v >= 0.85) high.push([L[i].name, L[j].name, M[i][j].v, M[i][j].est]);
    var anyEst = false;
    var html = '<section class="block corr" style="margin-top:22px"><h3>Correlaciones entre los fondos de la cartera</h3>';
    if (n < 2) return { html: html + '<p class="muted">Hacen falta al menos dos fondos.</p></section>', high: [], avg: null };
    html += '<div class="table-wrap"><table><thead><tr><th scope="col">Fondo</th>' + L.map(function (l, k) { return '<th scope="col" title="' + esc(l.name) + '">' + (k + 1) + "</th>"; }).join("") + '<th scope="col">Media</th></tr></thead><tbody>' +
      L.map(function (l, r) {
        return '<tr><td class="fund"><b>' + (r + 1) + ". " + esc(l.name) + "</b></td>" + M[r].map(function (c, k) {
          if (c.est) anyEst = true;
          return '<td class="cc' + (c.est ? " est" : "") + '" style="background:' + (r === k ? "transparent" : heat(c.v)) + '" title="' + (r === k ? "" : c.est ? "Estimada por tipo de fondo" : "Calculada con " + c.n + " rentabilidades anuales") + '">' + (r === k ? "1,00" : (c.est ? "~" : "") + nf(c.v, 2)) + "</td>";
        }).join("") + '<td class="cc"><b>' + (avg[r] === null ? "–" : nf(avg[r], 2)) + "</b></td></tr>";
      }).join("") + "</tbody></table></div>" +
      '<p class="note">Correlación de Pearson calculada con las rentabilidades anuales de los últimos años (como máximo 8 datos, así que es orientativa). Cuando dos fondos no tienen al menos 5 años en común, el valor lleva el signo ~ y es una estimación según el tipo de fondo, no una medición. Una correlación alta (rojo) indica que los fondos se mueven parecido y diversifican poco entre sí; las bajas o negativas (verde) diversifican más.' + (wavg !== null ? " Correlación media ponderada de la cartera: <b>" + nf(wavg, 2) + "</b>." : "") + "</p>";
    if (high.length) html += '<p class="label" style="margin-top:14px">Pares muy correlacionados (0,85 o más)</p><ul class="checks">' + high.map(function (x) { return '<li class="warn"><i></i><span>' + esc(x[0]) + " y " + esc(x[1]) + ": " + (x[3] ? "~" : "") + nf(x[2], 2) + ". Aportan poca diversificación entre sí.</span></li>"; }).join("") + "</ul>";
    return { html: html + "</section>", high: high, avg: wavg };
  }

  function numOf(s) { var v = parseFloat(String(s == null ? "" : s).replace(/,/g, "")); return isFinite(v) ? v : null; }
  function yearsSince(d) {
    var m = /(\d+)\/(\d+)\/(\d+)/.exec(String(d || ""));
    return m ? (new Date() - new Date(+m[3], +m[2] - 1, +m[1])) / 31557600000 : null;
  }
  function fundComment(f) {
    var s = [], yrs = yearsSince(f.cre), aum = numOf(f.aumc), ps = posInCat(f);
    if (isNum(yrs)) s.push(yrs < 3 ? "Fondo joven (" + nf(yrs, 1) + " años de historia): sus ratios a varios años aún no son fiables." : "Cuenta con " + nf(yrs, 0) + " años de historia.");
    var mm = /USD$/.test(f.aumc) ? " M USD" : " M€";
    if (isNum(aum)) s.push(aum < 50 ? "El patrimonio de la clase es pequeño (" + nf(aum, 0) + mm + "), lo que puede afectar a la liquidez y a la continuidad." : aum > 1500 ? "Tiene un patrimonio de la clase muy grande (" + nf(aum, 0) + mm + "), lo que da estabilidad pero puede limitar la agilidad." : "Patrimonio de la clase de " + nf(aum, 0) + mm + ".");
    if (f.t === "rv") {
      if (isNum(f.top10)) s.push(f.top10 > 45 ? "Cartera concentrada: las 10 mayores posiciones pesan el " + nf(f.top10, 0) + "%" + (isNum(f.nEq) ? " en " + nf(f.nEq, 0) + " valores." : ".") : "Cartera diversificada: las 10 mayores posiciones suman el " + nf(f.top10, 0) + "%" + (isNum(f.nEq) ? " en " + nf(f.nEq, 0) + " valores." : "."));
      if (f.reg && f.reg[1] > 55) s.push("Sesgo geográfico a " + f.reg[0] + " (" + nf(f.reg[1], 0) + "%).");
      if (f.sec && f.sec[1] > 30) s.push("Sesgo sectorial a " + f.sec[0].toLowerCase() + " (" + nf(f.sec[1], 0) + "%).");
      if (f.cap && isNum(f.cap[2]) && f.cap[2] + (f.cap[3] || 0) + (f.cap[4] || 0) > 40) s.push("Peso relevante en medianas y pequeñas compañías, con más riesgo y menos liquidez.");
    } else {
      if (isNum(f.dur)) s.push("Duración de " + nf(f.dur, 2) + " años" + (f.dur >= 5 ? ", sensible a los tipos de interés." : f.dur <= 2 ? ", poco sensible a los tipos." : "."));
      if (f.cal) s.push(/^(AAA|AA|A|BBB)$/.test(f.cal) ? "Calidad crediticia media " + f.cal + " (grado de inversión)." : "Calidad crediticia media " + f.cal + ", por debajo de grado de inversión: asume más riesgo de crédito.");
    }
    if (isNum(f.alpha)) s.push(f.alpha >= 2 ? "Gestión que ha aportado valor: alpha de " + nf(f.alpha, 1) + "% sobre su índice a 3 años." : f.alpha <= -1 ? "Ha restado valor frente a su índice a 3 años (alpha de " + nf(f.alpha, 1) + "%)." : "Rinde en línea con su índice a 3 años (alpha de " + nf(f.alpha, 1) + "%).");
    if (isNum(f.r2)) s.push(f.r2 >= 95 ? "Replica casi mecánicamente a su índice (R² de " + nf(f.r2, 0) + "), con poca gestión activa." : f.r2 < 75 ? "Se aparta bastante de su índice (R² de " + nf(f.r2, 0) + "), lo que indica gestión activa y diferenciada." : "");
    if (isNum(f.sharpe[1])) s.push(f.sharpe[1] >= 1 ? "Buena relación rentabilidad riesgo a 3 años (Sharpe " + dec(f.sharpe[1]) + ")." : f.sharpe[1] < 0.3 ? "Relación rentabilidad riesgo débil a 3 años (Sharpe " + dec(f.sharpe[1]) + ")." : "Relación rentabilidad riesgo aceptable a 3 años (Sharpe " + dec(f.sharpe[1]) + ").");
    if (isNum(f.dd && f.dd[4])) s.push("Caída máxima histórica de " + pct(f.dd[4], false, 1) + (isNum(f.pos && f.pos[0]) ? " y " + nf(f.pos[0], 0) + "% de meses positivos en el último año." : "."));
    if (isNum(f.skew && f.skew[0]) && f.skew[0] < -1) s.push("Distribución con colas negativas marcadas: los meses malos pueden ser peores de lo que sugiere la volatilidad.");
    s.push("Ocupa el puesto " + ps[0] + " de " + ps[1] + " en su categoría por score" + (f.stars ? " y tiene " + f.stars + " estrellas." : "."));
    return s.filter(Boolean).join(" ");
  }
  function gcComments(info) {
    var h = '<section class="block" style="margin-top:22px"><h3>Comentario sobre la gestión de cada fondo</h3>';
    info.forEach(function (o) {
      var f = o.f;
      h += '<div class="fcm"><p class="fcm-h"><b>' + esc(o.l.name) + "</b>" + (f ? " · " + esc(f.g) : "") + "</p>";
      if (!f) { h += '<p class="muted">Fondo fuera de la web: no hay datos para valorar su gestión.</p></div>'; return; }
      h += "<p>" + esc(fundComment(f)) + "</p>";
      var cm = (window.COMMENTS && window.COMMENTS[f.id]) || [];
      if (cm.length) h += '<p class="fcm-g"><b>Último comentario de la gestora (' + esc(cm[0].d || "") + "):</b> " + esc(cm[0].t || "") + "</p>";
      h += "</div>";
    });
    return h + '<p class="note">Valoración automática a partir de los datos de cada fondo. No recoge la opinión de la gestora salvo que se haya cargado en la ficha del fondo, ni sustituye el análisis del equipo gestor.</p></section>';
  }

  // ---------- traspasos, pruebas de estrés y referencia ----------
  // valor liquidativo en euros; en clases en otra divisa no hay precio en euros
  function navOf(f) { var m = /^EUR\s*([\d.,]+)/.exec(String(f.nav || "")); return m ? numOf(m[1]) : null; }
  function gcEff(l) {
    var f = l.id ? byId(l.id) : null, nav = f ? navOf(f) : null;
    return f && nav && l.part > 0 ? l.part * nav : (l.amt > 0 ? l.amt : 0);
  }
  function gcTransfers(L, prop, tot) {
    var tgt = {}, curById = {}, sells = [], buys = [], rows = [];
    prop.lines.forEach(function (x) { tgt[x.id] = tot * x.w / 100; });
    L.forEach(function (l) { if (l.id) curById[l.id] = l.amt; });
    L.forEach(function (l) {
      var target = l.id && tgt[l.id] ? tgt[l.id] : 0, diff = l.amt - target;
      if (diff > 1) sells.push({ name: l.name, nav: l.nav, units: l.units, amt: diff, left: diff, all: target === 0 });
    });
    prop.lines.forEach(function (x) { var need = tgt[x.id] - (curById[x.id] || 0); if (need > 1) buys.push({ name: byId(x.id).n, need: need, left: need }); });
    var ts = sells.reduce(function (s, x) { return s + x.amt; }, 0), tb = buys.reduce(function (s, x) { return s + x.need; }, 0);
    if (tb > 0 && ts > 0) buys.forEach(function (b) { b.left = b.need * ts / tb; });
    sells.sort(function (a, b) { return b.amt - a.amt; }); buys.sort(function (a, b) { return b.left - a.left; });
    sells.forEach(function (s) {
      var ul = s.all ? s.units : (s.nav ? s.amt / s.nav : null), j = 0, first = rows.length;
      if (ul !== null && ul !== undefined) ul = Math.round(ul * 10000) / 10000; else ul = null;
      while (s.left > 1 && j < buys.length) {
        var b = buys[j];
        if (b.left <= 1) { j++; continue; }
        var take = Math.min(s.left, b.left), last = s.left - take <= 1, u = null;
        if (ul !== null) { u = last ? ul : Math.round(take / s.nav * 100) / 100; ul = Math.round((ul - u) * 10000) / 10000; }
        rows.push({ from: s.name, units: u, amt: take, to: b.name, kind: s.all ? (last ? (rows.length === first ? "Total" : "Total (resto)") : "Parcial") : "Parcial" });
        b.left -= take; s.left -= take;
      }
    });
    return rows;
  }
  function gcTransfersHtml(L, prop, tot) {
    var rows = gcTransfers(L, prop, tot), moved = rows.reduce(function (s, r) { return s + r.amt; }, 0);
    var h = '<h2 class="gh">5. Traspasos necesarios</h2><section class="block">';
    if (!rows.length) return h + '<p>La cartera actual ya coincide con la propuesta: no hacen falta traspasos.</p></section>';
    h += '<div class="table-wrap"><table class="trtab"><thead><tr><th scope="col">Nº</th><th scope="col">Traspasar desde</th><th scope="col">Participaciones</th><th scope="col">Importe aprox.</th><th scope="col">Hacia</th><th scope="col">Tipo</th></tr></thead><tbody>' +
      rows.map(function (r, i) { return "<tr><td>" + (i + 1) + '</td><td class="fund"><b>' + esc(r.from) + '</b></td><td class="num">' + (r.units === null ? "n.d." : nf(r.units, r.units % 1 ? 2 : 0)) + '</td><td class="num">' + nf(r.amt, 0) + ' €</td><td class="fund"><b>' + esc(r.to) + "</b></td><td>" + r.kind + "</td></tr>"; }).join("") +
      '</tbody><tfoot><tr><td></td><td><b>Total movido</b></td><td></td><td class="num">' + nf(moved, 0) + " €</td><td>" + nf(tot ? moved / tot * 100 : 0, 0) + "% de la cartera</td><td></td></tr></tfoot></table></div>" +
      '<p class="note">Los traspasos se indican por participaciones, y por la totalidad de las participaciones cuando se sale del fondo, para que las operaciones cuadren. Los importes son aproximados al último valor liquidativo disponible; la ejecución se hace al valor liquidativo del día de la operación, así que conviene recalcular el día antes. Pendiente de revisar con el cliente: si cada traspaso mantiene el diferimiento fiscal (sobre todo en fondos extranjeros), comisiones de reembolso, importes mínimos y plusvalías latentes. "n.d." indica que falta el valor liquidativo o las participaciones del fondo.</p></section>';
    return h;
  }

  function refAvg(pr, get) {
    var s = 0, c = 0;
    BUCKETS.forEach(function (b) {
      var w = pr.w[b.k]; if (!w) return;
      var v = FUNDS.filter(function (f) { return !f.idx && bucketOf(f) === b.k; }).map(get).filter(isNum);
      if (v.length) { s += w * v.reduce(function (a, x) { return a + x; }, 0) / v.length; c += w; }
    });
    return c ? s / c : null;
  }
  var SCEN = [
    { k: "bolsa", n: "Caída de las bolsas", d: "Renta variable −20%, high yield −6%, renta fija corporativa −2%", s: { rv: -20, hy: -6, corp: -2, corto: 0 } },
    { k: "credito", n: "Crisis de crédito", d: "Renta variable −15%, high yield −10%, corporativa −5%, corto plazo −1%", s: { rv: -15, hy: -10, corp: -5, corto: -1 } },
    { k: "tipos", n: "Subida de tipos de 1 punto", d: "Renta fija: pérdida igual a su duración por 1%; renta variable −3%", s: {} },
    { k: "rally", n: "Rally bursátil", d: "Renta variable +15%, high yield +4%, corporativa +1%, corto plazo +0,3%", s: { rv: 15, hy: 4, corp: 1, corto: 0.3 } }
  ];
  function shockOf(l, sc) {
    var f = l.id ? byId(l.id) : null, k = l.bucket, isRv = RVB.indexOf(k) !== -1;
    if (sc.k === "tipos") { if (isRv) return -3; if (k === "alt") return -2; return -(f && isNum(f.dur) ? f.dur : (k === "corto" ? 1 : 3)); }
    var t = isRv ? "rv" : k; return sc.s[t] !== undefined ? sc.s[t] : 0;
  }
  function scenImpact(lines, sc) { return lines.reduce(function (s, l) { return s + l.w * shockOf(l, sc) / 100; }, 0); }
  function portYear(lines, y) {
    var s = 0, c = 0, tw = 0;
    lines.forEach(function (l) { tw += l.w; var f = l.id ? byId(l.id) : null, r = f ? annOf(f, y) : null; if (r !== null) { s += l.w * r; c += l.w; } });
    return tw && c / tw >= 0.8 ? s / c : null;
  }
  function gcStressHtml(L, prop, tot, pr) {
    var PL = prop.lines.map(function (x) { return { id: x.id, w: x.w, bucket: bucketOf(byId(x.id)) }; });
    var h = '<h2 class="gh">6. Pruebas de estrés y comparación con la referencia</h2><div class="grid2"><section class="block"><h3>Rentabilidad por año</h3><div class="table-wrap"><table><thead><tr><th scope="col">Año</th><th scope="col">Actual</th><th scope="col">Propuesta</th><th scope="col">Referencia</th></tr></thead><tbody>';
    YEARS.slice().reverse().forEach(function (y) {
      var a = portYear(L, y), b = portYear(PL, y), r = refAvg(pr, function (f) { return annOf(f, y); });
      if (a === null && b === null) return;
      h += "<tr><td>" + esc(yearLabel(y)) + "</td><td>" + (a === null ? "–" : ret(a)) + "</td><td>" + (b === null ? "–" : "<b>" + ret(b) + "</b>") + "</td><td>" + (r === null ? "–" : ret(r)) + "</td></tr>";
    });
    h += '</tbody></table></div><p class="note">Con las rentabilidades anuales de cada fondo y los pesos actuales o propuestos de hoy (no son rentabilidades reales de la cartera, que habría cambiado de pesos). Solo se muestran los años con datos para al menos el 80% del peso.</p></section>';
    var k = function (lines, get) { return wAvg({ lines: lines }, get).v; };
    var cmp = [["Rentabilidad del año", function (f) { return f.ret.ytd; }, 1], ["Rentabilidad 1 año", function (f) { return f.ret.y1; }, 1], ["Rentabilidad 3 años", function (f) { return f.ret.y3; }, 1], ["Volatilidad 1 año", function (f) { return f.vol[0]; }, 0], ["Sharpe 1 año", function (f) { return f.sharpe[0]; }, 2], ["Caída máxima (aprox., prudente)", function (f) { return f.dd[4]; }, 0]];
    h += '<section class="block"><h3>Frente a la cartera de referencia del perfil ' + pr.n.toLowerCase() + '</h3><div class="table-wrap"><table><thead><tr><th scope="col"></th><th scope="col">Actual</th><th scope="col">Propuesta</th><th scope="col">Referencia</th></tr></thead><tbody>' +
      cmp.map(function (c) {
        var fmt = function (v) { return v === null ? "–" : c[2] === 1 ? ret(v) : c[2] === 2 ? dec(v) : pct(v, false, 1); };
        return "<tr><td>" + c[0] + "</td><td>" + fmt(k(L, c[1])) + "</td><td><b>" + fmt(k(PL, c[1])) + "</b></td><td>" + fmt(refAvg(pr, c[1])) + "</td></tr>";
      }).join("") + '</tbody></table></div><p class="note">La referencia es el reparto central del perfil aplicado a la media de los fondos no indexados de cada categoría de inversión de tu universo. No es un índice de mercado. La caída máxima ponderada es una cota prudente: la de la cartera real suele ser menor.</p></section></div>';
    h += '<section class="block" style="margin-top:22px"><h3>Escenarios de estrés ilustrativos</h3><div class="table-wrap"><table><thead><tr><th scope="col">Escenario</th><th scope="col">Actual</th><th scope="col">Propuesta</th></tr></thead><tbody>' +
      SCEN.map(function (sc) {
        var a = scenImpact(L, sc), b = scenImpact(PL, sc);
        var f2 = function (v) { return ret(v) + (tot ? ' <small>' + (v >= 0 ? "+" : "−") + nf(Math.abs(tot * v / 100), 0) + " €</small>" : ""); };
        return '<tr><td class="fund"><b>' + sc.n + "</b><small>" + esc(sc.d) + "</small></td><td>" + f2(a) + "</td><td><b>" + f2(b) + "</b></td></tr>";
      }).join("") + '</tbody></table></div><p class="note">Los escenarios son ilustrativos y parten de supuestos propios, por categoría de inversión y, en renta fija, por la duración de cada fondo. No son previsiones ni tienen en cuenta correlaciones ni gestión activa.</p></section>';
    return h;
  }

  function gcAnalyze() {
    var L = gcLines(), tot = gcTotal(), pr = BPROF[gc.profile], p = { lines: L };
    if (!L.length) return '<p class="muted" style="margin-top:22px">Añade los fondos de la cartera actual con su importe para ver el análisis.</p>';
    var n = L.length, info = gcInfo(L), prop = gcPropose(info, pr, tot);
    function kp(lines) {
      var q = { lines: lines }, g = function (fn) { return wAvg(q, fn).v; };
      return { y: g(function (f) { return f.ret.ytd; }), y1: g(function (f) { return f.ret.y1; }), y3: g(function (f) { return f.ret.y3; }), v: g(function (f) { return f.vol[0]; }), s: g(function (f) { return f.sharpe[0]; }), sc: g(function (f) { return f.score && f.score[3]; }) };
    }
    var a = kp(L), b = kp(prop.lines), cov = wAvg(p, function (f) { return f.ret.ytd; }).cov;
    var bw = {}; L.forEach(function (l) { bw[l.bucket] = (bw[l.bucket] || 0) + l.w; });
    var rvw = RVB.reduce(function (s, k) { return s + (bw[k] || 0); }, 0);
    var pw = L.map(function (l) { return l.w / 100; }), hhi = pw.reduce(function (s, x) { return s + x * x; }, 0), eff = 1 / hhi;
    var gw = {}; L.forEach(function (l) { var f = l.id ? byId(l.id) : null; if (f) gw[f.g] = (gw[f.g] || 0) + l.w; });
    var gtop = Object.keys(gw).sort(function (x, y) { return gw[y] - gw[x]; })[0];
    var sorted = L.slice().sort(function (x, y) { return y.w - x.w; }), top3 = sorted.slice(0, 3).reduce(function (s, l) { return s + l.w; }, 0);
    var noData = L.filter(function (l) { return !l.id; }), idxs = info.filter(function (o) { return o.f && o.f.idx; });
    var mf = maxFunds(tot), implied = rvw < 30 ? "conservador" : rvw <= 60 ? "moderado" : "dinámico";
    var volCap = { conservadormas: 3, conservador: 6, moderado: 11, equilibrado: 14, dinamico: 18, agresivomas: 22 }[gc.profile];

    var h = '<div class="kpis" style="margin-top:26px;grid-template-columns:repeat(auto-fit,minmax(170px,1fr))">' + kpi("Importe total", nf(tot, 0) + " €", true) + kpi("Rentabilidad del año", ret(a.y), true) + kpi("Rentabilidad 1 año", ret(a.y1)) + kpi("Volatilidad 1 año", pct(a.v, false, 1)) + kpi("Sharpe 1 año", dec(a.s)) + "</div>" +
      '<p class="note">Medias ponderadas con datos de los fondos' + (cov < 0.999 ? " (" + nf(cov * 100, 0) + "% del importe tiene datos)" : "") + ". La volatilidad y el Sharpe se estiman con las correlaciones entre fondos. Rentabilidad pasada, no garantiza resultados futuros.</p>";

    // por categoría de inversión
    h += '<h2 class="gh">1. Análisis cuantitativo</h2><div class="grid2"><section class="block"><h3>Reparto frente a la horquilla del perfil ' + pr.n.toLowerCase() + "</h3><div class=\"table-wrap\"><table><thead><tr><th scope=\"col\">Categoría</th><th scope=\"col\">Actual</th><th scope=\"col\">Horquilla</th><th scope=\"col\">Estado</th></tr></thead><tbody>" +
      BUCKETS.map(function (bk) {
        var w = bw[bk.k] || 0, r = pr.r[bk.k], st = w < r[0] - 0.05 ? ["Por debajo", "out"] : w > r[1] + 0.05 ? ["Por encima", "out"] : ["Dentro", "in"];
        return "<tr><td>" + esc(bk.n) + '</td><td class="num">' + nf(w, 1) + '%</td><td class="num">' + r[0] + " a " + r[1] + '%</td><td><span class="bst ' + st[1] + '">' + st[0] + "</span></td></tr>";
      }).join("") + "</tbody></table></div></section>";
    var mix = mixAll(p), labels = MIXL, colors = ["#851a2e", "#3b3b3b", "#b9b9b9", "#f0c9b0", "#ececef"];
    var posm = mix.reduce(function (s, x) { return s + (isNum(x) && x > 0 ? x : 0); }, 0) || 1;
    h += '<section class="block"><h3>Composición real de la cartera</h3><div class="stack">' + mix.map(function (x, i) { return isNum(x) && x > 0 ? '<i style="width:' + (x / posm * 100).toFixed(2) + "%;background:" + colors[i] + '"></i>' : ""; }).join("") +
      '</div><div class="keys">' + mix.map(function (x, i) { return isNum(x) && Math.abs(x) >= 0.05 ? '<span style="--c:' + colors[i] + '">' + labels[i] + " <b>" + pct(x, false, 1) + "</b></span>" : ""; }).join("") + "</div>" +
      '<dl class="facts" style="margin-top:16px">' + fact("Renta variable (categorías)", nf(rvw, 1) + "%") + fact("Número de fondos", String(n)) + fact("Fondos efectivos (concentración)", nf(eff, 1)) + fact("Mayor posición", esc(sorted[0].name) + " (" + nf(sorted[0].w, 1) + "%)") + fact("Tres mayores posiciones", nf(top3, 1) + "%") + (gtop ? fact("Gestora principal", esc(gtop) + " (" + nf(gw[gtop], 1) + "%)") : "") + "</dl></section></div>";

    // por fondo
    h += '<section class="block" style="margin-top:22px"><h3>Análisis por fondo</h3><div class="table-wrap"><table><thead><tr><th scope="col">Fondo</th><th scope="col">Peso</th><th scope="col">Año</th><th scope="col">1 año</th><th scope="col">3 años</th><th scope="col">Vol. 1 a.</th><th scope="col">Sharpe 1 a.</th><th scope="col">Rating</th><th scope="col">Puesto en su categoría</th><th scope="col">Valoración</th></tr></thead><tbody>' +
      info.map(function (o) {
        var f = o.f, cls2 = o.v === "Mantener" ? "keep" : o.v === "Revisar" ? "rev" : "sub", ps = f ? posInCat(f) : null;
        return '<tr><td class="fund"><b>' + esc(o.l.name) + (f && f.idx ? '<span class="tag">Indexado</span>' : "") + "</b><small>" + (f ? esc(f.g) + " · " + esc(f.c) : "Fuera de la web · " + esc(bname(o.k))) + '</small></td><td class="num">' + nf(o.l.w, 1) + "%</td>" +
          (f ? "<td>" + ret(f.ret.ytd) + "</td><td>" + ret(f.ret.y1) + "</td><td>" + ret(f.ret.y3) + '</td><td class="num">' + pct(f.vol[0], false, 1) + '</td><td class="num">' + dec(f.sharpe[0]) + "</td><td>" + (f.stars ? stars(f.stars) : "–") + '</td><td class="num">' + ps[0] + " de " + ps[1] + "</td>" : '<td colspan="7" class="muted">Sin datos</td>') +
          '<td><span class="vd ' + cls2 + '">' + o.v + "</span><small>" + esc(o.why) + "</small></td></tr>";
      }).join("") + "</tbody></table></div></section>";

    var cr = gcCorr(L);
    h += cr.html;
    // cualitativo
    var good = [], bad = [];
    var ok = BUCKETS.filter(function (bk) { var w = bw[bk.k] || 0, r = pr.r[bk.k]; return w >= r[0] - 0.05 && w <= r[1] + 0.05; }).length;
    (implied === gc.profile ? good : bad).push(implied === gc.profile ? "La proporción de renta variable (" + nf(rvw, 0) + "%) es coherente con un perfil " + pr.n.toLowerCase() + "." : "La cartera tiene un " + nf(rvw, 0) + "% en renta variable, más propia de un perfil " + implied + " que del " + pr.n.toLowerCase() + " elegido.");
    (ok === BUCKETS.length ? good : bad).push(ok === BUCKETS.length ? "Todas las categorías de inversión están dentro de la horquilla del perfil." : ok + " de " + BUCKETS.length + " categorías están dentro de la horquilla del perfil; el resto está desajustado.");
    (eff >= n * 0.7 ? good : bad).push(eff >= n * 0.7 ? "El peso está bien repartido entre los fondos (equivalen a " + nf(eff, 1) + " fondos de igual peso)." : "El peso está concentrado: " + n + " fondos que equivalen a " + nf(eff, 1) + " de igual peso, y las tres mayores posiciones suman " + nf(top3, 0) + "%.");
    if (gtop && gw[gtop] > 40) bad.push("Dependencia alta de una gestora: " + gtop + " representa el " + nf(gw[gtop], 0) + "% de la cartera.");
    if (isNum(a.v)) (a.v <= volCap ? good : bad).push(a.v <= volCap ? "La volatilidad aproximada (" + pct(a.v, false, 1) + ") es razonable para el perfil." : "La volatilidad aproximada (" + pct(a.v, false, 1) + ") es alta para un perfil " + pr.n.toLowerCase() + ".");
    var good4 = info.filter(function (o) { return o.f && o.f.stars >= 4; }).reduce(function (s, o) { return s + o.l.w; }, 0);
    (good4 >= 60 ? good : bad).push("El " + nf(good4, 0) + "% del importe está en fondos con 4 o 5 estrellas Morningstar" + (good4 >= 60 ? "." : ", por debajo de lo deseable."));
    if (idxs.length) bad.push("Incluye fondos indexados (" + idxs.map(function (o) { return o.l.name; }).join(", ") + "), que no entran en la selección de fondos que haces con tus clientes.");
    if (noData.length) bad.push(noData.length + (noData.length === 1 ? " fondo no está" : " fondos no están") + " en la web, así que no se pueden medir.");
    if (mf && mf.n !== null && n > mf.n) bad.push("Tiene " + n + " fondos para " + nf(tot, 0) + " €, por encima del máximo de " + mf.n + ".");
    if (cr.high.length) bad.push("Hay " + cr.high.length + (cr.high.length === 1 ? " par" : " pares") + " de fondos muy correlacionados (0,85 o más), que diversifican poco entre sí.");
    h += '<h2 class="gh">2. Análisis cualitativo</h2><div class="grid2"><section class="block"><h3>Puntos fuertes</h3><ul class="checks">' + (good.length ? good.map(function (s) { return '<li class="ok"><i></i><span>' + esc(s) + "</span></li>"; }).join("") : '<li class="info"><i></i><span>No se han detectado puntos fuertes claros.</span></li>') +
      '</ul></section><section class="block"><h3>Puntos débiles</h3><ul class="checks">' + (bad.length ? bad.map(function (s) { return '<li class="warn"><i></i><span>' + esc(s) + "</span></li>"; }).join("") : '<li class="ok"><i></i><span>No se han detectado puntos débiles.</span></li>') + "</ul></section></div>" + gcComments(info);

    // mejoras
    var acts = [];
    info.forEach(function (o) {
      if (o.v === "Sustituir" && o.alt) {
        var al = o.alt, f = o.f;
        acts.push("Sustituir " + o.l.name + " por " + al.n + " (" + al.g + "). " + (f ? "Sharpe 1 año " + dec(f.sharpe[0]) + " frente a " + dec(al.sharpe[0]) + ", 1 año " + pct(f.ret.y1, true, 1) + " frente a " + pct(al.ret.y1, true, 1) + "." : "Es el fondo mejor puntuado de " + bname(o.k) + "."));
      } else if (o.v === "Sustituir") acts.push(o.l.name + ": " + o.why.toLowerCase() + " y no hay alternativa disponible en su categoría.");
      else if (o.v === "Revisar") acts.push("Revisar " + o.l.name + ": " + o.why.toLowerCase() + ".");
    });
    BUCKETS.forEach(function (bk) {
      var c = bw[bk.k] || 0, t2 = prop.targets[bk.k] || 0;
      if (Math.abs(t2 - c) >= 1) acts.push((t2 > c ? "Aumentar " : "Reducir ") + bk.n + " del " + nf(c, 0) + "% al " + nf(t2, 0) + "% (horquilla " + pr.r[bk.k][0] + " a " + pr.r[bk.k][1] + "%).");
    });
    if (mf && mf.n !== null && n > mf.n) acts.push("Reducir el número de fondos de " + n + " a " + mf.n + " como máximo.");
    h += '<h2 class="gh">3. Mejoras propuestas</h2><section class="block"><ol class="acts">' + (acts.length ? acts.map(function (s) { return "<li>" + esc(s) + "</li>"; }).join("") : "<li>La cartera está bien construida para el perfil; no se proponen cambios.</li>") + "</ol></section>";

    // cartera propuesta
    var pn = prop.lines.length, cmpRows = [["Rentabilidad del año", ret(a.y), ret(b.y)], ["Rentabilidad 1 año", ret(a.y1), ret(b.y1)], ["Rentabilidad 3 años", ret(a.y3), ret(b.y3)], ["Volatilidad 1 año", pct(a.v, false, 1), pct(b.v, false, 1)], ["Sharpe 1 año", dec(a.s), dec(b.s)], ["Número de fondos", String(n), String(pn)]];
    var gone = info.filter(function (o) { return o.v === "Sustituir" && o.alt; }).map(function (o) { return o.l.name; });
    h += '<h2 class="gh">4. Cartera propuesta</h2><div class="grid2"><section class="block"><h3>Composición propuesta</h3><div class="table-wrap"><table><thead><tr><th scope="col">Fondo</th><th scope="col">Peso</th><th scope="col">Importe</th></tr></thead><tbody>' +
      prop.lines.map(function (x) { var f = byId(x.id); return '<tr><td class="fund"><a href="#/fondo/' + encodeURIComponent(f.id) + '"><b>' + esc(f.n) + "</b></a><small>" + esc(f.g) + " · " + esc(bname(bucketOf(f))) + (x.notes.length ? " · " + esc(x.notes.join("; ")) : "") + '</small></td><td class="num">' + nf(x.w, 1) + '%</td><td class="num">' + (tot ? nf(tot * x.w / 100, 0) + " €" : "–") + "</td></tr>"; }).join("") +
      '</tbody></table></div></section><section class="block"><h3>Antes y después</h3><div class="table-wrap"><table><thead><tr><th scope="col"></th><th scope="col">Actual</th><th scope="col">Propuesta</th></tr></thead><tbody>' +
      cmpRows.map(function (r) { return "<tr><td>" + r[0] + "</td><td>" + r[1] + "</td><td><b>" + r[2] + "</b></td></tr>"; }).join("") + '</tbody></table></div><p class="note">Los cambios se hacen manteniendo el peso de cada categoría dentro de la horquilla del perfil y sustituyendo solo los fondos marcados. Para el traspaso, calcula las participaciones por fondo.</p></section></div>' +
      '<div class="row tools2"><button type="button" class="btn" id="gcsave">Guardar propuesta en mis carteras</button><button type="button" class="btn ghost" id="gcmail">Correo</button><button type="button" class="btn ghost" id="gcprint">Descargar informe en PDF</button></div>' +
      '<p class="note">Análisis automático y orientativo con datos de los fondos y reglas propias. Antes de proponer nada al cliente hay que revisar su idoneidad, su horizonte y su fiscalidad, y las plusvalías latentes que genere cada traspaso.</p>';
    h += gcTransfersHtml(L, prop, tot) + gcStressHtml(L, prop, tot, pr);
    gcLast = { prop: prop, tot: tot, acts: acts, cmp: cmpRows.map(function (r) { return [r[0], String(r[1]).replace(/<[^>]*>/g, ""), String(r[2]).replace(/<[^>]*>/g, "")]; }) };
    return h;
  }
  var gcLast = null;

  function viewGestion() {
    setTitle("Gestión de carteras");
    var h = '<div id="printhead" class="printhead"></div><div class="topbar"><a href="#/">← Inicio</a></div><h1>Gestión de carteras</h1>' +
      '<p class="sub">Introduce la cartera actual del cliente con el importe de cada fondo. La web hace un análisis cuantitativo y cualitativo y propone mejoras sobre los fondos del universo. Los datos de la cartera solo viven en este navegador mientras la página esté abierta y no se guardan en ningún sitio.</p>' +
      '<div class="bhead"><label class="fld"><span class="muted">Nombre de la cartera</span><input class="inp" id="gname" maxlength="80" placeholder="Por ejemplo, Cartera actual" value="' + esc(gc.name) + '"></label>' +
      '<div class="fld"><span class="muted">Perfil del cliente</span><div class="seg" role="group" aria-label="Perfil">' + Object.keys(BPROF).map(function (k) { return '<button type="button" data-gp="' + k + '" aria-pressed="' + (gc.profile === k) + '">' + BPROF[k].n + "</button>"; }).join("") + "</div></div></div>" +
      '<div class="search tight">' + icon() + '<input id="gq" type="search" autocomplete="off" placeholder="Añadir fondo de la cartera por nombre o ISIN" aria-label="Añadir fondo"></div><div class="results" id="gres"></div>' +
      '<details class="manual"><summary>El fondo no está en la web</summary><div class="row" style="margin-top:10px"><input class="inp grow" id="mname" placeholder="Nombre del fondo" maxlength="80"><select class="inp" id="mb">' + BUCKETS.map(function (b) { return '<option value="' + b.k + '">' + esc(b.n) + "</option>"; }).join("") + '</select><button type="button" class="btn ghost" id="madd">Añadir</button></div></details>' +
      '<div id="gtable"></div><div id="gout" class="gest"></div>';
    app.innerHTML = h + footer("rv");

    function drawTable() {
      var el = document.getElementById("gtable");
      if (!gc.lines.length) { el.innerHTML = ""; return; }
      el.innerHTML = '<div class="table-wrap" style="margin-top:14px"><table><thead><tr><th scope="col">Fondo</th><th scope="col">Participaciones</th><th scope="col">Importe (€)</th><th scope="col">Peso</th><th scope="col"><span class="sr">Quitar</span></th></tr></thead><tbody>' +
        gc.lines.map(function (l, i) {
          var f = l.id ? byId(l.id) : null;
          return '<tr><td class="fund"><b>' + esc(f ? f.n : l.name) + "</b><small>" + (f ? esc(f.g) + " · " + esc(f.c) : "Fuera de la web · " + esc(bname(l.bucket))) + '</small></td><td><input class="inp amt" type="number" min="0" step="0.01" value="' + (l.part || "") + '" data-part="' + i + '"' + (f && f.nav ? "" : " disabled") + ' aria-label="Participaciones de ' + esc(f ? f.n : l.name) + '" placeholder="' + (f && f.nav ? "opcional" : "n.d.") + '"></td><td><input class="inp amt" type="number" min="0" step="100" value="' + (gcEff(l) ? Math.round(gcEff(l) * 100) / 100 : "") + '" data-amt="' + i + '" aria-label="Importe de ' + esc(f ? f.n : l.name) + '"></td><td class="num" data-pw="' + i + '"></td><td><button type="button" class="x" data-rm="' + i + '" aria-label="Quitar">×</button></td></tr>';
        }).join("") + '</tbody><tfoot><tr><td><b>Total</b></td><td></td><td class="num" id="gtot"></td><td></td><td></td></tr></tfoot></table></div>';
      el.querySelectorAll("[data-amt]").forEach(function (inp) {
        inp.addEventListener("input", function () {
          var v = parseNum(inp.value), i = inp.getAttribute("data-amt"), l = gc.lines[+i];
          l.amt = v !== null && v > 0 ? v : 0; l.part = null;
          var pi = el.querySelector('[data-part="' + i + '"]'); if (pi) pi.value = "";
          drawOut();
        });
      });
      el.querySelectorAll("[data-part]").forEach(function (inp) {
        inp.addEventListener("input", function () {
          var v = parseNum(inp.value), i = inp.getAttribute("data-part"), l = gc.lines[+i];
          l.part = v !== null && v > 0 ? v : null;
          var pf = l.id ? byId(l.id) : null;
          if (l.part && pf && navOf(pf)) { l.amt = Math.round(gcEff(l) * 100) / 100; var ai = el.querySelector('[data-amt="' + i + '"]'); if (ai) ai.value = l.amt; }
          drawOut();
        });
      });
      el.querySelectorAll("[data-rm]").forEach(function (b) { b.addEventListener("click", function () { gc.lines.splice(+b.getAttribute("data-rm"), 1); drawTable(); drawOut(); }); });
    }
    function drawOut() {
      var t = gcTotal();
      document.querySelectorAll("[data-pw]").forEach(function (c) { var l = gc.lines[+c.getAttribute("data-pw")]; c.textContent = t && gcEff(l) > 0 ? nf(gcEff(l) / t * 100, 1) + "%" : "–"; });
      var tt = document.getElementById("gtot"); if (tt) tt.textContent = nf(t, 0) + " €";
      document.getElementById("gout").innerHTML = gc.lines.length ? gcAnalyze() : "";
      var ph = document.getElementById("printhead");
      if (ph) ph.innerHTML = "<h1>Informe de análisis de cartera</h1><p><b>" + esc(gc.name || "Cartera del cliente") + "</b> · Perfil " + esc(BPROF[gc.profile].n.toLowerCase()) + " · " + new Date().toLocaleDateString("es-ES", { day: "numeric", month: "long", year: "numeric" }) + " · Datos a " + esc(META.rv || META.rf || "") + "</p>";
      var pb2 = document.getElementById("gcprint");
      if (pb2) pb2.addEventListener("click", function () { window.print(); });
      var mb2 = document.getElementById("gcmail");
      if (mb2) mb2.addEventListener("click", function () {
        if (!gcLast) return;
        var ex = "Mejoras propuestas:\n" + (gcLast.acts.length ? gcLast.acts.map(function (a, i) { return (i + 1) + ". " + a; }).join("\n") : "La cartera está bien construida para el perfil; no se proponen cambios.") +
          "\n\nAntes y después (actual frente a propuesta):\n" + gcLast.cmp.map(function (r) { return "• " + r[0] + ": " + r[1] + " frente a " + r[2]; }).join("\n");
        var m = pfMail((gc.name || "Cartera del cliente") + " (propuesta de revisión)", gcLast.tot || 0, gcLast.prop.lines.map(function (x) { return { id: x.id, w: x.w }; }), "Perfil " + BPROF[gc.profile].n.toLowerCase() + ".\n\n" + ex);
        mailModal(m);
      });
      var sv = document.getElementById("gcsave");
      if (sv) sv.addEventListener("click", function () {
        var c = cleanPf({ name: (gc.name || "Cartera") + " (propuesta)", amount: gcLast.tot || null, lines: gcLast.prop.lines.map(function (x) { return { id: x.id, w: x.w }; }) });
        PF.push(c); savePf(); location.hash = "#/cartera/" + encodeURIComponent(c.id);
      });
    }
    document.getElementById("gname").addEventListener("input", function (e) { gc.name = e.target.value.slice(0, 80); });
    app.querySelectorAll("[data-gp]").forEach(function (b) { b.addEventListener("click", function () { gc.profile = b.getAttribute("data-gp"); app.querySelectorAll("[data-gp]").forEach(function (x) { x.setAttribute("aria-pressed", String(x === b)); }); drawOut(); }); });
    var gq = document.getElementById("gq");
    gq.addEventListener("input", function () {
      var v = gq.value.trim(), res = document.getElementById("gres");
      if (!v) { res.innerHTML = ""; return; }
      res.innerHTML = pickList(v, gc.lines.map(function (l) { return l.id; }).filter(Boolean), function (f) { return '<a href="#" data-add="' + esc(f.id) + '">' + esc(f.n) + "<small>" + esc(f.g) + " · " + esc(f.c) + "</small></a>"; });
      res.querySelectorAll("[data-add]").forEach(function (a) {
        a.addEventListener("click", function (e) { e.preventDefault(); gc.lines.push({ id: a.getAttribute("data-add"), amt: 0 }); gq.value = ""; res.innerHTML = ""; drawTable(); drawOut(); });
      });
    });
    document.getElementById("madd").addEventListener("click", function () {
      var nm = document.getElementById("mname").value.trim();
      if (!nm) return;
      gc.lines.push({ id: null, name: nm.slice(0, 80), bucket: document.getElementById("mb").value, amt: 0 });
      document.getElementById("mname").value = ""; drawTable(); drawOut();
    });
    drawTable(); drawOut();
  }

  // ---------- acciones (fichas de MarketSurge) ----------
  var ST = { q: "", sort: "n", dir: 1 };
  var STCOLS = [["comp", "Composite"], ["eps", "EPS"], ["rs", "RS"], ["smr", "SMR"], ["ad", "A/D"], ["peg", "PEG"]];
  // fichas completas (STOCKS) + las 100 mayores del S&P 500 con su gráfico semanal (STCHARTS); las que aún no tienen ficha salen solo con el gráfico
  var STMERGED = null;
  function stocks() {
    if (STMERGED) return STMERGED;
    var base = window.STOCKS || [], D = window.STCHARTS || { l: [] }, have = {}, out = [];
    var idx = {}; D.l.forEach(function (c, i) { idx[c.t] = i; });
    base.forEach(function (s) { have[s.t] = 1; if (idx[s.t] != null) { s.sem = D.l[idx[s.t]].i; s.rk = idx[s.t] + 1; } out.push(s); });
    D.l.forEach(function (c, i) { if (!have[c.t]) out.push({ t: c.t, n: c.n, f: "", sem: c.i, rk: i + 1, soloGrafico: true }); });
    STMERGED = out; return out;
  }
  function semBlock(s) {
    if (!s.sem) return "";
    var D = window.STCHARTS || {};
    return '<details class="block gdet" open><summary>Gráfico semanal</summary><a href="' + esc(s.sem) + '" target="_blank" rel="noopener" title="Abrir a tamaño completo"><img class="fichaimg" src="' + esc(s.sem) + '" alt="Gráfico semanal de MarketSurge de ' + esc(s.n) + '" loading="lazy"></a>' +
      (D.f ? '<p class="note" style="padding:0 16px 14px">Gráfico semanal de MarketSurge (IBD), capturado el ' + esc(D.f) + ".</p>" : "") + "</details>";
  }
  function stockBy(t) { return stocks().filter(function (s) { return s.t === t; })[0] || null; }
  function rcell(k, v) {
    if (v == null || v === "") return '<span class="muted">–</span>';
    if (k === "peg") return '<span class="num">' + dec(v) + "</span>";
    if (typeof v === "number") return '<span class="rt ' + (v >= 90 ? "r-hi" : v >= 80 ? "r-mid" : "r-lo") + '">' + v + "</span>";
    return '<span class="rt ' + (/^[AB]/.test(v) ? "r-hi" : /^C/.test(v) ? "r-mid" : "r-lo") + '">' + esc(v) + "</span>";
  }
  function stockLogo(s) {
    var slug = (s.n || s.t).toLowerCase().replace(/&/g, "and").replace(/\b(inc|corp|corporation|ltd|limited|plc|co|company|holdings?|group|sa|nv|ag|class [a-z]|clase [a-z])\b\.?/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
    var src = s.logo || "https://s3-symbol-logo.tradingview.com/" + slug + "--big.svg", ini = esc((s.t || "?").slice(0, 2));
    var hue = 0; for (var i = 0; i < (s.t || "").length; i++) hue = (hue * 31 + s.t.charCodeAt(i)) % 360;
    return '<span class="slogo" style="--h:' + hue + '"><img src="' + esc(src) + '" alt="" loading="lazy" referrerpolicy="no-referrer" onerror="this.remove()"><em>' + ini + "</em></span>";
  }
  function viewStocks() {
    setTitle("Stocks");
    var all = stocks();
    var h = '<div class="topbar"><a href="#/">← Inicio</a></div><h1>Stocks</h1><p class="note" style="margin-top:8px">Gráficos semanales de MarketSurge de las 100 mayores compañías del S&amp;P 500.</p>';
    if (!all.length) {
      app.innerHTML = h + '<div class="empty box" style="margin-top:18px;padding:34px 20px">Todavía no hay fichas. Envíale a Claude las capturas o el Excel de MarketSurge y se añadirán aquí, con su bloque técnico, su bloque cliente y el PEG calculado.</div>' + footer("rv");
      return;
    }
    h += '<div class="filters"><div class="search tight" style="margin-top:0">' + icon() + '<input id="stq" type="search" autocomplete="off" placeholder="Buscar por ticker, nombre o grupo" value="' + esc(ST.q) + '" aria-label="Buscar acción"></div></div><div id="stbody"></div>';
    app.innerHTML = h + footer("rv");
    var q = document.getElementById("stq");
    q.addEventListener("input", function () { ST.q = q.value; draw(); });
    function draw() {
      var list = all.filter(function (s) { return matches({ n: s.n + " " + s.t, id: s.t, g: s.g || "", c: "" }, ST.q); });
      var get = ST.sort === "n" ? function (s) { return s.n; } : ST.sort === "g" ? function (s) { return s.g || ""; } : ST.sort === "f" ? function (s) { var m = /(\d+)\/(\d+)\/(\d+)/.exec(s.f || ""); return m ? +m[3] * 10000 + +m[2] * 100 + +m[1] : null; } : function (s) { return s[ST.sort]; };
      list = list.slice().sort(function (a, b) {
        var x = get(a), y = get(b), nx = x == null || x === "", ny = y == null || y === "";
        if (nx && ny) return 0; if (nx) return 1; if (ny) return -1;
        return typeof x === "string" ? ST.dir * x.localeCompare(y, "es") : ST.dir * (x - y);
      });
      ST.list = list.map(function (s) { return s.t; });
      function th(k, l) { var on = ST.sort === k; return '<th scope="col"' + (on ? ' aria-sort="' + (ST.dir > 0 ? "ascending" : "descending") + '"' : "") + '><button type="button" data-ss="' + k + '">' + l + (on ? (ST.dir > 0 ? " ↑" : " ↓") : "") + "</button></th>"; }
      var b = document.getElementById("stbody");
      b.innerHTML = list.length ? '<div class="table-wrap"><table><thead><tr>' + th("n", "Stock") + th("g", "Grupo industrial") + STCOLS.map(function (c) { return th(c[0], c[1]); }).join("") + th("f", "Ficha") + "</tr></thead><tbody>" +
        list.map(function (s) {
          return '<tr data-t="' + esc(s.t) + '" tabindex="0"><td class="fund"><div class="fw">' + stockLogo(s) + '<span class="ftxt"><b>' + esc(s.t) + "</b><small>" + esc(s.n) + '</small></span></div></td><td class="muted">' + esc(s.g || "–") + "</td>" + STCOLS.map(function (c) { return "<td>" + rcell(c[0], s[c[0]]) + "</td>"; }).join("") + '<td class="muted">' + esc(s.f || (s.sem ? "Solo gráfico" : "–")) + "</td></tr>";
        }).join("") + "</tbody></table></div>" : '<div class="table-wrap"><div class="empty">Sin resultados</div></div>';
      b.querySelectorAll("[data-ss]").forEach(function (x) { x.addEventListener("click", function () { var k = x.getAttribute("data-ss"); if (ST.sort === k) ST.dir = -ST.dir; else { ST.sort = k; ST.dir = k === "n" || k === "g" ? 1 : -1; } draw(); }); });
      b.querySelectorAll("tbody tr").forEach(function (tr) { function go() { location.hash = "#/accion/" + encodeURIComponent(tr.getAttribute("data-t")); } tr.addEventListener("click", go); tr.addEventListener("keydown", function (e) { if (e.key === "Enter") go(); }); });
    }
    draw();
  }

  function cotBlock(t) {
    var q = (window.COT || {})[t];
    if (!q || !q.h || q.h.length < 2) return "";
    var W = 760, H = 220, L = 44, R = 12, T = 14, B = 26, v = q.h.map(function (p) { return p[1]; });
    var lo = Math.min.apply(null, v), hi = Math.max.apply(null, v), sp = (hi - lo) || 1;
    var X = function (i) { return L + (W - L - R) * i / (v.length - 1); }, Y = function (x) { return T + (H - T - B) * (1 - (x - lo) / sp); };
    var line = v.map(function (x, i) { return (i ? "L" : "M") + X(i).toFixed(1) + " " + Y(x).toFixed(1); }).join(" ");
    var area = line + " L" + X(v.length - 1).toFixed(1) + " " + (H - B) + " L" + L + " " + (H - B) + " Z";
    var grid = [0, .5, 1].map(function (k) { var x = lo + sp * k, y = Y(x); return '<line x1="' + L + '" x2="' + (W - R) + '" y1="' + y.toFixed(1) + '" y2="' + y.toFixed(1) + '" stroke="rgba(10,10,10,.16)"/><text x="' + (L - 6) + '" y="' + (y + 4).toFixed(1) + '" text-anchor="end" font-size="10" fill="#111114">' + nf(x, 0) + "</text>"; }).join("");
    var ms = ["ene", "feb", "mar", "abr", "may", "jun", "jul", "ago", "sep", "oct", "nov", "dic"], last = "", xl = "";
    q.h.forEach(function (p, i) { var m = p[0].slice(0, 7); if (m !== last) { last = m; if (i && i < v.length - 2) xl += '<text x="' + X(i).toFixed(1) + '" y="' + (H - 8) + '" text-anchor="middle" font-size="10" fill="#111114">' + ms[+p[0].slice(5, 7) - 1] + "</text>"; } });
    var svg = '<svg viewBox="0 0 ' + W + " " + H + '" width="100%" role="img" aria-label="Cotización de un año">' + grid +
      '<path d="' + area + '" fill="#111114" opacity=".10"/><path d="' + line + '" fill="none" stroke="#111114" stroke-width="2"/>' + xl +
      '<circle cx="' + X(v.length - 1).toFixed(1) + '" cy="' + Y(v[v.length - 1]).toFixed(1) + '" r="3.5" fill="#111"/></svg>';
    var d = q.d, cls = d > 0 ? "pos" : d < 0 ? "neg" : "";
    return '<section class="block" style="margin-top:22px"><h3>Cotización</h3><div class="kpis kp6">' +
      kpi("Último precio", dec(q.px)) + kpi("Variación del día", '<span class="' + cls + '">' + (d > 0 ? "+" : "") + nf(d, 2) + "%</span>") +
      kpi("Mínimo 52 semanas", dec(q.mn)) + kpi("Máximo 52 semanas", dec(q.mx)) + "</div>" +
      '<div style="margin-top:14px">' + svg + '</div><p class="note">Cierre del ' + esc(q.f) + ". Gráfico de un año con cierres semanales. Fuente: Interactive Brokers. Datos posiblemente diferidos.</p></section>";
  }

  // gráfico y ratios de MarketSurge
  function fichaDatos(s) {
    var h = "";
    if (s.img) h += '<details class="block gdet" open><summary>Captura de la ficha de MarketSurge</summary><a href="' + esc(s.img) + '" target="_blank" rel="noopener" title="Abrir a tamaño completo"><img class="fichaimg" src="' + esc(s.img) + '" alt="Gráfico de MarketSurge de ' + esc(s.n) + '" loading="lazy"></a></details>';
    if (s.ratios) h += '<div class="frat">' + s.ratios.map(function (g) { return '<section class="block"><h3>' + esc(g[0]) + "</h3><dl>" + g[1].map(function (r) { return "<div><dt>" + esc(r[0]) + "</dt><dd>" + esc(r[1]) + "</dd></div>"; }).join("") + "</dl></section>"; }).join("") + "</div>";
    function tabla(t, p, L) { return '<section class="block"><h3>' + t + '</h3><table class="rtable"><thead><tr><th scope="col">' + p + '</th><th scope="col">BPA ($)</th><th scope="col">Var.</th><th scope="col">Ventas (miles de M $)</th><th scope="col">Var.</th></tr></thead><tbody>' + L.map(function (r) { return "<tr>" + r.map(function (c, i) { return "<td" + (i ? ' class="num"' : "") + ">" + esc(c) + "</td>"; }).join("") + "</tr>"; }).join("") + "</tbody></table></section>"; }
    if (s.anual && s.trim) h += '<div class="grid2">' + tabla("Resultados anuales", "Año", s.anual) + tabla("Resultados trimestrales", "Trimestre", s.trim) + "</div>";
    return h ? h + '<p class="note">Gráfico y ratios de MarketSurge (IBD).</p>' : "";
  }
  // anterior y siguiente en el mismo orden (y con el mismo filtro) que la tabla de Stocks; al llegar al final vuelve al principio
  function stVec(t) {
    var L = ST.list && ST.list.length > 1 && ST.list.indexOf(t) !== -1 ? ST.list : stocks().slice().sort(function (a, b) { return a.n.localeCompare(b.n, "es"); }).map(function (s) { return s.t; });
    var i = L.indexOf(t), n = L.length;
    return n < 2 || i === -1 ? null : [stockBy(L[(i - 1 + n) % n]), stockBy(L[(i + 1) % n])];
  }
  function stNav(t) {
    var V = stVec(t); if (!V) return "";
    return '<span class="snav">' + V.map(function (x, k) {
      var l = (k ? "Siguiente: " : "Anterior: ") + x.n;
      return '<a href="#/accion/' + encodeURIComponent(x.t) + '" data-stn="' + k + '" aria-label="' + esc(l) + '" title="' + esc(l) + '"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="' + (k ? "M9 5l7 7-7 7" : "M15 5l-7 7 7 7") + '"/></svg></a>';
    }).join("") + "</span>";
  }
  document.addEventListener("keydown", function (e) {
    if ((e.key !== "ArrowLeft" && e.key !== "ArrowRight") || e.altKey || e.ctrlKey || e.metaKey || e.shiftKey || !/^#\/accion\//.test(location.hash) || /^(INPUT|TEXTAREA|SELECT)$/.test((e.target && e.target.tagName) || "")) return;
    var a = app.querySelector('[data-stn="' + (e.key === "ArrowRight" ? 1 : 0) + '"]');
    if (a) { e.preventDefault(); a.click(); }
  });
  function viewStock(t) {
    var s = stockBy(t);
    if (!s) { viewNotFound("stock"); return; }
    setTitle(s.n);
    var h = '<div class="topbar"><a href="#/acciones">← Stocks</a></div><div class="fhead"><a class="sclose" href="#/acciones" aria-label="Cerrar la ficha y volver al buscador">Cerrar <span aria-hidden="true">✕</span></a>' + stNav(s.t) + '<h1>' + stockLogo(s) + esc(s.n) + '</h1><p class="muted">' + esc(s.t) + (s.g ? " · " + esc(s.g) : "") + (s.px != null ? " · Precio " + dec(s.px) : "") + (s.f ? " · Ficha del " + esc(s.f) : "") + "</p></div>" ;
    var nota = (window.RALLIES_UI && window.RALLIES_UI.nota) ? window.RALLIES_UI.nota(s.t) : "";
    h += semBlock(s);
    if (s.soloGrafico) h += '<div class="empty box" style="margin-top:18px;padding:26px 20px">Todavía no hay ficha de ' + esc(s.n) + ". Aquí irán sus ratings, fundamentales, resultados y la nota cuando se añadan.</div>";
    else if (s.soloNota && nota) h += fichaDatos(s) + nota;
    else h +=
      '<div class="kpis kp6">' + STCOLS.map(function (c) { return kpi(c[1], rcell(c[0], s[c[0]])); }).join("") + "</div>" +
      '<div class="grid2" style="margin-top:22px"><section class="block"><h3>Bloque técnico</h3>' +
      ((s.tec && s.tec.length) ? '<dl class="facts">' + s.tec.map(function (r) { return fact(r[0], esc(r[1])); }).join("") + "</dl>" : "") +
      (s.tecTxt ? '<p class="stxt">' + esc(s.tecTxt) + "</p>" : "") + (!(s.tec && s.tec.length) && !s.tecTxt ? '<p class="muted">Sin datos técnicos.</p>' : "") +
      '</section><section class="block"><h3>Bloque cliente</h3><p class="stxt">' + esc(s.cli || "Sin texto para el cliente.") + "</p></section></div>" +
      cotBlock(s.t) +
      (s.img ? '<section class="block" style="margin-top:22px"><h3>Captura de MarketSurge</h3><a href="' + esc(s.img) + '" target="_blank" rel="noopener"><img class="fichaimg" src="' + esc(s.img) + '" alt="Captura de MarketSurge de ' + esc(s.n) + '" loading="lazy"></a></section>' : "") +
      '<p class="note">Ficha elaborada a partir de los datos de MarketSurge (IBD) que has enviado. Información orientativa, no es una recomendación personalizada de inversión.</p>' + nota;
    app.innerHTML = h + footer("rv");
    // al pasar de una a otra no se llena el historial: «atrás» vuelve a la lista
    app.querySelectorAll("[data-stn]").forEach(function (a) { a.addEventListener("click", function (e) { if (e.metaKey || e.ctrlKey || e.shiftKey) return; e.preventDefault(); location.replace(a.getAttribute("href")); }); });
    (stVec(s.t) || []).forEach(function (x) { if (x.sem) { var im = new Image(); im.src = x.sem; } });
  }


  // Sigmas: movimiento del periodo medido en desviaciones típicas del propio fondo
  var SIG_MIN = 2.5; // a partir de este valor absoluto se resalta
  var ESS = { k: "sw", dir: 1, t: "rv" };
  function sigTxt(n) { return (n > 0 ? "+" : "") + nf(n, 1); }
  // Sigmas calculadas en vivo con los datos de la web: rentabilidad del periodo entre la volatilidad normal del fondo para ese periodo
  var ESP = [["w1", "Semana", 52, "S"], ["m1", "Mes", 12, "M"], ["m3", "3 meses", 4, "3M"]];
  // Semana: foto semanal fija (ultimo cierre publicado por todos), igual para fondos y ETF; mes y 3 meses con el ultimo VL
  function esSnap(f) { var W = (window.WEEKLY && window.WEEKLY.f) || {}, X = (window.WEEKLYETF && window.WEEKLYETF.f) || {}; return W[f.id] || X[f.id] || null; }
  function esWk(f) { var e = esSnap(f), r = {}, k; for (k in f.ret) r[k] = f.ret[k]; r.w1 = e && isNum(e.w1) ? e.w1 : null; var c = {}; for (k in f) c[k] = f[k]; c.ret = r; c.wkd = e ? e.d : ""; return c; }
  function esAdd(d, days, months) { var x = new Date(d.getFullYear(), d.getMonth() - (months || 0), d.getDate() - (days || 0)); return x; }
  function esFmt(d) { return ("0" + d.getDate()).slice(-2) + "/" + ("0" + (d.getMonth() + 1)).slice(-2) + "/" + d.getFullYear(); }
  function esRango(P, list) {
    var mx = null, miss = 0;
    list.forEach(function (f) { var d = dmy(P[0] === "w1" ? f.wkd : f.nd); if (!d) { if (P[0] === "w1") miss++; return; } if (!mx || d > mx) mx = d; });
    if (!mx) return P[0] === "w1" ? "Todavía no hay foto semanal publicada." : "";
    var from = P[0] === "w1" ? esAdd(mx, 7, 0) : esAdd(mx, 0, P[0] === "m1" ? 1 : 3);
    return (P[0] === "w1" ? "Semana: último cierre publicado por todos, del " : P[1] + ": del ") + esFmt(from) + " al " + esFmt(mx) + "." + (miss ? " " + miss + " sin foto semanal todavía (se publica con el próximo cierre)." : "");
  }
  var ESP_ALL = ESP;
  function esPer(k) { for (var i = 0; i < ESP.length; i++) if (ESP[i][0] === k) return ESP[i]; return ESP[0]; }
  function esVol(f) { var v = f.vol && (isNum(f.vol[1]) ? f.vol[1] : f.vol[0]); return isNum(v) && v > 0 ? v : null; }
  function esSig(f, p) { var r = f.ret && f.ret[p[0]], v = esVol(f); return isNum(r) && v !== null ? r / (v / Math.sqrt(p[2])) : null; }
  function esMed(a) { a = a.filter(isNum).sort(function (x, y) { return x - y; }); var n = a.length; return !n ? null : n % 2 ? a[(n - 1) / 2] : (a[n / 2 - 1] + a[n / 2]) / 2; }
  // Resumen del periodo, solo fondos (sin ETF): renta variable y renta fija con su mediana, sus categorías y sus cinco mejores y peores.
  // La semana usa la foto del cierre semanal (WEEKLY), que solo cambia cuando todos los fondos tienen el VL de ese viernes
  function weekSummary(P) {
    P = P || ESP[0];
    var S = wkSnap(), K = P[0], wk = K === "w1"; if (wk && !S.d) return null;
    function set(t) { return ofType(t).map(esWk).filter(function (f) { return (!wk || f.wkd === S.d) && isNum(f.ret[K]); }).sort(function (a, b) { return b.ret[K] - a.ret[K]; }); }
    function med(l) { return esMed(l.map(function (f) { return f.ret[K]; })); }
    var D = [["rv", "Renta variable"], ["rf", "Renta fija"]].map(function (t) {
      var l = set(t[0]); if (!l.length) return null;
      var sg = l.map(function (f) { return esSig(f, P); }).filter(isNum), C = {}, k = Math.min(5, Math.floor(l.length / 2));
      l.forEach(function (f) { var c = f.c || "Sin categoría"; (C[c] = C[c] || []).push(f); });
      var cats = Object.keys(C).map(function (c) { return { n: c, m: med(C[c]), k: C[c].length }; }).sort(function (a, b) { return b.m - a.m; });
      return { t: t[0], n: t[1], l: l, med: med(l), up: l.filter(function (f) { return f.ret[K] > 0; }).length, hi: sg.filter(function (x) { return x >= SIG_MIN; }).length, lo: sg.filter(function (x) { return x <= -SIG_MIN; }).length, cb: cats[0], cw: cats[cats.length - 1], top: l.slice(0, k), bot: l.slice(l.length - k).reverse() };
    }).filter(Boolean);
    if (!D.length) return null;
    var un = wk ? "Semana" : K === "m1" ? "Mes" : "Periodo de 3 meses", fem = wk, thr = { rv: wk ? 0.25 : K === "m1" ? 0.5 : 1, rf: wk ? 0.05 : K === "m1" ? 0.1 : 0.25 };
    var say = D.map(function (x) { return [Math.abs(x.med) < thr[x.t] ? (fem ? "plana" : "plano") : x.med > 0 ? "de subidas" : "de caídas", x.n.toLowerCase()]; });
    var lead = un + " " + (say.length === 2 && say[0][0] === say[1][0] ? say[0][0] + " en " + say[0][1] + " y " + say[1][1] : say.map(function (x) { return x[0] + " en " + x[1]; }).join(" y ")) + ".";
    var mx = wk ? dmy(S.d) : null;
    if (!wk) D.forEach(function (x) { x.l.forEach(function (f) { var d = dmy(f.nd); if (d && (!mx || d > mx)) mx = d; }); });
    return { K: K, d: D, lead: lead, title: wk ? "Resumen de la semana" : K === "m1" ? "Resumen del mes" : "Resumen de los 3 meses", sub: wk ? (mx.getDay() === 5 ? "Cierre del viernes " : "Cierre del ") + S.d : mx ? "Del " + esFmt(esAdd(mx, 0, K === "m1" ? 1 : 3)) + " al " + esFmt(mx) : "" };
  }
  function wsHtml(WS) {
    var K = WS.K, h = '<section class="box wsum"><div class="wshead"><h2>' + esc(WS.title) + "</h2>" + (WS.sub ? "<small>" + esc(WS.sub) + "</small>" : "") + '</div><p class="wslead">' + esc(WS.lead) + "</p>";
    function cat(c) { var t = c.n + (c.k > 1 ? " (" + c.k + ")" : ""); return '<td class="nm" title="' + esc(t) + '">' + esc(t) + '</td><td class="num">' + ret(c.m, 2) + "</td>"; }
    h += '<div class="anw"><table class="ant"><colgroup>' + [12, 7, 8.5, 11.5, 24, 6.5, 24, 6.5].map(function (w) { return '<col style="width:' + w + '%">'; }).join("") + '</colgroup><thead><tr><th scope="col">Tipo</th><th scope="col" class="num">Mediana</th><th scope="col" class="num">En positivo</th><th scope="col" class="num" title="Fondos que se mueven ' + nf(SIG_MIN, 1) + ' sigmas o más">Poco comunes</th><th scope="col" colspan="2" class="nm">Mejor categoría</th><th scope="col" colspan="2" class="nm">Peor categoría</th></tr></thead><tbody>' +
      WS.d.map(function (x) { return '<tr><th scope="row">' + x.n + '</th><td class="num">' + ret(x.med, 2) + '</td><td class="num">' + x.up + " de " + x.l.length + '</td><td class="num">' + (x.hi + x.lo ? x.hi + " ↑ · " + x.lo + " ↓" : "Ninguno") + "</td>" + cat(x.cb) + cat(x.cw) + "</tr>"; }).join("") + "</tbody></table></div>";
    function ol(l) { return "<ol>" + l.map(function (f) { return '<li><a href="#/fondo/' + encodeURIComponent(f.id) + '">' + esc(f.n) + "</a>" + ret(f.ret[K], 2) + "</li>"; }).join("") + "</ol>"; }
    WS.d.forEach(function (x) { if (x.top.length) h += '<div class="wscols"><div><h3>' + x.n + ": mejores</h3>" + ol(x.top) + "</div><div><h3>" + x.n + ": peores</h3>" + ol(x.bot) + "</div></div>"; });
    return h + "</section>";
  }
  function esSg(n) { return n === null ? "–" : (n > 0 ? "+" : n < 0 ? "−" : "") + nf(Math.abs(n), 1); }
  function esLvl(n) { return n === null ? "" : Math.abs(n) >= SIG_MIN ? " l2" : Math.abs(n) >= 1.5 ? " l1" : ""; }
  function esLast(L) { var m = ""; (L || FUNDS).forEach(function (f) { var d = String(f.nd || "").split("/").reverse().join(""); if (d > m) m = d; }); return m ? m.slice(6) + "/" + m.slice(4, 6) + "/" + m.slice(0, 4) : ""; }
  var ESTIPOS = [["rv", "Renta variable"], ["rf", "Renta fija"], ["ucits", "ETF Ucits"], ["usa", "ETF Pro"]];
  var ESS2 = { p: "w1", o: "dn", t: "rv", f: "", c: "", d: -1, m: "r" };
  function etfSenales(F) {
    function num(x) { return typeof x === "number" && isFinite(x); }
    function clamp(x, a, b) { return Math.max(a, Math.min(b, x)); }
    function prk(arr, v) { var lo = 0, eq = 0; arr.forEach(function (a) { if (a < v) lo++; else if (a === v) eq++; }); return arr.length ? (lo + eq / 2) / arr.length : 0.5; }
    var U = F.filter(function (f) {
      var r = f.ret || {};
      return String(f.c).indexOf("Alt - Volatility") !== 0 && !/Covered Call/i.test(f.n) && num(r.m1) && num(r.m3) && num(r.m6) && num(r.y1) && !(r.m1 === 0 && r.m3 === 0 && r.m6 === 0) && f.vol && num(f.vol[0]) && f.vol[0] > 0;
    });
    function col(fn) { return U.map(fn).filter(num); }
    var A = { m1: col(function (f) { return f.ret.m1; }), m3: col(function (f) { return f.ret.m3; }), m6: col(function (f) { return f.ret.m6; }), y1: col(function (f) { return f.ret.y1; }), sh: col(function (f) { return f.sharpe && f.sharpe[0]; }), dd: col(function (f) { return f.dd && f.dd[0]; }) };
    function rank(f) { var r = f.ret; return 0.2 * prk(A.m1, r.m1) + 0.3 * prk(A.m3, r.m3) + 0.3 * prk(A.m6, r.m6) + 0.2 * prk(A.y1, r.y1); }
    function pick(list, max, per) {
      var cnt = {}, out = [], rest = [];
      list.forEach(function (x) { var k = x.f.c; if (out.length < max && (cnt[k] || 0) < per) { cnt[k] = (cnt[k] || 0) + 1; out.push(x); } else rest.push(x); });
      return { top: out, rest: rest };
    }
    var mom = [], base = [];
    U.forEach(function (f) {
      var r = f.ret, sh = f.sharpe && f.sharpe[0], dd = f.dd && f.dd[0], v1 = f.vol[0], v3 = f.vol[1];
      if (r.m1 > 0 && r.m3 >= 3 && r.m6 >= 5 && r.y1 >= 10) {
        var q = 0.6 * rank(f) + 0.25 * (num(sh) ? prk(A.sh, sh) : 0.3) + 0.15 * (num(dd) ? prk(A.dd, dd) : 0.3);
        mom.push({ f: f, s: Math.round(q * 100), ext: r.m1 >= 12 });
      }
      if (!(r.m1 > 0 && r.m3 >= 3 && r.m6 >= 5) && r.y1 >= 10 && r.ytd > 0 && r.m1 >= -4.5 && r.m1 <= 4 && r.m3 >= -5 && r.m3 <= 3 && r.m6 >= -12 && r.m6 <= 8) {
        var ratio = num(v3) && v3 > 0 ? v1 / v3 : 1;
        var s = 0.25 * (1 - Math.abs(r.m3) / 5) + 0.15 * (1 - Math.abs(r.m1) / 4.5) + 0.25 * clamp(r.y1, 0, 40) / 40 + 0.15 * clamp((1.3 - ratio) / 0.6, 0, 1) + 0.10 * clamp(num(sh) ? sh : 0, 0, 1) + 0.10 * clamp(1 + (num(dd) ? dd : -30) / 30, 0, 1);
        base.push({ f: f, s: Math.round(s * 100), ratio: ratio });
      }
    });
    mom.sort(function (a, b) { return b.s - a.s; }); base.sort(function (a, b) { return b.s - a.s; });
    return { n: U.length, mom: pick(mom, 8, 2), nmom: mom.length, base: pick(base, 8, 2), nbase: base.length, pct: function (f) { return Math.round(rank(f) * 100); } };
  }

  function squarify(items, x, y, w, h) {
    // items: [{v, ...}] con v > 0; devuelve el mismo array con x, y, w, h
    var out = [], rest = items.slice().sort(function (a, b) { return b.v - a.v; }), tot = rest.reduce(function (a, b) { return a + b.v; }, 0);
    if (!tot) return out;
    var sc = (w * h) / tot; rest.forEach(function (it) { it.a = it.v * sc; });
    function worst(row, side) { var s = 0, mx = 0, mn = Infinity; row.forEach(function (r) { s += r.a; mx = Math.max(mx, r.a); mn = Math.min(mn, r.a); }); return Math.max(side * side * mx / (s * s), (s * s) / (side * side * mn)); }
    while (rest.length) {
      var side = Math.min(w, h), row = [rest[0]], i = 1;
      while (i < rest.length && worst(row.concat([rest[i]]), side) <= worst(row, side)) { row.push(rest[i]); i++; }
      rest = rest.slice(i);
      var sum = row.reduce(function (a, b) { return a + b.a; }, 0);
      if (w >= h) { var cw = sum / h, cy = y; row.forEach(function (r) { r.x = x; r.y = cy; r.w = cw; r.h = r.a / cw; cy += r.h; out.push(r); }); x += cw; w -= cw; }
      else { var ch = sum / w, cx = x; row.forEach(function (r) { r.x = cx; r.y = y; r.w = r.a / ch; r.h = ch; cx += r.w; out.push(r); }); y += ch; h -= ch; }
    }
    return out;
  }
  var SIGNEG = [[0, [255, 255, 255]], [.25, [251, 217, 220]], [.55, [238, 142, 152]], [.8, [210, 74, 88]], [1, [165, 29, 45]]], SIGPOS = [[0, [255, 255, 255]], [.25, [214, 241, 224]], [.55, [134, 209, 166]], [.8, [46, 158, 94]], [1, [15, 111, 55]]];
  function sigT(sv) { return sv === null ? 0 : Math.max(-1, Math.min(1, sv / 3)); }
  function sigCol(sv) {
    if (sv === null) return "#ffffff";
    var t = sigT(sv), S = t < 0 ? SIGNEG : SIGPOS, u = Math.abs(t), i = 1;
    while (i < S.length - 1 && u > S[i][0]) i++;
    var a = S[i - 1], b = S[i], k = (u - a[0]) / (b[0] - a[0] || 1);
    return "rgb(" + [0, 1, 2].map(function (j) { return Math.round(a[1][j] + (b[1][j] - a[1][j]) * k); }).join(",") + ")";
  }
  // texto blanco solo cuando el fondo es lo bastante oscuro
  function sigTxt(sv) { var c = sigCol(sv).match(/\d+/g); return !c || c.length < 3 ? "#0a0a0a" : 0.299 * c[0] + 0.587 * c[1] + 0.114 * c[2] < 125 ? "#fff" : "#0a0a0a"; }
  function mapCat(c) {
    var e = (/^ETF (Ucits|Pro) · /.exec(c) || [""])[0];
    return e + String(c).replace(/^ETF (Ucits|Pro) · /, "").replace(/^(RV|RF) /, "").replace(/^Alt - /, "").replace(/^Acciones Temáticas: /, "").replace(/^Acciones Sector /, "").replace(/^Sector /, "").replace(/ y Aeroespacial$/, "").replace(/ y Metales preciosos$/, "").replace(/\s?Cap\. Grande/, "").replace(/Cap\. Med\/Peq/, "Med/Peq").replace("Global Small-Cap Equity", "Global Small Cap").replace("Recursos Naturales", "Recursos").replace("Alto Dividendo", "Dividendo").replace("Mercado Monetario Estable EUR", "Monetario").replace("Diversificada Corto Plazo EUR", "Corto plazo").replace(/Emergente - Sesgo EUR/, "Emergente").replace("Deuda Corporativa", "Corporativa").replace(/\s?-?\s?EUR Cubierto/, "").trim();
  }
  // Ajuste de texto: el mayor tamaño con el que el nombre cabe entero, sin partir palabras
  var MAPCTX = null;
  function mapFit(txt, w, h, max) {
    if (!MAPCTX) MAPCTX = document.createElement("canvas").getContext("2d");
    var fam = getComputedStyle(document.body).fontFamily, words = txt.split(" ");
    for (var fs = max; fs >= 8; fs--) {
      MAPCTX.font = "600 " + fs + "px " + fam;
      var ls = 1, cur = "", ok = true;
      for (var i = 0; i < words.length; i++) {
        if (MAPCTX.measureText(words[i]).width > w) { ok = false; break; }
        var nx = cur ? cur + " " + words[i] : words[i];
        if (MAPCTX.measureText(nx).width > w) { ls++; cur = words[i]; } else cur = nx;
      }
      if (ok && ls * fs * 1.15 <= h) return { s: fs, n: ls };
    }
    return null;
  }
  function sigMap(el, list, P) {
    var W = el.clientWidth, H = W < 600 ? Math.max(520, list.length * 30) : Math.max(480, Math.min(900, list.length * 19), list.length * 13), byR = ESS2.m === "r";
    var ab = list.map(function (f) { return isNum(f.ret && f.ret[P[0]]) ? Math.abs(f.ret[P[0]]) : null; }).filter(isNum).sort(function (a, b) { return a - b; }), RM = Math.max(ab[Math.floor(ab.length * 0.9)] || 0, 0.3);
    var groups = {};
    list.forEach(function (f) {
      var v = 1; // tamaño suave: el mayor no pasa de 3 veces el menor, para que todos los nombres quepan
      var gk = (list.some(function (z) { return z.t === "etf"; }) && list.some(function (z) { return z.t !== "etf"; }) && f.t === "etf" ? tipoTxt(f) + " · " : "") + (f.c || "Otros"); (groups[gk] = groups[gk] || []).push({ v: v, f: f, s: esSig(f, P) });
    });
    var G = Object.keys(groups).map(function (k) { return { v: groups[k].reduce(function (a, b) { return a + b.v; }, 0), k: k, items: groups[k] }; });
    var html = "", pad = 2;
    squarify(G, 0, 0, W, H).forEach(function (g) {
      var head = g.h > 34 && g.w > 50 ? 17 : 0;
      html += '<div class="smg" style="left:' + g.x + "px;top:" + g.y + "px;width:" + g.w + "px;height:" + g.h + 'px" title="' + esc(g.k) + ' (' + g.items.length + ')">' + (head ? '<span class="smgh">' + esc(mapCat(g.k)) + (g.items.length > 1 ? ' <b class="smgn">' + g.items.length + "</b>" : "") + "</span>" : "") + "</div>";
      squarify(g.items, g.x + pad, g.y + head + pad, Math.max(1, g.w - pad * 2), Math.max(1, g.h - head - pad * 2)).forEach(function (t) {
        var f = t.f, r0 = f.ret && f.ret[P[0]], x = byR ? (isNum(r0) ? r0 / RM * 3 : null) : t.s;
        var iw = t.w - 12, ih = t.h - 10, rv = isNum(r0) ? (r0 > 0 ? "+" : "") + nf(r0, 2) + "%" : "–", sg = t.s === null ? "–" : esSg(t.s) + "σ";
        var logo = f.g && t.w > 56 && t.h > 92, two = t.h > 56, nf1 = null, nm = f.n;
        // si no cabe el nombre entero, primero se quita el icono y después la segunda cifra
        [[logo, two], [false, two], [false, false]].some(function (o) { logo = o[0]; two = o[1]; nf1 = mapFit(nm, iw, ih - (logo ? 21 : 0) - 16 - (two ? 13 : 0), 13); return nf1; });
        html += '<a class="smt" href="#/fondo/' + encodeURIComponent(f.id) + '" style="left:' + (t.x + 1) + "px;top:" + (t.y + 1) + "px;width:" + Math.max(0, t.w - 2) + "px;height:" + Math.max(0, t.h - 2) + "px;background:" + sigCol(x) + ";--tc:" + sigTxt(x) + '" title="' + esc(f.n + " · " + P[1] + ": " + (isNum(r0) ? nf(r0, 2) + "%" : "sin dato") + " · " + (t.s === null ? "sin sigma" : esSg(t.s) + " sigmas")) + '">' +
          (logo ? '<span class="smlg">' + logoOrInit(f.g) + "</span>" : "") + '<b style="font-size:' + (nf1 ? nf1.s : 8) + 'px">' + esc(nm) + "</b><em>" + (byR ? rv : sg) + "</em>" + (two ? "<small>" + (byR ? sg : rv) + "</small>" : "") + "</a>";
      });
    });
    el.style.height = H + "px"; el.innerHTML = html;
    var th = document.getElementById("smth");
    if (th) { th.textContent = ""; th.style.display = "none"; }
  }
  // Resumen de cada cartera modelo (perfil) en el periodo elegido. En la semana se usa la foto del último cierre; si a un fondo le falta ese dato
  // (por ejemplo, uno recién incorporado) se calcula con el resto, siempre que sean al menos el 85% del peso, y se avisa con un asterisco
  function perfilesResumen(P) {
    var MO = window.MODELOS; if (!MO || !MO.p) return "";
    var K = P[0], wk = K === "w1", S = wkSnap(), RFB = ["corto", "corp", "hy"], un = wk ? "la semana" : K === "m1" ? "el mes" : "los 3 meses";
    var rows = [], pend = 0, faltan = {}, covs = [];
    MO.p.forEach(function (m) {
      var all = m.lines.filter(function (l) { return byId(l.id); }).map(function (l) { var f = esWk(byId(l.id)); return { f: f, w: l.w, b: l.b, r: f.ret[K], ok: isNum(f.ret[K]) && (!wk || f.wkd === S.d) }; });
      var L = all.filter(function (x) { return x.ok; }), bad = all.filter(function (x) { return !x.ok; });
      var wAll = all.reduce(function (a, x) { return a + x.w; }, 0), tw = L.reduce(function (a, x) { return a + x.w; }, 0);
      if (!L.length || !wAll || tw / wAll < 0.85) { pend++; return; }
      var tot = 0, rf = 0, rv = 0;
      L.forEach(function (x) { var c = x.r * x.w / tw; tot += c; if (RFB.indexOf(x.b) >= 0) rf += c; else rv += c; });
      var so = L.slice().sort(function (a, b) { return b.r - a.r; }), up = L.filter(function (x) { return x.r > 0; }).length;
      if (bad.length) { covs.push(tw / wAll * 100); bad.forEach(function (x) { faltan[x.f.n] = 1; }); }
      rows.push({ n: m.n, v: tot, rf: rf, rv: rv, hasRf: L.some(function (x) { return RFB.indexOf(x.b) >= 0; }), hasRv: L.some(function (x) { return RFB.indexOf(x.b) < 0; }), up: up, nf: L.length, best: so[0], worst: so[so.length - 1], part: bad.length > 0 });
    });
    if (!rows.length) return pend ? '<p class="note">El resumen de las carteras por perfil saldrá cuando haya datos de ' + un + " de sus fondos.</p>" : "";
    function fnd(x) { return '<td class="nm" title="' + esc(x.f.n) + '">' + esc(x.f.n) + '</td><td class="num">' + ret(x.r, 2) + "</td>"; }
    var h = '<section class="box pfr"><div class="wshead"><h2>Carteras por perfil</h2><small>' + esc(un.charAt(0).toUpperCase() + un.slice(1)) + (wk && S.d ? " al " + esc(S.d) : "") + '</small></div>' +
      '<div class="anw"><table class="ant"><colgroup><col style="width:10%"><col style="width:9%"><col style="width:7.5%"><col style="width:7.5%"><col style="width:8%"><col style="width:22.6%"><col style="width:6.4%"><col style="width:22.6%"><col style="width:6.4%"></colgroup><thead><tr><th scope="col">Cartera</th><th scope="col" class="num">Rentabilidad</th><th scope="col" class="num" title="Puntos que aporta la renta fija a la rentabilidad de la cartera">Aporta RF</th><th scope="col" class="num" title="Puntos que aporta la renta variable a la rentabilidad de la cartera">Aporta RV</th><th scope="col" class="num">En positivo</th><th scope="col" colspan="2" class="nm">Mejor fondo</th><th scope="col" colspan="2" class="nm">Peor fondo</th></tr></thead><tbody>' +
      rows.map(function (r) {
        return '<tr><th scope="row">' + esc(r.n) + '</th><td class="num">' + ret(r.v, 2) + (r.part ? '<sup title="Calculado con parte del peso">*</sup>' : "") + '</td><td class="num">' + (r.hasRf ? ret(r.rf, 2) : "–") + '</td><td class="num">' + (r.hasRv ? ret(r.rv, 2) : "–") + '</td><td class="num">' + r.up + " de " + r.nf + "</td>" + fnd(r.best) + fnd(r.worst) + "</tr>";
      }).join("") + "</tbody></table></div>";
    var nm = Object.keys(faltan);
    if (nm.length) h += '<p class="note pfr-note">* Calculado con parte del peso (' + nf(Math.min.apply(null, covs), 0) + (Math.max.apply(null, covs) - Math.min.apply(null, covs) >= 0.5 ? " a " + nf(Math.max.apply(null, covs), 0) : "") + "%): falta el dato " + (wk ? "semanal " : "") + "de " + esc(nm.join(", ")) + (wk ? " (fondo recién incorporado; se completa con el próximo cierre)." : ".") + "</p>";
    if (pend) h += '<p class="note pfr-note">' + pend + (pend === 1 ? " cartera no sale" : " carteras no salen") + " porque le" + (pend === 1 ? "" : "s") + " faltan datos de " + un + ".</p>";
    return h + "</section>";
  }
  function viewEstado() {
    setTitle("Análisis");
    var P = esPer(ESS2.p), shown = FUNDS.concat(ETFF).filter(function (f) { return ESS2.t === "all" || pg(f) === ESS2.t; }).map(esWk), NN = ESS2.t === "ucits" || ESS2.t === "usa" ? "ETF" : ESS2.t === "all" ? "fondos y ETF" : "fondos";
    var h = '<div class="topbar"><a href="#/">← Inicio</a></div><h1>Análisis</h1>';
    h += '<div class="chips cats es2chips es2per" style="margin-top:14px">' + ESP.map(function (p) { return '<button type="button" class="chip es2p" aria-pressed="' + (p[0] === ESS2.p ? "true" : "false") + '" data-p="' + p[0] + '">' + p[1] + "</button>"; }).join("") + "</div>";
    var WS = weekSummary(P);
    if (WS) h += wsHtml(WS);
    h += perfilesResumen(P);
    h += '<details class="how"><summary>Cómo se calcula</summary><p>La sigma divide la rentabilidad del periodo entre la volatilidad a 3 años del fondo ajustada a ese periodo. Menos de 1,5 es normal, de 1,5 a ' + nf(SIG_MIN, 1) + ' es notable y ' + nf(SIG_MIN, 1) + ' o más es poco común. Se recalcula con cada actualización de datos.</p></details>';
    var rows = shown.map(function (f) { return { f: f, s: esSig(f, P), r: f.ret[P[0]] }; });
    var cats = []; rows.forEach(function (x) { if (x.f.c && cats.indexOf(x.f.c) < 0) cats.push(x.f.c); }); cats.sort(function (a, b) { return a.localeCompare(b, "es"); });
    if (ESS2.cat && cats.indexOf(ESS2.cat) < 0) ESS2.cat = "";
    var tot = 0, dn = 0, up = 0;
    rows.forEach(function (x) { if (ESS2.cat && x.f.c !== ESS2.cat) return; if (x.s === null) return; tot++; if (x.s <= -SIG_MIN) dn++; else if (x.s >= SIG_MIN) up++; });
    var med = esMed(rows.filter(function (x) { return !ESS2.cat || x.f.c === ESS2.cat; }).map(function (x) { return x.r; })), gen = tot && Math.max(dn, up) / tot >= 0.4;
    var ctx = !tot ? "" : gen
      ? "Movimiento generalizado: " + Math.max(dn, up) + " de " + tot + " " + NN + " se mueven a la vez, así que la señal es de mercado más que de cada fondo."
      : (dn + up ? "Movimiento selectivo: solo " + (dn + up) + " de " + tot + " " + NN + " se salen de lo normal, y merecen revisión individual." : "Sin movimientos fuera de lo normal en este periodo.");
    h += '<div class="row es2sel"><label for="estipo">Tipo</label><select id="estipo" class="inp">' + ESTIPOS.concat([["all", "Todos"]]).map(function (o) { return '<option value="' + o[0] + '"' + (ESS2.t === o[0] ? " selected" : "") + ">" + o[1] + "</option>"; }).join("") + "</select>" +
      '<label for="esord">Ordenar</label><select id="esord" class="inp">' + [["dn", "Mayores caídas"], ["up", "Mayores subidas"], ["n", "Nombre"]].map(function (o) { return '<option value="' + o[0] + '"' + (ESS2.o === o[0] ? " selected" : "") + ">" + o[1] + "</option>"; }).join("") + "</select></div>";
    function kpiF(k, l, v) { return '<button type="button" class="kpi kpil' + (ESS2.f === k ? " on" : "") + '" data-flt="' + k + '" aria-pressed="' + (ESS2.f === k ? "true" : "false") + '" title="Ver esos fondos"><small>' + l + "</small><span>" + v + "</span></button>"; }
    h += '<div class="kpis es2kp">' + '<div class="kpi"><small>Mediana de ' + (ESS2.cat ? "la categoría" : NN === "ETF" ? "los ETF" : ESS2.t === "all" ? "todos" : "los fondos") + " (" + P[1].toLowerCase() + ")" + (ESS2.cat ? " · " + rows.filter(function (x) { return x.f.c === ESS2.cat; }).length + " " + NN : "") + "</small><span>" + ret(med) + '</span><select id="escat" class="inp" aria-label="Categoría de la mediana"><option value="">Todas las categorías (' + rows.length + ')</option>' + cats.map(function (c) { var nc = rows.filter(function (x) { return x.f.c === c; }).length; return '<option value="' + esc(c) + '"' + (ESS2.cat === c ? " selected" : "") + ">" + esc(c) + " (" + nc + ")</option>"; }).join("") + "</select></div>" + kpiF("dn", "Caídas poco comunes", dn + " de " + tot) + kpiF("up", "Subidas poco comunes", up + " de " + tot) + "</div>" +
      (ESS2.f ? '<p class="note es2flt">Mostrando solo los ' + NN + ' con ' + (ESS2.f === "dn" ? "caídas" : "subidas") + ' poco comunes. <a href="#" id="esflt0">Ver todos</a></p>' : "");
    h += '<p class="note">' + esc(ctx) + '</p>';
    h += '<p class="note es2rng">' + esc(esRango(P, shown)) + '</p>';
    var mapStart = h.length;
    h += '<h2 class="sec">Mapa de ' + (ESS2.m === "r" ? "resultados" : "sigmas") + ' <small class="muted">' + esc(P[1].toLowerCase()) + '</small></h2><div class="chips cats es2chips" role="group" aria-label="Color del mapa">' + [["r", "Color por rentabilidad"], ["s", "Color por sigmas"]].map(function (o) { return '<button type="button" class="chip smm" aria-pressed="' + (o[0] === ESS2.m ? "true" : "false") + '" data-m="' + o[0] + '">' + o[1] + "</button>"; }).join("") + '</div><section class="smpanel"><div class="smap" id="smap" role="img" aria-label="Mapa de sigmas por categoría"></div><div class="smleg2"><span>Cae fuerte</span><i class="smbar" style="background:linear-gradient(90deg,' + sigCol(-3) + ',' + sigCol(-1.2) + ',#fff,' + sigCol(1.2) + ',' + sigCol(3) + ')"></i><span>Sube fuerte</span></div><p class="note smleg" id="smth"></p></section>';
    var tabStart = h.length;
    function sth(k, l) {
      var on = ESS2.c === k;
      return '<th scope="col" class="srt' + (on ? " on" : "") + '" aria-sort="' + (on ? (ESS2.d === -1 ? "descending" : "ascending") : "none") + '"><button type="button" class="sbtn" data-sc="' + k + '" title="Ordenar por esta columna">' + esc(l) + '<i>' + (on ? (ESS2.d === -1 ? "▼" : "▲") : "↕") + "</i></button></th>";
    }
    function sg(n) {
      if (n === null) return '<span class="muted">–</span>';
      var big = Math.abs(n) >= SIG_MIN;
      return '<span class="num ' + (n < 0 ? "neg" : n > 0 ? "pos" : "") + (big ? " sgx sgb " + (n < 0 ? "dn" : "up") : "") + '">' + (big ? '<i class="sga">' + (n < 0 ? "▼" : "▲") + "</i>" : "") + esSg(n) + "</span>";
    }
    ESTIPOS.filter(function (g) { return ESS2.t === "all" || ESS2.t === g[0]; }).forEach(function (g) {
      var items = rows.filter(function (x) { return pg(x.f) === g[0] && (!ESS2.f || !ESS2.cat || x.f.c === ESS2.cat) && (!ESS2.f || (x.s !== null && (ESS2.f === "dn" ? x.s <= -SIG_MIN : x.s >= SIG_MIN))); });
      function cval(x) {
        if (ESS2.c === "s") return x.s; if (ESS2.c === "r") return x.r;
        if (/^r:/.test(ESS2.c)) { var rv = x.f.ret && x.f.ret[ESS2.c.slice(2)]; return isNum(rv) ? rv : null; }
        var q = null; ESP_ALL.forEach(function (p) { if (p[0] === ESS2.c) q = p; }); return q ? esSig(x.f, q) : null;
      }
      items.sort(function (a, b) {
        if (ESS2.c) {
          var u = cval(a), v = cval(b);
          if (u === null && v === null) return 0; if (u === null) return 1; if (v === null) return -1;
          return -ESS2.d * (v - u);
        }
        if (ESS2.o === "n") return a.f.n.localeCompare(b.f.n, "es");
        var x = a.s, y = b.s;
        if (x === null && y === null) return 0; if (x === null) return 1; if (y === null) return -1;
        return ESS2.o === "up" ? y - x : x - y;
      });
      if (!items.length) return;
      h += '<details class="es2grp" data-g="' + g[0] + '"' + (ESS2.f || (ESS2.open && ESS2.open[g[0]]) ? " open" : "") + '><summary><h2 class="sec">' + g[1] + ' <small class="muted">' + items.length + (g[0] === "ucits" || g[0] === "usa" ? " ETF" : " fondos") + ' · rentabilidad y sigma por plazo</small><i class="nchev" aria-hidden="true"></i></h2></summary><div class="table-wrap"><table class="es2t2"><thead><tr class="es2gh"><th scope="col"></th>' + ESP_ALL.map(function (p) { return '<th scope="col" class="esg" colspan="2">' + esc(p[1]) + "</th>"; }).join("") + '</tr><tr><th scope="col">Fondo</th>' + ESP_ALL.map(function (p) { return sth("r:" + p[0], "Rent.") + sth(p[0], "Sigma"); }).join("") + '</tr></thead><tbody>' +
        items.map(function (x) {
          var f = x.f;
          return '<tr data-id="' + esc(f.id) + '" tabindex="0"><td class="fund"><div class="fw"><span class="flogo" aria-hidden="true">' + logoOrInit(f.g) + '</span><span class="ftxt"><b>' + esc(f.n) + "</b><small>" + gLine(f) + (gLine(f) ? " · " : "") + vlTag(f).replace(/^\s*·\s*/, "") + "</small></span></div></td>" +
            ESP_ALL.map(function (p) { var rv = f.ret && f.ret[p[0]]; return '<td class="esr">' + (isNum(rv) ? ret(rv) : "–") + "</td><td>" + sg(esSig(f, p)) + "</td>"; }).join("") + "</tr>";
        }).join("") + "</tbody></table></div></details>";
    });
    if (ESS2.f) { var mapH = h.slice(mapStart, tabStart), tabH = h.slice(tabStart); h = h.slice(0, mapStart) + tabH + mapH; }
    app.innerHTML = h + footer("rv");
    Array.prototype.forEach.call(document.querySelectorAll("details.es2grp"), function (d) { d.addEventListener("toggle", function () { ESS2.open = ESS2.open || {}; ESS2.open[d.getAttribute("data-g")] = d.open; }); });
    Array.prototype.forEach.call(document.querySelectorAll(".smm"), function (b) { b.addEventListener("click", function () { ESS2.m = b.getAttribute("data-m"); viewEstado(); }); });
    var smEl = document.getElementById("smap");
    if (smEl) { sigMap(smEl, shown, P); var smW = smEl.clientWidth; window.onresize = function () { var e = document.getElementById("smap"); if (e && Math.abs(e.clientWidth - smW) > 20) { smW = e.clientWidth; sigMap(e, shown, P); } }; }
    Array.prototype.forEach.call(document.querySelectorAll(".es2t2 tbody tr"), function (tr) { function go() { location.hash = "#/fondo/" + encodeURIComponent(tr.getAttribute("data-id")); } tr.addEventListener("click", go); tr.addEventListener("keydown", function (e) { if (e.key === "Enter") go(); }); });
    Array.prototype.forEach.call(document.querySelectorAll(".kpil"), function (b) {
      b.addEventListener("click", function () {
        var k = b.getAttribute("data-flt"); ESS2.f = ESS2.f === k ? "" : k; viewEstado();
        var t = document.querySelector(".es2flt") || document.querySelector(".es2grp"); if (ESS2.f && t) t.scrollIntoView({ behavior: "smooth", block: "center" });
      });
    });
    var f0 = document.getElementById("esflt0"); if (f0) f0.addEventListener("click", function (e) { e.preventDefault(); ESS2.f = ""; viewEstado(); });
    document.getElementById("estipo").addEventListener("change", function (e) { ESS2.t = e.target.value; ESS2.cat = ""; viewEstado(); });
    document.getElementById("escat").addEventListener("change", function (e) { ESS2.cat = e.target.value; viewEstado(); });
    document.getElementById("esord").addEventListener("change", function (e) { ESS2.o = e.target.value; ESS2.c = ""; viewEstado(); });
    Array.prototype.forEach.call(document.querySelectorAll(".sbtn"), function (b) {
      b.addEventListener("click", function (e) { e.stopPropagation(); var k = b.getAttribute("data-sc"); if (ESS2.c === k) ESS2.d = -ESS2.d; else { ESS2.c = k; ESS2.d = -1; } viewEstado(); });
    });
    Array.prototype.forEach.call(document.querySelectorAll(".es2p"), function (b) { b.addEventListener("click", function () { ESS2.p = b.getAttribute("data-p"); viewEstado(); }); });
  }

  function viewTecnico() {
    setTitle("Técnico MES");
    var T = window.TECNICO || {};
    app.innerHTML = '<div class="topbar"><a href="#/">← Inicio</a></div><h1>Técnico MES</h1><p class="sub">' + (T.fecha ? esc(T.fecha) : "") + "</p>" +
      (T.texto ? '<p class="note" style="margin-top:0">' + esc(T.texto) + "</p>" : "") +
      ((T.imagenes || []).length ? T.imagenes.map(function (x) { return '<details class="block gdet tecdet" open><summary>' + esc(x.titulo || "") + '</summary><a class="tecimg" href="' + esc(x.src) + '" target="_blank" rel="noopener" title="Abrir a tamaño completo"><img src="' + esc(x.src) + '" alt="Gráfico: ' + esc(x.titulo || "análisis técnico") + '" loading="lazy"></a></details>'; }).join("") : '<div class="empty box" style="margin-top:18px;padding:34px 20px">Todavía no hay análisis técnico publicado.</div>') +
      '<p class="note">Lectura de datos, no constituye asesoramiento personalizado.</p>' + footer("rv");
  }
  var SECI = {
    XLB: '<path d="M9 3h6M10 3v6l-5 9a2 2 0 0 0 1.8 3h10.4a2 2 0 0 0 1.8-3l-5-9V3"/><path d="M7.5 15h9"/>',
    XLRE: '<path d="M4 21V5a1 1 0 0 1 1-1h8a1 1 0 0 1 1 1v16M14 10h5a1 1 0 0 1 1 1v10M2 21h20M8 8h2M8 12h2M8 16h2M17 14h1M17 18h1"/>',
    XLC: '<path d="M5 12.5a10 10 0 0 1 14 0M8.5 16a5 5 0 0 1 7 0"/><circle cx="12" cy="19.5" r="1"/><path d="M1.5 9a15 15 0 0 1 21 0"/>',
    XLI: '<path d="M2 21V9l6 4V9l6 4V5h4v16zM6 17h2M11 17h2M16 17h2"/>',
    XLE: '<path d="M12 3c1 4 5 5.5 5 10a5 5 0 0 1-10 0c0-2 1-3 2-4 .3 1.5 1 2 2 2 0-3-.5-5 1-8z"/>',
    XLF: '<path d="M3 10 12 4l9 6M5 10v8M9.5 10v8M14.5 10v8M19 10v8M3 21h18"/>',
    XLU: '<path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.5 10.9c.8.7 1.5 1.6 1.5 2.6V17h4v-.5c0-1 .7-1.9 1.5-2.6A6 6 0 0 0 12 3z"/>',
    XLP: '<path d="M3 9h18l-2 10a2 2 0 0 1-2 1.7H7a2 2 0 0 1-2-1.7zM8 9l3-5M16 9l-3-5M9 13v4M12 13v4M15 13v4"/>',
    XLY: '<path d="M6 7h12l1.5 13H4.5zM9 7a3 3 0 0 1 6 0"/>',
    XLV: '<path d="M12 21s-8-5-8-11a4.5 4.5 0 0 1 8-2.8A4.5 4.5 0 0 1 20 10c0 6-8 11-8 11z"/><path d="M12 9v5M9.5 11.5h5"/>',
    XLK: '<rect x="6" y="6" width="12" height="12" rx="1.5"/><rect x="9.5" y="9.5" width="5" height="5"/><path d="M9 3v3M15 3v3M9 18v3M15 18v3M3 9h3M3 15h3M18 9h3M18 15h3"/>'
  };
  var SECC = { XLB: "#8a5a2b", XLRE: "#6d5bd0", XLC: "#7a3fb0", XLI: "#4a5a6a", XLE: "#d0620f", XLF: "#0f6b57", XLU: "#c58a12", XLP: "#1f7a4d", XLY: "#c2185b", XLV: "#c0262d", XLK: "#0b4fb3" };
  function secIcon(n) { var m = /\(([A-Z]+)\)/.exec(n || ""), p = m && SECI[m[1]]; return p ? '<span class="nsi" style="--c:' + (SECC[m[1]] || "#5b6b7b") + ";background:" + (SECC[m[1]] || "#5b6b7b") + " !important;border-color:" + (SECC[m[1]] || "#5b6b7b") + " !important;color:#fff !important" + '"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + p + "</svg></span>" : ""; }
  var secRows = null, secMx = 1;
  function secPn(t) { var n = parseFloat(String(t).replace("%", "").replace("+", "").replace(",", ".")); return isNaN(n) ? null : n; }
  function secPcs(t) { var n = secPn(t); return n === null ? esc(t) : '<span class="' + (n < 0 ? "dn" : "up") + '">' + esc(t) + "</span>"; }
  function secRowsHtml(rows, mx) {
    return rows.map(function (r) {
      var n = secPn(r[2]) || 0, w = Math.abs(n) / mx * 50;
      return '<div class="nsr"><span class="nsn">' + secIcon(r[0]) + "<span>" + esc(r[0].replace(/ \([A-Z]+\)$/, "")) + ' <small>' + esc((/\(([A-Z]+)\)/.exec(r[0]) || [])[1] || "") + "</small></span></span>" + '<span class="nsb"><i class="' + (n < 0 ? "dn" : "up") + '" style="' + (n < 0 ? "right:50%" : "left:50%") + ";width:" + w.toFixed(1) + '%"></i></span><b>' + secPcs(r[2]) + '</b><em>' + secPcs(r[3]) + "</em></div>";
    }).join("");
  }
  function sectoresHtml(home) {
    var N = window.NOTA || {}, a = N.actual || {}, u = a.usa || {}, rows = u.sectores, h = "";
    if (!rows || !rows.length) return "";
    if (home) h += '<h2 class="sec">Sectores</h2>';
    if (u.sesion) h += '<p class="sub sesus" style="margin-top:' + (home ? 0 : 18) + 'px">Sesión americana del ' + esc(u.sesion) + " (vía ETF).</p>";
    var mx = Math.max.apply(null, rows.map(function (r) { return Math.abs(secPn(r[2]) || 0); }).concat([0.5]));
    secRows = rows; secMx = mx;
    return h + (home ? "" : '<h3 class="es-cat">Sectores</h3>') + '<div class="nsec"><div class="nsh"><span></span><span></span><b class="nss" data-k="2" role="button" tabindex="0" title="Ordenar por día">Día<i></i></b><em class="nss" data-k="3" role="button" tabindex="0" title="Ordenar por año">Año<i></i></em></div><div class="nsrows">' + secRowsHtml(rows, mx) + "</div></div>";
  }
  function sectoresBind() {
    var box = app.querySelector(".nsec"); if (!box || !secRows) return;
    var key = 2, dir = -1, rowsEl = box.querySelector(".nsrows");
    function sortBy(k) {
      if (k === key) dir = -dir; else { key = k; dir = -1; }
      var rs = secRows.slice().sort(function (x, y) { var nx = secPn(x[k]), ny = secPn(y[k]); return dir * ((nx === null ? -Infinity : nx) - (ny === null ? -Infinity : ny)); });
      rowsEl.innerHTML = secRowsHtml(rs, secMx);
      [].forEach.call(box.querySelectorAll(".nss"), function (el) { el.setAttribute("aria-sort", +el.getAttribute("data-k") === key ? (dir < 0 ? "descending" : "ascending") : "none"); });
    }
    [].forEach.call(box.querySelectorAll(".nss"), function (el) {
      el.addEventListener("click", function () { sortBy(+el.getAttribute("data-k")); });
      el.addEventListener("keydown", function (e) { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); sortBy(+el.getAttribute("data-k")); } });
    });
    box.querySelector('.nss[data-k="2"]').setAttribute("aria-sort", "descending");
  }
  // ---------- Volatilidad (SPX, semanal) ----------
  function viewVolat() {
    setTitle("Volatilidad");
    var V = window.VOLAT || null, top = '<div class="topbar"><a href="#/">← Inicio</a></div>';
    if (!V || !isNum(V.spot)) { app.innerHTML = top + '<header class="phero"><h1>Volatilidad</h1><p class="sub">Informe semanal de volatilidad del S&amp;P 500.</p></header><div class="empty box" style="margin-top:18px;padding:34px 20px">Todavía no hay informe publicado. Aparecerá tras la próxima ejecución semanal (sábados por la mañana).</div>' + footer("rv"); return; }
    function n0(v) { return isNum(v) ? nf(v, 0) : "n.d."; }
    function n2(v) { return isNum(v) ? nf(v, 2) : "n.d."; }
    function sg(v, d) { return isNum(v) ? (v > 0 ? "+" : v < 0 ? "−" : "") + nf(Math.abs(v), d == null ? 2 : d) : "n.d."; }
    var h = top + '<header class="phero"><h1>Volatilidad</h1><p class="sub">Volatilidad implícita, gamma y niveles clave del S&amp;P 500. ' + esc(V.fecha || "") + (V.hora ? " · " + esc(V.hora) : "") + (/\.$/.test(V.hora || "") ? "" : ".") + "</p></header>";
    var fv = V.fvix || [], mv = V.mov || {};
    function kp(l, v, sub, tone) { return '<div class="kpi kq' + (tone ? " t-" + tone : "") + '"><small>' + esc(l) + "</small><span>" + v + "</span>" + (sub ? '<em class="ksub">' + sub + "</em>" : "") + "</div>"; }
    var pos = V.regimen === "positiva";
    var cards = '<div class="kpis vkp">' +
      kp("S&P 500", n0(V.spot), isNum(V.chg) ? sg(V.chg, 1).replace(".", ",") + "%" : "", isNum(V.chg) ? (V.chg >= 0 ? "ok" : "mal") : "") +
      (isNum(V.vix) ? kp("VIX", n2(V.vix), isNum(V.vixchg) ? sg(V.vixchg, 0) + "%" : "", isNum(V.vixchg) ? (V.vixchg <= 0 ? "ok" : "mal") : "") : "") +
      (isNum(V.vvix) ? kp("VVIX", n2(V.vvix), "") : "") +
      (isNum(mv.pts) ? kp("Impl. semanal", "±" + n0(mv.pts), n0(mv.lo) + " a " + n0(mv.hi)) : "") +
      (isNum(V.gflip) ? kp("G-Flip", n0(V.gflip), V.regimen ? "Gamma " + esc(V.regimen) : "") : "") +
      (isNum(V.callwall) ? kp("Call Wall", n0(V.callwall), "Resistencia") : "") +
      (isNum(V.putwall) ? kp("Put Wall", n0(V.putwall), "Soporte") : "") + "</div>";
    // mapa de niveles (visual: zonas de gamma, pastillas, distancias al SPX)
    var mapa = "", L = (V.niveles || []).filter(function (x) { return isNum(x.v); });
    if (L.length) {
      var all = L.map(function (x) { return x.v; }).concat([V.spot]); if (isNum(mv.lo)) all.push(mv.lo, mv.hi);
      var mn = Math.min.apply(null, all), mx = Math.max.apply(null, all), pad = (mx - mn) * 0.1 || 10; mn -= pad; mx += pad;
      var H = 520, Y = function (v) { return 24 + (mx - v) / (mx - mn) * (H - 48); };
      var pal = { res: ["#e9eefd", "#851a2e"], sop: ["#efeff2", "#111114"], flip: ["#f6ecd6", "#8a5a0a"] };
      var X1 = 168, X2 = 470, XM = (X1 + X2) / 2, svg = '<svg class="vmap" viewBox="0 0 615 ' + H + '" role="img" aria-label="Mapa de niveles del S&amp;P 500">';
      var GF = isNum(V.gflip) ? V.gflip : (L.filter(function (x) { return x.t === "flip"; })[0] || {}).v;
      if (isNum(GF)) {
        var yg = Y(GF);
        svg += '<rect x="' + X1 + '" y="4" width="' + (X2 - X1) + '" height="' + (yg - 4).toFixed(1) + '" rx="4" fill="#12803f" opacity=".20"/>' +
          '<rect x="' + X1 + '" y="' + yg.toFixed(1) + '" width="' + (X2 - X1) + '" height="' + (H - 4 - yg).toFixed(1) + '" rx="4" fill="#b3261e" opacity=".14"/>' +
          '<rect x="' + (X2 - 168) + '" y="10" width="160" height="22" rx="11" fill="#12803f"/>' +
          '<text x="' + (X2 - 88) + '" y="25" text-anchor="middle" font-size="11" textLength="132" lengthAdjust="spacingAndGlyphs" fill="#fff">GAMMA POSITIVA</text>' +
          '<text x="' + (X2 - 8) + '" y="48" text-anchor="end" font-size="10.5" textLength="130" lengthAdjust="spacingAndGlyphs" fill="#12803f">movimientos amortiguados</text>' +
          '<rect x="' + (X2 - 168) + '" y="' + (H - 32) + '" width="160" height="22" rx="11" fill="#b3261e"/>' +
          '<text x="' + (X2 - 88) + '" y="' + (H - 17) + '" text-anchor="middle" font-size="11" textLength="132" lengthAdjust="spacingAndGlyphs" fill="#fff">GAMMA NEGATIVA</text>' +
          '<text x="' + (X2 - 8) + '" y="' + (H - 40) + '" text-anchor="end" font-size="10.5" textLength="124" lengthAdjust="spacingAndGlyphs" fill="#b3261e">movimientos amplificados</text>';
      }
      if (isNum(mv.lo)) {
        var yh = Y(mv.hi), yl = Y(mv.lo);
        svg += '<rect x="' + (XM - 60) + '" y="' + yh.toFixed(1) + '" width="120" height="' + (yl - yh).toFixed(1) + '" rx="6" fill="#851a2e" opacity=".10"/>' +
          '<text x="' + XM + '" y="' + (yl - 6).toFixed(1) + '" text-anchor="middle" font-size="9.5" fill="#851a2e">rango implícito</text>';
      }
      var items = L.concat([{ n: "SPX", v: V.spot, t: "spot" }]).sort(function (a, b) { return b.v - a.v; }), GAP = 26, tys = [];
      items.forEach(function (x, i) { var y = Y(x.v); tys.push(i && y < tys[i - 1] + GAP ? tys[i - 1] + GAP : y); });
      items.forEach(function (x, i) {
        var y = Y(x.v), ty = tys[i];
        var spot = x.t === "spot", p = pal[x.t] || pal.sop, c = spot ? "#111114" : p[1], d = x.v - V.spot;
        svg += '<line x1="' + X1 + '" x2="' + X2 + '" y1="' + y.toFixed(1) + '" y2="' + y.toFixed(1) + '" stroke="' + c + '" stroke-width="' + (spot ? 2 : 1.3) + '"' + (spot ? "" : ' stroke-dasharray="5 4"') + "/>";
        if (spot) svg += '<circle cx="' + XM + '" cy="' + y.toFixed(1) + '" r="5.5" fill="#111114" stroke="#fff" stroke-width="2"/>';
        var lab = spot ? "SPX" : (x.t === "res" ? "▲ " : x.t === "sop" ? "▼ " : "◆ ") + esc(x.n);
        svg += (Math.abs(ty - y) > 1 ? '<polyline points="' + (X1 - 10) + "," + ty.toFixed(1) + " " + (X1 - 4) + "," + ty.toFixed(1) + " " + X1 + "," + y.toFixed(1) + '" fill="none" stroke="' + c + '" stroke-width="1" opacity=".55"/>' : '<line x1="' + (X1 - 10) + '" x2="' + X1 + '" y1="' + y.toFixed(1) + '" y2="' + y.toFixed(1) + '" stroke="' + c + '" stroke-width="1" opacity=".55"/>') +
          '<rect x="6" y="' + (ty - 11).toFixed(1) + '" width="150" height="22" rx="11" fill="' + (spot ? "#111114" : p[0]) + '"/>' +
          '<text x="81" y="' + (ty + 4).toFixed(1) + '" text-anchor="middle" font-size="12" font-weight="500" fill="' + (spot ? "#fff" : c) + '">' + lab + "</text>" +
          '<text x="' + (X2 + 14) + '" y="' + (ty + 4.5).toFixed(1) + '" font-size="13" font-weight="600" fill="' + c + '">' + n0(x.v) + "</text>" +
          (spot ? "" : '<text x="' + (X2 + 70) + '" y="' + (ty + 4.5).toFixed(1) + '" font-size="12" fill="#6e6a76">' + (d > 0 ? "+" : "−") + nf(Math.abs(d), 0) + " pts</text>");
      });
      var lg = '<div class="vleg"><span><i style="background:#851a2e"></i>Resistencias</span><span><i style="background:#111114"></i>Soportes</span><span><i style="background:#b7791f"></i>Flip de gamma</span><span><i style="background:#851a2e;opacity:.3"></i>Rango implícito</span><span><i style="background:#12803f;opacity:.5"></i>Gamma positiva</span><span><i style="background:#b3261e;opacity:.5"></i>Gamma negativa</span></div>' +
        '<p class="vcap">Distancia en puntos respecto al SPX. Por debajo del G-Flip los movimientos tienden a amplificarse (gamma negativa); por encima, a amortiguarse (gamma positiva).</p>';
      mapa = '<section class="block"><h3>Mapa de niveles</h3><div class="vmapw">' + svg + "</svg></div>" + lg + "</section>";
    }
    // gráfico de velas con zonas (oscuro, estilo plataforma de trading)
    var graf = "", HS = V.hist;
    if (HS && HS.c && HS.c.length > 20 && L.length) {
      var n = HS.c.length, W = 980, HH = 460, PL = 52, PR = 790, PT = 14, PB = 28, slots = n + 4, bw = (PR - PL) / slots;
      var lo = Math.min.apply(null, HS.l), hi = Math.max.apply(null, HS.h);
      L.forEach(function (x) { lo = Math.min(lo, x.v); hi = Math.max(hi, x.v); }); hi = Math.max(hi, V.spot); lo = Math.min(lo, V.spot);
      if (isNum(mv.lo)) { lo = Math.min(lo, mv.lo); hi = Math.max(hi, mv.hi); }
      var pd2 = (hi - lo) * 0.05; lo -= pd2; hi += pd2;
      var YY = function (v) { return PT + (hi - v) / (hi - lo) * (HH - PT - PB); }, XX = function (i) { return PL + (i + 0.5) * bw; };
      var g = '<svg class="vch" viewBox="0 0 ' + W + " " + HH + '" role="img" aria-label="Gráfico diario del S&amp;P 500 con las zonas de resistencia y soporte"><rect x="0" y="0" width="' + W + '" height="' + HH + '" rx="8" fill="#14161d"/>';
      var step = (hi - lo) > 1200 ? 200 : 100;
      for (var t = Math.ceil(lo / step) * step; t < hi; t += step) g += '<line x1="' + PL + '" x2="' + PR + '" y1="' + YY(t).toFixed(1) + '" y2="' + YY(t).toFixed(1) + '" stroke="#262a35" stroke-width="1"/><text x="' + (PL - 6) + '" y="' + (YY(t) + 3.5).toFixed(1) + '" text-anchor="end" font-size="10.5" fill="#7d8494">' + nf(t, 0) + "</text>";
      var rs = L.filter(function (x) { return x.t === "res"; }).map(function (x) { return x.v; }), ss = L.filter(function (x) { return x.t === "sop"; }).map(function (x) { return x.v; });
      function zone(a, b, c, lab) { if (!a.length) return ""; var z1 = Math.max.apply(null, a), z2 = Math.min.apply(null, a); if (a.length < 2) { z1 += 8; z2 -= 8; } return '<rect x="' + PL + '" y="' + YY(z1).toFixed(1) + '" width="' + (PR - PL) + '" height="' + (YY(z2) - YY(z1)).toFixed(1) + '" fill="' + c + '" opacity=".16"/>'; }
      g += zone(rs, 0, "#e5484d") + zone(ss, 0, "#26a269");
      var mths = ["ene", "feb", "mar", "abr", "may", "jun", "jul", "ago", "sep", "oct", "nov", "dic"], lastM = "";
      HS.d.forEach(function (d, i) { var m = d.slice(5, 7); if (m !== lastM) { lastM = m; g += '<line x1="' + XX(i).toFixed(1) + '" x2="' + XX(i).toFixed(1) + '" y1="' + PT + '" y2="' + (HH - PB) + '" stroke="#1d212b"/><text x="' + XX(i).toFixed(1) + '" y="' + (HH - 9) + '" font-size="10.5" fill="#7d8494">' + mths[+m - 1] + "</text>"; } });
      for (var i = 0; i < n; i++) {
        var up = HS.c[i] >= HS.o[i], cl = up ? "#26a269" : "#e5484d", x = XX(i), yb1 = YY(Math.max(HS.o[i], HS.c[i])), yb2 = YY(Math.min(HS.o[i], HS.c[i]));
        g += '<line x1="' + x.toFixed(1) + '" x2="' + x.toFixed(1) + '" y1="' + YY(HS.h[i]).toFixed(1) + '" y2="' + YY(HS.l[i]).toFixed(1) + '" stroke="' + cl + '" stroke-width="1"/><rect x="' + (x - bw * 0.32).toFixed(1) + '" y="' + yb1.toFixed(1) + '" width="' + (bw * 0.64).toFixed(1) + '" height="' + Math.max(1, yb2 - yb1).toFixed(1) + '" fill="' + cl + '"/>';
      }
      var ema = [], k = 2 / 21; HS.c.forEach(function (c, i) { ema.push(i ? c * k + ema[i - 1] * (1 - k) : c); });
      for (var j = 1; j < n; j++) g += '<line x1="' + XX(j - 1).toFixed(1) + '" y1="' + YY(ema[j - 1]).toFixed(1) + '" x2="' + XX(j).toFixed(1) + '" y2="' + YY(ema[j]).toFixed(1) + '" stroke="' + (ema[j] >= ema[j - 1] ? "#35e06b" : "#ff3b5c") + '" stroke-width="2.6" stroke-linecap="round"/>';
      var pc = { res: "#e5484d", sop: "#26a269", flip: "#d4a017" }, items = L.map(function (x) { return { n: x.n, v: x.v, c: pc[x.t] || "#9aa3b5", t: x.t }; });
      items.push({ n: "SPX", v: V.spot, c: "#f2c230", t: "spot" });
      items.sort(function (a, b) { return b.v - a.v; });
      var usd = [];
      items.forEach(function (x) {
        var y = YY(x.v), ty = y; usd.forEach(function (u) { if (Math.abs(ty - u) < 19) ty = u + 19; }); usd.push(ty);
        var sp = x.t === "spot";
        g += '<line x1="' + PL + '" x2="' + PR + '" y1="' + y.toFixed(1) + '" y2="' + y.toFixed(1) + '" stroke="' + x.c + '" stroke-width="' + (sp ? 1.2 : x.t === "flip" ? 1.8 : 1.3) + '" stroke-dasharray="' + (sp ? "2 3" : x.t === "flip" ? "0" : "6 4") + '"/>' +
          '<line x1="' + PR + '" x2="' + (PR + 8) + '" y1="' + y.toFixed(1) + '" y2="' + ty.toFixed(1) + '" stroke="' + x.c + '"/>' +
          '<rect x="' + (PR + 8) + '" y="' + (ty - 9).toFixed(1) + '" width="176" height="18" rx="3" fill="' + x.c + '"/><text x="' + (PR + 14) + '" y="' + (ty + 4).toFixed(1) + '" font-size="11" font-weight="700" fill="' + (sp || x.t === "flip" ? "#14161d" : "#fff") + '">' + esc(x.n) + "  " + nf(x.v, 0) + "</text>";
      });
      if (isNum(mv.lo)) g += '<rect x="' + (PR - 12) + '" y="' + YY(mv.hi).toFixed(1) + '" width="12" height="' + (YY(mv.lo) - YY(mv.hi)).toFixed(1) + '" fill="#f2c230" opacity=".4"/>';
      g += '<circle cx="' + XX(n + 1).toFixed(1) + '" cy="' + YY(V.spot).toFixed(1) + '" r="4.5" fill="#f2c230" stroke="#14161d" stroke-width="1.5"/></svg>';
      graf = '<section class="block" style="margin-top:26px"><h3>Gráfico con zonas</h3><div class="vchw">' + g + '</div><div class="vleg"><span><i style="background:#e5484d"></i>Zona de resistencia</span><span><i style="background:#26a269"></i>Zona de soporte</span><span><i style="background:#d4a017"></i>G-Flip</span><span><i style="background:#f2c230"></i>SPX y rango implícito de hoy</span></div><p class="vcap">Velas diarias del S&amp;P 500 de los últimos seis meses. La línea gruesa es la media de 20 sesiones (verde si sube, roja si baja). Las bandas sombreadas marcan las zonas entre los dos primeros niveles de cada lado.</p></section>';
    }
    var txt = "";
    function vSent(t) {
      return String(t).replace(/EE\. ?UU\./g, "EE.\u0001UU.").replace(/\b(p|ej|aprox|etc)\.\s/gi, "$1.\u0001").split(/(?<=[.!?])\s+(?=[A-ZÁÉÍÓÚÑ¿¡])/).map(function (x) { return x.replace(/\u0001/g, " ").trim(); }).filter(Boolean);
    }
    function vGroups(sents, rules, first) {
      var g = {}, order = [];
      sents.forEach(function (x, i) {
        var k = null;
        rules.some(function (r) { if (r[1].test(x)) { k = r[0]; return true; } return false; });
        if (!k) k = first;
        if (!g[k]) { g[k] = []; order.push(k); }
        g[k].push(x);
      });
      return { g: g, order: order };
    }
    function vRows(sents, rules, first, pref) {
      var r = vGroups(sents, rules, first), ord = pref.filter(function (k) { return r.g[k]; }).concat(r.order.filter(function (k) { return pref.indexOf(k) < 0; }));
      return '<div class="vrows">' + ord.map(function (k) { return '<div class="vrow"><span class="vrl">' + esc(k) + '</span><ul>' + r.g[k].map(function (x) { return "<li>" + esc(x) + "</li>"; }).join("") + "</ul></div>"; }).join("") + "</div>";
    }
    var VR1 = [["Volatilidad", /\bVVIX\b|\bVIX\b|futuro de|futuros/], ["Catalizador del día", /catalizador|se publica|\bIPC\b|\bNFP\b|agenda|resultados de|reunión del/i],
      ["Gamma y flip", /^(?!Por (arriba|abajo))(?=.*(gamma|G-Flip|Flip))/], ["Resistencias", /^Por arriba|resistencia|Call Wall/i], ["Soportes", /^Por abajo|soporte|Put Wall/i], ["Movimiento esperado", /straddle|movimiento|rango impl/i]];
    var VR2 = [["Escenario bajista", /^Si .*\b(pierde|pierda|cae|rompe|rompa|perfora)/i], ["Escenario alcista", /^Si .*\b(recupera|recupere|supera|supere|sube|mantiene)/i]];
    if (V.sintesis) txt += '<section class="block"><h3>En síntesis</h3>' + vRows(vSent(V.sintesis), VR1, "Cierre y apertura", ["Cierre y apertura", "Catalizador del día", "Volatilidad", "Movimiento esperado", "Gamma y flip", "Resistencias", "Soportes"]) + "</section>";
    if (V.lecturas && V.lecturas.length) txt += '<section class="block" style="margin-top:22px"><h3>Lecturas clave</h3><div class="vrows">' + V.lecturas.map(function (x) { return '<div class="vrow"><span class="vrl">' + esc(x.k || "") + "</span><ul><li>" + esc(x.v || "") + "</li></ul></div>"; }).join("") + "</div></section>";
    if (V.conclusion) { var cs = vSent(V.conclusion); txt += '<section class="block" style="margin-top:22px"><h3>Conclusión</h3>' + vRows(cs, VR2, "Clave del día", ["Clave del día", "Escenario bajista", "Escenario alcista"]) + "</section>"; }
    h += cards;
    if (mapa || txt) h += '<div class="grid2 vgrid">' + mapa + "<div>" + txt + "</div></div>";
    if (V.ref) h += '<details class="how"><summary>Referencia externa</summary><p class="note">' + esc(V.ref) + "</p></details>";
    h += '<p class="note">' + esc(V.notas || "Niveles de gamma y G-Flip calculados con interés abierto y gamma del mercado de opciones bajo la hipótesis estándar (mercado largo en calls y corto en puts). Son estimaciones propias y pueden diferir de las de otros proveedores.") + " Documento informativo y educativo, no constituye asesoramiento ni recomendación. Los derivados conllevan riesgo elevado.</p>";
    app.innerHTML = h + footer("rv").replace(/<span>Datos a [^<]*<\/span>/, "<span>Datos de mercado a " + esc(V.fecha || "") + "</span>");
  }

  // ---------- estado de los datos ----------
  // Fechas en cualquiera de los formatos de los ficheros de datos: dd/mm/aaaa, aaaa-mm-dd, "4 de diciembre de 2026", "2 dic 2026" o "nov 2026"
  var MES3 = ["ene", "feb", "mar", "abr", "may", "jun", "jul", "ago", "sep", "oct", "nov", "dic"];
  function anyDate(s) {
    s = String(s || "").trim().toLowerCase(); var m, i;
    if ((m = /^(\d{1,2})\/(\d{1,2})\/(\d{4})/.exec(s))) return new Date(+m[3], +m[2] - 1, +m[1]);
    if ((m = /^(\d{4})-(\d{2})-(\d{2})/.exec(s))) return new Date(+m[1], +m[2] - 1, +m[3]);
    if ((m = /^(\d{1,2})\s+(?:de\s+)?([a-záéíóú]+)\.?\s+(?:de\s+)?(\d{4})/.exec(s)) && (i = MES3.indexOf(m[2].slice(0, 3))) > -1) return new Date(+m[3], i, +m[1]);
    if ((m = /^([a-záéíóú]+)\.?\s+(?:de\s+)?(\d{4})$/.exec(s)) && (i = MES3.indexOf(m[1].slice(0, 3))) > -1) return new Date(+m[2], i, 1);
    return null;
  }
  function day0(d) { return new Date(d.getFullYear(), d.getMonth(), d.getDate()); }
  function fmtD(d) { return d ? ("0" + d.getDate()).slice(-2) + "/" + ("0" + (d.getMonth() + 1)).slice(-2) + "/" + d.getFullYear() : "–"; }
  // días laborables (lunes a viernes) transcurridos desde la fecha hasta hoy, sin contar la propia fecha
  // Festivos en los que no hay valor liquidativo ni sesión: calendario TARGET (euro) y bolsa de EE. UU. Si el festivo cae en sábado se pasa al viernes y si cae en domingo, al lunes (como la bolsa de EE. UU.)
  var FESTC = {};
  function pascua(y) {
    var a = y % 19, b = Math.floor(y / 100), c = y % 100, d = Math.floor(b / 4), e = b % 4, f = Math.floor((b + 8) / 25), g = Math.floor((b - f + 1) / 3), h = (19 * a + b - d - g + 15) % 30, i = Math.floor(c / 4), k = c % 4, l = (32 + 2 * e + 2 * i - h - k) % 7, m = Math.floor((a + 11 * h + 22 * l) / 451);
    return new Date(y, Math.floor((h + l - 7 * m + 114) / 31) - 1, ((h + l - 7 * m + 114) % 31) + 1);
  }
  function nthDow(y, mo, wd, n) {
    if (n > 0) { var d = new Date(y, mo, 1); d.setDate(1 + ((wd - d.getDay() + 7) % 7) + 7 * (n - 1)); return d; }
    var u = new Date(y, mo + 1, 0); u.setDate(u.getDate() - ((u.getDay() - wd + 7) % 7)); return u;
  }
  function festivos(y) {
    if (FESTC[y]) return FESTC[y];
    var s = {}, P = pascua(y);
    function key(d) { return d.getFullYear() * 10000 + (d.getMonth() + 1) * 100 + d.getDate(); }
    function add(d, obs) { var x = new Date(d.getFullYear(), d.getMonth(), d.getDate()); if (obs) { if (x.getDay() === 6) x.setDate(x.getDate() - 1); else if (!x.getDay()) x.setDate(x.getDate() + 1); } s[key(x)] = 1; }
    add(new Date(y, 0, 1)); add(new Date(P.getFullYear(), P.getMonth(), P.getDate() - 2)); add(new Date(P.getFullYear(), P.getMonth(), P.getDate() + 1));
    add(new Date(y, 4, 1)); add(new Date(y, 11, 25), true); add(new Date(y, 11, 26));
    add(nthDow(y, 0, 1, 3)); add(nthDow(y, 1, 1, 3)); add(nthDow(y, 4, 1, -1)); add(new Date(y, 5, 19), true); add(new Date(y, 6, 4), true); add(nthDow(y, 8, 1, 1)); add(nthDow(y, 10, 4, 4));
    return (FESTC[y] = s);
  }
  function esHabil(d) { var w = d.getDay(); return !!w && w !== 6 && !festivos(d.getFullYear())[d.getFullYear() * 10000 + (d.getMonth() + 1) * 100 + d.getDate()]; }
  function bizLag(d, ref) {
    if (!d) return null;
    var a = day0(d), b = day0(ref || new Date()), n = 0;
    if (a >= b) return 0;
    for (var x = new Date(a.getFullYear(), a.getMonth(), a.getDate() + 1); x <= b; x.setDate(x.getDate() + 1)) { if (esHabil(x)) n++; }
    return n;
  }
  function calLag(d) { return d ? Math.round((day0(new Date()) - day0(d)) / 864e5) : null; }
  function dataFeeds() {
    var N = window.NOTA || {}, A = window.AMPLITUD_DATA || {}, Q = window.COT || {}, T = window.TECNICO || {}, CI = window.CINTA || {}, CM = window.COMMENTS || {};
    var etfMeta = (window.DATAETF && window.DATAETF.meta) || {};
    var comm = []; Object.keys(CM).forEach(function (k) { (CM[k] || []).forEach(function (x) { comm.push(x.d); }); });
    return [
      { n: "Fondos de renta variable y renta fija", d: anyDate(META.rv || META.rf), f: "Cada día laborable", o: "Automática, desde las hojas de datos", lag: 1, h: "#/rv" },
      { n: "ETF Ucits", d: anyDate(etfMeta.etf), f: "Cada día laborable", o: "Automática, desde la hoja ETF Ucits", lag: 1, h: "#/ucits" },
      { n: "ETF Pro", d: anyDate(etfMeta.etf), f: "Cada día laborable", o: "Automática, desde la hoja ETF Pro", lag: 1, h: "#/usa" },
      { n: "Sectores de EE. UU. (inicio)", d: anyDate(N.actual && N.actual.fecha), f: "Cada día laborable", o: "Automática, antes de la apertura", lag: 1, h: "#/" },
      { n: "Análisis", d: anyDate(wkSnap().d), f: "Cada semana", o: "Automática, cuando todos los fondos tienen el VL del viernes", days: 12, h: "#/estado" },
      { n: "Bonos (amplitud)", d: anyDate((window.BONOS_DATA || {}).actualizado), f: "Cada sesión", o: "Desde la hoja de amplitud del Drive", lag: 2, h: "#/amplitud" },
      { n: "Sentimiento (amplitud)", d: anyDate(((window.SENT_DATA || {}).ratios || {}).actualizado), f: "Cada sesión", o: "Desde la hoja de amplitud del Drive", lag: 2, h: "#/amplitud" },
      { n: "Amplitud del NYSE y NASDAQ", d: anyDate(A.actualizado), f: "Cada sesión", o: "Desde la hoja de amplitud del Drive", lag: 2, h: "#/amplitud" },
      { n: "Técnico MES", d: anyDate(T.fecha), f: "Cada mes", o: "Imágenes subidas a mano", days: 35, h: "#/tecnico" }
    ].map(function (x) {
      var st = "ok", why = "";
      if (x.info) st = "info";
      else if (!x.d) { st = "rev"; why = "Sin fecha reconocible"; }
      else if (x.next) { if (calLag(x.next) > 2) { st = "late"; why = "La revisión tocaba el " + fmtD(x.next); } }
      else if (x.days) { var cl = calLag(x.d); if (cl > x.days) { st = "late"; why = cl + " días desde el último dato"; } }
      else { var bl = bizLag(x.d); if (bl > x.lag) { st = "late"; why = bl + " días laborables sin actualizar"; } }
      x.st = st; x.why = why; return x;
    });
  }
  function dataHealth() { var F = dataFeeds(); return { feeds: F, late: F.filter(function (x) { return x.st === "late" || x.st === "rev"; }) }; }
  function viewDatos() {
    setTitle("Estado de los datos");
    var H = dataHealth(), F = H.feeds, chk = F.filter(function (x) { return x.st !== "info"; }), ok = chk.filter(function (x) { return x.st === "ok"; }).length;
    var lab = { ok: "Al día", late: "Atrasado", rev: "Revisar", info: "Según envíos" };
    function dRow(x) {
      return '<tr><td class="fund"><a href="' + x.h + '"><b>' + esc(x.n) + "</b></a><small>" + esc(x.f) + " · " + esc(x.o) + "</small></td>" +
        '<td class="num">' + (x.month && x.d ? esc(MESES[x.d.getMonth()] + " " + x.d.getFullYear()) : esc(fmtD(x.d))) + '</td><td><span class="dst ' + x.st + '">' + lab[x.st] + "</span>" + (x.why ? "<small>" + esc(x.why) + "</small>" : "") + "</td></tr>";
    }
    // VL esperado: el último día laborable anterior a hoy; se marca todo fondo o ETF cuyo VL va por detrás
    var expD = day0(new Date()); do { expD.setDate(expD.getDate() - 1); } while (!esHabil(expD));
    var vlRows = FUNDS.map(function (f) { return { f: f, k: f.t === "rf" ? "RF" : "RV" }; }).concat(ETFF.map(function (f) { return { f: f, k: tipoTxt(f) }; }));
    vlRows.forEach(function (r) { var d = anyDate(r.f.nd); r.d = d; r.lag = d ? bizLag(d, expD) : 99; });
    var vlLate = vlRows.filter(function (r) { return r.lag > 0; }).sort(function (a, b) { return b.lag - a.lag || String(a.f.n).localeCompare(String(b.f.n)); });
    var all = FUNDS.concat(ETFF), lagF = vlLate;
    var noRet = all.filter(function (f) { var r = f.ret || {}; return !isNum(r.m1) && !isNum(r.ytd) && !isNum(r.y1); });
    var no3 = all.filter(function (f) { return f.ret && !isNum(f.ret.y3); });
    function names(l, withNd) { return l.length ? l.slice(0, 12).map(function (f) { return '<a href="#/fondo/' + encodeURIComponent(f.id) + '">' + esc(f.n) + "</a>" + (withNd ? " (VL " + esc(f.nd || "sin fecha") + ")" : ""); }).join(", ") + (l.length > 12 ? " y " + (l.length - 12) + " más" : "") + "." : "Ninguno."; }
    var h = '<div class="topbar"><a href="#/">← Inicio</a></div><h1>Estado de los datos</h1><p class="sub">Cuándo se actualizó por última vez cada bloque de la web y si llega al día. Sirve para detectar a tiempo una actualización que no ha corrido.</p>';
    h += '<div class="kpis">' + kpi("Bloques al día", ok + " de " + chk.length, true) + kpi("Atrasados o por revisar", String(H.late.length)) + kpi("Último dato de fondos", esc(META.rv || META.rf || "–")) + kpi("Fondos y ETF con VL atrasado", String(lagF.length)) + "</div>";
    var vlTot = vlRows.length, vlOk = vlTot - vlLate.length, vlBy = function (k) { return vlRows.filter(function (r) { return r.k === k; }); };
    h += '<h2 class="sec">Valor liquidativo de fondos y ETF</h2><div class="box dvl">';
    h += "<p>" + (vlLate.length ? "<b>" + vlLate.length + " de " + vlTot + "</b> con el VL de hace dos días o más. El resto (" + vlOk + ") está al día." : "<b>Todo al día.</b> Los " + vlTot + " fondos y ETF tienen el VL del " + fmtD(expD) + " o posterior.") +
      " Lo normal es tener el VL del día anterior (" + fmtD(expD) + "); se avisa si es de hace dos días laborables o más. Fondos RV " + vlBy("RV").filter(function (r) { return r.lag > 0; }).length + " atrasados de " + vlBy("RV").length + ", RF " + vlBy("RF").filter(function (r) { return r.lag > 0; }).length + " de " + vlBy("RF").length + ["ETF Ucits", "ETF Pro"].map(function (k) { return ", " + k + " " + vlBy(k).filter(function (r) { return r.lag > 0; }).length + " de " + vlBy(k).length; }).join("") + ".</p>";
    if (vlLate.length) h += '<div class="table-wrap dtab"><table><thead><tr><th scope="col">Fondo o ETF</th><th scope="col">Tipo</th><th scope="col">VL desde</th><th scope="col">Antigüedad del VL</th></tr></thead><tbody>' + vlLate.map(function (r) {
      return '<tr><td class="fund"><a href="#/fondo/' + encodeURIComponent(r.f.id) + '"><b>' + esc(r.f.n) + "</b></a></td><td>" + r.k + '</td><td class="num">' + esc(r.d ? fmtD(r.d) : "sin fecha") + '</td><td class="num">' + (r.lag >= 99 ? "–" : "hace " + (r.lag + 1) + " días laborables") + "</td></tr>";
    }).join("") + "</tbody></table></div>";
    h += "</div>";
    h += '<h2 class="sec">Bloques de la web</h2><div class="table-wrap dtab"><table><thead><tr><th scope="col">Bloque</th><th scope="col">Último dato</th><th scope="col">Estado</th></tr></thead><tbody>' + F.map(dRow).join("") + "</tbody></table></div>";
    h += '<h2 class="sec">Comprobaciones de calidad</h2><div class="box dchk">' +
      "<p><b>Sin rentabilidades</b> (la hoja no trae datos de 1 mes, año ni 1 año): " + names(noRet) + "</p>" +
      '<div class="dl"><b>Sin historial de 3 años</b>: ' + no3.length + " de " + all.length + ". Es normal en fondos y ETF recientes; quedan fuera de las métricas a 3 años." + (no3.length ? ' <details class="dmore"><summary>Ver cuáles</summary>' + no3.map(function (f) { return '<a href="#/fondo/' + encodeURIComponent(f.id) + '">' + esc(f.n) + "</a>"; }).join(", ") + "." + "</details>" : "") + "</div>" + "</div>";
    h += '<details class="how"><summary>Cómo se calcula</summary><p class="note">Un bloque diario está al día si su último dato no tiene más de un día laborable de antigüedad (dos en amplitud, cotizaciones y cinta, que dependen del cierre de EE. UU.). El resumen semanal admite ocho días naturales, el análisis técnico treinta y cinco, y las Carteras IA se dan por atrasadas si pasan dos días de la fecha de revisión prevista. El valor liquidativo de fondos y ETF se compara con el del último día laborable anterior a hoy: el que va por detrás se considera atrasado. Los fines de semana no cuentan como días laborables.</p></details>';
    app.innerHTML = h + footer("rv");
  }

  // ---------- router ----------
  // Cabecera tipo banner en todas las páginas interiores
  var decorating = false;
  function decorate() {
    if (decorating) return;
    var kids = app.children, h1 = null, fh = null;
    for (var i = 0; i < kids.length; i++) {
      if (kids[i].classList.contains("hero") || kids[i].classList.contains("phero")) return;
      if (kids[i].tagName === "H1") { h1 = kids[i]; break; }
      if (kids[i].classList.contains("fhead") || kids[i].classList.contains("page-head")) { fh = kids[i]; break; }
    }
    decorating = true;
    try {
      if (fh) { fh.classList.add("phero"); fh.setAttribute("data-r", (location.hash.split("/")[1] || "").split("?")[0]); return; }
      if (!h1) return;
      var w = document.createElement("header"); w.className = "phero"; w.setAttribute("data-r", (location.hash.split("/")[1] || "").split("?")[0]);
      app.insertBefore(w, h1); w.appendChild(h1);
      while (w.nextElementSibling && w.nextElementSibling.matches("p.sub, .sel")) w.appendChild(w.nextElementSibling);
    } finally { decorating = false; }
  }
  if (window.MutationObserver) new MutationObserver(decorate).observe(app, { childList: true });

  // ---------- ETF: seguimiento y caídas (privado) ----------

  // ---------- amplitud de mercado (datos cifrados) ----------
  var AMP = { data: null, range: 126, mk: "nyse", hist: null, histLoading: false, histErr: false, from: null, to: null, last: "" };
  // histórico de 20 años (amplitud_hist.js): solo se descarga al elegir 5 o 20 años en el NYSE o el NASDAQ
  function ampLarge(k) {
    var D = k === "nasdaq" ? AMP.data.nasdaq : AMP.data, H = AMP.hist && AMP.hist[k], hc = AMP.hist && AMP.hist.cols && AMP.hist.cols[k];
    if (!H || !H.length || !hc || hc.join() !== D.cols.join()) return D;
    var f0 = D.rows[0][0], pre = H.filter(function (r) { return r[0] < f0; });
    return { cols: D.cols, rows: pre.concat(D.rows) };
  }
  // ventana visible de los gráficos de NYSE y NASDAQ: últimas N sesiones, o un tramo elegido con fechas o arrastrando sobre un gráfico
  function ampCustom() { return !!(AMP.from || AMP.to); }
  function ampWin(all) {
    var n = all.length, i0, i1 = n;
    if (ampCustom()) {
      if (AMP.to) while (i1 > 0 && all[i1 - 1][0] > AMP.to) i1--;
      if (AMP.from) { i0 = 0; while (i0 < i1 && all[i0][0] < AMP.from) i0++; } else i0 = Math.max(0, i1 - Math.min(AMP.range, n));
      if (i1 - i0 < 10) i0 = Math.max(0, i1 - 10);
    } else i0 = n - Math.min(AMP.range, n);
    AMP.last = all[n - 1][0]; AMP.win = [all[i0][0], all[i1 - 1][0], i1 - i0];
    return [i0, i1];
  }
  function ampNeedsHist() {
    var pk = AMP.mk === "nasdaq" ? AMP.data.nasdaq : AMP.data, f0 = pk && pk.rows ? pk.rows[0][0] : "";
    if (!ampCustom()) return AMP.range > 420;
    return !!((AMP.from && AMP.from < f0) || (AMP.to && AMP.to < f0) || (!AMP.from && AMP.range > 420));
  }
  function ampTb() {
    var w = AMP.win || ["", "", 0], mx = AMP.last || w[1];
    return '<div class="amp-tb"><label>Desde <input type="date" data-f="from" min="2006-12-26" max="' + mx + '" value="' + (AMP.from || w[0]) + '"></label><label>Hasta <input type="date" data-f="to" min="2006-12-26" max="' + mx + '" value="' + (AMP.to || w[1]) + '"></label>' +
      (ampCustom() ? '<button type="button" class="catchip" data-zr>Ver todo el periodo</button>' : "") + '<span class="amp-hint">Arrastra sobre un gráfico para ampliar ese tramo</span></div>';
  }
  function ampZoom(d0, d1, head) { AMP.from = d0; AMP.to = d1; ampRender(head); }
  function ampHistOn() { return /amplitud/.test(location.hash); }
  function ampLoadHist(head) {
    AMP.histLoading = true;
    var s = document.createElement("script");
    s.src = "amplitud_hist.js?v=" + encodeURIComponent((AMP.data && AMP.data.actualizado) || "1");
    s.onload = function () { AMP.histLoading = false; AMP.hist = window.AMPLITUD_HIST || null; if (!AMP.hist) AMP.histErr = true; if (ampHistOn()) ampRender(head); };
    s.onerror = function () { AMP.histLoading = false; AMP.histErr = true; if (ampHistOn()) ampRender(head); };
    document.head.appendChild(s);
  }
  function ampHistNote() {
    if (AMP.hist || !ampNeedsHist()) return "";
    return '<p class="est-p">' + (AMP.histErr ? "No se pudo cargar el histórico de 20 años: se muestran las últimas sesiones publicadas." : "Cargando el histórico de 20 años…") + "</p>";
  }
  function ampRng() {
    return [[63, "3 meses"], [126, "6 meses"], [252, "1 año"], [1260, "5 años"], [9999, "20 años"]].map(function (r) { return '<button type="button" class="catchip" data-r="' + r[0] + '" aria-pressed="' + (!ampCustom() && AMP.range === r[0]) + '">' + r[1] + "</button>"; }).join("");
  }
  function sma(a, n) { return a.map(function (_, i) { if (i < n - 1) return null; var s = 0; for (var j = i - n + 1; j <= i; j++) s += a[j]; return s / n; }); }
  function ampW() { var w = window.innerWidth; return w < 900 ? 640 : w < 1250 ? Math.max(700, w - 400) : Math.max(560, Math.min(1000, Math.round((w - 340) / 2 - 70))); }
  function lineChart(dates, series, o) {
    o = o || {};
    var W = ampW(), H = o.h || (W > 640 ? 250 : 240), L = 52, R = 12, T = 12, B = 26, all = [];
    series.forEach(function (s) { s.v.forEach(function (v) { if (v !== null && v !== undefined) all.push(v); }); });
    (o.lines || []).forEach(function (l) { all.push(l.y); });
    var mn = Math.min.apply(null, all), mx = Math.max.apply(null, all), pad = (mx - mn) * 0.06 || 1;
    if (o.min !== undefined) mn = o.min; else mn -= pad;
    if (o.max !== undefined) mx = o.max; else mx += pad;
    var n = dates.length;
    function X(i) { return L + i / Math.max(1, n - 1) * (W - L - R); }
    function Y(v) { return T + (mx - v) / (mx - mn) * (H - T - B); }
    var g = "", tk = ticks(mn, mx, 4), d = dd(tk);
    if (o.bg) { // índice como silueta gris, con su propia escala
      var bv = o.bg.filter(function (v) { return v !== null && v !== undefined; }), b0 = Math.min.apply(null, bv), b1 = Math.max.apply(null, bv), br = (b1 - b0) || 1, bp = [], f = -1, l = 0;
      o.bg.forEach(function (v, i) { if (v === null || v === undefined) return; if (f < 0) f = i; l = i; bp.push("L" + X(i).toFixed(1) + " " + (H - B - 8 - (v - b0) / br * (H - T - B - 16)).toFixed(1)); });
      if (bp.length > 1) g += '<path d="M' + X(f).toFixed(1) + " " + (H - B) + bp.join("") + "L" + X(l).toFixed(1) + " " + (H - B) + 'Z" fill="rgba(60,70,100,.13)"/>';
    }
    tk.forEach(function (v) { g += '<line x1="' + L + '" x2="' + (W - R) + '" y1="' + Y(v).toFixed(1) + '" y2="' + Y(v).toFixed(1) + '" stroke="rgba(10,10,10,.16)"/><text x="' + (L - 6) + '" y="' + (Y(v) + 4).toFixed(1) + '" text-anchor="end" font-size="11" fill="#111114">' + nf(Math.abs(v) < 1e-9 ? 0 : v, d) + "</text>"; });
    (o.lines || []).forEach(function (l) { g += '<line x1="' + L + '" x2="' + (W - R) + '" y1="' + Y(l.y).toFixed(1) + '" y2="' + Y(l.y).toFixed(1) + '" stroke="' + (l.c || "#851a2e") + '" stroke-dasharray="5 4" opacity=".7"/><text x="' + (W - R - 2) + '" y="' + (Y(l.y) - 4).toFixed(1) + '" text-anchor="end" font-size="10.5" fill="' + (l.c || "#b01030") + '">' + esc(l.t || "") + "</text>"; });
    var step = Math.max(1, Math.round(n / (window.innerWidth < 900 ? 4 : 6)));
    for (var i = 0; i < n; i += step) { var p = dates[i].split("-"); g += '<text x="' + X(i).toFixed(1) + '" y="' + (H - 8) + '" text-anchor="middle" font-size="11" fill="#111114">' + p[2] + "/" + p[1] + "/" + p[0].slice(2) + "</text>"; }
    var base = Math.max(mn, Math.min(mx, 0));
    series.forEach(function (s) {
      if (s.bar) { // barras desde cero: verde arriba y rojo abajo
        var bw = Math.max(0.8, (W - L - R) / Math.max(1, n) * 0.8).toFixed(1), up = "", dn = "";
        s.v.forEach(function (v, i) { if (v === null || v === undefined) return; var seg = "M" + X(i).toFixed(1) + " " + Y(base).toFixed(1) + "V" + Y(v).toFixed(1); if (v >= 0) up += seg; else dn += seg; });
        g += '<path d="' + up + '" stroke="#1f7a4d" stroke-width="' + bw + '" fill="none"/><path d="' + dn + '" stroke="#b3283d" stroke-width="' + bw + '" fill="none"/>';
        return;
      }
      if (s.area) {
        var ap = [], a0 = -1, a1 = 0;
        s.v.forEach(function (v, i) { if (v === null || v === undefined) return; if (a0 < 0) a0 = i; a1 = i; ap.push("L" + X(i).toFixed(1) + " " + Y(v).toFixed(1)); });
        if (ap.length > 1) g += '<path d="M' + X(a0).toFixed(1) + " " + Y(base).toFixed(1) + ap.join("") + "L" + X(a1).toFixed(1) + " " + Y(base).toFixed(1) + 'Z" fill="' + s.c + '" opacity=".3"/>';
      }
      var pts = [], pen = "";
      s.v.forEach(function (v, i) { if (v === null || v === undefined) { pen = ""; return; } pts.push((pen ? "L" : "M") + X(i).toFixed(1) + " " + Y(v).toFixed(1)); pen = "1"; });
      g += '<path d="' + pts.join("") + '" fill="none" stroke="' + s.c + '" stroke-width="' + (s.w || 1.8) + '"' + (s.dash ? ' stroke-dasharray="5 4"' : "") + ' stroke-linejoin="round"/>';
    });
    return '<svg class="amp-svg" viewBox="0 0 ' + W + " " + H + '" data-n="' + n + '" role="img">' + g + '<line class="xh" y1="' + T + '" y2="' + (H - B) + '" stroke="#1a1220" stroke-opacity=".35" style="display:none"/></svg>';
  }
  function viewAmplitud() {
    setTitle("Amplitud");
    var head = '<div class="topbar"><a href="#/">← Inicio</a></div><header class="phero"><h1>Amplitud de mercado</h1><p class="sub">Cuántos valores del NYSE, del NASDAQ y del EuroStoxx 600 acompañan la subida o la caída del índice. Si pocos valores sostienen el mercado, el movimiento es frágil.</p></header>';
    if (AMP.data) return ampRender(head);
    if (window.AMPLITUD_DATA) { AMP.data = window.AMPLITUD_DATA; return ampRender(head); }
    app.innerHTML = head + '<div class="empty box">No hay datos de amplitud publicados todavía.</div>' + footer("rv");
  }
  function ampSwitch() {
    var mks = [["nyse", "NYSE"]];
    if (AMP.data.nasdaq) mks.push(["nasdaq", "NASDAQ"]);
    if (AMP.data.eurostoxx) mks.push(["eurostoxx", "EuroStoxx"]);
    if (window.BONOS_DATA) mks.push(["bonos", "Bonos"]);
    if (window.SENT_DATA) mks.push(["sent", "Sentimiento"]);
    if (window.SUELOS) mks.push(["suelos", "Suelos"]);
    if (window.ESTUDIO) mks.push(["estudio", "Estudio"]);
    if (mks.length < 2) return "";
    return '<div class="catbar" role="group" aria-label="Mercado">' + mks.map(function (m) { return '<button type="button" class="catchip" data-m="' + m[0] + '" aria-pressed="' + (AMP.mk === m[0]) + '">' + m[1] + "</button>"; }).join("") + "</div>";
  }
  function ampBind(head, series) {
    app.querySelectorAll("[data-r]").forEach(function (b) { b.addEventListener("click", function () { AMP.range = +b.getAttribute("data-r"); AMP.from = AMP.to = null; ampRender(head); }); });
    app.querySelectorAll("[data-m]").forEach(function (b) { b.addEventListener("click", function () { AMP.mk = b.getAttribute("data-m"); ampRender(head); }); });
    app.querySelectorAll("input[data-f]").forEach(function (inp) {
      inp.addEventListener("change", function () {
        var v = inp.value; if (!/^\d{4}-\d{2}-\d{2}$/.test(v) || v < "2006-12-26" || (AMP.last && v > AMP.last)) return;
        if (inp.getAttribute("data-f") === "from") AMP.from = v; else AMP.to = v;
        if (AMP.from && AMP.to && AMP.from > AMP.to) { var t = AMP.from; AMP.from = AMP.to; AMP.to = t; }
        ampRender(head);
      });
    });
    app.querySelectorAll("[data-zr]").forEach(function (b) { b.addEventListener("click", function () { AMP.from = AMP.to = null; ampRender(head); }); });
    app.querySelectorAll(".amp-wrap").forEach(function (w, ci) {
      var svg = w.querySelector("svg"), tip = w.querySelector(".amp-tip"), xh = svg.querySelector(".xh"), dates = series.dates;
      function move(e) {
        var r = svg.getBoundingClientRect(), AW = svg.viewBox.baseVal.width, x = (e.clientX - r.left) / r.width * AW, i = Math.round((x - 52) / (AW - 64) * (dates.length - 1));
        if (i < 0 || i >= dates.length) return hide();
        var f = dates[i].split("-"), txt = "<b>" + f[2] + "/" + f[1] + "/" + f[0] + "</b>";
        series.tips[ci].forEach(function (s) { var a = s[1][i]; txt += "<br>" + s[0] + ": " + (a === null || a === undefined ? "–" : nf(a, s[2] || 0)); });
        tip.innerHTML = txt; tip.style.display = "block";
        var px = L2(i, AW); xh.setAttribute("x1", px); xh.setAttribute("x2", px); xh.style.display = "";
        var left = px / AW * r.width; tip.style.left = Math.max(0, Math.min(r.width - tip.offsetWidth, left + 12)) + "px"; tip.style.top = "8px";
      }
      function L2(i, AW) { return 52 + i / Math.max(1, dates.length - 1) * (AW - 64); }
      function hide() { tip.style.display = "none"; xh.style.display = "none"; }
      w.addEventListener("mousemove", move);
      w.addEventListener("click", move);
      w.addEventListener("mouseleave", hide);
      if (AMP.mk === "nyse" || AMP.mk === "nasdaq") {
        var sel = document.createElement("div"), d0 = null;
        sel.className = "amp-sel"; w.appendChild(sel);
        var ix = function (e) { var r = svg.getBoundingClientRect(), AW = svg.viewBox.baseVal.width, x = (e.clientX - r.left) / r.width * AW; return Math.max(0, Math.min(dates.length - 1, Math.round((x - 52) / (AW - 64) * (dates.length - 1)))); };
        var pxi = function (i) { var r = svg.getBoundingClientRect(), AW = svg.viewBox.baseVal.width; return L2(i, AW) / AW * r.width; };
        var fin = function (e) {
          if (d0 === null) return; var a = d0, b = ix(e); d0 = null; sel.style.display = "none";
          if (Math.abs(b - a) >= 5) ampZoom(dates[Math.min(a, b)], dates[Math.max(a, b)], head);
        };
        w.addEventListener("mousedown", function (e) { if (e.button !== 0 || (e.target.closest && e.target.closest("button, input, a"))) return; d0 = ix(e); });
        w.addEventListener("mousemove", function (e) {
          if (d0 === null) return; var b = ix(e), a = Math.min(d0, b), z = Math.max(d0, b), r = svg.getBoundingClientRect();
          if (z - a < 1) { sel.style.display = "none"; return; }
          sel.style.display = "block"; sel.style.left = pxi(a) + "px"; sel.style.width = Math.max(1, pxi(z) - pxi(a)) + "px"; sel.style.height = r.height + "px";
        });
        w.addEventListener("mouseup", fin);
        w.addEventListener("mouseleave", fin);
      }
    });
  }
  function ampRanges(n) {
    var cur = AMP.range > 252 ? 9999 : AMP.range; // elegir 5 o 20 años en el NYSE equivale a "Todo" en el resto
    return [[63, "3 meses"], [126, "6 meses"], [252, "1 año"], [9999, "Todo"]].map(function (r) { return '<button type="button" class="catchip" data-r="' + r[0] + '" aria-pressed="' + (cur === r[0]) + '">' + r[1] + "</button>"; }).join("");
  }
  // textos propios a partir de la documentación de amplitudmercado.com: [resumen, cómo interpretarlo]
  var AMPT = {
    ad: ["Suma cada día los valores que suben menos los que bajan. Todos pesan igual, sea cual sea su tamaño.", "Un índice puede sostenerse por unas pocas compañías grandes. Si el índice sube y la línea baja hay una divergencia, que suele avisar de problemas, aunque no siempre. Si la línea marca máximos antes que el índice, es señal de que entra dinero."],
    adn: ["Es la línea AD llevada a una escala de 0 a 100 (estocástico de 21 sesiones suavizado con una media exponencial de 7).", "Cruzar 20 hacia arriba suele anticipar un rebote de corto plazo. Perder 80, y más aún 50, apunta a una corrección. En una tendencia alcista sana puede quedarse semanas por encima de 80."],
    mc: ["Media de 19 sesiones de los valores que suben menos los que bajan, menos la de 39. Verde: entra dinero en el corto plazo. Rojo: sale.", "Operar cada cruce de cero da muchas señales falsas. Dicen más los extremos y las divergencias: el precio marca nuevos mínimos y el oscilador ya no."],
    rasi: ["Los dos acumulan el oscilador McClellan y miran el largo plazo. El RASI lo ajusta por el número de valores, para comparar épocas distintas.", "Con el RASI por encima de 500 la tendencia alcista tiene buena salud, y bajo cero la cosa se complica. Un salto desde menos de -700 hasta más de 700 es un arranque poco frecuente y muy positivo."],
    nhl: ["Valores que marcan máximo (verde) o mínimo (rojo) de 52 semanas.", "Si el índice sube mientras crecen los mínimos o menguan los máximos, hay peligro. Que los mínimos se reduzcan tras una corrección es buena señal."],
    med: ["Porcentaje de valores por encima de su media de 50 sesiones (área azul) y de 200 (línea negra). Las rayas marcan el 60% y el 40%.", "Según Gregory Morris, con un 60% o más sobre la media de 50 el mercado está fuerte, y por debajo del 40% está débil. Menos del 10% es una sobreventa extrema. Cuantas más compañías acompañan, más creíble es el movimiento."],
    cerca: ["Porcentaje de valores a menos de un 5% de su máximo (verde) o de su mínimo (rojo). La raya marca el 30%.", "Según Miguel Larrañaga, más del 30% de valores cerca de máximos da tranquilidad y más del 40% es muy positivo. Si el índice hace máximos y este porcentaje baja, falta fuerza."],
    vol: ["Volumen de los valores que suben dividido por el de los que bajan. Se muestra la media de 10 sesiones.", "Martin Zweig vigilaba los días con un ratio superior a 9 o 10: una entrada de dinero muy fuerte, sobre todo si llega tras una caída importante."]
  };
  function ampCard(t, svg, leg, ex, vals, mas, ik) { var ib = mas ? ampInd(ik) : ""; return '<section class="block amp-card"><h3>' + t + '</h3>' + (vals ? '<div class="amp-vals">' + vals + "</div>" : "") + '<p class="amp-ex">' + ex + '</p>' + (mas ? '<details class="amp-mas"><summary>Cómo interpretarlo</summary>' + (ib ? "" : '<p class="amp-ex">' + mas + "</p>") + ib + "</details>" : "") + (AMP.mk === "nyse" || AMP.mk === "nasdaq" ? ampTb() : "") + '<div class="amp-wrap">' + svg + '<div class="amp-tip"></div></div><div class="legend">' + leg.map(function (i) { return '<span><i style="background:' + i[0] + '"></i>' + i[1] + "</span>"; }).join("") + "</div></section>"; }
  // Mejores entradas de cada indicador (estudio.js, clave ind): solo lo que ha dado buenas entradas, y si está activo hoy
  // cuándo se produjo la peor caída (o el peor caso): día de la señal y día del mínimo
  function cuando(r) {
    if (!r || !r.pf || !r.pt) return "";
    var f = function (d) { return d.split("-").reverse().join("/"); };
    return '<small class="ind-f"><span>del ' + f(r.pf) + "</span> <span>al " + f(r.pt) + "</span></small>";
  }
  function ampTrig(mk, sp) {
    var D = mk === "nasdaq" ? (AMP.data && AMP.data.nasdaq) : AMP.data; if (!D || !D.rows || !D.rows.length || !sp) return null;
    var ok = true, falta = [], miss = false, dist = 0;
    sp.forEach(function (c) {
      var v = ampLast(D, c[0]); if (v === null || v === undefined) { miss = true; return; }
      var cum = c[1] === "<" ? v < c[2] : v > c[2];
      if (!cum) { ok = false; dist += Math.abs(v - c[2]) / Math.abs(c[2]); var pct = c[0] === "p50" || c[0] === "p200" ? "%" : ""; falta.push(c[3] + " en " + nf(v, c[0] === "rasi" || c[0] === "sum" ? 0 : 1) + pct + " (entrada: " + (c[1] === "<" ? "bajo " : "sobre ") + nf(c[2], 0) + pct + ")"); }
    });
    return miss ? null : { on: ok, falta: falta, dist: dist };
  }
  function ampInd(ik) {
    if (!ik || (AMP.mk !== "nyse" && AMP.mk !== "nasdaq")) return "";
    var E = window.ESTUDIO, M = E && E.ind && E.ind[AMP.mk], I = M && M.k && M.k[ik]; if (!I) return "";
    var b = M.b, mk = AMP.mk, nom = mk === "nasdaq" ? "NASDAQ" : "NYSE";
    var sg = function (v, d) { return v === null || v === undefined ? "–" : (v > 0 ? "+" : "") + nf(v, d === undefined ? 1 : d) + "%"; }, tn = function (v) { return '<span class="' + (v > 0 ? "pos" : v < 0 ? "neg" : "") + '">' + sg(v) + "</span>"; };
    var lst = function (t, L) { return L && L.length ? (t ? "<h5>" + t + "</h5>" : "") + "<ul>" + L.map(function (x) { return "<li>" + x + "</li>"; }).join("") + "</ul>" : ""; };
    var vt = { ok: "Útil", av: "Con matices", mal: "Sin entradas" }[I.v[0]] || "";
    var head = '<h4 class="ind-h">Mejores entradas <small>' + nom + ", 2007 a 2026</small></h4>" + '<p class="ind-v ' + I.v[0] + '"><span class="amp-st ' + I.v[0] + '">' + vt + "</span> " + I.v[1] + "</p>";
    if (!I.ent) return '<div class="ind">' + head + lst("", I.nada) + '<p class="ind-ref">Para entrar, mira el RASI y el porcentaje de valores sobre su media de 200 (tarjetas del NYSE). Cifras a 60 sesiones desde el cierre del día de la señal, comparadas con días de igual caída desde máximos y volatilidad. Peor caída: la mayor bajada del índice en las 60 sesiones siguientes, con el día de la señal y el del mínimo.</p></div>';
    var tag = { ok: ["ok", "Mejor"], dud: ["av", "Aceptable"] };
    var cab = ["Casos", "A 60 sesiones", "A 120 sesiones", "Positivos a 60", "Ganó al control", "Exceso a 60", "Peor caída", "Hoy"];
    var mkTab = function (rows, conTag) {
      return '<div class="est-tw est-cd"><table class="rtable"><tbody>' + rows.map(function (r) {
        var t = conTag ? (tag[r.t] || tag.dud) : (r.t ? tag[r.t] : null), h = ampTrig(mk, r.sp), hs = h === null ? "sin dato" : h.on ? "Activa" : "No activa";
        return '<tr><th scope="row">' + r.c + (t ? ' <span class="amp-st ' + t[0] + '">' + t[1] + "</span>" : "") + '</th><td data-l="' + cab[0] + '">' + r.ep + '</td><td data-l="' + cab[1] + '">' + tn(r.r60) + '</td><td data-l="' + cab[2] + '">' + tn(r.r120) + '</td><td data-l="' + cab[3] + '">' + nf(r.pos, 0) + '%</td><td data-l="' + cab[4] + '">' + r.w + " de " + r.ep + '</td><td data-l="' + cab[5] + '">' + tn(r.dif) + '</td><td data-l="' + cab[6] + '"><span class="neg">' + sg(r.peor) + '</span>' + cuando(r) + '</td><td data-l="' + cab[7] + '"><b class="ind-hs ' + (h && h.on ? "on" : "") + '">' + hs + "</b></td></tr>";
      }).join("") + "</tbody></table></div>";
    };
    var tb = mkTab(I.ent.f, true), niv = (I.niv || []).map(function (x) { return "<h5>" + x.t + "</h5>" + mkTab(x.f, false); }).join("");
    var act = [], cerca = null; I.ent.f.forEach(function (r) { var t = ampTrig(mk, r.sp); if (t && t.on) act.push(r.c); else if (t && (cerca === null || t.dist < cerca[0])) cerca = [t.dist, r.c, t.falta]; });
    var hoy = "";
    if (act.length) hoy = '<p class="ind-hoy av"><b>Hoy:</b> hay entrada activa: ' + act.join("; ") + ". Entra por tramos.</p>";
    else if (cerca) hoy = '<p class="ind-hoy n"><b>Hoy:</b> ninguna de estas entradas está activa. La más cerca es «' + cerca[1] + "»: " + cerca[2].join(", ") + ".</p>";
    return '<div class="ind">' + head + hoy + lst("Cómo usarlo", I.uso) + "<h5>Entradas que han funcionado</h5>" + tb + niv +
      '<p class="ind-ref">Cifras a 60 y 120 sesiones desde el cierre del día de la señal. Peor caída: la mayor bajada del índice en las 60 sesiones siguientes a una señal, con el día de la señal y el del mínimo. Referencia: entrando un día cualquiera, el ' + nom + " ha subido de media " + sg(b.r60) + " a 60 sesiones y el " + nf(b.pos60, 0) + "% de las veces. " + I.ent.n + " Es historia, no garantía: entra siempre por tramos.</p></div>";
  }
  var AMPBG = ["rgba(60,70,100,.3)", "Índice (fondo)"];
  function ampVp(l, v, tone) { return '<span class="amp-vp ' + (tone || "") + '"><small>' + l + "</small><b>" + v + "</b></span>"; }
  function ampNasdaq(head) {
    var D = ampLarge("nasdaq"), all = D.rows, W = ampWin(all), n = W[1] - W[0];
    var full = function (k) { var j = D.cols.indexOf(k); return all.map(function (r) { return r[j]; }); };
    var col = function (k) { return full(k).slice(W[0], W[1]); };
    var c = function (k) { var v = full(k); return v[v.length - 1]; };
    var idx = full("idx"), s200f = sma(idx, 200), s200 = s200f.slice(W[0], W[1]), m200 = s200f[s200f.length - 1], v10f = sma(full("vol"), 10), v10 = v10f.slice(W[0], W[1]);
    var px = c("idx"), ad = c("ad"), wma = c("wma"), nx = c("nmax"), nn = c("nmin"), adn = c("adn"), vol = v10f[v10f.length - 1];
    var mx12 = Math.max.apply(null, idx.slice(-252)), caida = (1 - px / mx12) * 100;
    var dt = c("f").split("-"), fecha = dt[2] + "/" + dt[1] + "/" + dt[0], dates = col("f");
    function lec(t, est, ok, expl) { return '<div class="amp-lr r-' + (ok ? "ok" : "mal") + '"><span class="amp-ic">' + (ok ? "✓" : "✕") + '</span><span class="amp-st ' + (ok ? "ok" : "mal") + '">' + est + '</span><div><b>' + t + '</b><p>' + expl + '</p></div></div>'; }
    var oks = [px >= m200, ad >= wma, nx >= nn], pos = oks.filter(Boolean).length;
    var lecs = [
      lec("Tendencia del índice", oks[0] ? "Alcista" : "Bajista", oks[0], "El NASDAQ está " + (oks[0] ? "por encima" : "por debajo") + " de su media de 200 sesiones (" + nf(m200, 0) + ")."),
      lec("Línea avance/descenso", oks[1] ? "Positiva" : "Débil", oks[1], "Está " + (oks[1] ? "sobre" : "bajo") + " su media ponderada de 150 sesiones. Si el índice sube y la línea no, hay divergencia."),
      lec("Máximos y mínimos de 52 semanas", oks[2] ? "Más máximos" : "Más mínimos", oks[2], nf(nx, 0) + " valores en máximos frente a " + nf(nn, 0) + " en mínimos.")
    ];
    var ver = pos === 3 ? ["Mercado sólido", "ok"] : pos === 2 ? ["Mercado mixto", "av"] : pos === 1 ? ["Mercado débil", "mal"] : ["Mercado muy débil", "mal"];
    var seg = ""; for (var i = 0; i < 3; i++) seg += '<i class="' + (i < pos ? "on" : "") + '"></i>';
    var c1 = "#111114", c3 = "#1f7a4d", c4 = "#b7791f", cr = "#b3283d";
    var charts = [
      ampCard("NASDAQ y media de 200 sesiones", lineChart(dates, [{ v: col("idx"), c: c1 }, { v: s200, c: c4, dash: true }]), [[c1, "NASDAQ"], [c4, "Media 200"]], "Si el índice cae bajo su media de 200 sesiones, la tendencia de fondo se deteriora.", ampVp("NASDAQ", nf(px, 0)) + ampVp("Desde máx. 12 meses", "-" + nf(caida, 1) + "%", caida > 8 ? "mal" : "ok")),
      ampCard("Línea avance/descenso y su media ponderada de 150", lineChart(dates, [{ v: col("ad"), c: c1 }, { v: col("wma"), c: c4, dash: true }], { bg: col("idx") }), [[c1, "Línea AD"], [c4, "Media ponderada 150"], AMPBG], AMPT.ad[0], ampVp("Línea AD", nf(ad, 0), ad >= wma ? "ok" : "mal") + ampVp("Media 150", nf(wma, 0)), AMPT.ad[1], "ad"),
      ampCard("Nuevos máximos y mínimos de 52 semanas", lineChart(dates, [{ v: col("nmax"), c: c3, area: true, w: 1 }, { v: col("nmin"), c: cr, area: true, w: 1 }]), [[c3, "Nuevos máximos"], [cr, "Nuevos mínimos"]], AMPT.nhl[0], ampVp("Máximos", nf(nx, 0), "ok") + ampVp("Mínimos", nf(nn, 0), nn > nx ? "mal" : ""), AMPT.nhl[1], "nhl"),
      ampCard("ADn", lineChart(dates, [{ v: col("adn"), c: c1 }], { bg: col("idx"), min: 0, max: 100, lines: AMPN }), [[c1, "ADn"], AMPBG], AMPT.adn[0], ampVp("ADn", nf(adn, 1)), AMPT.adn[1], "adn"),
      ampCard("Volumen al alza frente a volumen a la baja", lineChart(dates, [{ v: v10, c: c1 }], { lines: [{ y: 1, c: "#111114" }] }), [[c1, "Media de 10 sesiones"]], AMPT.vol[0], ampVp("Último día", nf(c("vol"), 2)) + ampVp("Media 10 sesiones", nf(vol, 2), vol >= 1 ? "ok" : "mal"), AMPT.vol[1], "vol")
    ];
    var lag = bizLag(new Date(+dt[0], +dt[1] - 1, +dt[2]));
    app.innerHTML = head + ampSwitch() + '<p class="note">Datos de amplitud del NASDAQ a ' + fecha + ". La hoja no incluye para este mercado los porcentajes sobre medias, el McClellan, el RASI ni el Summation." + (lag > 2 ? " Los datos llevan " + lag + " sesiones sin actualizarse." : "") + "</p>" + ampAvisoBanner("nasdaq") +
      '<section class="block amp-lec"><div class="amp-lg">' + lecs.join("") + "</div></section>" +
      '<h2 class="sec">Gráficos</h2><div class="catbar" role="group" aria-label="Periodo">' + ampRng() + '</div>' + ampTb() + ampHistNote() + '<div class="amp-grid">' + charts.join("") + "</div>" +
      '<p class="note">Lectura orientativa de datos pasados, no una recomendación. Fuente: amplitudmercado.com.</p>' + footer("rv", fecha);
    ampBind(head, { dates: dates, tips: [[["NASDAQ", col("idx")], ["Media 200", s200]], [["Línea AD", col("ad")], ["Media ponderada 150", col("wma")]], [["Máximos", col("nmax")], ["Mínimos", col("nmin")]], [["ADn", col("adn"), 1]], [["Vol. media 10", v10, 2]]] });
  }
  var AMPN = [{ y: 80, c: "#1f7a4d" }, { y: 50, c: "#6b6b70" }, { y: 20, c: "#b3283d" }];
  function ampBonos(head) {
    var D = window.BONOS_DATA, all = D.rows, n = Math.min(AMP.range, all.length, 470);
    var full = function (k) { var j = D.cols.indexOf(k); return all.map(function (r) { return r[j]; }); };
    var col = function (k) { return full(k).slice(all.length - n); };
    var dates = col("f"), dt = all[all.length - 1][0].split("-"), fecha = dt[2] + "/" + dt[1] + "/" + dt[0];
    var c = function (k) { var v = full(k); return v[v.length - 1]; };
    var ago = function (k) { var v = full(k); return v[v.length - 64]; };
    var chg = function (k) { return (c(k) / ago(k) - 1) * 100; };
    var pc = function (x) { return (x > 0 ? "+" : "") + nf(x, 1) + "%"; };
    // caída desde el máximo de las 252 sesiones anteriores a cada fecha
    function dd12(k) { var v = full(k); return v.map(function (x, i) { if (x === null || i < 251) return null; var mx = 0; for (var j = i - 251; j <= i; j++) if (v[j] > mx) mx = v[j]; return (x / mx - 1) * 100; }).slice(all.length - n); }
    // base 100 al inicio del periodo, para comparar dos series con escalas distintas
    function b100(a, b) { var i0 = 0; while (i0 < a.length && (a[i0] === null || b[i0] === null)) i0++; return [a, b].map(function (v) { return v.map(function (x, i) { return i < i0 || x === null ? null : x / v[i0] * 100; }); }); }
    var d10 = dd12("b10"), d30 = dd12("b30"), c10 = d10[d10.length - 1], c30 = d30[d30.length - 1], cur = c("curva"), cur0 = ago("curva");
    var sp3 = chg("sp"), cef3 = chg("cef");
    function lec(t, est, tono, expl) { return '<div class="amp-lr r-' + tono + '"><span class="amp-ic">' + (tono === "ok" ? "✓" : tono === "mal" ? "✕" : "•") + '</span><span class="amp-st ' + tono + '">' + est + '</span><div><b>' + t + '</b><p>' + expl + '</p></div></div>'; }
    function adl(t, x) {
      var est = x < 0 && sp3 > 0 ? "Divergencia" : x < 0 ? "Confirma la caída" : sp3 < 0 ? "Aguanta mejor" : "Acompaña";
      return lec(t, est, x < 0 ? "mal" : "ok", "En las últimas 63 sesiones la línea cambia un " + pc(x) + " y el S&P 500 un " + pc(sp3) + ".");
    }
    var lecs = [adl("Línea AD de fondos cerrados de bonos (CEF)", cef3),
      lec("Bono a 10 años", c10 <= -10 ? "Alerta" : "Sin alerta", c10 <= -10 ? "mal" : "ok", "Está un " + nf(-c10, 1) + "% por debajo de su máximo de 12 meses. La alerta salta con un 10%."),
      lec("Bono a 30 años", c30 <= -20 ? "Alerta" : "Sin alerta", c30 <= -20 ? "mal" : "ok", "Está un " + nf(-c30, 1) + "% por debajo de su máximo de 12 meses. La alerta salta con un 20%."),
      lec("Curva de 10 a 2 años", cur < 0 ? "Invertida" : "Positiva", cur < 0 ? "mal" : "ok", "La diferencia es de " + nf(cur, 2) + " puntos, frente a " + nf(cur0, 2) + " hace 63 sesiones" + (cur < cur0 ? ": la curva se está aplanando." : ": la curva gana pendiente."))
    ];
    var c1 = "#111114", cg = "#1f7a4d", c4 = "#b7791f", cr = "#b3283d";
    var cef = b100(col("cef"), col("sp")), b10 = col("b10"), b30 = col("b30"), cv = col("curva");
    var charts = [
      ampCard("Línea AD de bonos CEF frente al S&P 500", lineChart(dates, [{ v: cef[0], c: cg }, { v: cef[1], c: c1 }]), [[cg, "Línea AD CEF"], [c1, "S&P 500"]], "Los CEF son fondos cerrados de bonos que cotizan en el NYSE (más de 250). Según amplitudmercado.com, su línea de avances y descensos sirve para detectar falta de liquidez, a veces antes que la amplitud de las acciones. Las dos series parten de 100 al inicio del periodo elegido.", ampVp("Línea AD", nf(c("cef"), 0), cef3 < 0 ? "mal" : "ok") + ampVp("63 sesiones", pc(cef3), cef3 < 0 ? "mal" : "ok")),
      ampCard("Precio del bono de EE. UU. a 10 años", lineChart(dates, [{ v: b10, c: c1 }]), [[c1, "Bono 10 años"]], "Es el precio, no la rentabilidad: cuando el precio baja, la rentabilidad sube. Si los bonos pagan más, compiten con la bolsa por el dinero de los inversores.", ampVp("Precio", nf(c("b10"), 2)) + ampVp("Desde máximo", pc(c10), c10 <= -10 ? "mal" : "ok")),
      ampCard("Precio del bono de EE. UU. a 30 años", lineChart(dates, [{ v: b30, c: c1 }]), [[c1, "Bono 30 años"]], "Al tener más plazo, su precio se mueve más que el del 10 años ante el mismo cambio de tipos. Por eso su umbral de alerta es mayor.", ampVp("Precio", nf(c("b30"), 2)) + ampVp("Desde máximo", pc(c30), c30 <= -20 ? "mal" : "ok")),
      ampCard("Caída de los bonos desde su máximo de 12 meses (%)", lineChart(dates, [{ v: d10, c: c1 }, { v: d30, c: c4 }], { max: 0, lines: [{ y: -10, c: "#111114" }, { y: -20, c: c4 }] }), [[c1, "10 años"], [c4, "30 años"]], "Según amplitudmercado.com, caídas del 10% en el bono a 10 años o del 20% en el de 30 han acabado llevando a la bolsa a mercados bajistas a medio plazo. En el histórico de la hoja (señales desde 2017) solo ha ocurrido una vez, en 2022, y el S&P 500 llegó a caer en torno a un 20%. Las líneas discontinuas marcan esos dos niveles: negra para el 10 años y dorada para el 30.", ampVp("10 años", pc(c10), c10 <= -10 ? "mal" : "ok") + ampVp("30 años", pc(c30), c30 <= -20 ? "mal" : "ok")),
      ampCard("Curva de tipos: 10 años menos 2 años", lineChart(dates, [{ v: cv, c: c1 }], { lines: [{ y: 0, c: cr }] }), [[c1, "Diferencia en puntos"]], "Lo normal es que el plazo largo pague más que el corto. Cuando la diferencia se acerca a cero o es negativa, el mercado espera menos crecimiento. Ha precedido a muchas recesiones, a veces con mucha antelación.", ampVp("Diferencia", nf(cur, 2), cur < 0 ? "mal" : "ok") + ampVp("Hace 63 sesiones", nf(cur0, 2)))
    ];
    app.innerHTML = head + ampSwitch() + '<p class="note">Datos de bonos a ' + fecha + ". Los bonos dan pistas sobre la liquidez y el riesgo que aceptan los inversores, a menudo antes que las acciones.</p>" +
      '<section class="block amp-lec"><div class="amp-lg">' + lecs.join("") + "</div></section>" +
      '<h2 class="sec">Gráficos</h2><div class="catbar" role="group" aria-label="Periodo">' + ampRanges(all.length) + '</div><div class="amp-grid">' + charts.join("") + "</div>" +
      '<p class="note">Lectura orientativa de datos pasados, no una recomendación. Fuente: amplitudmercado.com, con datos de CME y la Reserva Federal de San Luis.</p>' + footer("rf", fecha);
    ampBind(head, { dates: dates, tips: [[["CEF (base 100)", cef[0], 1], ["S&P 500 (base 100)", cef[1], 1]], [["Bono 10 años", b10, 2]], [["Bono 30 años", b30, 2]], [["10 años %", d10, 1], ["30 años %", d30, 1]], [["Diferencia", cv, 2]]] });
  }
  function ampFecha(f) { var x = f.split("-"); return x[2] + "/" + x[1] + "/" + x[0]; }
  function ampPage(head, nota, lecs, rangos, charts, fuente, series) {
    app.innerHTML = head + ampSwitch() + '<p class="note">' + nota + "</p>" + (lecs.length ? '<section class="block amp-lec"><div class="amp-lg">' + lecs.join("") + "</div></section>" : "") +
      '<h2 class="sec">Gráficos</h2>' + (rangos ? '<div class="catbar" role="group" aria-label="Periodo">' + ampRanges(rangos) + "</div>" : "") + '<div class="amp-grid">' + charts.join("") + "</div>" +
      '<p class="note">Lectura orientativa de datos pasados, no una recomendación. Fuente: ' + fuente + ".</p>" + footer("rv", ampFecha(series.dates[series.dates.length - 1]));
    ampBind(head, series);
  }
  function ampLec(t, est, tono, expl) { return '<div class="amp-lr r-' + tono + '"><span class="amp-ic">' + (tono === "ok" ? "✓" : tono === "mal" ? "✕" : "•") + '</span><span class="amp-st ' + tono + '">' + est + '</span><div><b>' + t + '</b><p>' + expl + "</p></div></div>"; }
  function ampEuro(head) {
    var D = AMP.data.eurostoxx, all = D.rows, n = Math.min(AMP.range, all.length);
    var full = function (k) { var j = D.cols.indexOf(k); return all.map(function (r) { return r[j]; }); };
    var col = function (k) { return full(k).slice(all.length - n); };
    var c = function (k) { var v = full(k); return v[v.length - 1]; };
    var idx = full("idx"), s200 = sma(idx, 200).slice(all.length - n), m200 = s200[s200.length - 1], px = c("idx"), ad = c("ad"), wma = c("wma"), adn = c("adn");
    var mx12 = Math.max.apply(null, idx.slice(-252)), caida = (1 - px / mx12) * 100, dates = col("f");
    var c1 = "#111114", cg = "#1f7a4d", c4 = "#b7791f";
    var lecs = [
      ampLec("Tendencia del índice", px >= m200 ? "Alcista" : "Bajista", px >= m200 ? "ok" : "mal", "El EuroStoxx 600 está " + (px >= m200 ? "por encima" : "por debajo") + " de su media de 200 sesiones (" + nf(m200, 0) + ") y un " + nf(caida, 1) + "% bajo su máximo de 12 meses."),
      ampLec("Línea avance/descenso", ad >= wma ? "Positiva" : "Débil", ad >= wma ? "ok" : "mal", "Está " + (ad >= wma ? "sobre" : "bajo") + " su media ponderada de 150 sesiones. Si el índice sube y la línea no, hay divergencia.")
    ];
    var idxN = col("idx"), adN = col("ad"), wmaN = col("wma"), adnN = col("adn");
    var charts = [
      ampCard("EuroStoxx 600 y media de 200 sesiones", lineChart(dates, [{ v: idxN, c: c1 }, { v: s200, c: c4 }]), [[c1, "Índice"], [c4, "Media 200"]], "La media marca la tendencia de fondo: por encima es alcista y por debajo bajista.", ampVp("Índice", nf(px, 2)) + ampVp("Desde máximo", "-" + nf(caida, 1) + "%", caida > 8 ? "mal" : "ok")),
      ampCard("Línea avance/descenso y su media ponderada de 150", lineChart(dates, [{ v: adN, c: cg }, { v: wmaN, c: c4 }], { bg: idxN }), [[cg, "Línea AD"], [c4, "Media ponderada 150"], AMPBG], AMPT.ad[0], ampVp("Línea AD", nf(ad, 0), ad >= wma ? "ok" : "mal"), AMPT.ad[1], "ad"),
      ampCard("ADn", lineChart(dates, [{ v: adnN, c: c1 }], { bg: idxN, min: 0, max: 100, lines: AMPN }), [[c1, "ADn"], AMPBG], AMPT.adn[0], ampVp("Último", nf(adn, 1)), AMPT.adn[1], "adn")
    ];
    ampPage(head, "Datos del EuroStoxx 600 a " + ampFecha(D.actualizado) + ".", lecs, all.length, charts, "amplitudmercado.com", { dates: dates, tips: [[["EuroStoxx 600", idxN, 2], ["Media 200", s200, 0]], [["Línea AD", adN, 0], ["Media ponderada 150", wmaN, 0]], [["ADn", adnN, 1]]] });
  }
  function ampSent(head) {
    var S = window.SENT_DATA, R = S.ratios, all = R.rows, n = Math.min(AMP.range, all.length);
    var col = function (k) { var j = R.cols.indexOf(k); return all.slice(all.length - n).map(function (r) { return r[j]; }); };
    var c = function (k) { var j = R.cols.indexOf(k); return all[all.length - 1][j]; };
    var c1 = "#111114", cg = "#1f7a4d", c4 = "#b7791f", cr = "#b3283d", dates = col("f");
    // las encuestas son semanales: cada sesión toma el último dato publicado hasta esa fecha
    function sem(B, k) { var j = B.cols.indexOf(k), i = 0, v = null; return dates.map(function (d) { while (i < B.rows.length && B.rows[i][0] <= d) v = B.rows[i++][j]; return v; }); }
    function ult(B, k) { return B.rows[B.rows.length - 1][B.cols.indexOf(k)]; }
    var aAl = sem(S.aaii, "al"), aBa = sem(S.aaii, "ba"), iAl = sem(S.ii, "al"), iBa = sem(S.ii, "ba"), pc = col("pc"), sm = col("sma"), sup = col("sup"), inf = col("inf"), vx = col("vxv");
    var dif = function (a, b) { return a.map(function (x, i) { return x === null || b[i] === null ? null : x - b[i]; }); }, aDif = dif(aAl, aBa), iDif = dif(iAl, iBa);
    var aa = ult(S.aaii, "al") - ult(S.aaii, "ba"), ii = ult(S.ii, "al") - ult(S.ii, "ba");
    var lecs = [
      ampLec("AAII (inversores particulares de EE. UU.)", aa >= 0 ? "Más alcistas" : "Más bajistas", "n", "Alcistas " + nf(ult(S.aaii, "al"), 1) + "% y bajistas " + nf(ult(S.aaii, "ba"), 1) + "%, encuesta del " + ampFecha(S.aaii.actualizado) + "."),
      ampLec("Investors Intelligence (asesores)", ii >= 0 ? "Más alcistas" : "Más bajistas", "n", "Alcistas " + nf(ult(S.ii, "al"), 1) + "% y bajistas " + nf(ult(S.ii, "ba"), 1) + "%, encuesta del " + ampFecha(S.ii.actualizado) + "."),
      ampLec("Ratio put/call", c("sma") > c("sup") ? "Miedo" : c("sma") < c("inf") ? "Complacencia" : "Normal", c("sma") > c("sup") || c("sma") < c("inf") ? "av" : "n", "La media de 10 sesiones está en " + nf(c("sma"), 2) + ", con banda entre " + nf(c("inf"), 2) + " y " + nf(c("sup"), 2) + "."),
      ampLec("VIX frente a VXV", c("vxv") > 1 ? "Tensión" : "Calma", c("vxv") > 1 ? "mal" : "ok", "El ratio está en " + nf(c("vxv"), 2) + ". Sobre 1, la volatilidad a un mes supera a la de tres meses.")
    ];
    var charts = [
      ampCard("AAII: alcistas menos bajistas", lineChart(dates, [{ v: aDif, c: c1, bar: true }], { lines: [{ y: -25, c: c1 }] }), [[cg, "Más alcistas"], [cr, "Más bajistas"]], "Se lee a la contra: el mucho pesimismo suele aparecer cerca de los suelos. La raya marca -25 puntos.", ampVp("Diferencial", nf(aa, 1), aa >= 0 ? "ok" : "mal"), "Cuando el diferencial cae hasta -25 puntos, amplitudmercado.com lo considera un buen momento para aportar. No recomienda usar el exceso de optimismo para apostar a la baja."),
      ampCard("Investors Intelligence: alcistas menos bajistas", lineChart(dates, [{ v: iDif, c: c1, bar: true }], { lines: [{ y: 0, c: "#6b6b70" }] }), [[cg, "Más alcistas"], [cr, "Más bajistas"]], "Pasa mucho tiempo en zona neutral. Los suelos se ven mejor en este diferencial.", ampVp("Diferencial", nf(ii, 1), ii >= 0 ? "ok" : "mal"), "La señal que más se sigue: el diferencial cae por debajo de cero y vuelve a superarlo en la siguiente lectura."),
      ampCard("Ratio put/call (media de 10) y sus bandas", lineChart(dates, [{ v: sm, c: c1 }, { v: sup, c: cr, dash: true }, { v: inf, c: cg, dash: true }]), [[c1, "Media 10"], [cr, "Banda superior"], [cg, "Banda inferior"]], "Compara opciones de venta y de compra. Alto indica miedo y bajo indica complacencia.", ampVp("Último día", nf(c("pc"), 2)) + ampVp("Media 10", nf(c("sma"), 2))),
      ampCard("Ratio VIX frente a VXV", lineChart(dates, [{ v: vx, c: c1 }], { lines: [{ y: 1, c: cr }] }), [[c1, "VIX / VXV"]], "Compara la volatilidad esperada a un mes con la de tres meses. Por encima de la línea discontinua (1) hay tensión.", ampVp("Último", nf(c("vxv"), 2), c("vxv") > 1 ? "mal" : "ok"))
    ];
    ampPage(head, "Ánimo de los inversores. Ratios a " + ampFecha(R.actualizado) + "; las encuestas son semanales.", lecs, all.length, charts, "amplitudmercado.com, con datos de AAII e Investors Intelligence", { dates: dates, tips: [[["Alcistas %", aAl, 1], ["Bajistas %", aBa, 1]], [["Diferencial", aDif, 1]], [["Alcistas %", iAl, 1], ["Bajistas %", iBa, 1]], [["Diferencial", iDif, 1]], [["Media 10", sm, 2], ["Superior", sup, 2], ["Inferior", inf, 2]], [["VIX / VXV", vx, 2]]] });
  }

  // ---------- estudio de amplitud: resultados calculados fuera de la web (estudio.js) y avisos de hoy con los datos de la página ----------
  function ampLast(D, k) { var j = D.cols.indexOf(k); for (var i = D.rows.length - 1; i >= Math.max(0, D.rows.length - 6); i--) { var v = D.rows[i][j]; if (v !== null && v !== undefined) return v; } return null; }
  // avisos de deterioro activos hoy: 6 en el NYSE y 4 en el NASDAQ (que no publica todos los datos)
  function ampAvisos(k) {
    var D = k === "nasdaq" ? (AMP.data && AMP.data.nasdaq) : AMP.data;
    if (!D || !D.rows || D.rows.length < 200) return null;
    var ik = k === "nasdaq" ? "idx" : "nyse", j = D.cols.indexOf(ik), t200 = D.rows.slice(-200), m200 = t200.reduce(function (a, r) { return a + r[j]; }, 0) / 200, px = D.rows[D.rows.length - 1][j];
    var g = function (c) { return ampLast(D, c); }, lt = function (a, b) { return a === null || b === null ? null : a < b; };
    var it = [["Línea avance/descenso bajo su media ponderada de 150", lt(g("ad"), g("wma")), "Línea " + nf(g("ad"), 0) + " frente a media " + nf(g("wma"), 0)],
      ["Más mínimos que máximos de 52 semanas", lt(g("nmax"), g("nmin")), nf(g("nmax"), 0) + " máximos frente a " + nf(g("nmin"), 0) + " mínimos"]];
    if (k !== "nasdaq") it.push(["Menos del 50% de los valores sobre su media de 200", lt(g("p200"), 50), g("p200") === null ? "Sin dato" : nf(g("p200"), 1) + "% sobre su media de 200"]);
    it.push(["Índice bajo su media de 200 sesiones", px < m200, (k === "nasdaq" ? "NASDAQ " : "NYSE ") + nf(px, 0) + " frente a media " + nf(m200, 0)]);
    if (k === "nasdaq") it.push(["ADn por debajo de 50", lt(g("adn"), 50), "ADn en " + (g("adn") === null ? "–" : nf(g("adn"), 1))]);
    else { it.push(["RASI bajo cero", lt(g("rasi"), 0), "RASI en " + nf(g("rasi"), 0)]); it.push(["Menos del 50% de los valores sobre su media de 50", lt(g("p50"), 50), g("p50") === null ? "Sin dato" : nf(g("p50"), 1) + "% sobre su media de 50"]); }
    var n = it.filter(function (x) { return x[1] === true; }).length, tot = it.filter(function (x) { return x[1] !== null; }).length;
    return { n: n, tot: tot, full: tot === (k === "nasdaq" ? 4 : 6), items: it, f: D.rows[D.rows.length - 1][0] };
  }
  function ampNivel(k, n) { return n >= 4 ? ["Riesgo elevado", "mal"] : n === 3 ? ["Atención", "av"] : ["Normal", "ok"]; }
  function ampAvisoBanner(k) {
    var A = ampAvisos(k), E = window.ESTUDIO; if (!A || !A.full || !E || !E.avisos || !E.avisos[k]) return "";
    var row = E.avisos[k].filter(function (r) { return r.n === A.n; })[0], cero = E.avisos[k][0], lv = ampNivel(k, A.n); if (!row) return "";
    return '<section class="block est-ban est-' + lv[1] + '"><div><b>Avisos de riesgo: ' + A.n + " de " + A.tot + ' <span class="amp-st ' + lv[1] + '">' + lv[0] + "</span></b><p>Desde 2007, con " + A.n + " " + (A.n === 1 ? "aviso" : "avisos") + " el " + (k === "nasdaq" ? "NASDAQ" : "NYSE") + " cayó un 5% o más en las 20 sesiones siguientes el " + nf(row.p5, 0) + "% de las veces (con 0 avisos, el " + nf(cero.p5, 0) + "%). Mide riesgo, no predice hacia dónde va el índice.</p></div>" +
      '<button type="button" class="catchip" data-m="estudio">Ver el estudio</button></section>';
  }
  function ampEstudio(head) {
    var E = window.ESTUDIO, pc = function (v) { return (v > 0 ? "+" : "") + nf(v, 1) + "%"; }, tn = function (v) { return '<span class="' + (v > 0 ? "pos" : v < 0 ? "neg" : "") + '">' + pc(v) + "</span>"; };
    function tabla(cab, filas, hoy, tarjetas) {
      return '<div class="est-tw' + (tarjetas ? " est-cd" : "") + '"><table class="rtable"><thead><tr>' + cab.map(function (c) { return '<th scope="col">' + c + "</th>"; }).join("") + "</tr></thead><tbody>" + filas.map(function (r, i) { return "<tr" + (hoy === i ? ' class="est-hoy"' : "") + ">" + r.map(function (c, j) { if (hoy === i) c = "<b>" + c + "</b>"; return j === 0 ? '<th scope="row">' + c + "</th>" : '<td data-l="' + cab[j] + '">' + c + "</td>"; }).join("") + "</tr>"; }).join("") + "</tbody></table></div>";
    }
    function semaforo(k, nom) {
      var A = ampAvisos(k), P = E.avisos[k]; if (!A) return "";
      var lv = ampNivel(k, A.n), dt = A.f.split("-"), idx = A.full ? A.n : -1;
      var lecs = A.items.map(function (x) { return ampLec(x[0], x[1] === null ? "Sin dato" : x[1] ? "Activo" : "No activo", x[1] === null ? "n" : x[1] ? "mal" : "ok", x[2]); }).join("");
      var tb = tabla(["Avisos", "Sesiones", "Cae 5%", "Cae 10%"], P.map(function (r) { return [r.n + (r.n === idx ? " (hoy)" : ""), nf(r.ses, 0), nf(r.p5, 0) + "%", nf(r.p10, 0) + "%"]; }), idx);
      var fila = A.full ? P.filter(function (r) { return r.n === A.n; })[0] : null;
      return '<section class="block est-sem"><h3>' + nom + ": " + A.n + " de " + A.tot + ' avisos <span class="amp-st ' + lv[1] + '">' + lv[0] + '</span></h3><p class="note">Datos a ' + dt[2] + "/" + dt[1] + "/" + dt[0] + ".</p><div class=\"amp-lg\">" + lecs + "</div>" +
        (fila ? '<p class="est-p">En estados parecidos (' + A.n + " " + (A.n === 1 ? "aviso" : "avisos") + "), el " + nom + " cayó un 5% o más en las 20 sesiones siguientes el <b>" + nf(fila.p5, 0) + "%</b> de las veces y un 10% o más el <b>" + nf(fila.p10, 0) + "%</b>.</p>" : "") +
        "<h4>Qué pasó en las 20 sesiones siguientes, según los avisos</h4>" + tb + "</section>";
    }
    var base = E.base, R = E.res, P = E.avisos.nyse, w56 = (P[5].p5 * P[5].ses + P[6].p5 * P[6].ses) / (P[5].ses + P[6].ses);
    var A = ampAvisos("nyse"), g = function (c) { return A ? ampLast(AMP.data, c) : null; };
    var rasi = g("rasi"), p50 = g("p50"), p200 = g("p200");
    var ent = "";
    if (rasi !== null && p50 !== null && p200 !== null) {
      var act = [], cer = null;
      E.entradas.forEach(function (r) { var t = ampTrig("nyse", r.sp); if (!t) return; if (t.on) act.push(r.s); else if (cer === null || t.dist < cer[0]) cer = [t.dist, r.s, t.falta]; });
      var est = "(RASI " + nf(rasi, 0) + ", " + nf(p50, 1) + "% sobre la media de 50, " + nf(p200, 1) + "% sobre la de 200)";
      ent = act.length ? "<b>Hoy hay entrada activa en el NYSE</b> " + est + ": " + act.join("; ") + ". Entra siempre por tramos." : "Hoy no hay ninguna entrada activa en el NYSE " + est + "." + (cer ? " La más cercana es «" + cer[1] + "»: " + cer[2].join(", ") + "." : "");
    }
    var dv = "";
    if (window.AVISOS && AMP.data) {
      var RV = AVISOS.calc({ nyse: AMP.data, nasdaq: AMP.data.nasdaq }, E, null);
      var lin = ["nyse", "nasdaq"].map(function (k) {
        var m = RV.mercados[k]; if (!m) return "";
        var ds = RV.divergencias.filter(function (d) { return d.mk === k; });
        return "<li><b>" + m.nombre + ":</b> " + (ds.length ? ds.map(function (d) { return d.texto.replace(m.nombre + ": ", ""); }).join("; ") + "." : "sin divergencias." + (m.idxpos === null ? "" : " El índice está en el " + nf(m.idxpos * 100, 0) + "% de su rango de 6 meses.")) + "</li>";
      }).join("");
      dv = '<section class="block est-uso"><h3>Divergencias entre precio y amplitud</h3><ul>' + lin + "</ul>" +
        '<p class="est-p">Hay divergencia bajista cuando el índice cierra en máximos de 6 meses y la línea avance/descenso, el RASI, el porcentaje sobre la media de 200, máximos menos mínimos o el ADn están en la mitad inferior de su propio rango de 6 meses. La alcista es la contraria: el índice en mínimos de 6 meses y el indicador por encima del 30% de su rango.</p>' +
        '<p class="est-p">En 20 años, tras una divergencia bajista el NYSE cayó un 5% o más en las 20 sesiones siguientes en 6 de 24 episodios (25%), frente a 2 de 22 (9%) cuando la amplitud confirmaba los máximos. Pero la diferencia no es significativa (p de 0,15) y en el NASDAQ fue igual (11% en ambos casos). Las alcistas no mejoraron los rebotes. Sirven para vigilar, no como señal de venta.</p></section>';
    }
    var Bq = E.busq, ng = function (v) { return '<span class="neg">' + pc(v) + "</span>"; };
    var cf = tabla(["Estrategia", "Casos", "A 60 sesiones", "Positivos", "Caída mediana", "Peor caída", "Precio pagado"], Bq.conf.map(function (r) { return [r.c, r.ep, tn(r.r60), nf(r.pos, 0) + "%", ng(r.med), ng(r.peor) + cuando(r), r.prec ? "+" + nf(r.prec, 1) + "% más caro" : "El de la señal"]; }), null, true);
    var hr = tabla(["Aguantar", "Casos", "Media", "Mediana", "Positivos", "Peor"], Bq.hor.map(function (r) { return [r.h === 250 ? "Un año (250 sesiones)" : r.h + " sesiones", r.n, tn(r.media), tn(r.mediana), nf(r.pos, 0) + "%", ng(r.peor) + cuando(r)]; }), null, true);
    var sl = tabla(["Salir cuando", "Casos", "Sesiones de media", "Rentabilidad media", "Positivos", "Peor"], Bq.sal.map(function (r) { return [r.n, r.k, nf(r.dias, 0), tn(r.rent), nf(r.pos, 0) + "%", ng(r.peor) + cuando(r)]; }), null, true);
    var es = tabla(["Escalera de tres tramos", "Casos", "De golpe", "Por tramos", "Invertido", "Caída de golpe", "Caída por tramos"], Bq.esc.map(function (r) { return [r.n, r.k, tn(r.r_all), tn(r.r_tr), nf(r.inv, 0) + "%", ng(r.dd_all), ng(r.dd_tr)]; }), null, true);
    var afin = '<h2 class="sec">Afinar la entrada</h2>' +
      '<p class="est-p"><b>Esperar a que el mercado gire no mejora.</b> Ninguna de las ocho confirmaciones probadas rindió más a 60 sesiones que entrar el día de la señal (entre 0,8 y 3,7 puntos menos en los mismos episodios), pagando entre un 0,2% y un 2,9% más caro, y ninguna evitó la peor caída (entre -32% y -38%). A cambio, algunas redujeron algo la caída mediana. La señal combinada es RASI bajo -500 con menos del 15% de valores sobre su media de 50 o menos del 20% sobre la de 200, o RASI bajo -800 (17 episodios).</p>' +
      '<section class="block"><h3>Entrar el día de la señal o esperar</h3>' + cf + "</section>" +
      '<p class="est-p"><b>Por tramos mejora algo.</b> Las cuatro escaleras probadas mejoraron entre 1,2 y 1,8 puntos la rentabilidad sobre lo invertido a 120 sesiones y recortaron la caída media, a costa de invertir solo entre el 65% y el 70% del capital previsto.</p>' +
      '<section class="block"><h3>Entrar de golpe o por tramos</h3>' + es + "</section>" +
      '<p class="est-p"><b>Cuánto aguantar.</b> La rentabilidad media crece con el plazo (+6,7% a 60 sesiones y +10,9% a un año), pero el peor caso a un año fue -44% (2008). Como salida, el RASI de vuelta a 0 recorta la ganancia y esperar a que llegue a 500 dio pérdidas de media porque en 2008 llegó tarde. Que más del 50% de los valores vuelva sobre su media de 200 dio la mejor relación, pero es una sola regla de tres y es un indicio.</p>' +
      '<section class="block"><h3>Cuánto aguantar tras la señal</h3>' + hr + "</section>" + '<section class="block"><h3>Cuándo salir</h3>' + sl + "</section>";
    var cards = '<div class="est-cards">' +
      '<section class="block"><small>Rentabilidad futura</small><b class="big">' + nf(R.sig_rend, 0) + "</b><p>reglas con señal significativa tras corregir, de " + nf(R.evaluables, 0) + " evaluables. Sin corregir salen " + nf(R.sin_corregir, 0) + " y por puro azar se esperaban " + nf(R.azar, 0) + ".</p></section>" +
      '<section class="block"><small>Riesgo de caída</small><b class="big">' + nf(w56, 0) + "%</b><p>de probabilidad de perder un 5% en 20 sesiones con 5 o 6 avisos. Sin avisos es el " + nf(P[0].p5, 0) + "%, y en una sesión cualquiera, el " + nf(base.p5, 0) + "%.</p></section>" +
      '<section class="block"><small>Reducir la caída máxima</small><b class="big">' + nf(R.score_maxdd, 1) + '%</b><p>con la puntuación de riesgo, frente a ' + nf(R.bh_maxdd, 1) + "% de comprar y mantener (2013 a 2026). A cambio, menos rentabilidad.</p></section>" +
      '<section class="block"><small>Elegir reglas con datos pasados</small><b class="big">' + nf(R.wf_cagr, 1) + "%</b><p>anual: elegir cada año la mejor de " + nf(R.reglas, 0) + " reglas pierde dinero fuera de muestra. Mejor pocas reglas sencillas y fijadas de antemano.</p></section></div>";
    var C = E.curvas, c1 = "#111114", c3 = "#1f7a4d", c4 = "#b7791f", c5 = "#2f86c8", c6 = "#9a949e";
    var graf = ampCard("Valor de 100 invertidos a principios de 2013",
      lineChart(C.f, [{ v: C.bh, c: c1, w: 2.2 }, { v: C.ad, c: c3 }, { v: C.pun, c: c4 }, { v: C.vol, c: c5 }, { v: C.wf, c: c6 }]),
      [[c1, "Comprar y mantener"], [c3, "Línea AD sobre su media de 150"], [c4, "Puntuación de riesgo"], [c5, "Objetivo de volatilidad"], [c6, "Mejor regla elegida cada año"]],
      "Las reglas protegen en las caídas y se quedan atrás en las subidas. Elegir cada año la mejor regla de la familia es lo único que pierde dinero.", "");
    var oos = tabla(["Estrategia", "Rentab. anual", "Caída máxima", "Sharpe", "Invertido"], E.oos.map(function (r) { return [r.n, tn(r.cagr), '<span class="neg">' + nf(r.maxdd, 1) + "%</span>", nf(r.sharpe, 2), nf(r.invert, 0) + "%"]; }), null, true);
    var cri = tabla(["Episodio", "Comprar y mantener", "Línea AD", "Puntuación", "Vol. objetivo"], E.crisis.map(function (r) { return [r.p, tn(r.bh), tn(r.ad), tn(r.pun), tn(r.vol)]; }), null, true);
    var ens = tabla(["Señal", "Casos", "A 60 sesiones", "A 120 sesiones", "Positivos a 60", "Ganó al control", "Exceso a 60", "Peor caída"], E.entradas.map(function (r) { return [r.s + ' <span class="amp-st ' + (r.t === "ok" ? "ok" : "av") + '">' + (r.t === "ok" ? "Mejor" : "Aceptable") + "</span>", r.ep, tn(r.r60), tn(r.r120), nf(r.pos, 0) + "%", r.w + " de " + r.ep, tn(r.dif), '<span class="neg">' + pc(r.peor) + "</span>" + cuando(r)]; }), null, true);
    var per = tabla(["Perfil", "Renta variable", "Caída máxima sin regla", "Con puntuación", "Coste anual"], E.perfiles.map(function (r) { return [esc(r.n), r.rv + "%", '<span class="neg">' + nf(r.est, 1) + "%</span>", '<span class="neg">' + nf(r.pun, 1) + "%</span>", nf(r.cos, 1) + " pts"]; }), null, true);
    app.innerHTML = head + ampSwitch() +
      '<section class="block est-hero"><h2>Qué dice la amplitud del mercado y qué no</h2><p>Estudio con ' + nf(E.sesiones, 0) + " sesiones del NYSE y del NASDAQ (" + E.datos + ") y " + nf(R.reglas, 0) + " reglas probadas con corrección por pruebas múltiples. La amplitud no anticipa cuánto va a subir el mercado, pero sí cuándo es más peligroso invertir.</p></section>" +
      '<h2 class="sec">Avisos de hoy</h2><p class="est-p">Se cuentan los avisos de deterioro activos con los datos de esta página. Cuantos más hay, más probable es una caída posterior. No indican hacia dónde irá el índice.</p>' +
      '<div class="amp-grid">' + semaforo("nyse", "NYSE") + semaforo("nasdaq", "NASDAQ") + "</div>" +
      '<p class="est-p">' + ent + "</p>" + dv +
      '<h2 class="sec">Las cuatro conclusiones</h2>' + cards +
      '<h2 class="sec">Qué estrategias aguantan fuera de muestra</h2><p class="est-p">De 2013 a 2026, efectivo al 0%, coste de 10 puntos básicos por operación y un día de retraso. Todas las reglas reducen la caída máxima y la volatilidad, ninguna mejora el Sharpe de comprar y mantener y la selección automática de reglas pierde dinero. En ' + nf(E.boot.n, 0) + " caminos remuestreados por bloques, la puntuación de riesgo recortó la caída máxima en el " + nf(E.boot.p_dd, 0) + "% de los casos (mediana de " + nf(E.boot.mej_dd, 1) + " puntos).</p>" +
      '<section class="block"><h3>Rentabilidad y riesgo de cada estrategia</h3>' + oos + "</section>" + '<div class="amp-grid">' + graf + '<section class="block est-uso"><h3>Cómo leer el gráfico</h3><ul><li>La puntuación de riesgo y la línea AD recortan la caída máxima, pero ceden rentabilidad en las subidas.</li><li>El objetivo de volatilidad, que no usa amplitud sino la volatilidad de las últimas 20 sesiones, dio la mejor relación entre rentabilidad y caída (Calmar de 0,26 frente a 0,15 de la línea AD y 0,17 de la puntuación).</li><li>Elegir cada año la mejor de las ' + nf(R.reglas, 0) + " reglas se queda invertido solo el " + nf(E.oos[5].invert, 0) + "% del tiempo y pierde dinero: es el síntoma típico de ajustar reglas a la historia.</li></ul></section></div>" +
      '<h2 class="sec">Pruebas de estrés: crisis y rebotes</h2><p class="est-p">Rentabilidad de cada regla durante siete caídas y cuatro subidas. Las reglas perdieron mucho menos en todas las caídas, pero renunciaron a buena parte de las subidas en V, sobre todo tras el Covid.</p><section class="block"><h3>Rentabilidad en cada episodio</h3>' + cri + "</section>" +
      '<h2 class="sec">Mejores entradas: sobreventa extrema, por tramos</h2><p class="est-p">Se buscaron las mejores entradas probando unas 220 condiciones (niveles de cada indicador, giros tras un extremo y combinaciones de dos). Cada señal se mide en episodios separados al menos 30 sesiones y se compara con días de la misma caída desde máximos y la misma volatilidad pero sin la señal. Aquí solo quedan las que cumplen todo esto: al menos 8 casos, 75% positivos a 60 sesiones, mejor que su control en 6 de cada 10 casos, ventaja a 60 y 120 sesiones, y que siga ganando sin el mejor caso y en las dos mitades de los datos. Ninguna supera la corrección por probar tantas condiciones: son indicios, no pruebas. Tras la señal, el índice llegó a caer entre un 27% y un 35% más (2008), así que no conviene entrar de golpe.</p><p class="est-p">En ' + E.busq.tramos.ep + ' episodios con el RASI bajo -300, entrar por tramos (un tercio bajo -300, otro bajo -500 y otro bajo -800) dio a 120 sesiones +' + nf(E.busq.tramos.r_tr, 1) + '% sobre lo invertido frente a +' + nf(E.busq.tramos.r_all, 1) + '% de entrar de golpe, y la caída desde el precio medio fue del ' + nf(-E.busq.tramos.dd_tr, 1) + '% frente al ' + nf(-E.busq.tramos.dd_all, 1) + '%. De media solo se llegó a invertir el ' + nf(E.busq.tramos.inv, 0) + '%.</p>'+'<section class="block"><h3>Resultado tras cada señal</h3>' + ens + "</section>" +
      afin +
      '<h2 class="sec">Qué significa para cada perfil</h2><p class="est-p">Se aplica la regla solo a la parte de renta variable de cada cartera modelo, con el resto en efectivo al 0%, de 2008 a 2026. El coste es la rentabilidad anual que se pierde a cambio de la menor caída.</p><section class="block"><h3>Caída máxima por perfil</h3>' + per + "</section>" +
      '<h2 class="sec">Cómo usarlo</h2><section class="block est-uso"><ol><li><b>Aviso de riesgo.</b> Con 4 o más avisos en el NYSE, no ampliar renta variable y valorar reducirla en tramos. Es un aviso de riesgo, no una predicción de caída ni una señal de venta total.</li>' +
      "<li><b>Entrada.</b> Las mejores han sido el RASI bajo -500 junto con menos del 15% de valores sobre su media de 50 o menos del 20% sobre la de 200, y el RASI bajo -800. Siempre por tramos y asumiendo caídas adicionales.</li>" +
      "<li><b>Lo que no hay que usar.</b> La euforia como señal de salida, los cruces del McClellan, el ADn cruzando 20 y el ratio de volumen como señales sueltas, y comprar cuando se disparan los mínimos de 52 semanas: no aportan o salieron peor que el azar.</li></ol></section>" +
      '<h2 class="sec">Limitaciones</h2><p class="est-p">Se usa el índice de precio (sin dividendos) y efectivo al 0%. Hay pocas crisis para contrastar y las señales de entrada se apoyan en 8 a 18 episodios. Las reglas se probaron con datos pasados y no garantizan el futuro. Los resultados se calcularon el ' + E.fecha + " fuera de la web con los datos de amplitudmercado.com. No es una recomendación de inversión.</p>" +
      '<p class="est-p">Lectura orientativa de datos pasados, no una recomendación. Fuente: amplitudmercado.com y cálculo propio.</p>' + footer("rv", A ? A.f.split("-").reverse().join("/") : "");
    ampBind(head, { dates: C.f, tips: [[["Comprar y mantener", C.bh, 1], ["Línea AD sobre su media 150", C.ad, 1], ["Puntuación de riesgo", C.pun, 1], ["Objetivo de volatilidad", C.vol, 1], ["Mejor regla cada año", C.wf, 1]]] });
  }
  // ---------- suelos: qué ha marcado los mínimos (suelos.js, cifras fijas) y en qué fase está hoy el NYSE (amplitud.js) ----------
  function suelosHoy() {
    var D = AMP.data, all = D.rows, n = all.length, full = function (k) { var j = D.cols.indexOf(k); return all.map(function (r) { return r[j]; }); };
    var p50 = full("p50"), p200 = full("p200"), up = full("vol").map(function (v) { return v === null ? null : 100 * v / (1 + v); }), su = full("suben"), ba = full("bajan");
    var z = null, zw = su.map(function (a, i) { if (a === null || ba[i] === null || a + ba[i] <= 0) return z; var x = a / (a + ba[i]); z = z === null ? x : z + (x - z) * 2 / 11; return z; });
    function low(a, i, k) { var m = null; for (var j = Math.max(0, i - k + 1); j <= i; j++) if (a[j] !== null && (m === null || a[j] < m)) m = a[j]; return m; }
    function desde(k, f) { for (var i = n - 1; i >= Math.max(0, n - k); i--) if (f(i)) return all[i][0]; return null; }
    var S = window.SENT_DATA, vx = S && S.ratios ? S.ratios.rows[S.ratios.rows.length - 1][S.ratios.cols.indexOf("vxv")] : null;
    return {
      f: all.map(function (r) { return r[0]; }), idx: full("nyse"), p50: p50, p200: p200, up: up, zw: zw, vx: vx,
      h50: ampLast(D, "p50"), h200: ampLast(D, "p200"), hup: up[n - 1], hz: zw[n - 1], min50: low(p50, n - 1, 20),
      a50: desde(20, function (i) { return p50[i] !== null && p50[i] < 10; }), a200: desde(20, function (i) { return p200[i] !== null && p200[i] < 20; }),
      g90: desde(10, function (i) { return up[i] !== null && up[i] >= 90 && low(p50, i, 20) < 15; }),
      gz: desde(10, function (i) { return zw[i] > 0.615 && low(zw, i, 10) < 0.4; })
    };
  }
  function ampSuelos(head) {
    var E = window.SUELOS, H = suelosHoy(), n = Math.min(AMP.range, H.f.length), cut = function (a) { return a.slice(a.length - n); };
    var sg = function (v) { return '<span class="' + (v > 0 ? "pos" : v < 0 ? "neg" : "") + '">' + (v > 0 ? "+" : "") + nf(v, 1) + "%</span>"; }, d = function (f) { return ampFecha(f); };
    var ago = H.a50 || H.a200, gir = H.g90 || H.gz, c1 = "#111114", c4 = "#b7791f", cg = "#1f7a4d", cr = "#b3283d";
    var fase = gir ? ["Giro", "ok", "Ha aparecido la compra masiva que suele seguir a un suelo. En el pasado el mínimo ya solía estar hecho, aunque en 2008 no fue así."] :
      ago ? ["Agotamiento", "av", "La venta está en niveles de suelo, pero falta el giro. El mínimo puede estar cerca y aun así llegar más abajo."] :
      ["Sin señal de suelo", "n", "No hay agotamiento vendedor ni giro. Los indicadores no están en los niveles que han acompañado a los suelos."];
    function est(on, t) { return on ? t : "No"; }
    var paso1 = [
      ampLec("Valores sobre su media de 50", est(H.a50, "Activa"), H.a50 ? "av" : "n", "Hoy " + nf(H.h50, 1) + "%. Zona de suelo: menos del 10%." + (H.a50 ? " Última vez: " + d(H.a50) + "." : "")),
      ampLec("Valores sobre su media de 200", est(H.a200, "Activa"), H.a200 ? "av" : "n", "Hoy " + nf(H.h200, 1) + "%. Zona de suelo: menos del 20%." + (H.a200 ? " Última vez: " + d(H.a200) + "." : ""))
    ];
    if (H.vx !== null) paso1.push(ampLec("VIX frente a VXV (apoyo)", H.vx > 1.1 ? "Pánico" : "No", H.vx > 1.1 ? "av" : "n", "Hoy " + nf(H.vx, 2) + ". Pánico: más de 1,10. Solo acompaña: por sí solo falla mucho."));
    var paso2 = [
      ampLec("Día con el 90% del volumen al alza", est(H.g90, "Activa"), H.g90 ? "ok" : "n", "Último día " + nf(H.hup, 1) + "%. Cuenta si en las 20 sesiones previas hubo menos del 15% de valores sobre su media de 50 (mínimo reciente: " + nf(H.min50, 1) + "%)." + (H.g90 ? " Última vez: " + d(H.g90) + "." : "")),
      ampLec("Impulso de Zweig", est(H.gz, "Activa"), H.gz ? "ok" : "n", "Hoy " + nf(H.hz, 3) + ". Se activa al pasar de menos de 0,400 a más de 0,615 en 10 sesiones." + (H.gz ? " Última vez: " + d(H.gz) + "." : ""))
    ];
    function tabla(cab, filas) {
      return '<div class="est-tw est-cd"><table class="rtable"><thead><tr>' + cab.map(function (c) { return '<th scope="col">' + c + "</th>"; }).join("") + "</tr></thead><tbody>" + filas.map(function (r) { return "<tr>" + r.map(function (c, j) { return j === 0 ? '<th scope="row">' + c + "</th>" : '<td data-l="' + cab[j] + '">' + c + "</td>"; }).join("") + "</tr>"; }).join("") + "</tbody></table></div>";
    }
    var tot = E.suelos.length;
    var tSig = tabla(["Señal", "Suelos que marcó", "Veces que se dio", "NYSE a 3 meses", "Positivos", "Caída media", "Peor caída"], E.sig.map(function (r) { return [r.n, r.hit + " de " + tot, r.ep, sg(r.r), nf(r.pos, 0) + "%", sg(r.dd), sg(r.peor) + cuando(r)]; }));
    var tSue = tabla(["Suelo del NYSE", "Caída previa", "Mínimo sobre media 50", "Mínimo sobre media 200", "Día del 90%", "NYSE a 3 meses"], E.suelos.slice().reverse().map(function (r) { return [d(r.f), sg(r.dd), nf(r.p50, 1) + "%", nf(r.p200, 1) + "%", r.g ? d(r.g) + " (" + r.gn + (r.gn === 1 ? " sesión" : " sesiones") + " después)" : "No apareció", sg(r.r)]; }));
    var N = E.ncfd, k = N.length, pos = N.filter(function (r) { return r[2] > 0; }).length, med = N.reduce(function (a, r) { return a + r[2]; }, 0) / k;
    var tNc = tabla(["Primer cierre bajo 6", "NASDAQ a 1 mes", "NASDAQ a 3 meses", "Peor caída"], N.slice().reverse().map(function (r) { return [d(r[0]), sg(r[1]), sg(r[2]), r[3] < 0 ? sg(r[3]) : "Ninguna"]; }));
    var dates = cut(H.f), idx = cut(H.idx), a5 = cut(H.p50), a2 = cut(H.p200), uu = cut(H.up), zz = cut(H.zw);
    var charts = [
      ampCard("Agotamiento: valores sobre sus medias de 50 y 200", lineChart(dates, [{ v: a5, c: c1 }, { v: a2, c: c4 }], { bg: idx, min: 0, lines: [{ y: 20, c: c4 }, { y: 10, c: c1 }] }), [[c1, "% sobre media 50 (zona: 10)"], [c4, "% sobre media 200 (zona: 20)"], AMPBG], "Cada línea discontinua marca la zona de suelo de la serie de su mismo color.", ampVp("Media 50", nf(H.h50, 1) + "%") + ampVp("Media 200", nf(H.h200, 1) + "%")),
      ampCard("Giro: porcentaje del volumen que sube", lineChart(dates, [{ v: uu, c: c1, w: 1.2 }], { min: 0, max: 100, lines: [{ y: 90, c: cg }] }), [[c1, "% del volumen al alza"], [cg, "90%"]], "Un día por encima de la línea verde, justo después de una sobreventa, es la señal de giro más repetida.", ampVp("Último día", nf(H.hup, 1) + "%")),
      ampCard("Giro: impulso de Zweig", lineChart(dates, [{ v: zz, c: c1 }], { bg: idx, lines: [{ y: 0.615, c: cg }, { y: 0.4, c: cr }] }), [[c1, "Media exponencial de 10 sesiones"], [cg, "0,615"], [cr, "0,400"], AMPBG], "Parte de los valores que suben sobre los que se mueven. Importa el salto rápido de la línea roja a la verde.", ampVp("Último", nf(H.hz, 3)))
    ], vv = null, tips = [[["Sobre media 50 %", a5, 1], ["Sobre media 200 %", a2, 1], ["NYSE", idx]], [["Volumen al alza %", uu, 1]], [["Zweig", zz, 3], ["NYSE", idx]]];
    if (H.vx !== null) {
      var RT = window.SENT_DATA.ratios, jv = RT.cols.indexOf("vxv"), mv = {}; RT.rows.forEach(function (r) { mv[r[0]] = r[jv]; });
      vv = dates.map(function (f) { return mv[f] === undefined ? null : mv[f]; });
      charts.push(ampCard("Apoyo: VIX frente a VXV", lineChart(dates, [{ v: vv, c: c1 }], { bg: idx, lines: [{ y: 1.1, c: cr }] }), [[c1, "VIX / VXV"], [cr, "1,10"], AMPBG], "Por encima de la línea roja hay pánico a corto plazo. Acompaña a muchos suelos, pero también salta antes de tiempo.", ampVp("Último", nf(H.vx, 2))));
      tips.push([["VIX / VXV", vv, 2], ["NYSE", idx]]);
    }
    var P = {}; E.sig.forEach(function (r) { P[r.k] = r; });
    app.innerHTML = head + ampSwitch() + '<p class="note">Datos del NYSE a ' + d(AMP.data.actualizado) + ".</p>" +
      '<section class="block est-hero"><h2>Hoy: ' + fase[0].toLowerCase() + ' <span class="amp-st ' + fase[1] + '">' + (gir ? "Paso 2 de 2" : ago ? "Paso 1 de 2" : "Paso 0 de 2") + "</span></h2><p>" + fase[2] + "</p></section>" +
      '<div class="amp-grid"><section class="block est-sem"><h3>Paso 1. Agotamiento: el suelo puede estar cerca</h3><div class="amp-lg">' + paso1.join("") + '</div></section><section class="block est-sem"><h3>Paso 2. Giro: el suelo suele estar hecho</h3><div class="amp-lg">' + paso2.join("") + "</div></section></div>" +
      '<h2 class="sec">Gráficos</h2><div class="catbar" role="group" aria-label="Periodo">' + ampRanges(H.f.length) + '</div><div class="amp-grid">' + charts.join("") + "</div>" +
      '<h2 class="sec">Qué señales marcaron los suelos</h2><p class="est-p">Ningún indicador acierta el día exacto. El más repetido fue el día del 90% del volumen al alza tras una sobreventa: siguió a ' + P.vol90.hit + " de los " + tot + " suelos del NYSE desde 2007. Como referencia, en un periodo cualquiera de 3 meses el NYSE subió de media " + sg(E.base.r) + " y acabó en positivo el " + nf(E.base.pos, 0) + '% de las veces.</p><section class="block"><h3>Comparación de señales</h3>' + tSig + '<p class="est-p">Son pocos casos, varios de la misma crisis de 2008, y los umbrales se eligieron con estos mismos datos: en el futuro lo normal es que acierten menos. Un mismo episodio largo puede marcar varios suelos.</p></section>' +
      '<h2 class="sec">Los ' + tot + ' suelos desde 2007</h2><section class="block"><h3>Cómo estaba la amplitud en cada uno</h3>' + tSue + "</section>" +
      '<h2 class="sec">NCFD cerca de cero</h2><p class="est-p">NCFD es el porcentaje de valores del NASDAQ Composite sobre su media de 5 sesiones. Desde 2019 cerró por debajo de 6 en ' + k + " episodios: 3 meses después el índice subía en " + pos + ", con una media de " + sg(med) + " frente a " + sg(E.nbase.r) + ' de un periodo cualquiera. Avisa de rebotes, pero no confirma el suelo.</p><section class="block"><h3>Qué hizo el NASDAQ después</h3>' + tNc + '<p class="est-p">Este cuadro es histórico y no se actualiza solo: NCFD no está en la hoja de datos.</p></section>' +
      '<details class="how"><summary>Cómo se calcula</summary><p>Un suelo es el mínimo de una caída de al menos el 10% seguida de un rebote de al menos el 10%. Una señal marca el suelo si aparece desde 10 sesiones antes hasta 5 después (20 en las de giro) y antes del suelo siguiente. Las veces se cuentan por episodios separados más de 20 sesiones. Tres meses son 63 sesiones desde el cierre del día de la señal, o del propio mínimo en la tabla de suelos. Hoy, el paso 1 mira las últimas 20 sesiones y el paso 2 las últimas 10.</p><p>El ratio de volumen como señal suelta no aporta, como recoge la pestaña Estudio: aquí solo cuenta después de una sobreventa.</p></details>' +
      '<p class="note">Lectura orientativa de datos pasados, no una recomendación. Fuente: amplitudmercado.com y cálculo propio; NCFD, gráfico de TradingView.</p>' + footer("rv", d(AMP.data.actualizado));
    ampBind(head, { dates: dates, tips: tips });
  }
  function ampRender(head) {
    if ((AMP.mk === "nyse" || (AMP.mk === "nasdaq" && AMP.data.nasdaq)) && ampNeedsHist() && !AMP.hist && !AMP.histErr && !AMP.histLoading) ampLoadHist(head);
    if (AMP.mk === "estudio" && window.ESTUDIO) return ampEstudio(head);
    if (AMP.mk === "suelos" && window.SUELOS) return ampSuelos(head);
    if (AMP.mk === "eurostoxx" && AMP.data.eurostoxx) return ampEuro(head);
    if (AMP.mk === "sent" && window.SENT_DATA) return ampSent(head);
    if (AMP.mk === "bonos" && window.BONOS_DATA) return ampBonos(head);
    if (AMP.mk === "nasdaq" && AMP.data.nasdaq) return ampNasdaq(head);
    var D = ampLarge("nyse"), all = D.rows, W = ampWin(all), n = W[1] - W[0], sl = all.slice(W[0], W[1]);
    var col = function (k) { var j = D.cols.indexOf(k); return sl.map(function (r) { return r[j]; }); };
    var full = function (k) { var j = D.cols.indexOf(k); return all.map(function (r) { return r[j]; }); };
    // último valor disponible de cada serie: si la última sesión llega incompleta (los % sobre medias se publican más tarde), se usa el de la sesión anterior y se indica su fecha
    var last = all[all.length - 1], cFrom = {}, c = function (k) {
      var j = D.cols.indexOf(k);
      for (var i = all.length - 1; i >= Math.max(0, all.length - 6); i--) { var v = all[i][j]; if (v !== null && v !== undefined) { if (i < all.length - 1) cFrom[k] = all[i][0]; return v; } }
      return null;
    };
    function cNote(k) { var d = cFrom[k]; if (!d) return ""; var x = d.split("-"); return " (dato del " + x[2] + "/" + x[1] + ")"; }
    var nyseAll = full("nyse"), s200f = sma(nyseAll, 200), s200 = s200f.slice(W[0], W[1]), mx12 = Math.max.apply(null, nyseAll.slice(-252)), caida = (1 - c("nyse") / mx12) * 100;
    var dt = last[0].split("-"), fecha = dt[2] + "/" + dt[1] + "/" + dt[0];
    function kp(l, v, sub) { return '<div class="kpi"><small>' + esc(l) + "</small><span>" + v + "</span>" + (sub ? '<em class="ksub">' + sub + "</em>" : "") + "</div>"; }
    var p200 = c("p200"), p50 = c("p50"), ad = c("ad"), wma = c("wma"), mc = c("mcos"), rs = c("rasi"), sm = c("sum"), nx = c("nmax"), nn = c("nmin"), px = c("nyse");
    var m200 = s200f[s200f.length - 1];
    function lec(t, est, tono, expl) { return '<div class="amp-lr r-' + tono + '"><span class="amp-ic">' + (tono === "ok" ? "✓" : tono === "mal" ? "✕" : "•") + '</span><span class="amp-st ' + tono + '">' + est + '</span><div><b>' + t + '</b><p>' + expl + '</p></div></div>'; }
    var lecs = [
      lec("Tendencia del índice", m200 === null ? "Sin dato" : px >= m200 ? "Alcista" : "Bajista", m200 === null ? "n" : px >= m200 ? "ok" : "mal", m200 === null ? "Faltan sesiones para calcular la media de 200." : "El NYSE está " + (px >= m200 ? "por encima" : "por debajo") + " de su media de 200 sesiones (" + nf(m200, 0) + ")."),
      lec("Participación (% sobre media 200)", p200 === null ? "Sin dato" : p200 >= 50 ? "Amplia" : "Estrecha", p200 === null ? "n" : p200 >= 50 ? "ok" : "mal", p200 === null ? "" : nf(p200, 1) + "% de los valores cotiza sobre su media de 200" + cNote("p200") + ". Por debajo de 50 el mercado se apoya en pocos valores."),
      lec("Corto plazo (% sobre media 50)", p50 === null ? "Sin dato" : p50 < 20 ? "Sobrevendido" : p50 > 80 ? "Sobrecomprado" : "Normal", p50 === null ? "n" : (p50 < 20 || p50 > 80) ? "av" : "n", p50 === null ? "" : nf(p50, 1) + "% sobre su media de 50" + cNote("p50") + ". Es una lectura de contexto: no suma ni resta en la puntuación. Bajo 20 suele indicar agotamiento vendedor, sobre 80 exceso de euforia."),
      lec("Línea avance/descenso", ad >= wma ? "Positiva" : "Débil", ad >= wma ? "ok" : "mal", "Está " + (ad >= wma ? "sobre" : "bajo") + " su media ponderada de 150 sesiones. Si el índice sube y la línea no, hay divergencia."),
      lec("Impulso (McClellan)", mc >= 0 ? "Positivo" : "Negativo", mc >= 0 ? "ok" : "mal", "Oscilador en " + nf(mc, 0) + ". Sobre cero, más valores suben que bajan en el corto plazo."),
      lec("Máximos y mínimos de 52 semanas", nx >= nn ? "Más máximos" : "Más mínimos", nx >= nn ? "ok" : "mal", nf(nx, 0) + " valores en máximos frente a " + nf(nn, 0) + " en mínimos.")
    ];
    // puntuación sobre las señales direccionales con dato (la de corto plazo es solo de contexto y nunca suma)
    var pos = lecs.filter(function (x) { return x.indexOf(" ok") > -1; }).length, tot = [m200, p200, ad, mc, nx].filter(function (v) { return v !== null && v !== undefined; }).length;
    function spark(k, cl) { var v = full(k).filter(function (x) { return x !== null && x !== undefined; }).slice(-60); if (v.length < 2) return ""; var mn = Math.min.apply(null, v), mx = Math.max.apply(null, v), r = (mx - mn) || 1, pts = v.map(function (y, i) { return (i / (v.length - 1) * 100).toFixed(1) + "," + (26 - (y - mn) / r * 24).toFixed(1); }); return '<svg class="kspk" viewBox="0 0 100 28" preserveAspectRatio="none" aria-hidden="true"><polygon points="0,28 ' + pts.join(" ") + ' 100,28" fill="' + cl + '" opacity=".12"/><polyline points="' + pts.join(" ") + '" fill="none" stroke="' + cl + '" stroke-width="1.6" vector-effect="non-scaling-stroke" stroke-linejoin="round"/></svg>'; }
    function kq(l, v, sub, k, cl, tone) { return '<div class="kpi kq' + (tone ? " t-" + tone : "") + '" style="--kc:' + cl + '"><small>' + esc(l) + "</small><span>" + v + "</span>" + spark(k, cl) + '<em class="ksub">' + sub + "</em></div>"; }
    var sg = function (x) { return x >= 0 ? "ok" : "mal"; };
    var kp8 = kq("NYSE", nf(px, 0), "a " + nf(caida, 1) + "% de su máximo de 12 meses", "nyse", "#111114", caida > 8 ? "mal" : "ok") + kq("% sobre media 200", p200 === null ? "–" : nf(p200, 1) + "%", "Participación de largo plazo", "p200", "#111114", p200 === null ? "" : p200 >= 50 ? "ok" : "mal") +
      kq("% sobre media 50", p50 === null ? "–" : nf(p50, 1) + "%", "Participación de corto plazo", "p50", "#9a949e", "") + kq("Línea AD", nf(ad, 0), "Avances menos descensos acumulados", "ad", "#111114", ad >= wma ? "ok" : "mal") +
      kq("RASI", nf(rs, 0), "McClellan acumulado y ajustado por tamaño", "rasi", "#111114", sg(rs)) + kq("McClellan", nf(mc, 0), "Impulso de corto plazo", "mcos", "#111114", sg(mc)) + kq("Summation", nf(sm, 0), "McClellan acumulado (largo plazo)", "sum", "#b7791f", sg(sm)) + kq("Máx. / mín. 52 sem.", nf(nx, 0) + " / " + nf(nn, 0), "Nuevos máximos y mínimos", "nmax", "#1f7a4d", nx >= nn ? "ok" : "mal");
    var seg = ""; for (var si = 0; si < tot; si++) seg += '<i class="' + (si < pos ? "on" : "") + '"></i>';
    var rq = tot ? pos / tot : 0, veredicto = rq >= 0.99 ? ["Mercado sólido", "ok"] : rq >= 0.6 ? ["Mercado mixto", "av"] : rq > 0 ? ["Mercado débil", "mal"] : ["Mercado muy débil", "mal"];
    var lectura = '<section class="block amp-lec"><div class="amp-lg">' + lecs.join("") + '</div></section>';
    var dates = col("f");
    var rng = ampRng();
    function vp(l, v, tone) { return '<span class="amp-vp ' + (tone || "") + '"><small>' + l + "</small><b>" + v + "</b></span>"; }
    var col1 = "#111114", col2 = "#111114", col3 = "#1f7a4d", col4 = "#b7791f", colr = "#b3283d";
    var charts = [
      ampCard("NYSE y media de 200 sesiones", lineChart(dates, [{ v: col("nyse"), c: col1 }, { v: s200, c: col4, dash: true }]), [[col1, "NYSE"], [col4, "Media 200"]], "Si el índice cae bajo su media de 200 sesiones, la tendencia de fondo se deteriora.", vp("NYSE", nf(px, 0)) + vp("Desde máx. 12 meses", "-" + nf(caida, 1) + "%", caida > 8 ? "mal" : "ok")),
      ampCard("Línea avance/descenso y su media ponderada de 150", lineChart(dates, [{ v: col("ad"), c: col2 }, { v: col("wma"), c: col4, dash: true }], { bg: col("nyse") }), [[col2, "Línea AD"], [col4, "Media ponderada 150"], AMPBG], AMPT.ad[0], vp("Línea AD", nf(ad, 0), ad >= wma ? "ok" : "mal") + vp("Media 150", nf(wma, 0)), AMPT.ad[1], "ad"),
      ampCard("Valores sobre su media de 50 y de 200 sesiones (%)", lineChart(dates, [{ v: col("p50"), c: "#2f86c8", area: true, w: 1 }, { v: col("p200"), c: col1 }], { min: 0, max: 100, lines: [{ y: 60, c: "#1f7a4d" }, { y: 40, c: "#b3283d" }] }), [["#2f86c8", "% sobre media 50"], [col1, "% sobre media 200"]], AMPT.med[0], vp("Sobre media 50" + cNote("p50"), p50 === null ? "–" : nf(p50, 1) + "%") + vp("Sobre media 200" + cNote("p200"), p200 === null ? "–" : nf(p200, 1) + "%", p200 !== null && p200 < 50 ? "mal" : "ok"), AMPT.med[1], "med"),
      ampCard("RASI y Summation Index", lineChart(dates, [{ v: col("rasi"), c: col1, w: 2.2 }, { v: col("sum"), c: col4 }], { bg: col("nyse"), lines: [{ y: 500, c: "#1f7a4d" }, { y: 0, c: "#6b6b70" }, { y: -500, c: "#b3283d" }] }), [[col1, "RASI"], [col4, "Summation"], AMPBG], AMPT.rasi[0], vp("RASI", nf(rs, 0), sg(rs)) + vp("Summation", nf(sm, 0), sg(sm)), AMPT.rasi[1], "rasi"),
      ampCard("Oscilador McClellan", lineChart(dates, [{ v: col("mcos"), c: col3, bar: true }]), [[col3, "Sobre cero"], [colr, "Bajo cero"]], AMPT.mc[0], vp("McClellan", nf(mc, 0), sg(mc)), AMPT.mc[1], "mc"),
      ampCard("Nuevos máximos y mínimos de 52 semanas", lineChart(dates, [{ v: col("nmax"), c: col3, area: true, w: 1 }, { v: col("nmin"), c: colr, area: true, w: 1 }]), [[col3, "Nuevos máximos"], [colr, "Nuevos mínimos"]], AMPT.nhl[0], vp("Máximos", nf(nx, 0), "ok") + vp("Mínimos", nf(nn, 0), nn > nx ? "mal" : ""), AMPT.nhl[1], "nhl")
    ];
    var adn = c("adn"), v10f = D.cols.indexOf("vol") > -1 ? sma(full("vol"), 10) : null, v10 = v10f ? v10f.slice(W[0], W[1]) : null;
    charts.push(ampCard("ADn", lineChart(dates, [{ v: col("adn"), c: col1 }], { bg: col("nyse"), min: 0, max: 100, lines: AMPN }), [[col1, "ADn"], AMPBG], AMPT.adn[0], vp("ADn", nf(adn, 1)), AMPT.adn[1], "adn"));
    var tips = [[["NYSE", col("nyse")], ["Media 200", s200]], [["Línea AD", col("ad")], ["Media ponderada 150", col("wma")]], [["% media 50", col("p50"), 1], ["% media 200", col("p200"), 1]], [["RASI", col("rasi")], ["Summation", col("sum")]], [["McClellan", col("mcos")]], [["Máximos", col("nmax")], ["Mínimos", col("nmin")]], [["ADn", col("adn"), 1]]];
    if (v10) {
      var vl = v10f[v10f.length - 1], cx = c("cmax"), cn = c("cmin");
      charts.push(ampCard("Volumen al alza frente a volumen a la baja", lineChart(dates, [{ v: v10, c: col1 }], { lines: [{ y: 1, c: "#111114" }] }), [[col1, "Media de 10 sesiones"]], AMPT.vol[0], vp("Último día", nf(c("vol"), 2)) + vp("Media 10 sesiones", nf(vl, 2), vl >= 1 ? "ok" : "mal"), AMPT.vol[1], "vol"));
      charts.push(ampCard("Valores a menos de un 5% de su máximo o de su mínimo (%)", lineChart(dates, [{ v: col("cmax"), c: col3 }, { v: col("cmin"), c: colr }], { lines: [{ y: 30, c: "#1f7a4d" }] }), [[col3, "Cerca de máximos"], [colr, "Cerca de mínimos"]], AMPT.cerca[0], vp("Cerca de máximos" + cNote("cmax"), nf(cx, 1) + "%") + vp("Cerca de mínimos" + cNote("cmin"), nf(cn, 1) + "%", cn > cx ? "mal" : "ok"), AMPT.cerca[1], "cerca"));
      tips.push([["Vol. media 10", v10, 2]], [["Cerca de máximos", col("cmax"), 1], ["Cerca de mínimos", col("cmin"), 1]]);
    }
    var lag = bizLag(new Date(+dt[0], +dt[1] - 1, +dt[2]));
    app.innerHTML = head + ampSwitch() + '<p class="note">Datos de amplitud del NYSE a ' + fecha + '. Los porcentajes sobre medias pueden revisarse al alza o a la baja el día siguiente.' + (lag > 2 ? ' <b>Los datos llevan ' + lag + ' sesiones sin actualizarse.</b>' : "") + '</p>' + ampAvisoBanner("nyse") + lectura +
      '<h2 class="sec">Gráficos</h2><div class="catbar" role="group" aria-label="Periodo">' + rng + '</div>' + ampTb() + ampHistNote() + '<div class="amp-grid">' + charts.join("") + "</div>" +
      '<p class="note">Lectura orientativa de datos pasados, no una recomendación. Fuente: amplitudmercado.com.</p>' + footer("rv", fecha);
    ampBind(head, { dates: dates, tips: tips });
  }

  // ---------- colores de la gestora ----------
  var GCOL = {
    "Renta 4": ["#c8102e", "#6e0a1c"], "Morgan Stanley IM": ["#0b5fa5", "#052e57"], "Man Group": ["#00706a", "#00383a"], "Algebris": ["#1f3a5f", "#0d1b2e"],
    "PIMCO": ["#0a4a82", "#001a33"], "Buy & Hold": ["#8b5a3c", "#3e2616"], "Vontobel": ["#d9467a", "#6e1b3f"], "M&G": ["#00a37a", "#00473a"], "Amundi": ["#0066b3", "#003561"],
    "MFS": ["#0c6e7d", "#053840"], "BlackRock": ["#262626", "#000000"], "T. Rowe Price": ["#0a3d91", "#051f4a"], "Alger": ["#1c3d6e", "#0d1f38"], "JPMorgan AM": ["#6b4a2b", "#33220f"],
    "Jupiter": ["#2b3a8f", "#141b47"], "Findlay Park": ["#1f4e3d", "#0d241b"], "Groupama": ["#2e8b57", "#124a2c"], "Nomura": ["#c1002a", "#600015"], "DNB": ["#007272", "#003a3a"],
    "Federated Hermes": ["#0a2a5e", "#04132b"], "DWS": ["#1a3ccf", "#0a1b6b"], "Goldman Sachs AM": ["#5b8db8", "#1f4466"], "Goehring & Rozencwajg": ["#7a5c1e", "#3a2b0c"],
    "Fidelity": ["#3f9a2d", "#1c4a14"], "Robeco": ["#008a92", "#00464a"], "Eleva": ["#e0572d", "#7a2a12"], "Wellington": ["#00205b", "#000f2e"], "Columbia Threadneedle": ["#0076c0", "#003a60"],
    "Polar Capital": ["#00305e", "#00172e"], "Vanguard": ["#96151d", "#4a0a0e"], "Allianz GI": ["#003781", "#001b40"], "La Financière de l'Echiquier": ["#0b3d5c", "#051e2e"], "Edmond de Rothschild": ["#5a1f35", "#2b0f19"]
  };
  function mixHex(h, k) {
    var n = parseInt(h.slice(1), 16), r = n >> 16, g = (n >> 8) & 255, b = n & 255;
    function m(c) { return Math.round(c + (255 - c) * k); }
    return "rgb(" + m(r) + "," + m(g) + "," + m(b) + ")";
  }
  function gTheme(id) {
    var f = id ? byId(id) : null, c = f && GCOL[f.g];
    app.classList.remove("gtheme"); app.style.removeProperty("--brand"); app.style.removeProperty("--brand-2"); app.style.removeProperty("--brand-soft"); app.style.removeProperty("--gd");
    if (!c) return;
    app.classList.add("gtheme");
    app.style.setProperty("--brand", c[0]); app.style.setProperty("--brand-2", c[1]); app.style.setProperty("--brand-soft", mixHex(c[0], 0.9)); app.style.setProperty("--gd", c[1]);
  }

  function markNav() {
    var h = location.hash || "#/", seg = h.split("/")[1] || "";
    var map = { fondo: null, resumen: null };
    document.querySelectorAll(".site nav a").forEach(function (l) {
      var s = (l.getAttribute("href").split("/")[1] || "");
      l.classList.toggle("on", s === seg);
      if (s === seg) l.setAttribute("aria-current", "page"); else l.removeAttribute("aria-current");
    });
    setMenu(false);
  }
  // menú del móvil
  function setMenu(open) {
    var site = document.querySelector("header.site"), b = document.getElementById("mbtn");
    if (!site || !b) return;
    site.classList.toggle("mopen", open);
    b.setAttribute("aria-expanded", String(open));
  }
  document.addEventListener("click", function (e) {
    if (!e.target.closest) return;
    var site = document.querySelector("header.site");
    if (!site) return;
    if (e.target.closest("#mbtn")) setMenu(!site.classList.contains("mopen"));
    else if (site.classList.contains("mopen") && (e.target.closest(".site nav a") || !e.target.closest("header.site"))) setMenu(false);
  });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape") setMenu(false); });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape" && /^#\/accion\//.test(location.hash) && !document.querySelector(".menu.open, body.menu-open")) location.hash = "#/acciones"; });
  // el enlace de las alertas de portada abre Análisis semanal con todos los tipos, para ver las mismas alertas
  document.addEventListener("click", function (e) { if (e.target.closest && e.target.closest(".alrt .alm")) { ESS2.t = "all"; ESS2.f = ""; } });
  function route() {
    closePanel();
    markNav();
    var h = (location.hash || "#/").replace(/^#/, ""), p = h.split("/").filter(Boolean);
    window.scrollTo(0, 0);
    app.classList.remove("pgin"); void app.offsetWidth; app.classList.add("pgin");
    gTheme(null);
    if (window.CLIENTE) window.CLIENTE.mode(p[0] === "informe");
    if (!p.length) return viewHome();
    if ((p[0] === "rf" || p[0] === "rv" || p[0] === "ucits" || p[0] === "usa") && !p[1]) return viewList(p[0]);
    if ((p[0] === "rf" || p[0] === "rv" || p[0] === "ucits" || p[0] === "usa") && p[1] === "resumen") return viewOverview(p[0]);
    if (p[0] === "fondo" && p[1]) {
      var fid; try { fid = decodeURIComponent(p[1]); } catch (e) { fid = p[1]; }
      // tolera enlaces alterados por el correo (mayúsculas, espacios, puntuación o texto pegado detrás)
      if (!byId(fid)) { var up = fid.toUpperCase(), hit = FUNDS.filter(function (x) { return up.indexOf(x.id.toUpperCase()) > -1; })[0]; if (hit) fid = hit.id; }
      viewFund(fid); return;
    }
    if (p[0] === "comparar") return viewCompare(p[1]);
    if (p[0] === "informe" && window.CLIENTE) return window.CLIENTE.view(app, p[1]);
    if (p[0] === "carteras") return viewPortfolios();
    if (p[0] === "acciones") return viewStocks();
    if (p[0] === "graficos") { location.replace("#/acciones"); return; }
    if (p[0] === "agenda" || p[0] === "nota" || p[0] === "macro") { location.replace("#/"); return; }
    if (p[0] === "riesgo" && window.RIESGO) return window.RIESGO.view(app, setTitle, footer);
    if (p[0] === "modelos") return viewModelos();
    if (p[0] === "estado") return viewEstado();
    if (p[0] === "carteras-ia") { location.replace("#/"); return; }
    if (p[0] === "tecnico") return viewTecnico();
    if (p[0] === "notas" && window.RALLIES_UI && window.RALLIES_UI.route(p, app, setTitle, footer)) return;
    if (p[0] === "media") { location.replace("#/"); return; }
    if (p[0] === "etf" || p[0] === "etfs" || p[0] === "etf-momentum" || p[0] === "etf-base") { location.replace("#/ucits"); return; } // enlaces antiguos
    if (p[0] === "accion" && p[1]) return viewStock(decodeURIComponent(p[1]));
    if (p[0] === "categoria" && p[1] && window.BUSCA) return window.BUSCA.categoria(app, setTitle, decodeURIComponent(p[1]));
    if (p[0] === "gestora" && p[1] && window.BUSCA) return window.BUSCA.gestora(app, setTitle, decodeURIComponent(p[1]));
    if (p[0] === "acceso") { location.replace("#/"); return; }
    if (p[0] === "amplitud") return viewAmplitud();
    if (p[0] === "datos") return viewDatos();
    if (p[0] === "gestion") return viewGestion();
    if (p[0] === "newsletter" && window.NEWSLETTER) return window.NEWSLETTER.view(app, setTitle);
    if (p[0] === "privacidad" && window.NEWSLETTER) return window.NEWSLETTER.privacy(app, setTitle);
    if (p[0] === "construir") return viewBuild();
    if (p[0] === "categorias") { location.replace("#/"); return; }
    if (p[0] === "cartera" && p[1]) return viewPortfolio(decodeURIComponent(p[1]));
    return viewNotFound();
  }
  window.CFUI = { summary: summary, impOf: impOf, stars: stars, byId: byId, wAvg: wAvg, mixAll: mixAll, bucketOf: bucketOf, nf: nf, esc: esc, isNum: isNum, annOf: annOf, years: YEARS, setTitle: setTitle, pfVol: pfVol, pfReal: pfReal, rieMin: RIE_MIN, dateOf: function () { return META.annDate; }, notFound: viewNotFound, vl: vlTag, logo: logoOrInit, stockLogo: stockLogo, rcell: rcell, ret: ret, pct: pct, dec: dec, footer: footer };
  // al volver atrás se recupera la posición de la página y de las tablas
  var POS = {}, cur = null, curHash = "";
  function boxes() { return app.querySelectorAll(".table-wrap, .cmpx"); }
  function remember() {
    if (cur) POS[cur] = { y: window.scrollY, t: Array.prototype.map.call(boxes(), function (b) { return [b.scrollLeft, b.scrollTop]; }) };
  }
  function navigate() {
    remember();
    var st = history.state, saved = st && st.k ? POS[st.k] : null;
    if (!st || !st.k) {
      st = { k: "k" + Date.now().toString(36) + Math.random().toString(36).slice(2, 5), prev: curHash };
      try { history.replaceState(st, ""); } catch (e) { /* sin historial */ }
    }
    cur = st.k; curHash = location.hash || "#/";
    app.classList.toggle("compacto", /^#\/acci/.test(curHash));
    route();
    if (saved) {
      var back = function () {
        var bs = boxes();
        saved.t.forEach(function (p, i) { if (bs[i]) { bs[i].scrollLeft = p[0]; bs[i].scrollTop = p[1]; } });
        window.scrollTo(0, saved.y);
      };
      back();
      requestAnimationFrame(back); // otra vez cuando la cabecera de la página ya está colocada
    }
  }
  app.addEventListener("click", function (e) {
    var a = e.target.closest && e.target.closest(".topbar a");
    if (a && history.state && history.state.prev === a.getAttribute("href")) { e.preventDefault(); history.back(); }
  });
  if ("scrollRestoration" in history) history.scrollRestoration = "manual";
  // ISIN copiable solo en la ficha del fondo: icono al pasar el ratón y copia con un clic
  app.addEventListener("click", function (e) {
    var el = e.target.closest && e.target.closest(".fhero .isin");
    if (!el) return;
    e.preventDefault();
    var v = el.getAttribute("data-isin") || el.textContent.trim();
    function ok() {}
    function fb() { var t = document.createElement("textarea"); t.value = v; t.style.position = "fixed"; t.style.opacity = "0"; document.body.appendChild(t); t.select(); var r = false; try { r = document.execCommand("copy"); } catch (x) {} t.remove(); if (r) ok(); }
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(v).then(ok, fb); else fb();
  });
  // notas largas plegadas en todas las páginas: misma presentación limpia que "Cómo se calcula"
  (function () {
    var busy = false, pend = false;
    function fold() {
      pend = false; busy = true;
      var ps = app.querySelectorAll("p.note");
      for (var i = 0; i < ps.length; i++) {
        var p = ps[i], t = (p.textContent || "").trim();
        if (t.length < 90 || p.id || p.closest("details, .foot, footer, .nsr, .box, svg") || p.querySelector(".etfkey, input, button")) continue;
        var d = document.createElement("details"), sm = document.createElement("summary");
        d.className = "how";
        sm.textContent = /calcul|ponderad|media|anualizad|correlaci|escenario|valoraci|supuesto|Pearson|participaciones/i.test(t) ? "Cómo se calcula" : "Notas";
        d.appendChild(sm);
        p.parentNode.insertBefore(d, p);
        p.style.margin = "";
        d.appendChild(p);
      }
      busy = false;
    }
    new MutationObserver(function () {
      if (busy || pend) return;
      pend = true; requestAnimationFrame(fold);
    }).observe(app, { childList: true, subtree: true });
  })();
  // cifras y rótulos de todos los gráficos con el mismo tamaño real en pantalla (nítidos, sin depender del escalado del SVG)
  (function () {
    var busy = false, pend = false, tm = 0;
    function norm() {
      pend = false; busy = true;
      var sv = app.querySelectorAll("svg[viewBox]");
      for (var i = 0; i < sv.length; i++) {
        var s = sv[i], vb = s.viewBox && s.viewBox.baseVal, r;
        if (!vb || !vb.width || s.closest("button, a, .logo, .site, nav")) continue;
        r = s.getBoundingClientRect();
        if (!r.width) continue;
        var k = r.width / vb.width, ts = s.querySelectorAll("text");
        if (!ts.length || k <= 0) continue;
        for (var j = 0; j < ts.length; j++) {
          var t = ts[j], f0 = parseFloat(t.getAttribute("data-fs0"));
          if (!f0) { f0 = parseFloat(getComputedStyle(t).fontSize) || 10; t.setAttribute("data-fs0", f0); }
          var target = f0 * k >= 12 ? 12 : 11;
          t.style.fontSize = Math.min(target / k, f0 * 1.7).toFixed(2) + "px";
        }
      }
      busy = false;
    }
    function sched() { if (busy || pend) return; pend = true; requestAnimationFrame(norm); }
    new MutationObserver(sched).observe(app, { childList: true, subtree: true });
    window.addEventListener("resize", function () { clearTimeout(tm); tm = setTimeout(sched, 120); });
  })();
  // botón para ampliar cualquier panel con gráfico o tabla a pantalla completa
  (function () {
    var open = -1, busy = false, pend = false;
    var IC_O = '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 3h6v6M9 21H3v-6M21 3l-7 7M3 21l7-7"/></svg>';
    var IC_C = '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M18 6 6 18M6 6l12 12"/></svg>';
    function panels() { return [].slice.call(app.querySelectorAll(".chart-card, section.block, section.smpanel, .cmpx")).filter(function (p) { return p.querySelector("svg[viewBox], table, .scat-plot, .smap") && !p.parentNode.closest(".chart-card, section.block"); }); }
    function setBtn(p, on) { var b = p.querySelector(":scope > .xpbtn"); if (b) { b.innerHTML = on ? IC_C + "<span>Cerrar</span>" : IC_O; b.setAttribute("aria-label", on ? "Cerrar pantalla completa" : "Ver a pantalla completa"); b.title = b.getAttribute("aria-label"); } }
    function free(p) { for (var n = p.parentElement; n && n !== document.body; n = n.parentElement) { var s = getComputedStyle(n); if (s.transform !== "none" || s.filter !== "none" || s.contain !== "none" || s.perspective !== "none" || (s.backdropFilter && s.backdropFilter !== "none") || (s.webkitBackdropFilter && s.webkitBackdropFilter !== "none") || /transform|filter/.test(s.willChange)) n.classList.add("xp-nt"); } }
    function relayout() { window.dispatchEvent(new Event("resize")); }
    function close() { open = -1; document.body.classList.remove("xp-lock"); [].slice.call(app.querySelectorAll(".xp-full")).forEach(function (p) { p.classList.remove("xp-full"); setBtn(p, false); }); [].slice.call(document.querySelectorAll(".xp-nt")).forEach(function (n) { n.classList.remove("xp-nt"); }); relayout(); }
    function scan() {
      pend = false; busy = true;
      var ps = panels();
      ps.forEach(function (p, i) {
        if (!p.querySelector(":scope > .xpbtn")) {
          var b = document.createElement("button"); b.type = "button"; b.className = "xpbtn"; p.insertBefore(b, p.firstChild); p.classList.add("xp-host"); setBtn(p, false);
        }
        if (open === i && !p.classList.contains("xp-full")) { free(p); p.classList.add("xp-full"); setBtn(p, true); document.body.classList.add("xp-lock"); relayout(); }
      });
      if (open >= ps.length) close();
      busy = false;
    }
    app.addEventListener("click", function (e) {
      var b = e.target.closest && e.target.closest(".xpbtn"); if (!b) return;
      var p = b.parentNode, ps = panels(), i = ps.indexOf(p);
      if (p.classList.contains("xp-full")) { close(); return; }
      close(); open = i; free(p); p.classList.add("xp-full"); setBtn(p, true); document.body.classList.add("xp-lock"); relayout();
    });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape" && open !== -1) close(); });
    window.addEventListener("hashchange", function () { open = -1; document.body.classList.remove("xp-lock"); });
    new MutationObserver(function () { if (busy || pend) return; pend = true; requestAnimationFrame(scan); }).observe(app, { childList: true, subtree: true });
  })();
  // de momento: sin botones "Descargar PDF" ni "Correo" en ninguna página
  (function () {
    var pend = false;
    function hide() {
      pend = false;
      var bs = app.querySelectorAll("button, a.btn");
      for (var i = 0; i < bs.length; i++) {
        var t = (bs[i].textContent || "").trim();
        if (/^(Descargar PDF|Correo|Correo del cambio|Copiar enlace.*)$/.test(t) && !bs[i].closest(".mbox")) bs[i].hidden = true, bs[i].style.display = "none";
      }
    }
    new MutationObserver(function () { if (pend) return; pend = true; requestAnimationFrame(hide); }).observe(app, { childList: true, subtree: true });
  })();
  // gráfico de perfil de riesgo: al pasar el cursor (o tocar) un abanico se ve su rentabilidad, su volatilidad y su abanico
  (function () {
    var tip = null;
    function box() {
      if (!tip) { tip = document.createElement("div"); tip.className = "rptip"; tip.hidden = true; tip.setAttribute("role", "status"); document.body.appendChild(tip); }
      return tip;
    }
    function show(g, x, y) {
      var r = parseFloat(g.getAttribute("data-r")), v = parseFloat(g.getAttribute("data-v")), t = box();
      if (!isFinite(r) || !isFinite(v)) return;
      t.innerHTML = "<b>" + esc(g.getAttribute("data-n")) + "</b><span>Rentabilidad anual a 3 años: <strong>" + pct(r, true, 1) + "</strong></span><span>Volatilidad: " + pct(v, false, 1) + "</span><span>Abanico (media ± 2 volatilidades): de " + pct(r - 2 * v, true, 1) + " a " + pct(r + 2 * v, true, 1) + "</span>";
      t.hidden = false;
      var w = t.offsetWidth, h = t.offsetHeight;
      t.style.left = Math.max(8, Math.min(x + 14, window.innerWidth - w - 8)) + "px";
      t.style.top = (y + 18 + h > window.innerHeight - 8 ? Math.max(8, y - h - 12) : y + 18) + "px";
    }
    function hide() { if (tip) tip.hidden = true; }
    document.addEventListener("mousemove", function (e) { var g = e.target.closest && e.target.closest(".rpg"); if (g) show(g, e.clientX, e.clientY); else hide(); });
    document.addEventListener("focusin", function (e) { var g = e.target.closest && e.target.closest(".rpg"); if (g) { var b = g.getBoundingClientRect(); show(g, b.left + b.width / 2, b.top + 40); } });
    document.addEventListener("focusout", hide);
    window.addEventListener("scroll", hide, true);
    window.addEventListener("hashchange", hide);
  })();
  window.addEventListener("hashchange", navigate);
  navigate();
})();
