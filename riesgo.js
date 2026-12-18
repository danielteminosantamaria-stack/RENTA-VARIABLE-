/* Apartado "Riesgo": explicación visual para clientes. Gráficos propios, basados en Howard Marks (Oaktree), "How to Think About Risk", octubre 2024 */
(function () {
  "use strict";
  // S&P 500 (indice SPX, cierre diario): [dias desde el inicio de la ventana, cierre]. Fuente: datos de mercado de IBKR
  var EXD = {
    bear: [[0,4546],[3,4583],[4,4525],[5,4481],[6,4500],[7,4488],[10,4413],[11,4397],[12,4447],[13,4393],[17,4392],[18,4462],[19,4459],[20,4394],[21,4272],[24,4296],[25,4175],[26,4184],[27,4288],[28,4132],[31,4155],[32,4175],[33,4300],[34,4147],[35,4123],[38,3991],[39,4001],[40,3935],[41,3930],[42,4024],[45,4008],[46,4089],[47,3924],[48,3901],[49,3901],[52,3974],[53,3941],[54,3979],[55,4058],[56,4158],[60,4132],[61,4101],[62,4177],[63,4109],[66,4121],[67,4161],[68,4116],[69,4018],[70,3901],[73,3750],[74,3735],[75,3790],[76,3667],[77,3675],[81,3765],[82,3760],[83,3796],[84,3912],[87,3900],[88,3822],[89,3819],[90,3785],[91,3825],[95,3831],[96,3845],[97,3903],[98,3899],[101,3854],[102,3819],[103,3802],[104,3790],[105,3863],[108,3831],[109,3937],[110,3960],[111,3999],[112,3962],[115,3967],[116,3921],[117,4024],[118,4072],[119,4130],[122,4119],[123,4091],[124,4155],[125,4152],[126,4145],[129,4140],[130,4122],[131,4210],[132,4207],[133,4280],[136,4297],[137,4305],[138,4274],[139,4284],[140,4228],[143,4138],[144,4129],[145,4141],[146,4199],[147,4058],[150,4031],[151,3986],[152,3955],[153,3967],[154,3924],[158,3908],[159,3980],[160,4006],[161,4067],[164,4110],[165,3933],[166,3946],[167,3901],[168,3873],[171,3900],[172,3856],[173,3790],[174,3758],[175,3693],[178,3655],[179,3647],[180,3719],[181,3640],[182,3586],[185,3678],[186,3791],[187,3783],[188,3745],[189,3640],[192,3612],[193,3589],[194,3577],[195,3670],[196,3583],[199,3678],[200,3720],[201,3695],[202,3666],[203,3753],[206,3797],[207,3859],[208,3831],[209,3807],[210,3901],[213,3872],[214,3856],[215,3760],[216,3720],[217,3771],[220,3807],[221,3828],[222,3749],[223,3956],[224,3993],[227,3957],[228,3992],[229,3959],[230,3947],[231,3965],[234,3950],[235,4004],[236,4027],[238,4026],[241,3964],[242,3958],[243,4080],[244,4077],[245,4072],[248,3999],[249,3941],[250,3934],[251,3964],[252,3934],[255,3991],[256,4020],[257,3995],[258,3896],[259,3852],[262,3818],[263,3822],[264,3878],[265,3822],[266,3845],[270,3829],[271,3783],[272,3849],[273,3840],[277,3824],[278,3853],[279,3808],[280,3895],[283,3892],[284,3919],[285,3970],[286,3983],[287,3999],[291,3991],[292,3929],[293,3899],[294,3973],[297,4020],[298,4017],[299,4016],[300,4060],[301,4071],[304,4018],[305,4077],[306,4119],[307,4180],[308,4136],[311,4111],[312,4164],[313,4118],[314,4082],[315,4090],[318,4137],[319,4136],[320,4148],[321,4090],[322,4079],[326,3997],[327,3991],[328,4012],[329,3970],[332,3982],[333,3970],[334,3951],[335,3981],[336,4046],[339,4048],[340,3986],[341,3992],[342,3918],[343,3862],[346,3856],[347,3919],[348,3892],[349,3960],[350,3917],[353,3952],[354,4003],[355,3937],[356,3949],[357,3971],[360,3978],[361,3971],[362,4028],[363,4051],[364,4109],[367,4125],[368,4101],[369,4090],[370,4105],[374,4109],[375,4109],[376,4092],[377,4146],[378,4138],[381,4151],[382,4155],[383,4155],[384,4130],[385,4134],[388,4137],[389,4072],[390,4056],[391,4135],[392,4169],[395,4168],[396,4120],[397,4091],[398,4061],[399,4136],[402,4138],[403,4119],[404,4138],[405,4131],[406,4124],[409,4136],[410,4110],[411,4159],[412,4198],[413,4192],[416,4193],[417,4146],[418,4115],[419,4151],[420,4205],[424,4206],[425,4180],[426,4221],[427,4282],[430,4274],[431,4284],[432,4268],[433,4294],[434,4299],[437,4339],[438,4369],[439,4373],[440,4426],[441,4410],[445,4389],[446,4366],[447,4382],[448,4348],[451,4329],[452,4378],[453,4377],[454,4396],[455,4450],[458,4456],[460,4447],[461,4412],[462,4399],[465,4410],[466,4439],[467,4472],[468,4510],[469,4505],[472,4523],[473,4555],[474,4566],[475,4535],[476,4536],[479,4555],[480,4567],[481,4567],[482,4537],[483,4582],[486,4589],[487,4577],[488,4513],[489,4502],[490,4478],[493,4518],[494,4499],[495,4468],[496,4469],[497,4464],[500,4490],[501,4438],[502,4404],[503,4370],[504,4370],[507,4400],[508,4388],[509,4436],[510,4376],[511,4406],[514,4433],[515,4498],[516,4515],[517,4508],[518,4516],[522,4497],[523,4465],[524,4451],[525,4457],[528,4487],[529,4462],[530,4467],[531,4505],[532,4450],[535,4454],[536,4444],[537,4402],[538,4330],[539,4320],[542,4337],[543,4274],[544,4275],[545,4300],[546,4288],[549,4288],[550,4229],[551,4264],[552,4258],[553,4308],[556,4336],[557,4358],[558,4377],[559,4350],[560,4328],[563,4374],[564,4373],[565,4315],[566,4278],[567,4224],[570,4217],[571,4248],[572,4187],[573,4137],[574,4117],[577,4167],[578,4194],[579,4238],[580,4318],[581,4358],[584,4366],[585,4378],[586,4383],[587,4347],[588,4415],[591,4412],[592,4496],[593,4503],[594,4508],[595,4514],[598,4547],[599,4538],[600,4557],[602,4559],[605,4550],[606,4555],[607,4551],[608,4568],[609,4595],[612,4570],[613,4567],[614,4549],[615,4586],[616,4604],[619,4622],[620,4644],[621,4707],[622,4720],[623,4719],[626,4741],[627,4768],[628,4698],[629,4747],[630,4755],[634,4775],[635,4782],[636,4783],[637,4770]],
    svb: [[2,3824],[3,3853],[4,3808],[5,3895],[8,3892],[9,3919],[10,3970],[11,3983],[12,3999],[16,3991],[17,3929],[18,3899],[19,3973],[22,4020],[23,4017],[24,4016],[25,4060],[26,4071],[29,4018],[30,4077],[31,4119],[32,4180],[33,4136],[36,4111],[37,4164],[38,4118],[39,4082],[40,4090],[43,4137],[44,4136],[45,4148],[46,4090],[47,4079],[51,3997],[52,3991],[53,4012],[54,3970],[57,3982],[58,3970],[59,3951],[60,3981],[61,4046],[64,4048],[65,3986],[66,3992],[67,3918],[68,3862],[71,3856],[72,3919],[73,3892],[74,3960],[75,3917],[78,3952],[79,4003],[80,3937],[81,3949],[82,3971],[85,3978],[86,3971],[87,4028],[88,4051],[89,4109],[92,4125],[93,4101],[94,4090],[95,4105],[99,4109],[100,4109],[101,4092],[102,4146],[103,4138],[106,4151],[107,4155],[108,4155],[109,4130],[110,4134],[113,4137],[114,4072],[115,4056],[116,4135],[117,4169],[120,4168],[121,4120],[122,4091],[123,4061],[124,4136],[127,4138],[128,4119],[129,4138],[130,4131],[131,4124],[134,4136],[135,4110],[136,4159],[137,4198],[138,4192],[141,4193],[142,4146],[143,4115],[144,4151],[145,4205],[149,4206],[150,4180],[151,4221],[152,4282],[155,4274],[156,4284],[157,4268],[158,4294],[159,4299],[162,4339],[163,4369],[164,4373],[165,4426],[166,4410],[170,4389],[171,4366],[172,4382],[173,4348],[176,4329],[177,4378],[178,4377],[179,4396],[180,4450],[183,4456],[185,4447],[186,4412],[187,4399],[190,4410],[191,4439],[192,4472],[193,4510],[194,4505],[197,4523],[198,4555],[199,4566],[200,4535],[201,4536],[204,4555],[205,4567],[206,4567],[207,4537],[208,4582],[211,4589],[212,4577],[213,4513],[214,4502],[215,4478],[218,4518],[219,4499],[220,4468],[221,4469],[222,4464],[225,4490],[226,4438],[227,4404],[228,4370],[229,4370],[232,4400],[233,4388],[234,4436],[235,4376],[236,4406],[239,4433],[240,4498],[241,4515],[242,4508],[243,4516],[247,4497],[248,4465],[249,4451],[250,4457],[253,4487],[254,4462],[255,4467],[256,4505],[257,4450],[260,4454],[261,4444],[262,4402],[263,4330],[264,4320],[267,4337],[268,4274],[269,4275],[270,4300],[271,4288],[274,4288],[275,4229],[276,4264],[277,4258],[278,4308],[281,4336],[282,4358],[283,4377],[284,4350],[285,4328],[288,4374],[289,4373],[290,4315],[291,4278],[292,4224],[295,4217],[296,4248],[297,4187],[298,4137],[299,4117],[302,4167],[303,4194],[304,4238],[305,4318],[306,4358],[309,4366],[310,4378],[311,4383],[312,4347],[313,4415],[316,4412],[317,4496],[318,4503],[319,4508],[320,4514],[323,4547],[324,4538],[325,4557],[327,4559],[330,4550],[331,4555],[332,4551],[333,4568],[334,4595],[337,4570],[338,4567],[339,4549],[340,4586],[341,4604],[344,4622],[345,4644],[346,4707],[347,4720],[348,4719],[351,4741],[352,4768],[353,4698],[354,4747],[355,4755],[359,4775],[360,4782],[361,4783],[362,4770]],
    aran: [[1,5869],[2,5942],[5,5975],[6,5909],[7,5918],[9,5827],[12,5836],[13,5843],[14,5950],[15,5937],[16,5997],[20,6049],[21,6086],[22,6119],[23,6101],[26,6012],[27,6068],[28,6039],[29,6071],[30,6041],[33,5995],[34,6038],[35,6061],[36,6084],[37,6026],[40,6066],[41,6068],[42,6052],[43,6115],[44,6115],[48,6130],[49,6144],[50,6118],[51,6013],[54,5983],[55,5955],[56,5956],[57,5862],[58,5954],[61,5850],[62,5778],[63,5843],[64,5739],[65,5770],[68,5615],[69,5572],[70,5599],[71,5522],[72,5639],[75,5675],[76,5615],[77,5675],[78,5663],[79,5668],[82,5768],[83,5777],[84,5712],[85,5693],[86,5581],[89,5612],[90,5633],[91,5671],[92,5397],[93,5074],[96,5062],[97,4983],[98,5457],[99,5268],[100,5363],[103,5406],[104,5397],[105,5276],[106,5283],[110,5158],[111,5288],[112,5376],[113,5485],[114,5525],[117,5529],[118,5561],[119,5569],[120,5604],[121,5687],[124,5650],[125,5607],[126,5631],[127,5664],[128,5660],[131,5844],[132,5887],[133,5893],[134,5917],[135,5958],[138,5964],[139,5940],[140,5845],[141,5842],[142,5803],[146,5922],[147,5889],[148,5912],[149,5912],[152,5936],[153,5970],[154,5971],[155,5939],[156,6000],[159,6006],[160,6039],[161,6022],[162,6045],[163,5977],[166,6033],[167,5983],[168,5981],[170,5968],[173,6025],[174,6092],[175,6092],[176,6141],[177,6173],[180,6205],[181,6198],[182,6227],[183,6279],[187,6230],[188,6226],[189,6263],[190,6280],[191,6260],[194,6269],[195,6244],[196,6264],[197,6297],[198,6297],[201,6306],[202,6310],[203,6359],[204,6363],[205,6389],[208,6390],[209,6371],[210,6363],[211,6339],[212,6238],[215,6330],[216,6299],[217,6345],[218,6340],[219,6389],[222,6373],[223,6446],[224,6467],[225,6469],[226,6450],[229,6449],[230,6411],[231,6396],[232,6370],[233,6467],[236,6439],[237,6466],[238,6481],[239,6502],[240,6460],[244,6416],[245,6448],[246,6502],[247,6482],[250,6495],[251,6513],[252,6532],[253,6587],[254,6584],[257,6615],[258,6607],[259,6600],[260,6632],[261,6664],[264,6694],[265,6657],[266,6638],[267,6605],[268,6644],[271,6661],[272,6688],[273,6711],[274,6715],[275,6716],[278,6740],[279,6715],[280,6754],[281,6735],[282,6553],[285,6655],[286,6644],[287,6671],[288,6629],[289,6664],[292,6735],[293,6735],[294,6699],[295,6738],[296,6792],[299,6875],[300,6891],[301,6891],[302,6822],[303,6840],[306,6852],[307,6772],[308,6796],[309,6720],[310,6729],[313,6832],[314,6847],[315,6851],[316,6737],[317,6734],[320,6672],[321,6617],[322,6642],[323,6539],[324,6603],[327,6705],[328,6766],[329,6813],[331,6849],[334,6813],[335,6829],[336,6850],[337,6857],[338,6870],[341,6847],[342,6841],[343,6887],[344,6901],[345,6827],[348,6817],[349,6800],[350,6721],[351,6775],[352,6834],[355,6878],[356,6910],[357,6932],[359,6930],[362,6906],[363,6896],[364,6846]]
  };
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

  // Casos reales del S&P 500: vender por miedo en el momento malo y perderse la recuperación posterior
  var EX = [
    { k: "bear", t: "Octubre de 2022: el mínimo del mercado bajista", a: "2022-04-01", z: "2023-12-31", sell: "2022-10-12", sl: "12 oct 2022", el: "29 dic 2023", nota: "Datos reales: S&amp;P 500 (índice de precio), cierre diario. El 12 de octubre de 2022 marcó el mínimo del año (3.577), tras una caída cercana al 25% desde enero; acabó 2023 en 4.770." },
    { k: "svb", t: "Marzo de 2023: el susto de Silicon Valley Bank", a: "2023-01-01", z: "2023-12-31", sell: "2023-03-13", sl: "13 mar", el: "29 dic", nota: "Datos reales: S&amp;P 500 (índice de precio), cierre diario. El 13 de marzo, con el susto bancario de Silicon Valley Bank, cerró en 3.856; el año acabó en 4.770." },
    { k: "aran", t: "Abril de 2025: la caída por los aranceles", a: "2025-01-01", z: "2025-12-31", sell: "2025-04-08", sl: "8 abr", el: "31 dic", nota: "Datos reales: S&amp;P 500 (índice de precio), cierre diario. El 8 de abril de 2025, con la tensión arancelaria, cerró en 4.983, un 19% por debajo del máximo de febrero; acabó el año en 6.846." }
  ];
  function mil(v) { return String(v).replace(/\B(?=(\d{3})+(?!\d))/g, "."); }
  function dUTC(s) { return Date.UTC(+s.slice(0, 4), +s.slice(5, 7) - 1, +s.slice(8, 10)); }
  function spChart(e) {
    var P = EXD[e.k], W = 640, H = 270, x0 = 44, x1 = 616, yT = 30, yB = 220, w = x1 - x0, h = yB - yT;
    var A = dUTC(e.a), Z = dUTC(e.z), SPAN = (Z - A) / 864e5, lo = Infinity, hi = -Infinity;
    P.forEach(function (p) { lo = Math.min(lo, p[1]); hi = Math.max(hi, p[1]); });
    var LO = lo - (hi - lo) * 0.16, HI = hi + (hi - lo) * 0.3;
    function px(day) { return x0 + day / SPAN * w; }
    function py(c) { return yB - 6 - (c - LO) / (HI - LO) * (h - 12); }
    var d = P.map(function (p, i) { return (i ? "L" : "M") + px(p[0]).toFixed(1) + " " + py(p[1]).toFixed(1); }).join(" ");
    var sd = (dUTC(e.sell) - A) / 864e5, mi = 0;
    P.forEach(function (p, i) { if (Math.abs(p[0] - sd) < Math.abs(P[mi][0] - sd)) mi = i; });
    var mx = px(P[mi][0]), my = P[mi][1], last = P[P.length - 1], pct = ((last[1] / my - 1) * 100).toFixed(1).replace(".", ",");
    var mes = ["Ene", "Feb", "Mar", "Abr", "May", "Jun", "Jul", "Ago", "Sep", "Oct", "Nov", "Dic"], ticks = "", y0 = new Date(A), step = SPAN > 450 ? 3 : 1;
    for (var m = 0; ; m++) {
      var a = Date.UTC(y0.getUTCFullYear(), y0.getUTCMonth() + m, 1), b = Date.UTC(y0.getUTCFullYear(), y0.getUTCMonth() + m + 1, 1);
      if (a > Z) break;
      if (m % step) continue;
      var dm = new Date(a), c = step > 1 ? (a - A) / 864e5 + 15 : ((Math.max(a, A) + Math.min(b, Z)) / 2 - A) / 864e5;
      ticks += '<text x="' + px(c).toFixed(1) + '" y="' + (yB + 18) + '" text-anchor="middle" font-size="11" fill="#6b6b75">' + mes[dm.getUTCMonth()] + (step > 1 ? " " + String(dm.getUTCFullYear()).slice(2) : "") + "</text>";
    }
    return '<svg viewBox="0 0 ' + W + " " + H + '" width="100%" role="img" aria-label="S&amp;P 500: ' + e.t + '. Quien vende en el momento malo se pierde la recuperación" style="display:block;max-width:700px;margin:0 auto">' +
      '<rect x="' + mx.toFixed(1) + '" y="' + yT + '" width="' + (x1 - mx).toFixed(1) + '" height="' + h + '" fill="#f1f1f4"/>' +
      '<line x1="' + x0 + '" x2="' + x1 + '" y1="' + yB + '" y2="' + yB + '" stroke="#d8d8de"/>' + ticks +
      '<line x1="' + mx.toFixed(1) + '" x2="' + mx.toFixed(1) + '" y1="' + yT + '" y2="' + yB + '" stroke="' + R + '" stroke-dasharray="5 4"/>' +
      '<path d="' + d + '" fill="none" stroke="' + INK + '" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round"/>' +
      '<circle cx="' + mx.toFixed(1) + '" cy="' + py(my).toFixed(1) + '" r="5" fill="' + R + '" stroke="#fff" stroke-width="2"/>' +
      '<circle cx="' + x1 + '" cy="' + py(last[1]).toFixed(1) + '" r="4" fill="' + INK + '" stroke="#fff" stroke-width="2"/>' +
      '<text x="' + (mx - 10).toFixed(1) + '" y="' + (yT + 17) + '" text-anchor="end" font-size="12.5" fill="' + R + '">Vender aquí</text><text x="' + (mx - 10).toFixed(1) + '" y="' + (yT + 33) + '" text-anchor="end" font-size="11" fill="#6b6b75">por miedo</text>' +
      '<text x="' + (mx - 9).toFixed(1) + '" y="' + (py(my) + 17).toFixed(1) + '" text-anchor="end" font-size="11" fill="' + R + '">' + e.sl + ": " + mil(my) + "</text>" +
      '<text x="' + (mx + 12).toFixed(1) + '" y="' + (yT + 17) + '" font-size="12.5" fill="#3a3a42">Recuperación perdida</text>' +
      '<text x="' + (mx + 12).toFixed(1) + '" y="' + (yT + 33) + '" font-size="11" fill="#6b6b75">quien sale no la vive</text>' +
      "</svg>";
  }
  function spBlocks() {
    return EX.map(function (e) {
      var P = EXD[e.k], A = dUTC(e.a), sd = (dUTC(e.sell) - A) / 864e5, mi = 0;
      P.forEach(function (p, i) { if (Math.abs(p[0] - sd) < Math.abs(P[mi][0] - sd)) mi = i; });
      var my = P[mi][1], last = P[P.length - 1][1], pct = ((last / my - 1) * 100).toFixed(1).replace(".", ",");
      return '<div class="rk-box"><h3 class="rk-ex">' + e.t + '</h3><p class="rk-res">Quien vendió en el mínimo (' + mil(my) + ") y no volvió a entrar se perdió un +" + pct + "% hasta el " + e.el + " (" + mil(last) + ").</p>" + spChart(e) + '<p class="rk-note">' + e.nota + "</p></div>";
    }).join("");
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
      '<section class="rk-sec"><span class="rk-n">2</span><h2>También es un riesgo no asumir el suficiente</h2>' + spBlocks() + '</section>' +
      '<section class="rk-sec"><span class="rk-n">3</span><h2>Más riesgo: más rentabilidad esperada, pero también más pérdida posible</h2><p class="rk-q">A más riesgo, mayor rentabilidad esperada, pero también <u>mayor abanico de resultados</u>, buenos y malos.</p>' +
      '<div class="rk-box">' + riskChart() + '<p class="rk-note">Ilustrativo, con cifras de ejemplo (no son de ningún fondo). Vol. es la volatilidad anual y Pérdida la probabilidad de acabar un año en negativo. La zona gris es la parte de resultados que acaba en pérdida.</p></div></section>' +
      '<p class="note">Basado en "How to Think About Risk", Howard Marks (Oaktree), octubre 2024. Gráficos ilustrativos, elaboración propia. Documento informativo y educativo, no constituye asesoramiento ni recomendación.</p></div>';
    app.innerHTML = h + footer("rv");
  }
  window.RIESGO = { view: view };
})();
