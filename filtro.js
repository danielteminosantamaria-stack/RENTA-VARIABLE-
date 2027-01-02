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
  // Los mismos datos en otros plazos, años sueltos y datos adicionales
  function per(k, base, f, l) { M[k] = { v: f, s: M[base].s, l: l, p: M[base].p }; }
  [[0, "1", "1 año"], [2, "5", "5 años"]].forEach(function (x) {
    per("vol" + x[1], "vol", function (f) { return at(f.vol, x[0]); }, "volatilidad a " + x[2]);
    per("sh" + x[1], "sh", function (f) { return at(f.sharpe, x[0]); }, "Sharpe a " + x[2]);
    per("dd" + x[1], "dd", function (f) { return at(f.dd, x[0]); }, "caída máxima a " + x[2]);
  });
  per("dd10", "dd", function (f) { return at(f.dd, 3); }, "caída máxima a 10 años");
  per("ddm", "dd", function (f) { return at(f.dd, 4); }, "caída máxima histórica");
  [["m1", "1 mes"], ["m3", "3 meses"], ["m6", "6 meses"]].forEach(function (x) { per(x[0], "y1", function (f) { return f.ret && num(f.ret[x[0]]) ? f.ret[x[0]] : null; }, "rentabilidad a " + x[1]); });
  per("ytd", "y1", function (f) { return f.ret && num(f.ret.ytd) ? f.ret.ytd : null; }, "rentabilidad en el año");
  per("y10", "y3", function (f) { return f.ret && num(f.ret.y10) ? f.ret.y10 : null; }, "rentabilidad a 10 años");
  function y0(f) { return f.y0 || +(/(\d{4})$/.exec(String(f.nd || "")) || [0, 2026])[1]; }
  for (var Y = 2015; Y <= 2035; Y++) (function (y) { per("a" + y, "y1", function (f) { return f.ann ? at(f.ann, y0(f) - y) : null; }, "rentabilidad en " + y); })(Y);
  function ent(v) { return String(Math.round(v)).replace(/\B(?=(\d{3})+$)/g, "."); }
  M.so = { v: function (f) { return at(f.sortino, 1); }, s: 1, l: "Sortino a 3 años", p: function (v) { return es(v, 2); } };
  M.po = { v: function (f) { return at(f.pos, 1); }, s: 1, l: "meses positivos", p: function (v) { return es(v, 0) + " %"; } };
  M.wo = { v: function (f) { return at(f.worst, 1); }, s: 1, l: "peor mes", p: function (v) { return es(v, 1) + " %"; } };
  M.be = { v: function (f) { return num(f.beta) ? f.beta : null; }, s: -1, l: "beta", p: function (v) { return es(v, 2); } };
  M.pe = { v: function (f) { return num(f.per) && f.per > 0 ? f.per : null; }, s: -1, l: "PER", p: function (v) { return es(v, 1); } };
  M.tp = { v: function (f) { return num(f.top10) ? f.top10 : null; }, s: -1, l: "peso de las 10 mayores posiciones", p: function (v) { return es(v, 0) + " %"; } };
  M.au = { v: function (f) { var x = parseFloat(String(f.aum || "").replace(/,/g, "")); return num(x) ? x : null; }, s: 1, l: "patrimonio", p: function (v) { return ent(v) + " millones"; } };
  M.hi = { v: function (f) { var m = /(\d\d)\/(\d{4})$/.exec(String(f.cre || "")), n = /(\d\d)\/(\d{4})$/.exec(String(f.nd || "")); return m && n ? (+n[2] - m[2]) + (+n[1] - m[1]) / 12 : null; }, s: 1, l: "historial", p: function (v) { return es(v, 0) + " años"; } };
  M.ng = { v: function (f) { var a = (f.ann || []).filter(num); return a.length >= 3 ? a.filter(function (x) { return x < 0; }).length : null; }, s: -1, l: "años en negativo", p: function (v) { return String(v); } };
  // Peso de cada dato según el perfil
  var W = {
    "": { vol: 1, dd: 1, sh: 3, so: 1, y3: 2, y5: 1.5, po: 0.5 },
    "conservador-mas": { vol: 4, dd: 3, sh: 1.5, so: 0.5, y3: 1, po: 1 },
    "conservador": { vol: 3.5, dd: 2.5, sh: 2, so: 0.5, y3: 1, po: 1 },
    "moderado": { vol: 2.5, dd: 2, sh: 2, so: 0.5, y3: 1.5, y5: 1, po: 0.5 },
    "equilibrado": { vol: 1.5, dd: 1.5, sh: 2, so: 1, y3: 2.5, y5: 1.5 },
    "agresivo": { vol: 0.5, dd: 1, sh: 1.5, so: 0.5, y3: 3.5, y5: 2 },
    "agresivo-mas": { dd: 0.5, sh: 1, so: 0.5, y3: 4, y5: 2.5 }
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
    ["cal", "grado de inversión", /\b(grado de inversion|investment grade|(rating|calificacion) bbb|buena calidad crediticia|calidad crediticia)\b/, function (f) { return /^(AAA|AA|A|BBB)/.test(String(f.cal || "")); }, "rf"],
    ["cal", "rating AA o mejor", /\b(rating|calificacion|calidad) (aaa|aa)\b/, function (f) { return /^AA/.test(String(f.cal || "")); }, "rf"],
    ["cal", "rating A o mejor", /\b(rating|calificacion|calidad) a\b/, function (f) { return /^A/.test(String(f.cal || "")); }, "rf"],
    ["cal", "high yield", /\b(high yield|alto rendimiento|(rating|calificacion) bb?)\b/, function (f) { return /^(BB|B|CCC|CC|C)$/.test(String(f.cal || "")); }, "rf"],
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
  // Preferencias sin cifra: suman peso a un dato. Pueden llevar plazo («rentables a 5 años», «que menos cayeron en 2022»)
  var PREF = [
    ["vol", /\b(poca|baja|menos|menor|minima|poco|bajo) (volatilidad|volatiles?|riesgo)\b|\b(menos|poco) (volatil(es)?|arriesgad[oa]s?)\b|\b(tranquil[oa]s?|estables?|defensiv[oa]s?|conservador(es|as?)?|prudentes?|segur[oa]s?)\b|\b(sin|no quier[a-z]*|pocos|evitar) sustos\b|\bdormir tranquil[oa]s?\b/],
    ["dd", /\b(que )?(caigan?|caen|pierdan?|pierden|bajen?|sufran?) (muy )?(poco|menos)\b|\b(que )?menos (caen|cayeron|cayo|caido|perdieron|pierden|sufrieron|bajaron)\b|\b(pocas?|menos|menores|menor|pequenas|minimas?) (caidas?|perdidas?)\b|\b(aguant|resist|proteg|soport)[a-z]*( (bien|mejor))?( (las|en|a))?( (caidas|crisis|bajadas|bajista))?\b|\b(proteccion|crisis|preserv[a-z]*|no perder)\b/],
    ["so", /\b(buen|mejor|alto|mayor) sortino\b|\bsortino( alto| bueno)?\b/],
    ["sh", /\b(buen|mejor|alto|mayor|maximo) sharpe\b|\bsharpe( alto| bueno| mejor)?\b|\b(buenos? ratios?|mejores ratios|mejor relacion rentabilidad riesgo|rentabilidad riesgo|eficientes?|calidad)\b/],
    ["po", /\b(consistentes?|regular(es)?|constantes?|consistencia|regularidad)\b/],
    ["ret", /\b(mas|muy) rentables?\b|\brentables?\b|\b(alta|buena|mayor|mejor|maxima|mucha|mas) (rentabilidad|rendimiento|retorno)\b|\b(rentabilidad|rendimiento) (alta|buena|alto)\b|\b(que )?mas (han |ha )?(suben?|subido|subieron|subio|ganan?|ganado|ganaron|rinden?|rentan?)\b|\b(agresiv[oa]s?|ganador(es)?|potentes?|mucho potencial)\b/],
    ["co", /\bbarat[oa]s?\b|\b(bajo|poco|menor|menos|bajos|menores) cost[eo]s?\b|\b(cost[eo]s?|comision(es)?) (baj[oa]s?|reducid[oa]s?)\b|\b(baja|poca|menor|menos)s? comision(es)?\b/],
    ["al", /\b(alpha|alfa)\b|\bbat(en?|ido|ieron|an?)( (al|a su|su|el))? (indice|mercado|categoria)\b/],
    ["st", /\b(mejores|muchas|mas) estrellas\b|\bmorningstar\b|\bbien valorad[oa]s\b/],
    ["du", /\b(poca|baja|menos|menor) duracion\b|\bduracion (corta|baja)\b/],
    ["pe", /\b(per|valoracion(es)?) (baj[oa]s?|atractiv[oa]s?)\b|\b(bajo|menor) per\b/],
    ["au", /\b(mucho|gran|mayor|mas) patrimonio\b/], ["tp", /\b(muy |mas |bien )?diversificad[oa]s?\b|\bpoco concentrad[oa]s?\b/],
    ["hi", /\b(mucha|mas|larga|con) (historia|trayectoria)\b|\b(largo|mucho) historial\b|\bveteran[oa]s?\b/], ["y5", /\b(a )?(muy )?largo plazo\b/]
  ];
  // Datos que se pueden pedir con cifra o usar para ordenar
  var MET = [
    ["vol", "volatilidad|vol|riesgo"], ["dd", "drawdown|caidas?(?: maximas?)?|perdidas?(?: maximas?)?|caigan?|caen|cayeran?|cayeron|cayo|caido|pierdan?|pierden|perdieran?|perdieron|perdido|bajen|bajaron|bajaran"], ["sh", "sharpe"], ["so", "sortino"],
    ["co", "cost[eo]s?|comision(?:es)?|ter|gastos"], ["du", "duracion"], ["al", "alpha|alfa"], ["be", "beta"], ["pe", "per"], ["au", "patrimonio|activos"], ["po", "meses (?:en )?positivos?"], ["wo", "peor mes"], ["tp", "concentracion|top 10"], ["st", "estrellas"], ["hi", "historial?|historia|antiguedad|trayectoria"],
    ["ret", "rentabilidad(?:es)?|rendimientos?|retornos?|revalorizacion|rent|rentan?|rinden?|rindan|ganen|ganan|ganaran?|ganaron|ganado|suban?|suben|subieran?|subieron|subido"]
  ];
  var PT = "( p(?:ytd|m?\\d+|hist))?";
  function key(b, p) { // dato + plazo -> clave de M
    p = p ? String(p).trim().slice(1) : "";
    if (/^\d{4}$/.test(p)) return (b === "dd" || b === "ret") && M["a" + p] ? "a" + p : b === "ret" ? "y3" : b;
    if (b === "ret") return p === "ytd" ? "ytd" : p[0] === "m" && M[p] ? p : M["y" + p] ? "y" + p : "y3";
    if (b === "dd" && p === "hist") return "ddm";
    return p && p !== "3" && M[b + p] ? b + p : b;
  }
  var MAS = "(?:de )?(?:mas|mayor(?:es)?|superior(?:es)?|por encima|minim[oa]|al menos|como minimo|desde)(?: (?:de|del|al|a|un|una|el|que))*|>=?", MENOS = "(?:de )?(?:menos|menor(?:es)?|inferior(?:es)?|por debajo|maxim[oa]|hasta|como mucho|como maximo|no mas|no superior)(?: (?:de|del|al|a|un|una|el|que))*|<=?";
  var NU = "(\\d+(?:#\\d+)?)", FI = "(?: (?:que|sea|sean|este|esten|anual(?:es)?|anualizad[oa]s?|media|max|maxim[oa]s?|con|de|un|una|por|haya|hayan|han|ha|sido|dado|tenga|tengan|historic[oa]|acumulad[oa]))*?";
  var STOP = " a al algo algun alguna algunos ante anos ano aunque bien bueno buenos buena buenas busco buscar cada cartera carteras categoria categorias cliente clientes con como cual cuales dame de del desde donde dos el ella ellos en entre es esta este estos euros fondo fondos gestora gustaria ha hacer haya hay hoy invertir inversion la las le les lo los mas mejor mejores me mi mis mucho muchos muestrame muy necesito o para pero perfil plazo por porque puede puedo pueda que quiero renta fija variable se sea sean ser si sobre solo son su sus tambien te ten tenga tengan tengo tipo etf etfs ucits pro todo todos tres tu un una uno unos unas y ya largo ver ensename historico hayan dado den da hayan tenido tenga algo quisiera dime quiere quieren bonos bono rating haber fondos etfs mostrar lista listado tipo estilo quisiera encuentra encontrar selecciona elige recomienda recomiendame sugiere opciones opcion ideas bueno interesante interesantes invertir meter anadir actualmente ahora ultimo ultimos anual anuales aproximadamente etc ademas pero tampoco posible posibles mayor menor alto alta bajo baja nada historico plazo sector sectores region zona pais paises compania companias empresa empresas mercado mercados inversion exposicion expuestos centrados enfocados ".split(" ");
  function parse(txt, t, list, all) {
    var etf = t === "ucits" || t === "usa", L = (etf ? TE : []).concat(T).filter(function (x) { return !x[4] || x[4] === (etf ? "rv" : t) || (etf && x[4] === "etf"); });
    var q = " " + norm(txt).replace(/(\d)[.,](\d{3})(?!\d)/g, "$1$2").replace(/(\d)[.,](\d)/g, "$1#$2").replace(/%|€/g, " ").replace(/\bpor ciento\b/g, " ").replace(/s&p/g, "sp").replace(/[^a-z0-9#<>=&+]+/g, " ") + " ";
    var R = { inc: {}, exc: [], min: [], pref: {}, ok: [], no: [], sector: false, ord: null, top: 0, cat: 0, like: null, better: false, ask: [] };
    function eat(re, fn) { var m = re.exec(q); if (!m) return false; q = q.slice(0, m.index) + " | " + q.slice(m.index + m[0].length); fn(m); return true; }
    function ask(k) { if (R.ask.indexOf(k) === -1) R.ask.push(k); }
    function add(k, dir, x) { if (!num(x)) return; R.min.push([k, dir, x]); ask(k); R.ok.push(M[k].l + (dir > 0 ? " desde " : " hasta ") + M[k].p(x)); }
    function val(s) { return parseFloat(String(s).replace("#", ".")); }
    function cond(b, p, dir, x) { // las caídas se escriben en positivo: «caída menor del 10 %»
      var k = key(b, p); if (b === "dd" || b === "wo") add(k, -dir, -Math.abs(x)); else add(k, dir, x);
    }
    // «para un perfil conservador»: el perfil se escribe en la frase
    eat(/\b(?:(?:para|de|un|una|mi|el) )*(?:perfil|cliente|cartera)(?: (?:es|muy|de|inversor|perfil))* (conservador|moderad|equilibrad|agresiv)(?:[oa]|es|as)?( ?\+| mas)?(?= )/, function (m) {
      var b = { conservador: "conservador", moderad: "moderado", equilibrad: "equilibrado", agresiv: "agresivo" }[m[1]]; R.prof = m[2] && /conservador|agresivo/.test(b) ? b + "-mas" : b; R.ok.push("perfil " + b);
    });
    // parecidos a un fondo concreto (de cualquier lista)
    var lk = /\b(parecid[oa]s?|similar(?:es)?|equivalentes?|alternativas?|sustitut[oa]s?|sustituir|cambiar|reemplazar|en lugar|en vez|como|mejor(?:es)? que|mejorar?)(?: (?:a|al|de|del|el|la|lo|que))* /.exec(q);
    if (lk) {
      var rest = q.slice(lk.index + lk[0].length), hit = find(rest, all || list);
      if (hit) { R.like = hit.f; R.better = /mejor/.test(lk[1]); q = q.slice(0, lk.index) + " | " + hit.rest; R.ok.push((R.better ? "mejores que " : "parecidos a ") + hit.f.n); }
    }
    // números en letra y plazos -> p1, p3, p5, p10, pm6, pytd, p2022
    var LET = { un: 1, una: 1, dos: 2, tres: 3, cuatro: 4, cinco: 5, seis: 6, siete: 7, ocho: 8, diez: 10, doce: 12, quince: 15, veinte: 20 };
    q = q.replace(/\b(dos|tres|cuatro|cinco|seis|siete|ocho|diez|doce|quince|veinte)\b/g, function (w) { return LET[w]; });
    eat(new RegExp("(" + MAS + "|" + MENOS + ") " + NU + " anos(?: de)? (?:historial?|historia|antiguedad|vida|trayectoria)\\b"), function (m) { add("hi", new RegExp("^(" + MAS + ")$").test(m[1]) ? 1 : -1, val(m[2])); });
    q = q.replace(/(duracion[^|]{0,30}?\d) anos?\b/g, "$1").replace(/((?:historial?|antiguedad)[^|]{0,30}?\d) anos?\b/g, "$1");
    q = q.replace(/\b(?:(?:a|en|de|durante|los|las|el|ultim[oa]s?) )*(1|2|3|5|10|un) anos?\b/g, function (_, n) { return "p" + (n === "un" ? 1 : n === "2" ? 3 : n); })
      .replace(/\b(?:(?:a|en|de|durante|los|el|ultimos?) )*(1|3|6|un) mes(es)?\b/g, function (_, n) { return "pm" + (n === "un" ? 1 : n); })
      .replace(/\bultimo ano\b/g, "p1").replace(/\bultimo mes\b/g, "pm1").replace(/\b(ytd|(en )?este ano|en lo que va de ano|en el ano|ano en curso)\b/g, "pytd")
      .replace(/\b(?:(?:en|de|del|durante|el|ano) )*(20[12]\d)\b/g, "p$1").replace(/\b(historic[oa]s?|desde (el )?inicio)\b/g, function (w) { return /caida|drawdown|perdida/.test(q) ? "phist" : w; });
    // años o plazos en positivo
    eat(/\b(nunca|ningun ano)( (han?|hayan?))? (perdid[oa]|caido|negativ[oa]s?|en negativo)\b|\bsin (ningun )?anos? (en )?negativos?\b|\btodos los anos (en )?positivos?\b/, function () { add("ng", -1, 0); });
    while (eat(/\b(?:(?:que|en|no|hayan|acabaron|fueron|con|rentabilidad) )*(?:positiv[oa]s?|no (?:perdieron|perdieran|cayeron|cayeran|bajaron)|ganaron|ganaran|subieron|subieran)(?: dinero)? (p(?:ytd|m?\d+))\b/, function (m) { var k = key("ret", " " + m[1]); add(k, 1, 0.01); })) { while (eat(/\|\s+(?:y|e|ni) (?:en )?(p\d{4})(?= )/, function (m) { add(key("ret", " " + m[1]), 1, 0.01); })) { /* más años */ } }
    // cifras
    MET.forEach(function (n) {
      var w = "(?:" + n[1] + ")", go = true, mul = function (m) { return n[0] === "au" && /(mil millones|bn|billones)/.test(m[0]) ? 1000 : 1; }, un = n[0] === "au" ? "(?: (?:de )?(?:mil millones|millones|bn|m))?" : "";
      for (var g = 0; go && g < 4; g++) {
        go = eat(new RegExp("\\b" + w + PT + FI + PT + " entre (?:el |un )?" + NU + "(?: y| a)(?: el| un)? " + NU + un + PT), function (m) {
          var p = m[1] || m[2] || m[5], a = val(m[3]), b = val(m[4]); cond(n[0], p, 1, Math.min(a, b) * mul(m)); cond(n[0], p, -1, Math.max(a, b) * mul(m)); });
        [[1, MAS], [-1, MENOS]].forEach(function (d) {
          go = eat(new RegExp("\\b" + w + PT + FI + PT + " (?:" + d[1] + ") ?" + NU + un + PT + "(?= )"), function (m) { cond(n[0], m[1] || m[2] || m[4], d[0], val(m[3]) * mul(m)); }) || go;
          go = eat(new RegExp("(?:^| )(?:" + d[1] + ") ?" + NU + un + "(?: de)?(?: la| el)? " + w + PT + "(?= )"), function (m) { cond(n[0], m[2], d[0], val(m[1]) * mul(m)); }) || go;
        });
      }
    });
    eat(/\b(\d) ?(o mas )?estrellas( o mas)?\b/, function (m) { add("st", 1, +m[1]); });
    [[1, MAS], [-1, MENOS]].forEach(function (d) { eat(new RegExp("(?:^| )(?:" + d[1] + ") ?" + NU + "(?: anual| anualizado)? (p(?:ytd|m?\\d+))\\b"), function (m) { cond("ret", " " + m[2], d[0], val(m[1])); }); });
    // orden y número de resultados
    eat(new RegExp("\\b(?:ordena(?:dos?|das?|r|me|los)?|clasifica(?:dos|r)?|ranking|segun)(?: (?:por|de|segun|el|la|los|mejor|mayor|menor|mas))* (" + MET.map(function (n) { return n[1]; }).join("|") + ")" + PT + "(?= )"), function (m) {
      MET.some(function (n) { if (!new RegExp("^(?:" + n[1] + ")$").test(m[1])) return false; R.ord = key(n[0], m[2]); ask(R.ord); R.ok.push("ordenados por " + M[R.ord].l); return true; }); });
    eat(/\b(?:(?:el|los|la|las|solo) )*(?:(\d+|un|uno|una) )?(?:(?:mejor(?:es)?|fondos?|etfs?) )*(?:de|por|en) cada (?:categoria|sector|tipo)\b|\b(?:(\d+|uno?) )?por categoria\b|\bsin repetir categorias?\b/, function (m) { R.cat = parseInt(m[1] || m[2], 10) || 1; R.ok.push(R.cat + " por categoría"); });
    eat(/\btop (\d+)\b|\b(?:mejores|primeros) (\d+)\b|\b(\d+) (?:(?:fondos|etfs?) )?(?:mejores|primeros|mas)\b|\b(?:los|las) (\d+)(?= )|\b(?:dame|dime|solo|quiero|elige|busca|busco|muestrame) (\d+)(?= (?:fondos?|etfs?)?)/, function (m) { R.top = +(m[1] || m[2] || m[3] || m[4] || m[5]); if (R.top) R.ok.push("los " + R.top + " primeros"); });
    PREF.forEach(function (p) { while (eat(new RegExp("(?:" + p[1].source + ")(?: en)?( p(?:ytd|m?\\d+|hist)(?= ))?"), function (m) { var k = key(p[0], m[m.length - 1]); if (!R.pref[k]) R.ok.push(M[k].l); R.pref[k] = 1; ask(k); if (/\b(mas|menos|mayor|menor|mejor|maxim[oa]|minim[oa])\b/.test(m[0]) && p[0] !== "hi") R.sup = k; })) { /* sigue */ } });
    eat(/\bmejor(?:es)?(?: (?:fondos?|etfs?))?( p(?:ytd|m?\d+))\b/, function (m) { var k = key("ret", m[1]); R.pref[k] = 1; ask(k); });
    if (R.sup && !R.ord && !R.like && Object.keys(R.pref).length === 1) R.ord = R.sup; // «los que más…», «menor…»: manda ese dato
    if (!R.top && !R.cat) eat(/\b(?:el|cual es el) mejor(?: (?:fondo|etf))?\b/, function () { R.top = 1; });
    eat(/ (p(?:ytd|m?\d+))(?= )/, function (m) { // plazo suelto: se aplica a la rentabilidad o al dato pedido
      var ks = Object.keys(R.pref), b = ks.filter(function (k) { return /^(vol|dd|sh)$/.test(k); })[0];
      if (b && key(b, " " + m[1]) !== b) { var k = key(b, " " + m[1]); delete R.pref[b]; R.pref[k] = 1; if (R.ord === b) R.ord = k; R.ask = R.ask.map(function (x) { return x === b ? k : x; }); }
      else if (!ks.length && !R.min.length) { var r = key("ret", " " + m[1]); R.pref[r] = 1; ask(r); }
    });
    q = q.replace(/ p(ytd|m?\d+|hist)(?= )/g, " ");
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
    L.forEach(function (x) {
      while (eat(x[2], function () { if (!(R.inc[x[0]] || []).some(function (y) { return y === x; })) { (R.inc[x[0]] = R.inc[x[0]] || []).push(x); R.ok.push(x[1]); if (x[0] === "sector") R.sector = true; } })) { /* sigue */ }
    });
    var sinf = /\bsin\b/; if (sinf.test(q)) q = q.replace(/\bsin (?=\|)/g, " ");
    R.no = q.split(/[ |]+/).filter(function (w) { return w && w.length > 2 && STOP.indexOf(w) === -1 && !/^[#<>=\d]+$/.test(w); }).filter(function (w, i, a) { return a.indexOf(w) === i; });
    return R;
  }
  // Palabras de un fondo para reconocerlo por su nombre
  var COM = /^(ucits|etf|fund|funds|fi|eur|usd|acc|dist|class|clase|inc|the|lux|sicav|de|del|la|el|y|a|b|c|d|e|r)$/;
  function toks(s) { return norm(s).replace(/s&p/g, "sp").replace(/[^a-z0-9&]+/g, " ").split(" ").filter(function (w) { return w && !COM.test(w); }); }
  function find(rest, all) {
    var ws = rest.split("|")[0].trim().split(/\s+/).slice(0, 9), DF = {}, best = null;
    if (ws[0] === "nasdaq" && (!ws[1] || ws[1] === "100" || ws[1] === "con")) ws.splice(0, 1, "invesco", "qqq");
    var T0 = all.map(function (f) { var o = {}; toks((f.full || "") + " " + f.n + " " + f.g).forEach(function (w) { o[w] = 1; }); Object.keys(o).forEach(function (w) { DF[w] = (DF[w] || 0) + 1; }); return o; });
    all.forEach(function (f, i) {
      if (ws[0] && norm(f.id) === ws[0]) { best = { f: f, s: 99, last: 1 }; return; }
      var s = 0, last = 0, miss = 0;
      for (var k = 0; k < ws.length && miss < 2; k++) { if (COM.test(ws[k])) continue; if (T0[i][ws[k]]) { s += Math.log(1 + all.length / DF[ws[k]]); last = k + 1; miss = 0; } else miss++; }
      s -= 0.02 * Object.keys(T0[i]).length;
      if (last && (!best || s > best.s)) best = { f: f, s: s, last: last };
    });
    while (best && /^(ucits|etf|fund|funds|fi|eur|usd|acc|dist|class|clase|r|a|b)$/.test(ws[best.last] || "")) best.last++;
    return best && best.s > 3 ? { f: best.f, rest: " " + ws.slice(best.last).join(" ") + " " + (rest.indexOf("|") === -1 ? rest.trim().split(/\s+/).slice(9).join(" ") : rest.slice(rest.indexOf("|"))) + " " } : null;
  }
  // Erratas: una letra cambiada, de más o de menos (dos en palabras largas)
  function lev(a, b) {
    if (Math.abs(a.length - b.length) > 2) return 9;
    var d = [], i, j; for (i = 0; i <= a.length; i++) { d[i] = [i]; for (j = 1; j <= b.length; j++) d[i][j] = i ? 0 : j; }
    for (i = 1; i <= a.length; i++) for (j = 1; j <= b.length; j++) {
      d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) d[i][j] = Math.min(d[i][j], d[i - 2][j - 2] + 1);
    }
    return d[a.length][b.length];
  }
  var VOC = ("tecnologia tecnologicos emergentes volatilidad volatiles rentabilidad rentables sharpe sortino dividendo dividendos europa europeos global globales mundial estados unidos americanos japon asia sectorial sectoriales tematicos infraestructuras " +
    "semiconductores ciberseguridad inteligencia artificial salud biotecnologia inmobiliario financieros finanzas bancos seguros energia limpia renovables uranio nuclear industriales defensa recursos naturales materias primas consumo defensivo comunicaciones " +
    "monetarios corporativos flexibles duracion mixtos corto plazo patrimonio comision coste baratos estrellas crecimiento value momentum pequenas grandes companias conservadores defensivos agresivos diversificados consistentes caidas perdidas parecidos similares " +
    "alternativa mejores ordenados categoria historial positivos indexados alemania espana francia italia suiza china india corea taiwan brasil mexico australia canada latinoamerica robotica software espacio agricultura baterias cobre plata menor mayor menos").split(" ");
  function fix(txt, no, all) {
    var G = {}; all.forEach(function (f) { toks(f.g).forEach(function (w) { if (w.length > 4) G[w] = 1; }); });
    var V = VOC.concat(Object.keys(G)), out = norm(txt), ch = false;
    no.forEach(function (w) {
      if (w.length < 5) return; var b = null, bd = w.length >= 9 ? 3 : 2;
      V.forEach(function (v) { if (v[0] !== w[0] && v[1] !== w[1]) return; var d = lev(w, v); if (d < bd) { bd = d; b = v; } });
      if (b) { out = out.replace(new RegExp("\\b" + w + "\\b", "g"), b); ch = true; }
    });
    return ch ? out : null;
  }
  // Parecido entre dos fondos, de 0 a 1: categoría, región y sector, comportamiento año a año y volatilidad
  function sim(a, b) {
    function ws(f) { var o = {}; K(f).replace(/[^a-z]+/g, " ").split(" ").forEach(function (w) { if (w.length > 2 && !/^(cap|large|blend|equity|cubierto|eur|usd)$/.test(w)) o[w] = 1; }); return o; }
    var A = ws(a), B = ws(b), n = 0, u = {}; Object.keys(A).forEach(function (w) { u[w] = 1; if (B[w]) n++; }); Object.keys(B).forEach(function (w) { u[w] = 1; });
    var c = a.c === b.c ? 1 : n / Math.max(1, Object.keys(u).length);
    function top(x, y) { return x && y ? (x[0] === y[0] ? 1 - Math.min(1, Math.abs(x[1] - y[1]) / 60) : 0) : !x && !y ? 1 : 0; }
    var d = 0, k = 0, yr = Math.min(y0(a), y0(b)); for (var i = 0; i < 6; i++) { var p = at(a.ann, y0(a) - yr + i), q = at(b.ann, y0(b) - yr + i); if (p !== null && q !== null) { d += Math.abs(p - q); k++; } }
    var va = M.vol.v(a), vb = M.vol.v(b), mx = a.mix && b.mix ? 1 - Math.min(1, Math.abs((a.mix[0] || 0) - (b.mix[0] || 0)) / 50) : 0.5;
    return (0.45 * c + 0.14 * top(a.reg, b.reg) + 0.09 * top(a.sec, b.sec) + 0.2 * (k >= 2 ? Math.max(0, 1 - d / k / 15) : 0.3) + 0.12 * (va !== null && vb !== null ? Math.max(0, 1 - Math.abs(va - vb) / 10) : 0.3)) * (0.4 + 0.6 * mx);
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
  function run(list, t, p, txt, all) {
    all = all && all.length ? all : list;
    var Q = parse(txt, t, list, all), w = {}, no = Q.no;
    if (no.length) { var tx2 = fix(txt, no, all); if (tx2) { var Q2 = parse(tx2, t, list, all); if (Q2.no.length < no.length) Q = Q2; } }
    p = Q.prof || p;
    var base = W[p] || W[""]; Object.keys(base).forEach(function (k) { w[k] = base[k]; });
    Object.keys(Q.pref).forEach(function (k) { w[k] = (w[k] || 0) + 5; });
    if (Q.ord) w[Q.ord] = w[Q.ord] || 1;
    var etf = t === "ucits" || t === "usa", idxAsk = etf || (Q.inc.otro || []).length > 0 || (Q.inc.g || []).length > 0 || !!(Q.like && Q.like.idx);
    // percentil de cada dato entre todos los de la lista y entre los de su categoría
    var P = {}, PC = {}, CN = {};
    list.forEach(function (f) { CN[f.c] = (CN[f.c] || 0) + 1; });
    Object.keys(w).forEach(function (k) { P[k] = []; PC[k] = {}; list.forEach(function (f) { var v = M[k].v(f); if (v === null) return; P[k].push(v); (PC[k][f.c] = PC[k][f.c] || []).push(v); }); });
    function pct(a, v, s) { var lo = 0, eq = 0; a.forEach(function (x) { if (x < v) lo++; else if (x === v) eq++; }); var r = (lo + eq / 2) / a.length; return s > 0 ? r : 1 - r; }
    function pc(k, f, v) { var g = pct(P[k], v, M[k].s), c = PC[k][f.c]; return c && c.length >= 4 ? 0.75 * g + 0.25 * pct(c, v, M[k].s) : g; }
    function tx(k, v, f) { if (k === "ng") { var na = (f.ann || []).filter(num).length; return v === 0 ? "ningún año negativo de " + na : v + " de " + na + " años en negativo"; } return (/^(y|m\d|ytd|a2)/.test(k) ? M[k].l.replace("rentabilidad", "rent.") : M[k].l.replace(" a 3 años", "")) + " " + M[k].p(v); }
    function calif(f) { // nota del fondo para el perfil, sin mirar condiciones
      var s = style(f, t, p, Q), sw = 0, tot = 0, sum = 0, pr = []; if (s === null) return null;
      Object.keys(w).forEach(function (k) { tot += w[k]; var v = M[k].v(f); if (v === null || !P[k].length) return; var x = pc(k, f, v); sw += w[k]; sum += w[k] * x; pr.push([k, x, v, w[k]]); });
      var cob = tot ? sw / tot : 0, sc = (sw ? 100 * sum / sw : 0) * (0.6 + 0.4 * cob); // con poco historial la nota baja
      return { sc: s > 0 ? sc + (100 - sc) * s / 40 : Math.max(0, sc + s), pr: pr, cob: cob };
    }
    function fila(f, c, falla) {
      var pros = [], usado = {};
      Q.ask.forEach(function (k) { if (k === "co" || usado[k] || pros.length >= 3) return; var v = M[k].v(f); usado[k] = 1; if (v !== null && !(falla || []).some(function (x) { return x[0] === k; })) pros.push(tx(k, v, f)); });
      var hay = pros.length;
      c.pr.filter(function (a) { return a[0] !== "co" && !usado[a[0]] && a[1] >= 0.65 && !(a[0] === "so" && !Q.pref.so); }).sort(function (a, b) { return b[1] * b[3] - a[1] * a[3]; }).slice(0, Math.max(hay ? 1 : 2, 2 - hay)).forEach(function (a) { if (pros.length < 3) pros.push(tx(a[0], a[2])); });
      // puesto por Sharpe dentro de su categoría
      var sh = M.sh.v(f), gr = sh === null ? [] : list.filter(function (x) { return x.c === f.c && M.sh.v(x) !== null; }), pu = gr.filter(function (x) { return M.sh.v(x) > sh; }).length + 1;
      if (gr.length >= 3 && pu <= Math.max(1, Math.floor(gr.length / 3)) && pros.length < 3) pros.push(pu + ".º de " + gr.length + " en su categoría por Sharpe");
      var con = c.pr.filter(function (a) { return a[0] !== "co" && a[0] !== "so" && !usado[a[0]] && a[1] <= 0.3 && a[3] >= 0.5; }).sort(function (a, b) { return (1 - b[1]) * b[3] - (1 - a[1]) * a[3]; }).slice(0, 1).map(function (a) { return tx(a[0], a[2]); });
      if (falla && falla.length) con = falla.map(function (x) { return typeof x[2] === "string" ? x[2] : (M[x[0]].v(f) === null ? "sin dato de " + M[x[0]].l : tx(x[0], M[x[0]].v(f), f)); });
      else if (M.vol.v(f) === null) con = ["menos de 3 años de historial"];
      return { f: f, sc: Math.max(0, Math.min(100, Math.round(c.sc))), x: c.sc, sim: c.sim, pros: Q.like && f.c === Q.like.c ? ["misma categoría"].concat(pros) : pros, contra: con, falla: !!(falla && falla.length) };
    }
    function grupos(f) { var b = []; Object.keys(Q.inc).forEach(function (d) { if (!Q.inc[d].some(function (x) { return x[3](f); })) b.push(Q.inc[d].map(function (x) { return x[1]; }).join(" o ")); }); return b; }
    function cifras(f) { return Q.min.filter(function (q) { var v = M[q[0]].v(f); return v === null || (q[1] > 0 ? v < q[2] - 1e-9 : v > q[2] + 1e-9); }); }
    var ref = Q.like ? calif(Q.like) : null, out = [], cerca = [];
    list.forEach(function (f) {
      if (Q.like && f.id === Q.like.id) return;
      if (Q.exc.some(function (x) { return x[3](f); })) return;
      var c = calif(f); if (!c) return;
      var g = grupos(f), n = cifras(f), ix = f.idx && !idxAsk;
      if (Q.like) {
        var s = sim(f, Q.like); if (Q.better && ref && c.sc <= ref.sc) return;
        // «con menos volatilidad», «más rentable»: se entiende respecto al fondo de partida
        if (Object.keys(Q.pref).some(function (k) { var v = M[k].v(f), u = M[k].v(Q.like); return u !== null && (v === null || (M[k].s > 0 ? v <= u : v >= u)); })) return;
        c.sc = Q.better ? 45 * s + 0.55 * c.sc : 80 * s + 0.2 * c.sc; c.sim = s;
      }
      if (!g.length && !n.length && !ix) { out.push(fila(f, c)); return; }
      if (ix && (g.length || n.length)) return;
      // distancia a lo pedido, para cuando no hay ninguno que lo cumpla todo
      var dist = g.length * 1.5 + n.reduce(function (a, q) { var v = M[q[0]].v(f); if (v === null) return a + 2; var r = list.map(M[q[0]].v).filter(num), e = Math.max.apply(null, r) - Math.min.apply(null, r) || 1; return a + 0.2 + 3 * Math.abs(v - q[2]) / e; }, 0);
      cerca.push([dist, fila(f, c, g.map(function (x) { return ["vol", 0, "no es " + x]; }).map(function (x) { return [null, 0, x[2]]; }).concat(n))]);
    });
    var ord = Q.ord;
    function cmp(a, b) { if (ord) { var x = M[ord].v(a.f), y = M[ord].v(b.f); if (x === null || y === null) return (x === null) - (y === null); if (x !== y) return M[ord].s > 0 ? y - x : x - y; } return b.x - a.x; }
    out.sort(cmp);
    var aprox = false;
    if (Q.like && out.length) {
      var sm = out.map(function (r) { return r.sim; }), mx = Math.max.apply(null, sm);
      if (mx < 0.35) out = [];
      else if (mx < 0.5) { aprox = true; out = out.sort(function (a, b) { return b.sim - a.sim; }).slice(0, 5); } else out = out.filter(function (r) { return r.sim >= Math.max(0.5, mx - 0.35); });
    }
    if (!out.length && cerca.length && (Object.keys(Q.inc).length + Q.min.length > 1 || Q.min.length)) {
      cerca.sort(function (a, b) { return a[0] - b[0] || b[1].x - a[1].x; }); var d0 = cerca[0][0];
      var tot = Object.keys(Q.inc).length * 1.5;
      if (d0 < Math.max(1.6, tot)) { aprox = true; out = cerca.filter(function (x) { return x[0] <= d0 + 0.5; }).slice(0, 5).map(function (x) { return x[1]; }); }
    }
    if (Q.cat) { var nc = {}; out = out.filter(function (r) { nc[r.f.c] = (nc[r.f.c] || 0) + 1; return nc[r.f.c] <= Q.cat; }); }
    if (Q.top) out = out.slice(0, Q.top);
    return { rows: out, ok: Q.ok, no: Q.no, aprox: aprox, like: Q.like };
  }
  window.FILTRO = { run: run };
})();
