/* Apartado "Riesgo": explicación visual para clientes. Gráficos propios, basados en Howard Marks (Oaktree), "How to Think About Risk", octubre 2024 */
(function () {
  "use strict";
  var SP = [[0.0,0.0],[0.009,0.009],[0.018,0.074],[0.027,0.129],[0.036,0.149],[0.045,0.105],[0.055,0.169],[0.063,0.203],[0.073,0.216],[0.082,0.275],[0.091,0.308],[0.101,0.298],[0.109,0.27],[0.119,0.304],[0.128,0.266],[0.137,0.188],[0.146,0.165],[0.156,0.145],[0.164,0.177],[0.174,0.192],[0.183,0.106],[0.192,0.067],[0.202,0.109],[0.21,0.132],[0.22,0.143],[0.229,0.15],[0.238,0.188],[0.247,0.265],[0.256,0.285],[0.265,0.285],[0.275,0.291],[0.284,0.323],[0.293,0.333],[0.303,0.318],[0.311,0.282],[0.321,0.305],[0.329,0.329],[0.339,0.275],[0.348,0.307],[0.357,0.316],[0.367,0.315],[0.376,0.333],[0.385,0.376],[0.394,0.337],[0.403,0.361],[0.412,0.387],[0.422,0.448],[0.43,0.467],[0.44,0.491],[0.449,0.541],[0.458,0.595],[0.468,0.571],[0.476,0.55],[0.486,0.554],[0.495,0.602],[0.504,0.633],[0.513,0.603],[0.522,0.636],[0.531,0.689],[0.541,0.729],[0.55,0.736],[0.559,0.745],[0.569,0.746],[0.577,0.767],[0.587,0.722],[0.596,0.689],[0.605,0.68],[0.614,0.667],[0.623,0.636],[0.632,0.583],[0.642,0.599],[0.651,0.601],[0.66,0.65],[0.669,0.709],[0.678,0.699],[0.688,0.663],[0.696,0.676],[0.706,0.685],[0.715,0.662],[0.724,0.594],[0.734,0.529],[0.743,0.498],[0.752,0.496],[0.761,0.463],[0.77,0.5],[0.779,0.558],[0.789,0.562],[0.797,0.566],[0.807,0.506],[0.816,0.447],[0.825,0.4],[0.835,0.363],[0.843,0.448],[0.853,0.555],[0.862,0.587],[0.871,0.597],[0.88,0.674],[0.889,0.726],[0.898,0.752],[0.908,0.77],[0.917,0.769],[0.926,0.79],[0.936,0.788],[0.944,0.792],[0.954,0.847],[0.962,0.91],[0.972,0.954],[0.981,0.95],[0.99,0.976],[1.0,1.0]];
  function esc(s) { return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;"); }
  var G = "#3aa070", D = "#4a4a52", M = "#c4c4cb", R = "#851a2e", INK = "#111114";

  // pareja de barras (mercado frente a gestor) en un escenario de subida y otro de bajada
  function miniBars(up, dn) {
    var z = 80, k = 2, W = 220, H = 142;
    function bar(cx, v, col) {
      var h = Math.abs(v) * k, y = v >= 0 ? z - h : z;
      return '<rect x="' + (cx - 16) + '" y="' + y.toFixed(1) + '" width="32" height="' + h.toFixed(1) + '" rx="2" fill="' + col + '"/>' +
        '<text x="' + cx + '" y="' + (v >= 0 ? y - 6 : y + h + 14).toFixed(1) + '" text-anchor="middle" font-size="12" fill="' + INK + '">' + (v > 0 ? "+" : "") + v + '%</text>';
    }
    return '<svg viewBox="0 0 ' + W + " " + H + '" width="100%" role="img" aria-label="Mercado frente a gestor: ' + esc("sube " + up + "%, baja " + Math.abs(dn) + "%") + '" style="display:block;max-width:300px;margin:4px auto 0">' +
      '<text x="56" y="13" text-anchor="middle" font-size="12" fill="#6b6b75">Si el mercado sube</text><text x="164" y="13" text-anchor="middle" font-size="12" fill="#6b6b75">Si baja</text>' +
      '<line x1="6" x2="108" y1="' + z + '" y2="' + z + '" stroke="#d8d8de"/><line x1="116" x2="214" y1="' + z + '" y2="' + z + '" stroke="#d8d8de"/>' +
      bar(34, 10, M) + bar(80, up, G) + bar(142, -10, M) + bar(188, dn, D) + "</svg>";
  }
  function managers() {
    var L = [
      [1, 10, -10, "Igual que el mercado", "Sin valor añadido: es como invertir en un índice."],
      [2, 20, -20, "Más agresivo", "Gana más cuando sube, pero pierde más cuando baja."],
      [3, 5, -5, "Más defensivo", "Pierde menos cuando baja, pero gana menos cuando sube."],
      [4, 15, -10, "Mejor en las subidas", "Gana más que el mercado y cae lo mismo."],
      [5, 10, -5, "Sube igual y cae menos", "Participa en las subidas y resiste mejor las caídas. Es lo que buscamos."]
    ];
    return '<p class="rk-leg"><span><i style="background:' + M + '"></i>Mercado</span><span><i style="background:' + G + '"></i>Gestor, cuando sube</span><span><i style="background:' + D + '"></i>Gestor, cuando baja</span></p><div class="rk-mg">' + L.map(function (x) {
      return '<div class="rk-card' + (x[0] === 5 ? " rk-best" : "") + '">' + (x[0] === 5 ? '<span class="rk-tag">Lo que buscamos</span>' : "") +
        '<div class="rk-ch">' + miniBars(x[1], x[2]) + '</div><div class="rk-tx"><h3>Gestor ' + x[0] + '</h3><p class="rk-sub">Sube ' + x[1] + "% y baja " + Math.abs(x[2]) + "%</p>" +
        '<p class="rk-ttl">' + esc(x[3]) + "</p><p class=\"rk-txt\">" + esc(x[4]) + "</p></div></div>";
    }).join("") + "</div>";
  }

  // 2023 en el S&P 500: vender en el mínimo y perderse la recuperación (gráfico ilustrativo)
  function spChart() {
    var W = 640, H = 300, x0 = 44, x1 = 616, yT = 34, yB = 244, w = x1 - x0, h = yB - yT;
    function px(v) { return (x0 + v * w).toFixed(1); }
    function py(v) { return (yB - 6 - v * (h - 12)).toFixed(1); }
    var d = SP.map(function (p, i) { return (i ? "L" : "M") + px(p[0]) + " " + py(p[1]); }).join(" ");
    var mi = 0; SP.forEach(function (p, i) { if (Math.abs(p[0] - 0.198) < Math.abs(SP[mi][0] - 0.198)) mi = i; });
    var mx = x0 + 0.198 * w, my = SP[mi][1];
    var mes = ["Ene", "Feb", "Mar", "Abr", "May", "Jun", "Jul", "Ago", "Sep", "Oct", "Nov", "Dic"];
    var ticks = mes.map(function (m, i) { return '<text x="' + (x0 + (i + 0.5) / 12 * w).toFixed(1) + '" y="' + (yB + 20) + '" text-anchor="middle" font-size="11" fill="#6b6b75">' + m + "</text>"; }).join("");
    return '<svg viewBox="0 0 ' + W + " " + H + '" width="100%" role="img" aria-label="S&P 500 en 2023: quien vende en el mínimo se pierde la recuperación" style="display:block;max-width:820px;margin:0 auto">' +
      '<rect x="' + mx.toFixed(1) + '" y="' + yT + '" width="' + (x1 - mx).toFixed(1) + '" height="' + h + '" fill="#f1f1f4"/>' +
      '<line x1="' + x0 + '" x2="' + x1 + '" y1="' + yB + '" y2="' + yB + '" stroke="#d8d8de"/>' + ticks +
      '<line x1="' + mx.toFixed(1) + '" x2="' + mx.toFixed(1) + '" y1="' + yT + '" y2="' + yB + '" stroke="' + R + '" stroke-dasharray="5 4"/>' +
      '<path d="' + d + '" fill="none" stroke="' + INK + '" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round"/>' +
      '<circle cx="' + mx.toFixed(1) + '" cy="' + py(my) + '" r="5" fill="' + R + '" stroke="#fff" stroke-width="2"/>' +
      '<text x="' + (mx - 10).toFixed(1) + '" y="' + (yT + 18) + '" text-anchor="end" font-size="13" fill="' + R + '">Vender aquí</text><text x="' + (mx - 10).toFixed(1) + '" y="' + (yT + 35) + '" text-anchor="end" font-size="11" fill="#6b6b75">por miedo</text>' +
      '<text x="' + (mx + 12).toFixed(1) + '" y="' + (yT + 18) + '" font-size="13" fill="#3a3a42">Recuperación perdida</text>' +
      '<text x="' + (mx + 12).toFixed(1) + '" y="' + (yT + 35) + '" font-size="11" fill="#6b6b75">quien sale no la vive</text></svg>';
  }

  // más riesgo: sube la rentabilidad esperada y se ensancha el abanico de resultados (gráfico ilustrativo)
  function riskChart() {
    var W = 640, H = 340, zero = 276, xs = [130, 250, 370, 490], mu = [244, 214, 184, 154], sd = [9, 19, 34, 56], a = [16, 22, 30, 40], i, out = "";
    function curve(i, lo, hi) {
      var pts = [], y, n = 40;
      for (var j = 0; j <= n; j++) { y = lo + (hi - lo) * j / n; pts.push([xs[i] + a[i] * Math.exp(-Math.pow((y - mu[i]) / sd[i], 2) / 2), y]); }
      return pts;
    }
    var defs = '<clipPath id="rkLoss"><rect x="60" y="' + zero + '" width="560" height="60"/></clipPath>';
    for (i = 0; i < 4; i++) {
      var lo = mu[i] - 2.3 * sd[i], hi = mu[i] + 2.3 * sd[i], r = curve(i, lo, hi), l = r.map(function (p) { return [2 * xs[i] - p[0], p[1]]; }).reverse();
      var path = "M" + r.concat(l).map(function (p) { return p[0].toFixed(1) + " " + p[1].toFixed(1); }).join(" L") + " Z";
      out += '<path d="' + path + '" fill="rgba(133,26,46,.10)" stroke="' + R + '" stroke-width="1.4"/>' +
        '<path d="' + path + '" fill="#8d8d96" fill-opacity=".55" clip-path="url(#rkLoss)"/>' +
        '<line x1="' + xs[i] + '" x2="' + xs[i] + '" y1="' + lo.toFixed(1) + '" y2="' + hi.toFixed(1) + '" stroke="' + R + '" stroke-opacity=".5"/>' +
        '<circle cx="' + xs[i] + '" cy="' + mu[i] + '" r="3.5" fill="' + G + '"/>';
    }
    return '<svg viewBox="0 0 ' + W + " " + H + '" width="100%" role="img" aria-label="A más riesgo, más rentabilidad esperada y más dispersión de resultados" style="display:block;max-width:820px;margin:0 auto"><defs>' + defs + "</defs>" +
      '<line x1="60" x2="620" y1="' + zero + '" y2="' + zero + '" stroke="#b9b9c1" stroke-dasharray="4 4"/>' +
      '<text x="64" y="' + (zero + 14) + '" font-size="10.5" fill="#6b6b75">Pérdidas (por debajo de 0%)</text>' +
      '<line x1="60" y1="20" x2="60" y2="' + zero + '" stroke="#d8d8de"/>' +
      '<line x1="100" y1="' + (mu[0] + 14) + '" x2="560" y2="' + (mu[3] - 16) + '" stroke="' + G + '" stroke-width="2.2" stroke-linecap="round"/>' +
      '<circle cx="84" cy="24" r="4" fill="' + G + '"/><text x="94" y="28" font-size="11.5" fill="#3a3a42">Rentabilidad esperada</text>' +
      '<rect x="78" y="40" width="12" height="12" rx="6" fill="rgba(133,26,46,.10)" stroke="' + R + '"/><text x="94" y="50" font-size="11.5" fill="#3a3a42">Abanico de resultados posibles</text>' +
      '<text x="' + xs[0] + '" y="' + (zero + 34) + '" text-anchor="middle" font-size="11.5" fill="#3a3a42">Riesgo bajo</text>' +
      '<text x="' + xs[3] + '" y="' + (zero + 34) + '" text-anchor="middle" font-size="11.5" fill="#3a3a42">Riesgo alto</text>' +
      '<path d="M180 ' + (zero + 30) + 'H440m-8 -4l8 4 -8 4" fill="none" stroke="#8d8d96" stroke-width="1.4"/>' +
      '<text transform="translate(24 150) rotate(-90)" text-anchor="middle" font-size="11.5" fill="#6b6b75">Rentabilidad</text>' + out + "</svg>";
  }

  function view(app, setTitle, footer) {
    setTitle("Riesgo");
    var h = '<div class="rk"><div class="topbar"><a href="#/">← Inicio</a></div><h1>Riesgo: asumirlo y gestionarlo</h1>' +
      '<p class="sub">Sin riesgo no hay rentabilidad. Pero asumir demasiado, o no asumir el suficiente, o no gestionarlo bien, aleja de los objetivos. No se trata de evitarlo, sino de controlarlo.</p>' +
      '<section class="rk-sec"><span class="rk-n">1</span><h2>La pregunta clave</h2><p class="rk-q">¿Cuánto <u>riesgo</u> se asumió para conseguir esa rentabilidad?</p>' +
      '<p class="rk-lead">La rentabilidad por sí sola no dice si el gestor lo hizo bien. Imaginemos que el mercado sube un 10% o baja un 10%. Así se comportan cinco gestores distintos:</p>' + managers() + "</section>" +
      '<section class="rk-sec"><span class="rk-n">2</span><h2>También es un riesgo no asumir el suficiente</h2><p class="rk-q">Perderse las oportunidades es un riesgo importante.</p>' +
      '<p class="rk-lead">Quien vende en el momento de más miedo fija la pérdida y no participa en la recuperación posterior.</p><div class="rk-box">' + spChart() + '<p class="rk-note">Ilustrativo: evolución del S&amp;P 500 en 2023. No se puede invertir directamente en un índice.</p></div></section>' +
      '<section class="rk-sec"><span class="rk-n">3</span><h2>Más riesgo: más rentabilidad esperada, pero también más pérdida posible</h2><p class="rk-q">A más riesgo, mayor rentabilidad esperada, pero también <u>mayor abanico de resultados</u>, buenos y malos.</p>' +
      '<p class="rk-lead">Cada figura muestra los resultados posibles de una inversión. Al avanzar hacia más riesgo, el punto verde (lo esperado) sube, pero la figura se alarga y los peores resultados empeoran. Si estuviera garantizado el premio, no sería riesgo.</p><div class="rk-box">' + riskChart() + '<p class="rk-note">Ilustrativo. La zona gris es la parte de resultados que acaba en pérdida.</p></div></section>' +
      '<section class="rk-sec rk-end"><h2>Cómo se gestiona</h2><div class="rk-3">' +
      '<div class="rk-card"><h3>Continuamente</h3><p class="rk-txt">El riesgo se vigila siempre, no solo cuando hay problemas.</p></div>' +
      '<div class="rk-card"><h3>Los que se conocen</h3><p class="rk-txt">Se asumen riesgos que se entienden y que se pueden diversificar.</p></div>' +
      '<div class="rk-card"><h3>Con asimetría</h3><p class="rk-txt">Carteras que ganan cuando todo va como se espera y resisten cuando no.</p></div></div>' +
      '<p class="rk-q rk-final">El riesgo es algo que se controla, no que se evita.</p><p class="rk-lead">No se debe esperar ganar sin asumir riesgo, pero tampoco ganar solo por asumirlo.</p></section>' +
      '<p class="note">Basado en "How to Think About Risk", Howard Marks (Oaktree), octubre 2024. Gráficos ilustrativos, elaboración propia. Documento informativo y educativo, no constituye asesoramiento ni recomendación.</p></div>';
    app.innerHTML = h + footer("rv");
  }
  window.RIESGO = { view: view };
})();
