/* Apartado "Riesgo": explicación visual para clientes. Gráficos propios, basados en Howard Marks (Oaktree), "How to Think About Risk", octubre 2024 */
(function () {
  "use strict";
  // S&P 500 (indice SPX, cierre diario de 2023): [dia del año, cierre]. Fuente: datos de mercado de IBKR
  var SP = [[3,3824],[4,3853],[5,3808],[6,3895],[9,3892],[10,3919],[11,3970],[12,3983],[13,3999],[17,3991],[18,3929],[19,3899],[20,3973],[23,4020],[24,4017],[25,4016],[26,4060],[27,4071],[30,4018],[31,4077],[32,4119],[33,4180],[34,4136],[37,4111],[38,4164],[39,4118],[40,4082],[41,4090],[44,4137],[45,4136],[46,4148],[47,4090],[48,4079],[52,3997],[53,3991],[54,4012],[55,3970],[58,3982],[59,3970],[60,3951],[61,3981],[62,4046],[65,4048],[66,3986],[67,3992],[68,3918],[69,3862],[72,3856],[73,3919],[74,3892],[75,3960],[76,3917],[79,3952],[80,4003],[81,3937],[82,3949],[83,3971],[86,3978],[87,3971],[88,4028],[89,4051],[90,4109],[93,4125],[94,4101],[95,4090],[96,4105],[100,4109],[101,4109],[102,4092],[103,4146],[104,4138],[107,4151],[108,4155],[109,4155],[110,4130],[111,4134],[114,4137],[115,4072],[116,4056],[117,4135],[118,4169],[121,4168],[122,4120],[123,4091],[124,4061],[125,4136],[128,4138],[129,4119],[130,4138],[131,4131],[132,4124],[135,4136],[136,4110],[137,4159],[138,4198],[139,4192],[142,4193],[143,4146],[144,4115],[145,4151],[146,4205],[150,4206],[151,4180],[152,4221],[153,4282],[156,4274],[157,4284],[158,4268],[159,4294],[160,4299],[163,4339],[164,4369],[165,4373],[166,4426],[167,4410],[171,4389],[172,4366],[173,4382],[174,4348],[177,4329],[178,4378],[179,4377],[180,4396],[181,4450],[184,4456],[186,4447],[187,4412],[188,4399],[191,4410],[192,4439],[193,4472],[194,4510],[195,4505],[198,4523],[199,4555],[200,4566],[201,4535],[202,4536],[205,4555],[206,4567],[207,4567],[208,4537],[209,4582],[212,4589],[213,4577],[214,4513],[215,4502],[216,4478],[219,4518],[220,4499],[221,4468],[222,4469],[223,4464],[226,4490],[227,4438],[228,4404],[229,4370],[230,4370],[233,4400],[234,4388],[235,4436],[236,4376],[237,4406],[240,4433],[241,4498],[242,4515],[243,4508],[244,4516],[248,4497],[249,4465],[250,4451],[251,4457],[254,4487],[255,4462],[256,4467],[257,4505],[258,4450],[261,4454],[262,4444],[263,4402],[264,4330],[265,4320],[268,4337],[269,4274],[270,4275],[271,4300],[272,4288],[275,4288],[276,4229],[277,4264],[278,4258],[279,4308],[282,4336],[283,4358],[284,4377],[285,4350],[286,4328],[289,4374],[290,4373],[291,4315],[292,4278],[293,4224],[296,4217],[297,4248],[298,4187],[299,4137],[300,4117],[303,4167],[304,4194],[305,4238],[306,4318],[307,4358],[310,4366],[311,4378],[312,4383],[313,4347],[314,4415],[317,4412],[318,4496],[319,4503],[320,4508],[321,4514],[324,4547],[325,4538],[326,4557],[328,4559],[331,4550],[332,4555],[333,4551],[334,4568],[335,4595],[338,4570],[339,4567],[340,4549],[341,4586],[342,4604],[345,4622],[346,4644],[347,4707],[348,4720],[349,4719],[352,4741],[353,4768],[354,4698],[355,4747],[356,4755],[360,4775],[361,4782],[362,4783],[363,4770]];
  function esc(s) { return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;"); }
  var G = "#3aa070", D = "#4a4a52", M = "#c4c4cb", R = "#851a2e", INK = "#111114";

  // pareja de barras (mercado frente a gestor) en un escenario de subida y otro de bajada
  function miniBars(up, dn) {
    var z = 66, k = 1.7, W = 184, H = 122;
    function bar(cx, v, col) {
      var h = Math.abs(v) * k, y = v >= 0 ? z - h : z;
      return '<rect x="' + (cx - 13) + '" y="' + y.toFixed(1) + '" width="26" height="' + h.toFixed(1) + '" rx="2" fill="' + col + '"/>' +
        '<text x="' + cx + '" y="' + (v >= 0 ? y - 5 : y + h + 13).toFixed(1) + '" text-anchor="middle" font-size="11.5" fill="' + INK + '">' + (v > 0 ? "+" : "") + v + '%</text>';
    }
    return '<svg viewBox="0 0 ' + W + " " + H + '" width="100%" role="img" aria-label="Mercado frente a gestor: ' + esc("sube " + up + "%, baja " + Math.abs(dn) + "%") + '" style="display:block;max-width:200px;margin:2px auto 0">' +
      '<text x="48" y="12" text-anchor="middle" font-size="11.5" fill="#6b6b75">Si sube</text><text x="138" y="12" text-anchor="middle" font-size="11.5" fill="#6b6b75">Si baja</text>' +
      '<line x1="6" x2="90" y1="' + z + '" y2="' + z + '" stroke="#d8d8de"/><line x1="96" x2="180" y1="' + z + '" y2="' + z + '" stroke="#d8d8de"/>' +
      bar(28, 10, M) + bar(66, up, G) + bar(118, -10, M) + bar(156, dn, D) + "</svg>";
  }
  function managers() {
    var L = [
      [1, 10, -10, "Igual que el mercado", "Sin valor añadido: es como invertir en un índice."],
      [2, 20, -20, "Más agresivo", "Gana más cuando sube, pero pierde más cuando baja."],
      [3, 5, -5, "Más defensivo", "Pierde menos cuando baja, pero gana menos cuando sube."],
      [4, 15, -10, "Mejor en las subidas", "Gana más que el mercado y cae lo mismo."],
      [5, 10, -5, "Sube igual y cae menos", "Participa en las subidas y resiste mejor las caídas."]
    ];
    return '<p class="rk-leg"><span><i style="background:' + M + '"></i>Mercado</span><span><i style="background:' + G + '"></i>Gestor, cuando sube</span><span><i style="background:' + D + '"></i>Gestor, cuando baja</span></p><div class="rk-mg">' + L.map(function (x) {
      return '<div class="rk-card">' +
        '<div class="rk-ch">' + miniBars(x[1], x[2]) + '</div><div class="rk-tx"><h3>Gestor ' + x[0] + '</h3><p class="rk-sub">Sube ' + x[1] + "% y baja " + Math.abs(x[2]) + "%</p>" +
        '<p class="rk-ttl">' + esc(x[3]) + "</p><p class=\"rk-txt\">" + esc(x[4]) + "</p></div></div>";
    }).join("") + "</div>";
  }

  // 2023 en el S&P 500 con datos reales: vender tras el susto de marzo (13 mar, 3.856) y perderse la subida hasta el cierre del año (4.770, +23,7%)
  function spChart() {
    var W = 640, H = 300, x0 = 44, x1 = 616, yT = 34, yB = 244, w = x1 - x0, h = yB - yT, LO = 3600, HI = 4900;
    function px(v) { return (x0 + v * w).toFixed(1); }
    function py(c) { return (yB - 6 - (c - LO) / (HI - LO) * (h - 12)).toFixed(1); }
    function fx(doy) { return (doy - 1) / 364; }
    var d = SP.map(function (p, i) { return (i ? "L" : "M") + px(fx(p[0])) + " " + py(p[1]); }).join(" ");
    var mi = 0; SP.forEach(function (p, i) { if (Math.abs(p[0] - 72) < Math.abs(SP[mi][0] - 72)) mi = i; });
    var mx = x0 + fx(SP[mi][0]) * w, my = SP[mi][1], last = SP[SP.length - 1];
    var ini = [1, 32, 60, 91, 121, 152, 182, 213, 244, 274, 305, 335], mes = ["Ene", "Feb", "Mar", "Abr", "May", "Jun", "Jul", "Ago", "Sep", "Oct", "Nov", "Dic"];
    var ticks = mes.map(function (m, i) { var a = x0 + fx(ini[i]) * w, b = i < 11 ? x0 + fx(ini[i + 1]) * w : x1; return '<text x="' + ((a + b) / 2).toFixed(1) + '" y="' + (yB + 20) + '" text-anchor="middle" font-size="11" fill="#6b6b75">' + m + "</text>"; }).join("");
    var pct = ((last[1] / my - 1) * 100).toFixed(1).replace(".", ",");
    function mil(v) { return String(v).replace(/\B(?=(\d{3})+(?!\d))/g, "."); }
    return '<svg viewBox="0 0 ' + W + " " + H + '" width="100%" role="img" aria-label="S&P 500 en 2023: quien vende tras el susto de marzo se pierde la subida posterior" style="display:block;max-width:820px;margin:0 auto">' +
      '<rect x="' + mx.toFixed(1) + '" y="' + yT + '" width="' + (x1 - mx).toFixed(1) + '" height="' + h + '" fill="#f1f1f4"/>' +
      '<line x1="' + x0 + '" x2="' + x1 + '" y1="' + yB + '" y2="' + yB + '" stroke="#d8d8de"/>' + ticks +
      '<line x1="' + mx.toFixed(1) + '" x2="' + mx.toFixed(1) + '" y1="' + yT + '" y2="' + yB + '" stroke="' + R + '" stroke-dasharray="5 4"/>' +
      '<path d="' + d + '" fill="none" stroke="' + INK + '" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round"/>' +
      '<circle cx="' + mx.toFixed(1) + '" cy="' + py(my) + '" r="5" fill="' + R + '" stroke="#fff" stroke-width="2"/>' +
      '<circle cx="' + x1 + '" cy="' + py(last[1]) + '" r="4" fill="' + INK + '" stroke="#fff" stroke-width="2"/>' +
      '<text x="' + (mx - 10).toFixed(1) + '" y="' + (yT + 18) + '" text-anchor="end" font-size="13" fill="' + R + '">Vender aquí</text><text x="' + (mx - 10).toFixed(1) + '" y="' + (yT + 35) + '" text-anchor="end" font-size="11" fill="#6b6b75">por miedo</text>' +
      '<text x="' + (mx - 9).toFixed(1) + '" y="' + (Number(py(my)) + 21) + '" text-anchor="end" font-size="11" fill="' + R + '">13 mar: ' + mil(my) + "</text>" +
      '<text x="' + (mx + 12).toFixed(1) + '" y="' + (yT + 18) + '" font-size="13" fill="#3a3a42">Recuperación perdida</text>' +
      '<text x="' + (mx + 12).toFixed(1) + '" y="' + (yT + 35) + '" font-size="11" fill="#6b6b75">quien sale no la vive</text>' +
      '<text x="' + (x1 - 6) + '" y="' + (yB - 16) + '" text-anchor="end" font-size="12" fill="#3a3a42">Hasta el 29 dic: ' + mil(my) + " a " + mil(last[1]) + " (+" + pct + "%)</text></svg>";
  }

  // más riesgo: sube la rentabilidad esperada y se ensancha el abanico de resultados (gráfico ilustrativo, con cifras de ejemplo)
  function riskChart() {
    var W = 640, H = 362, zero = 186, k = 3.7, ax = 84, xs = [160, 275, 390, 505], mu = [2.5, 4.5, 6.5, 8.5], vol = [2, 6, 11, 17], pl = [11, 23, 28, 31], a = [16, 22, 30, 40], i, out = "";
    function Y(v) { return zero - v * k; }
    function pc(v) { return (v > 0 ? "+" : "") + String(v).replace(".", ",") + "%"; }
    function curve(i, lo, hi) {
      var pts = [], y, n = 40;
      for (var j = 0; j <= n; j++) { y = lo + (hi - lo) * j / n; pts.push([xs[i] + a[i] * Math.exp(-Math.pow((y - mu[i]) / vol[i], 2) / 2), Y(y)]); }
      return pts;
    }
    var defs = '<clipPath id="rkLoss"><rect x="' + ax + '" y="' + zero + '" width="' + (620 - ax) + '" height="140"/></clipPath>', grid = "";
    [-20, -10, 0, 10, 20, 30, 40].forEach(function (v) {
      grid += (v ? '<line x1="' + ax + '" x2="620" y1="' + Y(v).toFixed(1) + '" y2="' + Y(v).toFixed(1) + '" stroke="#ececf0"/>' : "") +
        '<text x="' + (ax - 6) + '" y="' + (Y(v) + 4).toFixed(1) + '" text-anchor="end" font-size="10.5" fill="#6b6b75">' + (v > 0 ? "+" : "") + v + "%</text>";
    });
    for (i = 0; i < 4; i++) {
      var lo = mu[i] - 2 * vol[i], hi = mu[i] + 2 * vol[i], r = curve(i, lo, hi), l = r.map(function (p) { return [2 * xs[i] - p[0], p[1]]; }).reverse();
      var path = "M" + r.concat(l).map(function (p) { return p[0].toFixed(1) + " " + p[1].toFixed(1); }).join(" L") + " Z";
      out += '<path d="' + path + '" fill="rgba(133,26,46,.10)" stroke="' + R + '" stroke-width="1.4"/>' +
        '<path d="' + path + '" fill="#8d8d96" fill-opacity=".55" clip-path="url(#rkLoss)"/>' +
        '<line x1="' + xs[i] + '" x2="' + xs[i] + '" y1="' + Y(hi).toFixed(1) + '" y2="' + Y(lo).toFixed(1) + '" stroke="' + R + '" stroke-opacity=".5"/>' +
        '<circle cx="' + xs[i] + '" cy="' + Y(mu[i]).toFixed(1) + '" r="3.5" fill="' + G + '"/>' +
        '<text x="' + (xs[i] + a[i] + 5) + '" y="' + (Y(mu[i]) - 9).toFixed(1) + '" font-size="11.5" fill="' + G + '">' + pc(mu[i]) + '</text>' +
        '<text x="' + xs[i] + '" y="' + (Y(hi) - 6).toFixed(1) + '" text-anchor="middle" font-size="10.5" fill="#6b6b75">' + pc(hi) + '</text>' +
        '<text x="' + xs[i] + '" y="' + (Y(lo) + 14).toFixed(1) + '" text-anchor="middle" font-size="10.5" fill="#6b6b75">' + pc(lo) + '</text>' +
        '<text x="' + xs[i] + '" y="332" text-anchor="middle" font-size="11" fill="#3a3a42">Vol. ' + vol[i] + '%</text>' +
        '<text x="' + xs[i] + '" y="348" text-anchor="middle" font-size="11" fill="#6b6b75">Pérdida ' + pl[i] + '%</text>';
    }
    var m0 = Y(mu[0]), m3 = Y(mu[3]), sl = (m3 - m0) / (xs[3] - xs[0]);
    return '<svg viewBox="0 0 ' + W + " " + H + '" width="100%" role="img" aria-label="A más riesgo, más rentabilidad esperada y más dispersión de resultados, con cifras de ejemplo" style="display:block;max-width:820px;margin:0 auto"><defs>' + defs + "</defs>" + grid +
      '<line x1="' + ax + '" x2="620" y1="' + zero + '" y2="' + zero + '" stroke="#b9b9c1" stroke-dasharray="4 4"/>' +
      '<text x="618" y="' + (zero + 14) + '" text-anchor="end" font-size="10.5" fill="#6b6b75">Pérdidas</text>' +
      '<line x1="' + ax + '" y1="20" x2="' + ax + '" y2="300" stroke="#d8d8de"/>' +
      '<line x1="' + (xs[0] - 40) + '" y1="' + (m0 - 40 * sl).toFixed(1) + '" x2="' + (xs[3] + 50) + '" y2="' + (m3 + 50 * sl).toFixed(1) + '" stroke="' + G + '" stroke-width="2.2" stroke-linecap="round"/>' +
      '<circle cx="' + (ax + 16) + '" cy="24" r="4" fill="' + G + '"/><text x="' + (ax + 26) + '" y="28" font-size="11.5" fill="#3a3a42">Rentabilidad esperada al año</text>' +
      '<rect x="' + (ax + 10) + '" y="40" width="12" height="12" rx="6" fill="rgba(133,26,46,.10)" stroke="' + R + '"/><text x="' + (ax + 26) + '" y="50" font-size="11.5" fill="#3a3a42">Abanico de resultados (95% de los casos)</text>' +
      '<text x="' + xs[0] + '" y="314" text-anchor="middle" font-size="11.5" fill="#3a3a42">Riesgo bajo</text>' +
      '<text x="' + xs[3] + '" y="314" text-anchor="middle" font-size="11.5" fill="#3a3a42">Riesgo alto</text>' +
      '<path d="M' + (xs[0] + 50) + ' 310H' + (xs[3] - 50) + 'm-8 -4l8 4 -8 4" fill="none" stroke="#8d8d96" stroke-width="1.4"/>' +
      '<text transform="translate(16 150) rotate(-90)" text-anchor="middle" font-size="11.5" fill="#6b6b75">Rentabilidad anual</text>' + out + "</svg>";
  }

  function view(app, setTitle, footer) {
    setTitle("Riesgo");
    var h = '<div class="rk"><div class="topbar"><a href="#/">← Inicio</a></div><h1>Riesgo: asumirlo y gestionarlo</h1>' +
      '<p class="sub">Sin riesgo no hay rentabilidad. Pero asumir demasiado, o no asumir el suficiente, o no gestionarlo bien, aleja de los objetivos. No se trata de evitarlo, sino de controlarlo.</p>' +
      '<section class="rk-sec"><span class="rk-n">1</span><h2>La pregunta clave</h2>' + managers() + "</section>" +
      '<section class="rk-sec"><span class="rk-n">2</span><h2>También es un riesgo no asumir el suficiente</h2><div class="rk-box">' + spChart() + '<p class="rk-note">Datos reales: S&amp;P 500 (índice de precio) en 2023, cierre diario. El 13 de marzo, con el susto bancario de Silicon Valley Bank, cerró en 3.856; el año acabó en 4.770.</p></div></section>' +
      '<section class="rk-sec"><span class="rk-n">3</span><h2>Más riesgo: más rentabilidad esperada, pero también más pérdida posible</h2><p class="rk-q">A más riesgo, mayor rentabilidad esperada, pero también <u>mayor abanico de resultados</u>, buenos y malos.</p>' +
      '<div class="rk-box">' + riskChart() + '<p class="rk-note">Ilustrativo, con cifras de ejemplo (no son de ningún fondo). Vol. es la volatilidad anual y Pérdida la probabilidad de acabar un año en negativo. La zona gris es la parte de resultados que acaba en pérdida.</p></div></section>' +
      '<p class="note">Basado en "How to Think About Risk", Howard Marks (Oaktree), octubre 2024. Gráficos ilustrativos, elaboración propia. Documento informativo y educativo, no constituye asesoramiento ni recomendación.</p></div>';
    app.innerHTML = h + footer("rv");
  }
  window.RIESGO = { view: view };
})();
