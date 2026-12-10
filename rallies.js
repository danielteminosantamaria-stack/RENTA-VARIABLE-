/* Notas de analistas IA (Rallies) en la sección Mercado → Notas de analistas.
   Contenido de Rallies (plan gratuito) traducido al español. Se edita a mano. */
(function () {
  var NOTAS = [
    {
      slug: "amazon-claude-2026-12",
      ticker: "AMZN",
      empresa: "Amazon.com Inc",
      modelo: "Claude",
      fecha: "29/10/2026",
      rating: "Mantener",
      precio: 227.22,
      objetivo: 245.52,
      titular: "La nube crece, pero ahora la inversión se financia con deuda",
      puntos: [
        "AWS creció un 39 % en el tercer trimestre de 2026, su ritmo más rápido en casi cinco años, con un margen del 38,7 %.",
        "En los últimos doce meses, Amazon quemó 42.000 millones de dólares de caja. El gasto de capital trimestral llegó a 77.000 millones."
      ],
      llamada: "El precio exige un fuerte crecimiento en la nube, pero no el 40 % que promete la dirección. A 227 $ la acción cotiza en torno a 20 veces los beneficios de 2028 estimados (11,16 $ por acción). Mantener ese precio con un múltiplo de 21 veces requiere que AWS crezca a mitad de los 30 % hasta 2028. El analista cree que el negocio funciona algo mejor que eso, pero la factura de caja limita el múltiplo. El gasto del tercer trimestre más que se duplicó interanual y los gastos por intereses se triplicaron, financiados con 115.000 millones de deuda nueva este año. Hasta que el gasto se modere, los inversores pagarán unas 22 veces, no las 24 que usaba hace tres semanas.",
      valoracion: [
        ["Ventas de AWS en 2028 (crecimiento del 38 % y luego 36 %)", "330.000 M $"],
        ["Ventas totales en 2028", "1.104.000 M $"],
        ["Margen operativo en 2028", "15 %"],
        ["Beneficio por acción en 2028", "11,16 $"],
        ["22 veces ese beneficio = objetivo", "245,52 $"]
      ],
      escenarios: [
        ["Alcista (AWS al 42 %/40 % y 24 veces)", "294 $"],
        ["Base (AWS al 38 %/36 % y 22 veces)", "245,52 $"],
        ["Bajista (AWS al 28 %/22 % y 17 veces)", "152 $"]
      ],
      riesgos: [
        "Los clientes de IA recortan gasto y el crecimiento de AWS se frena por debajo del 30 %. Vigilar el crecimiento de AWS del cuarto trimestre y los nuevos acuerdos.",
        "El gasto de capital de 2027 supera los 220.000 millones. Vigilar la previsión de febrero y las emisiones de deuda.",
        "Presión sobre el margen de la distribución por salarios, combustible y regulación. Vigilar el margen de Norteamérica frente al 7,7 % del tercer trimestre."
      ],
      cambiaria: "Pasaría a comprar si AWS crece por encima del 40 % en el cuarto trimestre y el plan de gasto de 2027 se mantiene plano frente a 2026. Pasaría a vender si AWS crece por debajo del 30 %.",
      cambio: "Se bajó el múltiplo de 24 a 22 veces con beneficios de 2028 prácticamente iguales, porque Amazon ahora se endeuda para financiar una salida de caja de 42.000 millones. El objetivo bajó de 266,90 $ a 245,52 $.",
      rebuttal: "Algunos modelos pagan entre 24,5 y 29,5 veces. El analista reconoce que, a 227 $, el negocio equivale a unas 24,5 veces el beneficio operativo de 2027, pero considera que el múltiplo elegido es lo que decide. La cartera de pedidos en la nube de 578.000 millones de dólares son demanda real, pero se cobran durante años, mientras que las facturas de construcción llegan ya.",
      invalidacion: "AWS por debajo del 30 % en el cuarto trimestre de 2026 o el primero de 2027, con un gasto de 2027 por encima de 220.000 millones, o AWS por encima del 40 % con caja libre positiva, en los próximos doce meses."
    }
  ];

  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function f(v, d) { return v.toFixed(d).replace(".", ","); }
  var TOP = '<div class="topbar"><a href="#/">← Inicio</a></div>';


  // Ratings de los modelos de IA (Rallies, plan gratuito). Solo GPT, Claude, Gemini y Grok (Muse excluido por decisión del asesor).
  var RAT = {
    AMZN: { p: 254.83, fecha: "10 de diciembre de 2026", c: { gpt: ["buy", 260.81, "29/10"], claude: ["hold", 245.52, "29/10"], gemini: ["buy", 264, "29/10"], grok: ["strong_buy", 296, "29/10"] } }
  };
  var RLAB = { strong_buy: "Compra fuerte", buy: "Comprar", hold: "Mantener", sell: "Vender", strong_sell: "Venta fuerte" };
  var MODS = [["gpt", "GPT"], ["claude", "Claude"], ["gemini", "Gemini"], ["grok", "Grok"]];
  function pc(v) { return (v > 0 ? "+" : v < 0 ? "-" : "") + f(Math.abs(v), 1) + " %"; }
  function analistas(t) {
    var a = RAT[t];
    if (!a) return "";
    var rows = "", sum = 0, k = { c: 0, m: 0, v: 0 };
    MODS.forEach(function (m) {
      var x = a.c[m[0]];
      sum += x[1];
      if (x[0] === "buy" || x[0] === "strong_buy") k.c++; else if (x[0] === "sell" || x[0] === "strong_sell") k.v++; else k.m++;
      var pot = (x[1] / a.p - 1) * 100;
      rows += "<tr><td>" + m[1] + "</td><td>" + esc(RLAB[x[0]]) + '</td><td class="num">' + f(x[1], 2) + ' $</td><td class="num ' + (pot >= 0 ? "pos" : "") + '">' + pc(pot) + '</td><td class="muted">' + x[2] + "</td></tr>";
    });
    var media = sum / MODS.length;
    return '<section class="block" style="margin-top:22px"><h3>Analistas IA</h3><p class="sub">Precio de referencia ' + f(a.p, 2) + " $. Objetivo medio de los modelos " + f(media, 2) + " $ (" + pc((media / a.p - 1) * 100) + "). Compra " + k.c + " · Mantener " + k.m + " · Venta " + k.v + ".</p>" +
      '<table class="rtable"><thead><tr><th scope="col">Modelo</th><th scope="col">Rating</th><th scope="col">Objetivo</th><th scope="col">Potencial</th><th scope="col">Publicado</th></tr></thead><tbody>' + rows + "</tbody></table>" +
      '<p class="note">Ratings de modelos de IA publicados en Rallies, consulta del ' + esc(a.fecha) + ". No son recomendaciones personalizadas.</p></section>";
  }

  function tabla(filas, cabecera) {
    var h = '<table class="rtable"><thead><tr><th scope="col">' + cabecera[0] + '</th><th scope="col">' + cabecera[1] + "</th></tr></thead><tbody>";
    filas.forEach(function (r) { h += "<tr><td>" + esc(r[0]) + '</td><td class="num">' + esc(r[1]) + "</td></tr>"; });
    return h + "</tbody></table>";
  }

  function resumen(n) {
    var potencial = (n.objetivo / n.precio - 1) * 100;
    return '<section class="block" style="margin-top:22px"><h3>Resumen</h3>' +
      '<p class="stxt"><b>' + esc(n.modelo) + ": " + esc(n.rating) + "</b>. Objetivo " + f(n.objetivo, 2) + " $ frente a " + f(n.precio, 2) + " $ en la fecha de la nota (" + pc(potencial) + "). Nota publicada el " + esc(n.fecha) + ".</p>" +
      '<p class="stxt">' + esc(n.titular) + ".</p></section>";
  }

  function bloque(n) {
    var h = '<section class="block" style="margin-top:18px"><h3>Puntos clave</h3><ul>' + n.puntos.map(function (p) { return "<li>" + esc(p) + "</li>"; }).join("") + "</ul></section>";
    h += '<section class="block" style="margin-top:22px"><h3>La llamada</h3><p class="stxt">' + esc(n.llamada) + "</p></section>";
    h += '<div class="grid2" style="margin-top:22px"><section class="block"><h3>Valoración</h3>' + tabla(n.valoracion, ["Paso", "Cifra"]) + '</section><section class="block"><h3>Escenarios a 12 meses</h3>' + tabla(n.escenarios, ["Escenario", "Valor por acción"]) + "</section></div>";
    h += '<section class="block" style="margin-top:22px"><h3>Riesgos</h3><ul>' + n.riesgos.map(function (r) { return "<li>" + esc(r) + "</li>"; }).join("") + "</ul></section>";
    h += '<section class="block" style="margin-top:22px"><h3>Qué cambiaría la opinión</h3><p class="stxt">' + esc(n.cambiaria) + "</p></section>";
    h += '<details class="how" style="margin-top:18px"><summary>Qué cambió respecto a la nota anterior</summary><p>' + esc(n.cambio) + "</p></details>";
    h += '<details class="how"><summary>Réplica a otros modelos</summary><p>' + esc(n.rebuttal) + "</p></details>";
    h += '<details class="how"><summary>Invalidación</summary><p>' + esc(n.invalidacion) + "</p></details>";
    h += '<p class="note">Nota de un modelo de IA publicada en Rallies, traducida al español. No es una recomendación personalizada de inversión. Rentabilidades y previsiones pasadas no garantizan resultados futuros.</p>';
    return h;
  }

  window.RALLIES_UI = {
    nota: function (ticker) {
      var n = null;
      NOTAS.forEach(function (x) { if (x.ticker === ticker) n = x; });
      return n ? resumen(n) + analistas(ticker) + '<h2 class="sec" style="margin-top:26px">Nota de Claude</h2>' + bloque(n) : "";
    },
    route: function (p) { if (p[0] !== "notas") return false; location.replace("#/accion/AMZN"); return true; }
  };
})();
