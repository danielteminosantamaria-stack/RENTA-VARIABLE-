/* Vista para el cliente: una página sencilla por cartera, que se abre con un enlace.
   La cartera viaja dentro del propio enlace (fondos y pesos); no se guarda en ningún servidor. Los datos se calculan al abrirla. */
(function () {
  "use strict";
  var U = function () { return window.CFUI; }, META_VP = null, VP0 = "";
  var ROL = { corto: "Estabilidad y liquidez", corp: "Renta con riesgo moderado", hy: "Más renta a cambio de más riesgo", eur: "Empresas europeas", usa: "Empresas de Estados Unidos", glob: "Empresas de todo el mundo", em: "Crecimiento en Asia y emergentes", sec: "Sectores y temáticas concretas" };

  function enc(o) { return btoa(unescape(encodeURIComponent(JSON.stringify(o)))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, ""); }
  function dec(s) { try { var o = JSON.parse(decodeURIComponent(escape(atob(String(s).replace(/[^A-Za-z0-9_-]/g, "").replace(/-/g, "+").replace(/_/g, "/"))))); return o && Array.isArray(o.l) ? o : null; } catch (e) { return null; } }
  function link(o) { return location.origin + location.pathname + "#/informe/" + enc(o); }

  // en esta página no hay menú y el ancho es el del teléfono; el resto de la web sigue con la vista de ordenador
  function mode(on) {
    document.documentElement.classList.toggle("cli", !!on);
    META_VP = META_VP || document.querySelector('meta[name="viewport"]');
    if (!META_VP) return;
    if (!VP0) VP0 = META_VP.getAttribute("content");
    META_VP.setAttribute("content", on ? "width=device-width, initial-scale=1" : VP0);
  }

  // ---------- ventana para preparar el enlace ----------
  function open(o) {
    var L = (o.lines || []).filter(function (l) { return l.w > 0; }), sum = L.reduce(function (a, l) { return a + l.w; }, 0), old = document.getElementById("cliov");
    if (old) old.remove();
    var ov = document.createElement("div"); ov.id = "cliov"; ov.className = "mov"; ov.setAttribute("role", "dialog"); ov.setAttribute("aria-label", "Vista para el cliente");
    ov.innerHTML = '<div class="mbox"><div class="mhd"><b>Vista para el cliente</b><button type="button" class="gx" data-x>Cerrar</button></div>' +
      (Math.abs(sum - 100) > 0.05 ? '<p class="cliw">Los pesos suman ' + U().nf(sum, 1) + "%. Ajústalos al 100% antes de preparar la vista.</p>" :
        '<label class="mlb">Título<input class="inp" id="clit" maxlength="60" value="Tu cartera"></label>' +
        '<label class="mlb">Mensaje para el cliente (opcional): qué cambia y por qué<textarea class="inp" id="clim" rows="5" maxlength="900"></textarea></label>' +
        (o.amount > 0 ? '<label class="clic"><input type="checkbox" id="clia"> Usar su importe (' + U().nf(o.amount, 0) + " €) en los ejemplos</label>" : "") +
        '<div class="row"><button type="button" class="btn" id="clio">Abrir</button><button type="button" class="btn ghost" id="clic">Copiar el enlace</button></div>' +
        '<p class="mixmiss" id="clin">Cualquiera que tenga el enlace puede ver la cartera, así que no pongas el nombre del cliente. Los fondos y pesos quedan fijos en el enlace; si cambias la cartera, crea otro.</p>') + "</div>";
    document.body.appendChild(ov);
    function close() { ov.remove(); document.removeEventListener("keydown", key); }
    function key(e) { if (e.key === "Escape") close(); }
    document.addEventListener("keydown", key);
    ov.addEventListener("click", function (e) { if (e.target === ov || e.target.hasAttribute("data-x")) close(); });
    var q = function (id) { return ov.querySelector("#" + id); };
    if (!q("clio")) return;
    function build() {
      var r = { t: q("clit").value.trim() || "Tu cartera", l: L.map(function (l) { return [l.id, Math.round(l.w * 100) / 100]; }) }, m = q("clim").value.trim();
      if (m) r.m = m; if (q("clia") && q("clia").checked) r.a = o.amount; return link(r);
    }
    q("clio").addEventListener("click", function () { window.open(build(), "_blank", "noopener"); });
    q("clic").addEventListener("click", function () {
      var u = build(), n = q("clin");
      function ko() { n.textContent = u; n.style.wordBreak = "break-all"; }
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(u).then(function () { n.textContent = "Enlace copiado."; }, ko); else ko();
    });
  }

  // abre la vista directamente, sin ventana previa
  function go(o) {
    var L = (o.lines || []).filter(function (l) { return l.w > 0; });
    if (!L.length) return;
    var r = { t: "Tu cartera", l: L.map(function (l) { return [l.id, Math.round(l.w * 100) / 100]; }) };
    if (o.amount > 0) r.a = o.amount;
    window.open(link(r), "_blank", "noopener");
  }

  // ---------- la página ----------
  function view(app, code) {
    var C = U(), o = dec(code), nf = C.nf, esc = C.esc, isNum = C.isNum;
    if (!o) { mode(false); return C.notFound(); }
    var all = o.l.filter(function (x) { return Array.isArray(x) && typeof x[0] === "string" && x[1] > 0; }).map(function (x) { return { id: x[0], w: +x[1] }; });
    var L = all.filter(function (l) { return C.byId(l.id); }), lost = all.length - L.length;
    if (!L.length) { mode(false); return C.notFound(); }
    L.sort(function (a, b) { return b.w - a.w; });
    var title = String(o.t || "Tu cartera").slice(0, 60), p = { lines: L }, base = o.a > 0 ? +o.a : 10000, own = o.a > 0;
    C.setTitle(title);
    function eur(v) { return nf(Math.round(v), 0) + " €"; }
    function sg(v, d) { return (v > 0 ? "+" : "") + nf(v, d === undefined ? 1 : d) + "%"; }
    function cl(v) { return v > 0 ? "cup" : "cdn"; }
    function f(l) { return C.byId(l.id); }
    var tot = L.reduce(function (a, l) { return a + l.w; }, 0), rv = L.reduce(function (a, l) { return a + (f(l).t === "rf" ? 0 : l.w); }, 0) / tot * 100;

    // 1. Qué tienes
    var mix = C.mixAll(p), LB = ["Acciones", "Bonos", "Efectivo", "Otros", "Sin datos"], COL = ["#851a2e", "#5b6474", "#c9c6cd", "#b48a92", "#ececef"], pos = 0, acc = 0;
    mix.forEach(function (v) { if (v > 0) pos += v; });
    var grad = mix.map(function (v, i) { if (!(v > 0)) return null; var a = acc; acc += v / pos * 100; return COL[i] + " " + a.toFixed(2) + "% " + acc.toFixed(2) + "%"; }).filter(Boolean).join(",");
    var h = '<div class="cl"><header class="cl-h"><span class="cl-l">Gestión de carteras</span><h1 class="cl-t">' + esc(title) + '</h1><p>' +
      (rv < 0.5 ? "Una cartera de renta fija, pensada para dar estabilidad." : rv > 99.5 ? "Una cartera de renta variable, pensada para crecer a largo plazo." : "De cada 100 €, " + nf(rv, 0) + " están en fondos de renta variable, para crecer, y " + nf(100 - rv, 0) + " en fondos de renta fija, para dar estabilidad.") + "</p>";
    var hy = C.wAvg(p, function (g) { return g.ret && g.ret.ytd; }), h1 = C.wAvg(p, function (g) { return g.ret && g.ret.y1; });
    if (hy.v !== null && hy.cov >= 0.8) h += '<div class="cl-hero"><div><small>Este año</small><span class="' + cl(hy.v) + '">' + sg(hy.v) + "</span></div>" + (h1.v !== null && h1.cov >= 0.8 ? '<div><small>Último año</small><span class="' + cl(h1.v) + '">' + sg(h1.v) + "</span></div>" : "") + "<div><small>Fondos</small><span>" + L.length + "</span></div></div>";
    h += "</header>";
    if (o.m) h += '<section class="cl-s cl-m"><h2>Qué cambia y por qué</h2><p>' + esc(String(o.m).slice(0, 900)).replace(/\n+/g, "</p><p>") + "</p></section>";
    h += '<section class="cl-s"><h2>Qué tienes</h2>';
    if (pos) h += '<div class="cl-d"><div class="cl-r" role="img" aria-label="Reparto de la cartera" style="background:conic-gradient(' + grad + ')"><i></i></div><ul>' + mix.map(function (v, i) { return v >= 0.5 ? '<li><i style="background:' + COL[i] + '"></i>' + LB[i] + "<span>" + nf(v, 0) + "%</span></li>" : ""; }).join("") + "</ul></div>";
    h += '<div class="cl-f">' + L.map(function (l) {
      var x = f(l), k = C.bucketOf(x), rol = k === "sec" ? String(x.c).replace(/^RV Sector /, "Sector: ").replace(/^Acciones Sector /, "Sector: ").replace(/^Acciones Temáticas: /, "Temática: ") : ROL[k];
      var iv = own ? C.impOf({ amount: base }, l) : null, st = x.stars ? '<span class="cl-st" role="img" aria-label="' + x.stars + ' de 5 estrellas Morningstar">' + C.stars(x.stars) + "</span>" : "";
      function m(t, v) { return v ? "<div><small>" + t + "</small><span>" + v + "</span></div>" : ""; }
      var vo = x.vol && isNum(x.vol[1]) ? C.pct(x.vol[1], false, 1) : "", sh = x.sharpe && isNum(x.sharpe[1]) ? C.dec(x.sharpe[1]) : "";
      return '<div class="cl-fx"><span class="cl-g">' + C.logo(x.g) + '</span><div><h3>' + esc(x.n) + "</h3><small>" + esc(rol) + " · " + esc(x.id) + "</small>" + st + '</div><b>' + nf(l.w, l.w % 1 ? 1 : 0) + "%" + (iv ? "<em>" + eur(iv) + "</em>" : "") + '</b><i class="cl-wb"><u style="width:' + Math.min(100, l.w).toFixed(1) + '%"></u></i><div class="cl-fm">' +
        m("1 mes", isNum(x.ret.m1) ? C.ret(x.ret.m1) : "") + m("3 meses", isNum(x.ret.m3) ? C.ret(x.ret.m3) : "") + m("Este año", isNum(x.ret.ytd) ? C.ret(x.ret.ytd) : "") + m("3 años, al año", isNum(x.ret.y3) ? C.ret(x.ret.y3, 1) : "") + m("Volatilidad 3 años", vo) + m("Sharpe 3 años", sh) + "</div></div>";
    }).join("") + "</div>" + (lost ? '<p class="cl-n">' + (lost === 1 ? "Un fondo de esta cartera ya no está" : lost + " fondos de esta cartera ya no están") + " en seguimiento y no se incluye en los cálculos.</p>" : "") + "</section>";

    // 2. Cómo ha ido: siempre con los fondos y pesos de hoy
    var R = [["Este año", "ytd"], ["Último año", "y1"], ["3 años, al año", "y3"]].map(function (x) { var a = C.wAvg(p, function (g) { return g.ret && g.ret[x[1]]; }); return a.v !== null && a.cov >= 0.8 ? [x[0], a.v, a.cov] : null; }).filter(Boolean);
    var ys = C.years.map(function (y) { var a = C.wAvg(p, function (g) { return C.annOf(g, y); }); return a.v !== null && a.cov >= 0.6 ? { y: y, v: a.v, c: a.cov } : null; }).filter(Boolean), Y0 = C.years[C.years.length - 1];
    h += '<section class="cl-s"><h2>Cómo han ido estos fondos</h2><div class="cl-k">' + R.map(function (x) { return "<div><small>" + x[0] + '</small><span class="' + cl(x[1]) + '">' + sg(x[1]) + "</span></div>"; }).join("") + "</div>";
    if (ys.length > 1) {
      var mx = Math.max.apply(null, ys.map(function (y) { return Math.max(0, y.v); })) || 1, mn = Math.max.apply(null, ys.map(function (y) { return Math.max(0, -y.v); })), H = 120, up = H * mx / (mx + mn), dn = H - up;
      h += '<div class="cl-y" role="img" aria-label="Rentabilidad por año">' + ys.map(function (y) {
        var a = Math.abs(y.v) / (mx + mn) * H;
        return '<div><div class="u" style="height:' + (up + 18).toFixed(0) + 'px">' + (y.v >= 0 ? "<em>" + sg(y.v) + '</em><i style="height:' + a.toFixed(0) + 'px"></i>' : "") + '</div><div class="d" style="height:' + (mn ? dn + 18 : 0).toFixed(0) + 'px">' + (y.v < 0 ? '<i style="height:' + a.toFixed(0) + 'px"></i><em>' + sg(y.v) + "</em>" : "") + "</div><small>" + y.y + (y.y === Y0 ? "*" : "") + "</small></div>";
      }).join("") + "</div>";
    }
    var part = R.concat(ys.map(function (y) { return [0, 0, y.c]; })).some(function (x) { return x[2] < 0.999; });
    h += '<p class="cl-n">Es lo que habrían hecho estos fondos con los pesos de hoy. No es la rentabilidad de tu cuenta. ' + (part ? "Algún fondo no tiene historia en todos los plazos y ahí se calcula con el resto. " : "") + "* Año en curso, hasta el " + esc(C.dateOf()) + ".</p></section>";

    // 2b. Todo el análisis de la web normal, bloque a bloque
    h += '<section class="cl-s cl-a"><h2>La cartera en detalle</h2>' + C.summary(p, true) + "</section>";

    // 3. Qué puede pasar
    // el peor año se busca también donde solo existía parte de los fondos: si no, las carteras con fondos jóvenes parecerían no tener años malos
    var full = C.years.filter(function (y) { return y !== Y0; }).map(function (y) { var a = C.wAvg(p, function (g) { return C.annOf(g, y); }); return a.v !== null && a.cov >= 0.15 ? { y: y, v: a.v, c: a.cov } : null; }).filter(Boolean);
    var bad = full.slice().sort(function (a, b) { return a.v - b.v; })[0], i = C.pfVol(p, 1).cov >= 0.6 ? 1 : 0, vo = C.pfVol(p, i), re = C.pfReal(p), it = [];
    if (bad && bad.v < 0) it.push(["El peor año", (bad.c >= 0.6 ? "En " + bad.y + ", estos fondos perdieron un " : "En " + bad.y + " buena parte de estos fondos aún no existía; los que sí, perdieron de media un ") + nf(-bad.v, 1) + "%. " + (own ? "Con " : "De cada ") + eur(base) + ", habrías visto " + eur(base * (1 + bad.v / 100)) + " a final de año."]);
    else if (bad) it.push(["El peor año", "Estos fondos no tienen ningún año completo en negativo desde " + full[0].y + ", pero su historia es corta. Una caída es posible en cualquier cartera."]);
    if (vo.v !== null) it.push(["Los altibajos normales", "Dos de cada tres años, lo normal es que el resultado quede a menos de " + nf(Math.max(1, vo.v), 0) + " puntos de su media, por arriba o por abajo. Son unos " + eur(base * vo.v / 100) + (own ? "" : " por cada " + eur(base)) + "."]);
    if (re.n >= C.rieMin) it.push(["La mayor caída reciente", "Desde " + re.ini.toLocaleDateString("es-ES", { month: "long", year: "numeric" }) + ", la mayor bajada desde un máximo ha sido del " + nf(-re.dd, 1) + "%."]);
    it.push(["Qué hacer si cae", rv >= 50 ? "Vender en plena caída convierte una bajada temporal en una pérdida definitiva. Esta cartera necesita tiempo: piensa en cinco años o más." : rv >= 0.5 ? "La renta fija amortigua, pero no evita las caídas. Conviene mantener el plan y no necesitar ese dinero a corto plazo." : "También la renta fija puede tener años malos, sobre todo si suben los tipos de interés. Conviene respetar el plazo previsto."]);
    h += '<section class="cl-s"><h2>Qué puede pasar</h2>' + it.map(function (x) { return "<h3>" + x[0] + "</h3><p>" + esc(x[1]) + "</p>"; }).join("") + '<p class="cl-n">Son referencias del pasado, no un límite: una caída futura puede ser mayor.</p></section>';
    h += '<footer class="cl-e">Datos de los fondos a ' + esc(C.dateOf()) + ". Documento informativo: no es una oferta ni una recomendación personalizada. Rentabilidades pasadas no garantizan resultados futuros y puedes perder parte del dinero invertido. Consulta el folleto de cada fondo antes de invertir.</footer></div>";
    app.innerHTML = '<div class="cl-pg"><i></i></div>' + h;
    var pgb = app.querySelector(".cl-pg i");
    if (!window.__clpg) { window.__clpg = 1; window.addEventListener("scroll", function () { var b = document.querySelector(".cl-pg i"); if (!b) return; var m = document.documentElement.scrollHeight - innerHeight; b.style.width = (m > 0 ? Math.min(100, scrollY / m * 100) : 0) + "%"; }, { passive: true }); }
    // cada bloque aparece poco a poco al llegar a él
    var bl = app.querySelectorAll(".cl-h, .cl-s, .cl-e, .cl-a .block, .cl-a .kpis, .cl-a .apw");
    if (!("IntersectionObserver" in window)) return;
    var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } }); }, { threshold: 0.08 });
    bl.forEach(function (n, i) { n.classList.add("rv"); if (i === 0) n.classList.add("in"); else io.observe(n); });
  }
  window.CLIENTE = { go: go, open: open, view: view, mode: mode, enlace: link };
})();
