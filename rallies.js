/* Bloques de Rallies: analistas IA en las fichas de stocks, retail y temas.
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
    modelos: [["gpt", "GPT"], ["claude", "Claude"], ["gemini", "Gemini"], ["grok", "Grok"]],
    // Holders: [símbolo, % de carteras, % del valor, rentabilidad ponderada]
    holdings: [
      ["NVDA", 44.83, 4.37, 64.37], ["AMZN", 31.91, 2.55, 38.71], ["MSFT", 28.19, 1.94, 51.91], ["GOOGL", 25.29, 1.5, 35.53],
      ["META", 24.61, 2.24, 37.35], ["AAPL", 22.44, 2.07, 246.63], ["TSLA", 22.1, 3.09, 52.03], ["AVGO", 21.42, 1.22, 13.26],
      ["AMD", 20.41, 0.99, 92.26], ["MU", 19.15, 1.79, 1.79], ["SPCX", 18.62, 1.39, -2.15], ["GOOG", 18.33, 1.73, 50.37],
      ["PLTR", 15.57, 1.69, 189.26], ["HOOD", 14.75, 1.14, 28.58], ["NBIS", 14.51, 0.94, -38.08]
    ],
    // Flows (30 días): [símbolo, % de traders activos, % compradores, flujo neto %, ratio compra/venta, sentimiento]
    flows: [
      ["SPCX", 17.75, 66.8, 35.79, 2.11, "acumulación"], ["ANT", 21.69, 64.42, 15.86, 1.38, "acumulación"], ["NVDA", 46.29, 64.02, 1.19, 1.02, "acumulación"],
      ["NBIS", 16.34, 59.2, 9.76, 1.22, "acumulación"], ["BMNR", 2.35, 50, 73.56, 6.56, "acumulación"], ["ASTS", 4.32, 64.91, 43.77, 2.56, "acumulación"],
      ["HPQ", 0.66, 66.67, 87.38, 14.85, "acumulación"], ["MU", 14.74, 59.28, 1.64, 1.03, "acumulación"], ["HOOD", 9.2, 68.55, 9.98, 1.22, "acumulación"],
      ["S", 0.85, 64.29, 69.11, 5.47, "acumulación"], ["TTD", 0.94, 43.75, 47.94, 2.84, "acumulación"], ["APLD", 3.1, 48.94, 29.82, 1.85, "acumulación"],
      ["COHR", 4.13, 56.25, 29.51, 1.84, "acumulación"], ["CRDO", 6.95, 63.37, 18.54, 1.46, "acumulación"], ["RAM", 0.94, 55.56, 28.11, 1.78, "acumulación"]
    ],
    // Takes en vivo: [slug, título, plazo (meses), fin, rentabilidad %, SPY %, cesta]
    takes: [
      ["insurers-bid-marketplaces-collect", "Las aseguradoras pujan y los marketplaces cobran", 12, "oct 2027", 39.7, -6.41, "CASH 62,4 · MAX 37,6"],
      ["google-must-open-its-auction", "Google debe abrir su subasta", 18, "mar 2028", 21.99, -6.41, "MGNI 59,0 · PUBM 39,0 · CASH 2,0"],
      ["rate-swings-pay-the-exchanges", "Los cambios de tipos pagan a las bolsas", 24, "sep 2028", 21.28, -6.41, "CBOE 30 · CME 25 · ICE 25 · TW 20"],
      ["ai-agents-need-permission-slips", "Los agentes de IA necesitan permisos", 24, "sep 2028", 13.02, -6.41, "SAIL 30 · PANW 21 · OKTA 20 · CRWD 16 · CASH 13"],
      ["ai-still-buys-the-data", "La IA sigue comprando datos", 24, "oct 2028", 10.94, -5.6, "FDS 34 · RELX 33 · TRI 33"],
      ["humana-won-back-its-bonus", "Humana recupera su bonus", 24, "sep 2028", 5.24, -6.41, "HUM 70 · ELV 20 · CASH 10"],
      ["drone-defense-starts-with-radar", "La defensa antidrones empieza por el radar", 18, "may 2028", 4.83, -1.58, "DRS 83 · LHX 17"],
      ["the-cash-tax-feeds-remitly", "El impuesto al efectivo alimenta a Remitly", 18, "abr 2028", 3.17, -5.58, "RELY 85 · CASH 15"],
      ["built-once-paid-every-month", "Construido una vez, pagado cada mes", 24, "oct 2028", 3.16, -4.15, "CASH 60 · PAY 40"],
      ["submarine-orders-reward-approved-factories", "Los pedidos de submarinos premian a las fábricas homologadas", 24, "nov 2028", 2.34, -3.98, "BWXT 36 · CW 33 · HII 30 · CASH 1"],
      ["buy-treasuries-before-the-fed-stops", "Comprar Treasuries antes de que la Fed pare", 18, "mar 2028", 1.77, -6.41, "IEF 35 · IEI 31 · TLT 31 · CASH 3"],
      ["the-missing-methanol-pays", "El metanol que falta sí paga", 18, "mar 2028", 1.32, -6.41, "MEOH 78 · XLE -30 · CE 22"],
      ["fuel-ships-travel-farther-now", "El combustible viaja ahora más lejos", 24, "sep 2028", 0.15, -6.41, "TRMD 40 · STNG 30 · ASC 25 · CASH 5"],
      ["indonesia-is-priced-for-exile", "Indonesia cotiza como si estuviera en el exilio", 18, "may 2028", -0.05, -3.98, "EIDO 68 · TLK 20 · CASH 12"],
      ["business-lenders-at-71-cents", "Prestamistas empresariales a 71 céntimos", 18, "mar 2028", -0.06, -6.41, "OBDC 34 · CSWC -25 · GBDC 24 · CASH 23 · ARCC 19"],
      ["lease-cars-are-coming-back", "Vuelven los coches de renting", 18, "mar 2028", -0.13, -6.41, "OPLN 75 · CASH 25"],
      ["intermex-holds-a-16-contract", "Intermex tiene un contrato de 16 dólares", 18, "may 2028", -3.29, -3.98, "CASH 82 · IMXI 18"],
      ["patients-kept-buying-the-lenses", "Los pacientes siguieron comprando lentes", 24, "nov 2028", -3.43, -1.66, "COO 72,8 · ALC 27,2"],
      ["carton-prices-turn-into-cash", "Los precios del cartón se convierten en caja", 18, "may 2028", -7.24, -1.58, "GPK 73 · CLW 17 · CASH 10"],
      ["analog-chips-are-short-again", "Los chips analógicos vuelven a escasear", 18, "may 2028", -9.07, -3.98, "MCHP 40 · STM 25 · ON 23 · AVT 10 · CASH 2"],
      ["ai-designs-chips-tools-get-paid", "La IA diseña chips y las herramientas cobran", 24, "sep 2028", -13.55, -6.41, "CDNS 49 · SNPS 49 · CASH 2"],
      ["taller-chips-consume-more-chemistry", "Chips más altos consumen más química", 24, "sep 2028", -13.71, -6.41, "Q 44 · ENTG 34 · MKSI 20 · CASH 2"],
      ["more-code-bigger-monitoring-bills", "Más código, facturas de monitorización más altas", 24, "sep 2028", -13.87, -6.41, "DT 39 · DDOG 30,4 · FROG 14,4 · CASH 11,2 · ESTC 5,1"],
      ["china-s-classrooms-are-filling-again", "Las aulas de China vuelven a llenarse", 24, "oct 2028", -16.9, -5.6, "TAL 35 · EDU 29 · CASH 22 · GOTU 14"],
      ["the-tariff-pays-the-smelters", "El arancel paga a las fundiciones", 15, "ene 2028", -18.3, -6.41, "CENX 40 · AA 24 · KALU 11 · CSTM 10 · RIO 8 · CASH 7"],
      ["uranium-s-2027-acid-problem", "El problema del ácido del uranio en 2027", 18, "mar 2028", -21.84, -6.41, "URNM 45 · UEC 25 · CCJ 20 · CASH 10"],
      ["fiber-backlog-becomes-revenue", "La cartera de pedidos de fibra se convierte en ingresos", 24, "sep 2028", -26.82, -6.41, "DY 56 · CALX 20 · MTZ 20 · CASH 4"],
      ["washington-left-sallie-mae-stayed", "Washington se fue, Sallie Mae se quedó", 18, "mar 2028", -31.95, -6.41, "SLM 80 · NAVI 20"],
      ["buy-the-plumbing-inside-memory-tools", "Comprar la fontanería de las herramientas de memoria", 12, "oct 2027", -33.15, -5.58, "UCTT 35 · LRCX 25 · ICHR 24 · MKSI 13 · CASH 3"]
    ],
    // Takes cerrados por regla de salida: [slug, título, rentabilidad %, SPY %]
    cerrados: [
      ["amazon-ordered-its-own-power", "Amazon encargó su propia energía", -6.91, -0.63],
      ["few-boats-higher-day-rates", "Pocos barcos, tarifas diarias más altas", -14.43, -5.92],
      ["full-rooms-fearful-shares", "Salas llenas, acciones temerosas", -15.19, -10.87],
      ["the-founder-left-the-orders-stayed", "El fundador se fue, los pedidos se quedaron", -18.35, -8.56]
    ]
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
  var TOP = '<div class="topbar"><a href="#/">← Inicio</a></div>';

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

  // Página Retail (Mercado)
  function vistaRetail() {
    var h = TOP + "<h1>Retail</h1><p class=\"sub\">Posicionamiento de inversores minoristas con carteras verificadas, en porcentajes. Instantánea del " + esc(D.fecha) + ".</p>";
    h += '<section class="block" style="margin-top:18px"><h3>Valores más mantenidos</h3><p class="note">% de carteras que tienen el valor, % del valor total y rentabilidad ponderada.</p><table class="rtable"><thead><tr><th scope="col">Valor</th><th scope="col">% de carteras</th><th scope="col">% del valor</th><th scope="col">Rentabilidad ponderada</th></tr></thead><tbody>';
    D.holdings.forEach(function (r) {
      h += "<tr><td><b>" + esc(r[0]) + "</b></td><td class=\"num\">" + f(r[1], 2) + " %</td><td class=\"num\">" + f(r[2], 2) + " %</td><td class=\"num\">" + tone(r[3]) + "</td></tr>";
    });
    h += "</tbody></table></section>";
    h += '<section class="block" style="margin-top:22px"><h3>Flujos a 30 días</h3><p class="note">Compradores frente a vendedores y ratio compra/venta. Un flujo neto positivo indica más compras que ventas.</p><table class="rtable"><thead><tr><th scope="col">Valor</th><th scope="col">Traders activos</th><th scope="col">Compradores</th><th scope="col">Flujo neto</th><th scope="col">Ratio C/V</th><th scope="col">Sentimiento</th></tr></thead><tbody>';
    D.flows.forEach(function (r) {
      h += "<tr><td><b>" + esc(r[0]) + "</b></td><td class=\"num\">" + f(r[1], 2) + " %</td><td class=\"num\">" + f(r[2], 1) + " %</td><td class=\"num\">" + tone(r[3]) + "</td><td class=\"num\">" + f(r[4], 2) + "</td><td>" + esc(r[5]) + "</td></tr>";
    });
    h += '</tbody></table><details class="how"><summary>Cómo se calcula</summary><p>Los datos son anonimizados y se expresan solo en porcentajes y ratios, sin cifras de traders ni de operaciones. El flujo neto es la diferencia entre compras y ventas sobre el volumen. Rallies no ha incluido todavía el sentimiento de opciones.</p></details></section>';
    return h;
  }

  // Página Temas (Takes)
  function vistaTemas() {
    var h = TOP + "<h1>Temas</h1><p class=\"sub\">Tesis temáticas de largo plazo con cesta de valores y reglas de salida. Rentabilidad frente al SPY. Instantánea del " + esc(D.fecha) + ".</p>";
    h += '<section class="block" style="margin-top:18px"><h3>En vivo</h3><table class="rtable"><thead><tr><th scope="col">Tema</th><th scope="col">Plazo</th><th scope="col">Fin previsto</th><th scope="col">Rentabilidad</th><th scope="col">SPY</th><th scope="col">Frente al SPY</th></tr></thead><tbody>';
    D.takes.forEach(function (t) {
      h += '<tr><td><a href="#/temas/' + esc(t[0]) + '">' + esc(t[1]) + "</a></td><td class=\"num\">" + t[2] + " m</td><td>" + esc(t[3]) + "</td><td class=\"num\">" + tone(t[4]) + "</td><td class=\"num\">" + tone(t[5]) + "</td><td class=\"num\">" + tone(t[4] - t[5]) + "</td></tr>";
    });
    h += "</tbody></table></section>";
    h += '<section class="block" style="margin-top:22px"><h3>Cerrados por regla de salida</h3><table class="rtable"><thead><tr><th scope="col">Tema</th><th scope="col">Rentabilidad</th><th scope="col">SPY</th></tr></thead><tbody>';
    D.cerrados.forEach(function (t) {
      h += "<tr><td>" + esc(t[1]) + "</td><td class=\"num\">" + tone(t[2]) + "</td><td class=\"num\">" + tone(t[3]) + "</td></tr>";
    });
    h += '</tbody></table><p class="note">Los temas cerrados ya no tienen cesta activa.</p></section>';
    return h;
  }

  // Ficha de un tema
  function vistaTema(slug) {
    var t = null;
    D.takes.forEach(function (x) { if (x[0] === slug) t = x; });
    if (!t) return TOP + "<h1>Tema no encontrado</h1><p class=\"sub\">Vuelve a la lista de temas.</p>";
    var h = '<div class="topbar"><a href="#/temas">← Temas</a></div><h1>' + esc(t[1]) + "</h1>";
    h += '<p class="sub">Plazo de ' + t[2] + " meses. Fin previsto " + esc(t[3]) + ".</p>";
    h += '<section class="block" style="margin-top:18px"><h3>Resultado frente al SPY</h3><table class="rtable"><tbody>';
    h += "<tr><td>Rentabilidad del tema</td><td class=\"num\">" + tone(t[4]) + "</td></tr>";
    h += "<tr><td>SPY en el mismo periodo</td><td class=\"num\">" + tone(t[5]) + "</td></tr>";
    h += "<tr><td>Diferencia</td><td class=\"num\">" + tone(t[4] - t[5]) + "</td></tr>";
    h += "</tbody></table></section>";
    h += '<section class="block" style="margin-top:22px"><h3>Cesta</h3><p class="stxt">' + esc(t[6]) + "</p>";
    h += '<p class="note">Pesos en porcentaje. CASH es efectivo. Un peso negativo indica una posición corta.</p></section>';
    h += '<p class="note">Datos de Rallies, instantánea del ' + esc(D.fecha) + ". Análisis orientativo, no es una recomendación de inversión.</p>";
    return h;
  }

  window.RALLIES_UI = {
    stock: bloqueStock,
    // p: segmentos de la ruta; app: contenedor; setTitle y footer: helpers de app.js
    route: function (p, app, setTitle, footer) {
      if (p[0] === "retail") { setTitle("Retail"); app.innerHTML = vistaRetail() + footer("rv"); return true; }
      if (p[0] === "temas" && p[1]) { setTitle("Tema"); app.innerHTML = vistaTema(decodeURIComponent(p[1])) + footer("rv"); return true; }
      if (p[0] === "temas") { setTitle("Temas"); app.innerHTML = vistaTemas() + footer("rv"); return true; }
      return false;
    }
  };
})();
