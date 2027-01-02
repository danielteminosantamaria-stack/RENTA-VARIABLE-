/* Filtro inteligente de fondos (renta variable y renta fija) y de ETF (ucits y usa).
   Funciona en el navegador, sin servicios externos: entiende la frase por reglas y puntúa cada fondo de 0 a 100 según el perfil.
   FILTRO.run(lista, tipo, perfil, frase) -> { rows: [{f, sc, pros, contra}], ok: [...], no: [...], avisos: [...], fuera: n } */
(function () {
  function num(v) { return typeof v === "number" && isFinite(v); }
  function norm(t) { return String(t || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, ""); }
  function es(v, d) { return v.toFixed(d).replace(".", ","); }
  function at(a, i) { return a && num(a[i]) ? a[i] : null; }
  // ETF sin rentabilidad a 3 o 5 años en la hoja: media anualizada de los últimos años naturales
  function nat(f, n) {
    if (f.t !== "etf" || !f.ann) return null;
    var d = /(\d\d)\/(\d{4})$/.exec(String(f.nd || "")), s = d && +d[2] === f.y0 && +d[1] < 12 ? 1 : 0; // el año en curso no cuenta
    for (var i = s, p = 1; i < n + s; i++) { if (!num(f.ann[i])) return null; p *= 1 + f.ann[i] / 100; }
    return (Math.pow(p, 1 / n) - 1) * 100;
  }
  // Categoría en español; las de los ETF de Estados Unidos vienen en inglés
  var EN = [[/^(large|mid-cap|small) /, " usa"], [/^large |foreign large/, " grande"], [/mid-cap|small/, " peq"], [/^foreign /, " global internacional"], [/^technology/, " sector tecnologia"], [/^health/, " sector salud"], [/^financial/, " sector finanzas"],
    [/^consumer/, " sector consumo"], [/^utilities/, " sector servicios publicos"], [/^alternative energy|^equity energy/, " sector energia"], [/^infrastructure/, " sector infraestructura"], [/^equity non-precious|^natural resources/, " sector recursos"], [/^equity precious/, " sector oro"],
    [/^industrials/, " sector industrial"], [/^real estate|^inmobiliario/, " sector inmobiliario"], [/agriculture/, " sector agricultura"], [/^commodities|^materias primas/, " materias primas"], [/^diversified emerging/, " global emergente"], [/china|india|brasil|indonesia|latinoamerica|frontier|africa/, " emergente"],
    [/^europe stock/, " europa"], [/japan/, " japon"], [/^pacific\/asia/, " asia"], [/^focused region|^rv (alemania|italia|espana|ru|corea|taiwan|singapur|brasil|indonesia)/, " pais"], [/bond/, " rf"]];
  function K(f) {
    var c = norm(f.c); if (f.t !== "etf") return c;
    if (f._k) return f._k;
    var n = norm(f.full || f.n), x = c; EN.forEach(function (e) { if (e[0].test(c)) x += e[1]; });
    if (/sector otros/.test(c)) x = x.replace("sector otros", /uranium|nuclear|battery/.test(n) ? "sector tematico" : "pais");
    if (/\beurope(an)?\b|eurozone|\bemu\b|euro stoxx/.test(n)) x += " europa";
    if (/\b(mexico|brazil|pakistan|malaysia|poland|china|india)\b/.test(n)) x += " emergente";
    return (f._k = x);
  }
  // Datos: [valor, sentido (1 = más es mejor), texto bueno, texto malo, formato]
  var M = {
    vol: { v: function (f) { return at(f.vol, 2 - 1); }, s: -1, l: "volatilidad a 3 años", p: function (v) { return es(v, 1) + " %"; } },
    dd: { v: function (f) { return at(f.dd, 1); }, s: 1, l: "caída máxima a 3 años", p: function (v) { return es(v, 1) + " %"; } },
    sh: { v: function (f) { return at(f.sharpe, 1); }, s: 1, l: "Sharpe a 3 años", p: function (v) { return es(v, 2); } },
    y3: { v: function (f) { return f.ret && num(f.ret.y3) ? f.ret.y3 : nat(f, 3); }, s: 1, l: "rentabilidad a 3 años", p: function (v) { return es(v, 1) + " % anual"; } },
    y5: { v: function (f) { return f.ret && num(f.ret.y5) ? f.ret.y5 : nat(f, 5); }, s: 1, l: "rentabilidad a 5 años", p: function (v) { return es(v, 1) + " % anual"; } },
    y1: { v: function (f) { return f.ret && num(f.ret.y1) ? f.ret.y1 : null; }, s: 1, l: "rentabilidad a 1 año", p: function (v) { return es(v, 1) + " %"; } },
    co: { v: function (f) { var x = parseFloat(String(f.cost || "").replace(",", ".")); return num(x) ? x : null; }, s: -1, l: "coste", p: function (v) { return es(v, 2) + " %"; } },
    al: { v: function (f) { return num(f.alpha) ? f.alpha : null; }, s: 1, l: "alpha", p: function (v) { return es(v, 1); } },
    st: { v: function (f) { return num(f.stars) && f.stars > 0 ? f.stars : null; }, s: 1, l: "estrellas Morningstar", p: function (v) { return String(v); } },
    du: { v: function (f) { return num(f.dur) ? f.dur : null; }, s: -1, l: "duración", p: function (v) { return es(v, 1) + " años"; } }
  };
  // Peso de cada dato según el perfil
  var W = {
    "": { vol: 1, dd: 1, sh: 3, y3: 2, y5: 1.5 },
    "conservador-mas": { vol: 4, dd: 3, sh: 2, y3: 1 },
    "conservador": { vol: 3.5, dd: 2.5, sh: 2.5, y3: 1 },
    "moderado": { vol: 2.5, dd: 2, sh: 2.5, y3: 1.5, y5: 1 },
    "equilibrado": { vol: 1.5, dd: 1.5, sh: 2.5, y3: 2.5, y5: 1.5 },
    "agresivo": { vol: 0.5, dd: 1, sh: 2, y3: 3.5, y5: 2 },
    "agresivo-mas": { dd: 0.5, sh: 1.5, y3: 4, y5: 2.5 }
  };
  // Lo que se puede nombrar: clave, palabras de la frase, cómo se reconoce en el fondo
  function C(re) { return function (f) { return re.test(K(f)); }; }
  function N(re) { return function (f) { return re.test(norm(f.full || f.n)) || re.test(norm(f.c)); }; }
  function S(re) { return function (f) { return !!(f.sec && f.sec[1] >= 40 && re.test(norm(f.sec[0]))); }; }
  function or(a, b) { return function (f) { return a(f) || b(f); }; }
  var T = [
    ["zona", "Europa", /\b(europa|europe[oa]s?|zona euro|eurozona)\b/, C(/europa|zona euro/), "rv"],
    ["zona", "Estados Unidos", /\b(ee ?uu|eeuu|usa|estados unidos|american[oa]s?|norteamerican[oa]s?|estadounidenses?)\b/, C(/\busa\b/), "rv"],
    ["zona", "global", /\b(global(es)?|mundial(es)?|mundo|internacional(es)?)\b/, C(/global/), "rv"],
    ["zona", "emergentes", /\b(emergentes?)\b/, C(/emergente/), ""],
    ["zona", "Asia", /\b(asia|asiatic[oa]s?)\b/, or(C(/asia/), function (f) { return !!(f.reg && /asia|japon/.test(norm(f.reg[0]))); }), "rv"],
    ["zona", "Japón", /\b(japon|japones(es|a)?)\b/, function (f) { return !!(f.reg && /japon/.test(norm(f.reg[0]))) || /japan/.test(norm(f.full || f.n)); }, "rv"],
    ["sector", "tecnología", /\b(tecnologi(a|co|ca|cos|cas)|tech|inteligencia artificial|ia)\b/, or(C(/tecnolog/), S(/tecnolog/)), "rv"],
    ["sector", "oro", /\b(oro|metales preciosos|mineras?)\b/, C(/oro/), "rv"],
    ["sector", "infraestructuras", /\b(infraestructuras?)\b/, C(/infraestructura/), "rv"],
    ["sector", "defensa", /\b(defensa|aeroespacial|armamento)\b/, C(/defensa/), "rv"],
    ["sector", "industria", /\b(industria(l|les)?|industriales)\b/, or(C(/industrial/), S(/industria/)), "rv"],
    ["sector", "recursos naturales", /\b(recursos( naturales)?|materias primas|energia)\b/, C(/recursos/), "rv"],
    ["sector", "sectoriales y temáticos", /\b(sectorial(es)?|tematic[oa]s?)\b/, C(/sector|tematic/), "rv"],
    ["estilo", "value", /\b(value|valor|infravalorad[oa]s?)\b/, C(/value/), "rv"],
    ["estilo", "crecimiento", /\b(growth|crecimiento)\b/, C(/growth/), "rv"],
    ["estilo", "dividendo", /\b(dividendos?)\b/, or(C(/dividendo/), function (f) { return /dividend/.test(norm(f.full || f.n)); }), "rv"],
    ["tam", "pequeñas compañías", /\b(pequen[oa]s?( companias| empresas)?|small( ?caps?)?)\b/, C(/peq|small/), "rv"],
    ["tam", "grandes compañías", /\b(grandes( companias| empresas)?|large( ?caps?)?)\b/, C(/grande/), "rv"],
    ["rf", "monetarios", /\b(monetari[oa]s?|liquidez)\b/, C(/monetari/), "rf"],
    ["rf", "corto plazo", /\b(corto plazo|corta duracion|a corto)\b/, or(C(/corto plazo|monetari/), function (f) { return num(f.dur) && f.dur <= 2.5; }), "rf"],
    ["rf", "crédito corporativo", /\b(corporativ[oa]s?|credito|empresas)\b/, C(/corporativ/), "rf"],
    ["rf", "flexibles", /\b(flexibles?)\b/, C(/flexible/), "rf"],
    ["rf", "mixtos", /\b(mixt[oa]s?)\b/, C(/mixto/), "rf"],
    ["rf", "grado de inversión", /\b(grado de inversion|investment grade|buena calidad crediticia|calidad crediticia)\b/, function (f) { return /^(AAA|AA|A|BBB)/.test(String(f.cal || "")); }, "rf"],
    ["rf", "high yield", /\b(high yield|alto rendimiento)\b/, function (f) { return /^(BB|B|CCC|CC|C)$/.test(String(f.cal || "")); }, "rf"],
    ["otro", "indexados", /\b(indexad[oa]s?|indices?|pasiv[oa]s?)\b/, function (f) { return !!f.idx; }, ""]
  ];
  // Solo para ETF: países, sectores concretos, factores y otros activos
  var TE = [
    ["zona", "China", /\b(china|chin[oa]s?)\b/, function (f) { return /china/.test(norm((f.full || f.n) + " " + f.c)) && !/ex.china/.test(norm((f.full || f.n) + " " + f.c)); }],
    ["zona", "Alemania", /\b(alemania|aleman(es|a)?|dax)\b/, N(/german|\bdax\b|alemania/)], ["zona", "España", /\b(espana|espanol(es|a|as)?|ibex)\b/, N(/\bspain\b|espana/)],
    ["zona", "Italia", /\b(italia|italian[oa]s?)\b/, N(/\bmib\b|italy|italia/)], ["zona", "Francia", /\b(francia|frances(es|a)?)\b/, N(/france\b/)], ["zona", "Suiza", /\b(suiza|suizos?)\b/, N(/switzerland/)],
    ["zona", "Reino Unido", /\b(reino unido|uk|britanic[oa]s?|ftse 100)\b/, N(/ftse 100|\brv ru\b/)], ["zona", "India", /\b(india|indios?)\b/, N(/\bindia\b/)], ["zona", "Corea", /\b(corea|corean[oa]s?)\b/, N(/korea|corea/)],
    ["zona", "Taiwán", /\b(taiwan)\b/, N(/taiwan/)], ["zona", "Canadá", /\b(canada|canadienses?)\b/, N(/canada/)], ["zona", "Australia", /\b(australia|australian[oa]s?)\b/, N(/australia/)], ["zona", "México", /\b(mexico|mexican[oa]s?)\b/, N(/mexico/)],
    ["zona", "Brasil", /\b(brasil|brasilen[oa]s?)\b/, N(/brazil|brasil/)], ["zona", "Polonia", /\b(polonia)\b/, N(/poland/)], ["zona", "Grecia", /\b(grecia|grieg[oa]s?)\b/, N(/greece/)], ["zona", "Singapur", /\b(singapur)\b/, N(/singapore|singapur/)],
    ["zona", "Latinoamérica", /\b(latinoamerica(n[oa]s?)?|latam|iberoamerica)\b/, or(C(/latinoamerica|brasil/), function (f) { return !!(f.reg && /iberoamerica/.test(norm(f.reg[0]))); })],
    ["sector", "semiconductores", /\b(semiconductor(es)?|chips?)\b/, N(/semiconductor/)], ["sector", "ciberseguridad", /\b(ciberseguridad|cyber)\b/, N(/cyber/)], ["sector", "inteligencia artificial", /\b(inteligencia artificial|ia)\b/, N(/artificial intelligence|\bai\b/)],
    ["sector", "software", /\b(software)\b/, N(/software/)], ["sector", "robótica", /\b(robotica|robots?)\b/, N(/robotic/)], ["sector", "espacio", /\b(espacio|espacial)\b/, N(/\bspace\b/)], ["sector", "computación cuántica", /\b((computacion )?cuantica)\b/, N(/quantum/)],
    ["sector", "biotecnología", /\b(biotecnologi(a|co|ca|cos|cas)|biotech|genomica)\b/, N(/biotech|genomic|biotecnologia/)], ["sector", "salud", /\b(salud|sanidad|sanitari[oa]s?|farmaceutic[oa]s?|farma)\b/, or(C(/salud|biotecnologia/), S(/^salud/))],
    ["sector", "bancos", /\b(bancos?|banca|bancari[oa]s?)\b/, N(/\bbanks?\b/)], ["sector", "seguros", /\b(seguros|aseguradoras?)\b/, N(/insurance/)], ["sector", "finanzas", /\b(finanzas|financier[oa]s?)\b/, C(/finanzas/)],
    ["sector", "uranio y nuclear", /\b(uranio|nuclear(es)?)\b/, N(/uranium|nuclear/)], ["sector", "energía limpia", /\b(energias? (limpias?|renovables?|solar(es)?)|renovables?)\b/, N(/clean energy|renewable/)], ["sector", "energía", /\b(energi(a|as)|energetic[oa]s?|petroleo|petroleras?)\b/, C(/energia/)],
    ["sector", "servicios públicos", /\b(servicios publicos|utilities|electricas)\b/, C(/servicios publicos/)], ["sector", "consumo defensivo", /\b(consumo (defensivo|basico|estable)|staples)\b/, S(/consumo defensivo/)], ["sector", "consumo", /\b(consumo)\b/, or(C(/consumo/), S(/consumo/))],
    ["sector", "inmobiliario", /\b(inmobiliari[oa]s?|reits?)\b/, or(C(/inmobiliario/), S(/inmobiliario/))], ["sector", "comunicaciones", /\b(comunicacion(es)?|telecos?|telecomunicaciones)\b/, or(C(/comunicaciones/), S(/comunicacion/))],
    ["sector", "cobre", /\b(cobre)\b/, N(/copper/)], ["sector", "plata", /\b(plata)\b/, N(/silver/)], ["sector", "baterías", /\b(baterias?)\b/, N(/battery/)], ["sector", "agricultura", /\b(agricultura|agricolas?|agro)\b/, N(/agribusiness|agriculture/)],
    ["sector", "oro", /\b(oro|metales preciosos|mineras de oro)\b/, N(/\bgold\b/)], ["sector", "materias primas", /\b(materias primas|commodit(y|ies))\b/, C(/materias primas/)], ["sector", "recursos naturales", /\b(recursos( naturales)?|mineras?|metales|materiales)\b/, or(C(/recursos/), S(/materiales basicos/))],
    ["estilo", "momentum", /\b(momentum|momento)\b/, N(/momentum/)], ["estilo", "factor calidad", /\b(quality|factor calidad|moat)\b/, N(/quality|moat/)], ["estilo", "pesos iguales", /\b(equal weight|equiponderad[oa]s?|pesos iguales|mismo peso)\b/, N(/equal weight/)],
    ["estilo", "value", /\b(value|valor|infravalorad[oa]s?)\b/, or(C(/value/), function (f) { return /\bvalue\b/.test(norm(f.full || f.n)); })], ["estilo", "crecimiento", /\b(growth|crecimiento)\b/, or(C(/growth/), function (f) { return /\bgrowth\b/.test(norm(f.full || f.n)) && !/allocation/.test(norm(f.full || f.n)); })],
    ["activo", "renta fija", /\b(renta fija|bonos?|deuda|high yield)\b/, C(/^rf |\brf\b/)], ["activo", "mixtos", /\b(mixt[oa]s?|multiactivos?)\b/, C(/mixto/)]
  ].map(function (x) { return x.concat(["etf"]); });
  // Preferencias sin cifra: suman peso a un dato
  var PREF = [
    ["vol", "poca volatilidad", /\b(poca|baja|menos|menor|minima|poco|bajo) (volatilidad|riesgo)\b|\b(tranquil[oa]s?|estables?|defensiv[oa]s?|conservador(es|as?)?|prudentes?|segur[oa]s?)\b/],
    ["dd", "caídas pequeñas", /\b(que )?(caigan?|caen|pierdan?|bajen?) (poco|menos)\b|\b(pocas?|menos|menores|pequenas) (caidas?|perdidas?)\b|\baguant[ae]n?( bien)?( las caidas)?\b|\bproteccion\b/],
    ["sh", "buen Sharpe", /\b(buen|mejor|alto|mayor) sharpe\b|\bsharpe( alto| bueno| mejor)?\b|\b(buenos? ratios?|mejores ratios|eficientes?|consistentes?|calidad)\b/],
    ["y3", "rentabilidad alta", /\b(mas|muy) rentables?\b|\brentables?\b|\b(alta|buena|mayor|mejor|maxima|mucha) rentabilidad\b|\brentabilidad (alta|buena)\b|\b(agresiv[oa]s?|que mas suben?|ganador(es)?)\b/],
    ["co", "coste bajo", /\bbarat[oa]s?\b|\b(bajo|poco|menor|menos) cost[eo]s?\b|\b(cost[eo]s?|comision(es)?) (baj[oa]s?|reducid[oa]s?)\b|\b(baja|poca|menor|menos)s? comision(es)?\b/],
    ["al", "alpha", /\balpha\b|\balfa\b|\bbaten? (al|su|el) (indice|mercado)\b/],
    ["st", "bien valorados por Morningstar", /\b(mejores|muchas|mas) estrellas\b|\bmorningstar\b/],
    ["du", "duración corta", /\b(poca|baja|menos|menor) duracion\b/]
  ];
  // Condiciones con cifra
  var NUMS = [
    ["vol", /volatilidad|vol\b/], ["dd", /caidas?( maximas?)?|perdidas?( maximas?)?|drawdown/], ["sh", /sharpe/], ["co", /cost[eo]s?|comision(es)?|ter\b/],
    ["du", /duracion/], ["y5", /rentabilidad(es)?( anual)?( a| en)?( los)? (5|cinco) anos/], ["y1", /rentabilidad(es)?( a| en)?( el| un| 1)? ?(ultimo )?ano/], ["y3", /rentabilidad(es)?( anual)?(( a| en)?( los)? (3|tres) anos)?/], ["al", /alpha|alfa/]
  ];
  var MAS = "(?:de )?(?:mas|mayor(?:es)?|superior(?:es)?|por encima|minimo|minima|al menos)(?: de| del| al| a)?|>=?", MENOS = "(?:de )?(?:menos|menor(?:es)?|inferior(?:es)?|por debajo|maximo|maxima|hasta|como mucho)(?: de| del| al| a)?|<=?";
  var STOP = " a al algo algun alguna algunos ante anos ano aunque bien bueno buenos buena buenas busco buscar cada cartera carteras categoria categorias cliente clientes con como cual cuales dame de del desde donde dos el ella ellos en entre es esta este estos euros fondo fondos gestora gustaria ha hacer haya hay hoy invertir inversion la las le les lo los mas mejor mejores me mi mis mucho muchos muestrame muy necesito o para pero perfil plazo por porque puede puedo pueda que quiero renta fija variable se sea sean ser si sobre solo son su sus tambien te ten tenga tengan tengo tipo etf etfs ucits pro todo todos tres tu un una uno unos unas y ya largo ver ensename historico hayan dado den da hayan tenido tenga algo quisiera dime ".split(" ");
  function parse(txt, t, list) {
    var etf = t === "ucits" || t === "usa", L = (etf ? TE : []).concat(T).filter(function (x) { return !x[4] || x[4] === (etf ? "rv" : t) || (etf && x[4] === "etf"); });
    var q = " " + norm(txt).replace(/(\d)[.,](\d)/g, "$1#$2").replace(/%/g, " ").replace(/[^a-z0-9#<>=&]+/g, " ") + " ", R = { inc: {}, exc: [], min: [], pref: {}, ok: [], no: [], sector: false };
    function eat(re, fn) { var m = re.exec(q); if (!m) return false; q = q.slice(0, m.index) + " | " + q.slice(m.index + m[0].length); fn(m); return true; }
    // cifras
    NUMS.forEach(function (n) {
      [[1, MAS], [-1, MENOS]].forEach(function (d) {
        eat(new RegExp("\\b(?:" + n[1].source + ")(?: que sea| que sean| sea)?(?: a 3 anos)? (?:" + d[1] + ") (\\d+(?:#\\d+)?)"), function (m) { add(n[0], d[0], m[m.length - 1]); });
        eat(new RegExp("(?:^| )(?:" + d[1] + ") (\\d+(?:#\\d+)?) (?:anos )?de (?:" + n[1].source + ")\\b"), function (m) { add(n[0], d[0], (/(\d+(?:#\d+)?)/.exec(m[0]) || [])[1]); });
      });
    });
    function add(k, dir, x) {
      x = parseFloat(String(x).replace("#", ".")); if (!num(x)) return;
      if (k === "dd") { R.min.push([k, -dir, -x]); R.ok.push("caída máxima a 3 años " + (dir < 0 ? "de menos del " : "de más del ") + String(x).replace(".", ",") + " %"); return; }
      R.min.push([k, dir, x]); R.ok.push(M[k].l + (dir > 0 ? " mayor de " : " menor de ") + String(x).replace(".", ",") + (k === "sh" || k === "al" ? "" : k === "du" ? " años" : " %"));
    }
    eat(/\b(\d|cuatro|cinco|tres) ?(o mas )?estrellas( o mas)?\b/, function (m) { var x = { tres: 3, cuatro: 4, cinco: 5 }[m[1]] || +m[1]; R.min.push(["st", 1, x]); R.ok.push(x === 5 ? "5 estrellas" : x + " estrellas o más"); });
    var NEG = "(?:sin|no|ni|evitar|evita|excepto|salvo|menos|quitar|quita|fuera|excluye|excluir)(?: quiero| quieras| sea| sean| incluyas| me pongas| que sea| que sean| nada de| de| en| los| las| el| la| fondos| sector)*";
    // gestoras
    var G = {}; list.forEach(function (f) { G[f.g] = 1; });
    Object.keys(G).sort(function (a, b) { return b.length - a.length; }).forEach(function (g) {
      var n = norm(g).replace(/[^a-z0-9&]+/g, " ").trim(), w = n.split(" ").filter(function (y) { return y.length > 2 && STOP.indexOf(y) === -1 && !/^(the|asset|management|investment|investments|funds?|global|group|capital)$/.test(y); })[0], e = function (y) { return y.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"); };
      [n, w].some(function (k) { return k && eat(new RegExp("(^| )(" + NEG + " )?" + e(k) + "(?= )"), function (m) { var neg = !!m[2]; if (neg) { R.exc.push(["g", g, null, function (f) { return f.g === g; }]); R.ok.push("sin " + g); } else { (R.inc.g = R.inc.g || []).push(["g", g, null, function (f) { return f.g === g; }]); R.ok.push(g); } }); });
    });
    // «sin X, Y ni Z»: la negación alcanza a lo nombrado justo detrás
    for (var pass = 0; pass < 4; pass++) L.forEach(function (x) {
      var src = x[2].source.replace(/^\\b/, "").replace(/\\b$/, "");
      eat(new RegExp("\\b" + NEG + " (?:" + src + ")\\b(?= (?:ni|y|o|e) )?"), function (m) {
        if (R.exc.indexOf(x) === -1) { R.exc.push(x); R.ok.push("sin " + x[1]); }
        var r = q.slice(m.index + 3); if (/^ ?(y|o|e|ni) /.test(r)) q = q.slice(0, m.index + 3) + r.replace(/^ ?(y|o|e|ni) /, " sin ");
      });
    });
    PREF.forEach(function (p) { while (eat(p[2], function () { if (!R.pref[p[0]]) R.ok.push(p[1]); R.pref[p[0]] = 1; })) { /* sigue */ } });
    L.forEach(function (x) {
      while (eat(x[2], function () { if (!(R.inc[x[0]] || []).some(function (y) { return y === x; })) { (R.inc[x[0]] = R.inc[x[0]] || []).push(x); R.ok.push(x[1]); if (x[0] === "sector") R.sector = true; } })) { /* sigue */ }
    });
    var sinf = /\bsin\b/; if (sinf.test(q)) q = q.replace(/\bsin (?=\|)/g, " ");
    R.no = q.split(/[ |]+/).filter(function (w) { return w && w.length > 2 && STOP.indexOf(w) === -1 && !/^[#<>=\d]+$/.test(w); }).filter(function (w, i, a) { return a.indexOf(w) === i; });
    return R;
  }
  // Encaje de la categoría con el perfil (reglas de las carteras modelo): null = fuera del perfil
  function style(f, t, p, Q) {
    var c = K(f), sect = /sector|tematic/.test(c), tec = /tecnolog/.test(c);
    if (!p) return 0;
    if (f.t === "etf") {
      var bo = /\brf\b/.test(c), de = /servicios publicos/.test(c) || !!(f.sec && f.sec[1] >= 60 && /consumo defensivo/.test(norm(f.sec[0]))) || /low volatility|minimum volatility/.test(norm(f.full || f.n));
      if (/^conservador/.test(p)) {
        if (bo) return 14;
        if (de) return 8;
        if (/pais|materias primas/.test(c) && !Q.sector && !Q.inc.zona) return null;
      } else if (bo) return p === "moderado" ? 6 : p === "equilibrado" ? 0 : -15;
      if (p === "moderado" && /pais|materias primas/.test(c)) return -6;
      t = "rv";
    }
    if (t === "rv") {
      if (/^conservador/.test(p)) {
        if ((tec || (sect && !/infraestructura/.test(c)) || /emergente|asia/.test(c)) && !Q.sector && !Q.inc.zona) return null;
        return (/value|dividendo/.test(c) ? 14 : 0) + (/infraestructura/.test(c) ? 6 : 0) + (/global/.test(c) ? 5 : 0) - (/growth|peq|small/.test(c) ? 12 : 0);
      }
      if (p === "moderado") return (/value|dividendo/.test(c) ? 7 : 0) + (/global/.test(c) ? 4 : 0) - (/oro|recursos|defensa|emergente/.test(c) ? 10 : sect && !/infraestructura/.test(c) ? 5 : 0);
      if (p === "equilibrado") return /oro|recursos/.test(c) ? -5 : 0;
      return sect || /growth/.test(c) ? (p === "agresivo-mas" ? 7 : 4) : 0;
    }
    if (/^conservador/.test(p)) return (/corto plazo|monetari/.test(c) ? 8 : 0) - (/emergente|mixto/.test(c) ? 12 : 0);
    if (p === "moderado") return /emergente/.test(c) ? -5 : 0;
    if (p === "equilibrado") return /monetari/.test(c) ? -5 : 0;
    return /monetari|corto plazo/.test(c) ? -8 : /flexible|emergente|mixto|corporativ/.test(c) ? 4 : 0;
  }
  function run(list, t, p, txt) {
    var Q = parse(txt, t, list), w = {}, out = [], fuera = 0, av = [], sinDato = 0;
    var base = W[p] || W[""]; Object.keys(base).forEach(function (k) { w[k] = base[k]; });
    Object.keys(Q.pref).forEach(function (k) { w[k] = (w[k] || 0) + 4; });
    var idxAsk = (Q.inc.otro || []).length > 0 || (Q.inc.g || []).length > 0 || t === "ucits" || t === "usa", nIdx = 0;
    // percentil de cada dato entre todos los fondos del mismo tipo
    var P = {}; Object.keys(w).forEach(function (k) { P[k] = list.map(M[k].v).filter(num); });
    function pc(k, v) { var a = P[k], lo = 0, eq = 0; a.forEach(function (x) { if (x < v) lo++; else if (x === v) eq++; }); var r = (lo + eq / 2) / a.length; return M[k].s > 0 ? r : 1 - r; }
    list.forEach(function (f) {
      var ok = Object.keys(Q.inc).every(function (d) { return Q.inc[d].some(function (x) { return x[3](f); }); }) && !Q.exc.some(function (x) { return x[3](f); });
      if (!ok) return;
      for (var i = 0; i < Q.min.length; i++) { var q = Q.min[i], v = M[q[0]].v(f); if (v === null) { sinDato++; return; } if (q[1] > 0 ? v < q[2] : v > q[2]) return; }
      if (f.idx && !idxAsk) { nIdx++; return; }
      var s = style(f, t, p, Q); if (s === null) { fuera++; return; }
      var sw = 0, tot = 0, sum = 0, pr = [];
      Object.keys(w).forEach(function (k) { tot += w[k]; var v = M[k].v(f); if (v === null) return; var x = pc(k, v); sw += w[k]; sum += w[k] * x; if (k !== "co") pr.push([k, x, v, w[k]]); }); // el coste nunca sale en el motivo
      var sc = sw ? 100 * sum / sw : 0, cob = tot ? sw / tot : 0;
      sc = sc * (0.6 + 0.4 * cob); sc = s > 0 ? sc + (100 - sc) * s / 40 : sc + s; // con poco historial la nota baja
      function tx(a) { return (a[0][0] === "y" ? M[a[0]].l.replace("rentabilidad", "rent.") : M[a[0]].l.replace(" a 3 años", "")) + " " + M[a[0]].p(a[2]); }
      var pros = pr.filter(function (a) { return a[1] >= 0.65; }).sort(function (a, b) { return b[1] * b[3] - a[1] * a[3]; }).slice(0, 2).map(tx), con = pr.filter(function (a) { return a[1] <= 0.3 && a[3] >= 0.5; }).sort(function (a, b) { return (1 - b[1]) * b[3] - (1 - a[1]) * a[3]; }).slice(0, 1).map(tx);
      if (cob < 0.6) con = ["menos de 3 años de historial"];
      out.push({ f: f, sc: Math.max(0, Math.min(100, Math.round(sc))), pros: pros, contra: con });
    });
    out.sort(function (a, b) { return b.sc - a.sc; });
    if (p === "conservador-mas" && t === "rv") av.push("Conservador+ no lleva renta variable: esto es solo orientativo.");
    if (/^(conservador|moderado)/.test(p) && Q.sector && t === "rv") av.push("Los fondos sectoriales que pides tienen más riesgo del que corresponde a este perfil.");
    if (fuera) av.push(fuera + (fuera === 1 ? " fondo fuera" : " fondos fuera") + " por no encajar con el perfil (tecnología, sectoriales o emergentes).");
    if (nIdx) av.push(nIdx + (nIdx === 1 ? " indexado fuera" : " indexados fuera") + "; escribe «indexados» para verlos.");
    if (sinDato) av.push(sinDato + " sin el dato que pides.");
    return { rows: out, ok: Q.ok, no: Q.no, avisos: av };
  }
  window.FILTRO = { run: run };
})();
