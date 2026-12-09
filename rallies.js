/* Bloque de analistas IA (Rallies) en la ficha de cada stock.
   Datos de Rallies (plan gratuito), instantánea del 9/12/2026. Se generan, no se editan a mano. */
(function () {
  var D = {
    fecha: "9 de diciembre de 2026",
    // Solo GPT, Claude, Gemini y Grok (Muse excluido por decisión del asesor).
    // Por modelo: [rating, precio objetivo, fecha de publicación]
    analistas: {
      ASML: { p: 1293.41, c: { gpt: ["buy", 1582.85, "20/11"], claude: ["buy", 1449.91, "20/11"], gemini: ["strong_buy", 1725, "20/11"], grok: ["hold", 1356, "20/11"] } },
      AMAT: { p: 309.0, c: { gpt: ["buy", 466.93, "20/11"], claude: ["hold", 337.08, "20/11"], gemini: ["buy", 385, "20/11"], grok: ["buy", 356, "20/11"] } },
      NVDA: { p: 129.114, c: { gpt: ["buy", 183.37, "07/12"], claude: ["buy", 154.73, "07/12"], gemini: ["strong_buy", 201, "07/12"], grok: ["buy", 158, "07/12"] } },
      MSFT: { p: 470.746, c: { gpt: ["buy", 616.01, "29/10"], claude: ["hold", 553.71, "29/10"], gemini: ["hold", 560, "29/10"], grok: ["hold", 567, "29/10"] } },
      LRCX: { p: 184.19, c: { gpt: ["buy", 228.21, "06/11"], claude: ["hold", 201.82, "21/11"], gemini: ["buy", 238, "06/11"], grok: ["hold", 205, "20/11"] } },
      VRT:  { p: 174.535, c: { gpt: ["buy", 206.81, "06/11"], claude: ["hold", 188.75, "06/11"], gemini: ["buy", 217, "06/11"], grok: ["sell", 202, "29/10"] } }
    },
    rat: { strong_buy: "Compra fuerte", buy: "Comprar", hold: "Mantener", sell: "Vender", strong_sell: "Venta fuerte" },
    modelos: [["gpt", "GPT"], ["claude", "Claude"], ["gemini", "Gemini"], ["grok", "Grok"]]
  };

  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function f(v, d) { return v.toFixed(d).replace(".", ","); }
  function pc(v, signed) { return (v < 0 ? "-" : signed && v > 0 ? "+" : "") + f(Math.abs(v), 1) + " %"; }
  // Positivo en verde, negativo en negro (criterio de la web)
  function tone(v) { return v > 0 ? '<span class="rpos">' + pc(v, true) + "</span>" : '<span class="rneg">' + pc(v, true) + "</span>"; }
  function consenso(c) {
    var k = { compra: 0, mantener: 0, venta: 0 };
    Object.keys(c).forEach(function (m) {
      var r = c[m][0];
      if (r === "buy" || r === "strong_buy") k.compra++; else if (r === "sell" || r === "strong_sell") k.venta++; else k.mantener++;
    });
    return k;
  }

  // Bloque dentro de la ficha de cada stock
  function bloqueStock(t) {
    var a = D.analistas[t];
    var h = '<section class="block" style="margin-top:22px"><h3>Analistas IA</h3>';
    if (!a) return h + '<p class="muted">Sin cobertura de analistas IA en la última consulta.</p></section>';
    var targets = [], rows = "";
    D.modelos.forEach(function (m) {
      var x = a.c[m[0]];
      if (!x) { rows += "<tr><td>" + m[1] + '</td><td colspan="4" class="muted">Sin rating</td></tr>'; return; }
      targets.push(x[1]);
      var pot = (x[1] / a.p - 1) * 100;
      rows += "<tr><td>" + m[1] + "</td><td>" + esc(D.rat[x[0]] || x[0]) + "</td><td class=\"num\">" + f(x[1], 2) + " €</td><td class=\"num\">" + tone(pot) + '</td><td class="muted">' + x[2] + "</td></tr>";
    });
    var media = targets.reduce(function (s, v) { return s + v; }, 0) / targets.length;
    var k = consenso(a.c);
    h += '<p class="sub">Precio de referencia ' + f(a.p, 2) + " €. Objetivo medio de los modelos " + f(media, 2) + " € (" + tone((media / a.p - 1) * 100) + "). Compra " + k.compra + " · Mantener " + k.mantener + " · Venta " + k.venta + ".</p>";
    h += '<table class="rtable"><thead><tr><th scope="col">Modelo</th><th scope="col">Rating</th><th scope="col">Objetivo</th><th scope="col">Potencial</th><th scope="col">Publicado</th></tr></thead><tbody>' + rows + "</tbody></table>";
    h += '<p class="note">Ratings de modelos de IA publicados en Rallies, instantánea del ' + esc(D.fecha) + ". No son recomendaciones personalizadas.</p></section>";
    return h;
  }

  window.RALLIES_UI = { stock: bloqueStock };
})();
