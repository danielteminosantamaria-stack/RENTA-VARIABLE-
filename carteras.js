/* Carteras IA: las genera tools/carteras_ia.py + tools/carteras_build.py y las revisa cada mes la tarea programada. */
window.CARTERASIA = {
 "fecha": "05/12/2026",
 "proxima": "02/01/2027",
 "base": "Datos Morningstar del 04/12/2026, Nota diaria y Macro del 4 de diciembre, Volatilidad SPX del 4 de diciembre, Estado de fondos del 02/12/2026, Amplitud NYSE del 1 de diciembre y Análisis técnico del 1 de diciembre.",
 "lectura": "Tipos al alza (Fed el 9 de diciembre y BCE el 17, subida de 25 pb descontada en ambos), Treasury a 10 años en el 5,1%, inflación de la zona euro en el 3,7% y PMI en expansión (51,9). El diferencial high yield de EE.UU. en el 3,48% deja poco recorrido de estrechamiento. En bolsa, volatilidad comprimida pero con el SPX por debajo del G-Flip (gamma negativa) y amplitud NYSE débil. Conclusión de partida: en renta fija, duración corta y cupón; en renta variable, calidad, estilo value y diversificación de regiones, sin concentrar en tecnología estadounidense.",
 "aviso": "Lectura de datos con fines informativos, no una recomendación personalizada de inversión. Carteras modelo sin tener en cuenta la situación de ningún cliente. Rentabilidad pasada no garantiza resultados futuros.",
 "perfiles": [
  {
   "id": "conservador",
   "nombre": "Conservador",
   "obj": "Preservar capital con una rentabilidad algo por encima de la liquidez y caídas contenidas.",
   "hor": "Tres años o más",
   "pesos": "75% renta fija, 25% renta variable",
   "tesis": "Cartera de renta fija de corta y media duración (75%) con una bolsa pequeña y defensiva (25%). El 37% está en dos fondos de corta duración (Renta 4 Renta Fija y Diversified Short-Term Bond Select), que limitan el riesgo de tipos mientras la Fed y el BCE siguen subiendo. Man Dynamic Income y Buy & Hold aportan cupón con gestión flexible, Renta 4 Valor Relativo diversifica y Man Euro Corporate Bond da crédito de calidad con peso limitado por su duración de 4,55 años. No lleva high yield. La bolsa es europea y value (M&G European Strategic Value, Blended Research European y Robeco BP Global Premium) más un pequeño núcleo global, con volatilidades de entre 9,9% y 11,8% a 3 años.",
   "riesgos": [
    "Una subida de tipos mayor de la descontada penaliza sobre todo a Man Euro Corporate Bond (duración de 4,55 años, 8% del peso) y, en menor medida, al resto de la renta fija.",
    "Man Dynamic Income tiene calidad crediticia media BB: si los diferenciales se abren, es el fondo de renta fija que más lo notaría (12% del peso).",
    "El 25% en renta variable resta unos 4 puntos si la bolsa cae un 15%."
   ],
   "cambiar": [
    "Añadir duración (subir Man Euro Corporate Bond) solo si el BCE da señales de terminar las subidas.",
    "Reducir Man Dynamic Income si el diferencial high yield de EE.UU. supera el 4,5% (hoy en el 3,48%).",
    "Aumentar la renta variable solo con mejora de la amplitud NYSE y de la volatilidad."
   ],
   "fondos": [
    {
     "id": "ES0176954008",
     "w": 22,
     "rol": "Base de corta duración",
     "motivo": "Renta fija a corto plazo: limita la sensibilidad a las rentabilidades de los bonos mientras los bancos centrales siguen subiendo tipos. Cuatro estrellas Morningstar, caída máxima a 3 años de 0,7% (puesto 1 de 10 de su grupo), volatilidad a 3 años de 0,9% (puesto 1 de 8 de menor a mayor), 3,2% anualizado a 3 años.",
     "vigilar": "Sin alertas en los datos actuales.",
     "score": 71,
     "grupo": "RF corto plazo"
    },
    {
     "id": "LU1706854152",
     "w": 15,
     "rol": "Base de corta duración",
     "motivo": "Renta fija a corto plazo: limita la sensibilidad a las rentabilidades de los bonos mientras los bancos centrales siguen subiendo tipos. Cinco estrellas Morningstar, Sharpe a 3 años de 1,36 (puesto 2 de 8 de su grupo), 4,9% anualizado a 3 años.",
     "vigilar": "Sin alertas en los datos actuales.",
     "score": 74,
     "grupo": "RF corto plazo"
    },
    {
     "id": "IE00008TZ2E8",
     "w": 12,
     "rol": "Renta fija flexible",
     "motivo": "Gestión flexible de bonos, con libertad para ajustar duración y calidad crediticia. Cinco estrellas Morningstar, 10,0% anualizado a 3 años.",
     "vigilar": "Calidad crediticia media BB.",
     "score": 62,
     "grupo": "RF flexible"
    },
    {
     "id": "ES0128522002",
     "w": 9,
     "rol": "Diversificador alternativo",
     "motivo": "Estrategia macro global con baja correlación con la bolsa y con los bonos. Caída máxima a 3 años de 1,5% (puesto 2 de 10 de su grupo), volatilidad a 3 años de 1,9% (puesto 2 de 8 de menor a mayor), 3,1% anualizado a 3 años.",
     "vigilar": "Sin alertas en los datos actuales.",
     "score": 50,
     "grupo": "Alternativo macro"
    },
    {
     "id": "LU2278574988",
     "w": 9,
     "rol": "Renta fija flexible",
     "motivo": "Gestión flexible de bonos, con libertad para ajustar duración y calidad crediticia. Cuatro estrellas Morningstar, alfa a 3 años de 3,14 (puesto 2 de 8 de su grupo), 4,5% anualizado a 3 años.",
     "vigilar": "Sin alertas en los datos actuales.",
     "score": 60,
     "grupo": "RF flexible"
    },
    {
     "id": "IE000JM1MJ59",
     "w": 8,
     "rol": "Crédito corporativo",
     "motivo": "Bonos de empresas con más cupón que la deuda pública, con más sensibilidad a tipos que la corta duración. Cinco estrellas Morningstar, 8,7% anualizado a 3 años.",
     "vigilar": "Duración de 4,55 años: sensible a subidas de tipos.",
     "score": 73,
     "grupo": "Crédito corporativo"
    },
    {
     "id": "LU1670707527",
     "w": 7,
     "rol": "Bolsa europea",
     "motivo": "Aporta exposición a Europa y diversifica el peso de EE.UU. en la renta variable. Cinco estrellas Morningstar, Sharpe a 3 años de 1,71 (puesto 1 de 11 de su grupo), caída máxima a 3 años de 7,2% (puesto 3 de 11 de su grupo), volatilidad a 3 años de 10,1% (puesto 3 de 11 de menor a mayor), 22,1% anualizado a 3 años.",
     "vigilar": "Sin alertas en los datos actuales.",
     "score": 84,
     "grupo": "Europa"
    },
    {
     "id": "LU0203975437",
     "w": 7,
     "rol": "Value global",
     "motivo": "Estilo value: empresas baratas frente a sus fundamentales, con un perfil más defensivo. Sharpe a 3 años de 1,32 (puesto 2 de 11 de su grupo), caída máxima a 3 años de 5,8% (puesto 1 de 11 de su grupo), volatilidad a 3 años de 9,9% (puesto 1 de 11 de menor a mayor), 17,8% anualizado a 3 años.",
     "vigilar": "Alfa negativo (-0,18) a 3 años.",
     "score": 79,
     "grupo": "Global value"
    },
    {
     "id": "LU0648597655",
     "w": 7,
     "rol": "Bolsa europea",
     "motivo": "Aporta exposición a Europa y diversifica el peso de EE.UU. en la renta variable. Cinco estrellas Morningstar, caída máxima a 3 años de 6,4% (puesto 2 de 11 de su grupo), volatilidad a 3 años de 10,1% (puesto 2 de 11 de menor a mayor), 16,8% anualizado a 3 años.",
     "vigilar": "Sin alertas en los datos actuales.",
     "score": 77,
     "grupo": "Europa"
    },
    {
     "id": "LU1883342377",
     "w": 4,
     "rol": "Núcleo global",
     "motivo": "Cartera global que sirve de núcleo de la parte de bolsa. Cinco estrellas Morningstar, Sharpe a 3 años de 1,30 (puesto 3 de 11 de su grupo), alfa a 3 años de 2,36 (puesto 2 de 11 de su grupo), 19,9% anualizado a 3 años.",
     "vigilar": "Estado Vigilar en la web (movimiento de +1.9 sigmas (semana)); 65% en EE.UU.; coste alto (1,93%).",
     "score": 62,
     "grupo": "Global blend"
    }
   ],
   "fuera": {
    "rf": [
     {
      "n": "Man Global Investment Grade Opportunities D H EUR",
      "score": 60
     },
     {
      "n": "Euro Credit Fund W1 EUR",
      "score": 40
     },
     {
      "n": "Algebris Global Credit Opportunities Fund R EUR Acc",
      "score": 39
     },
     {
      "n": "PIMCO GIS Income Fund E Class EUR (Hedged) Accumulation",
      "score": 15
     }
    ],
    "rv": [
     {
      "n": "Groupama Opportunities Europe NC",
      "score": 56
     },
     {
      "n": "Contrarian Value A1 EUR",
      "score": 54
     },
     {
      "n": "Jupiter Merian World Equity Fund L EUR Acc",
      "score": 50
     },
     {
      "n": "Euroland Dynamic Fund A (perf) (acc) EUR",
      "score": 46
     }
    ]
   },
   "criterios": {
    "sharpe": 0.25,
    "dd": 0.25,
    "vol": 0.15,
    "alpha": 0.1,
    "mar": 0.05,
    "stars": 0.1,
    "y3": 0.05,
    "cost": 0.05
   }
  },
  {
   "id": "moderado",
   "nombre": "Moderado",
   "obj": "Crecimiento del capital con riesgo medio, aceptando caídas temporales de la parte de bolsa.",
   "hor": "Cinco años o más",
   "pesos": "45% renta fija, 55% renta variable",
   "tesis": "Reparto de 45% renta fija y 55% renta variable. La renta fija combina un fondo de corta duración (Diversified Short-Term Bond Select, 11%) con crédito: corporativo en euros y global de grado de inversión (Man Euro Corporate Bond, 10%, y Man Global Investment Grade Opportunities, 8%), flexible (Man Dynamic Income, 8%) y un tramo de high yield (Man High Yield Opportunities, 8%) por el cupón. La bolsa se apoya en M&G European Strategic Value (14%, el de mejor Sharpe de toda la selección), un fondo value global (Robeco BP Global Premium), uno de alta convicción (DWS Global Equity High Conviction), emergentes (Robeco QI Emerging Markets) y tecnología (DNB) para el crecimiento.",
   "riesgos": [
    "Man Global Investment Grade Opportunities (duración de 5,56 años) y Man Euro Corporate Bond (4,55 años) suman el 18% de la cartera y son los más sensibles a una subida de tipos mayor de la descontada.",
    "Una corrección de bolsa del 15% restaría unos 8 puntos (la renta variable pesa el 55%).",
    "Man High Yield Opportunities (calidad B, rentabilidad a 1 año de menos 0,51%) sufre primero si los diferenciales de crédito se abren.",
    "Robeco QI Emerging Markets está en estado Alerta en la web y DNB Technology tiene un 65% en EE.UU."
   ],
   "cambiar": [
    "Reducir Man Global Investment Grade Opportunities y Man Euro Corporate Bond si el Treasury a 10 años supera con claridad el 5,5%.",
    "Sustituir Man High Yield Opportunities si el diferencial high yield de EE.UU. supera el 4,5% (hoy en el 3,48%).",
    "Reducir Robeco QI Emerging Markets si sigue en Alerta dos revisiones seguidas.",
    "Recortar DNB Technology si la amplitud NYSE sigue débil y el SPX queda bajo el G-Flip varias semanas."
   ],
   "fondos": [
    {
     "id": "LU1706854152",
     "w": 11,
     "rol": "Base de corta duración",
     "motivo": "Renta fija a corto plazo: limita la sensibilidad a las rentabilidades de los bonos mientras los bancos centrales siguen subiendo tipos. Cinco estrellas Morningstar, 4,9% anualizado a 3 años.",
     "vigilar": "Sin alertas en los datos actuales.",
     "score": 72,
     "grupo": "RF corto plazo"
    },
    {
     "id": "IE000JM1MJ59",
     "w": 10,
     "rol": "Crédito corporativo",
     "motivo": "Bonos de empresas con más cupón que la deuda pública, con más sensibilidad a tipos que la corta duración. Cinco estrellas Morningstar, caída máxima a 3 años de 1,6% (puesto 3 de 11 de su grupo), 8,7% anualizado a 3 años.",
     "vigilar": "Duración de 4,55 años: sensible a subidas de tipos.",
     "score": 72,
     "grupo": "Crédito corporativo"
    },
    {
     "id": "IE00008TZ2E8",
     "w": 8,
     "rol": "Renta fija flexible",
     "motivo": "Gestión flexible de bonos, con libertad para ajustar duración y calidad crediticia. Cinco estrellas Morningstar, 10,0% anualizado a 3 años.",
     "vigilar": "Calidad crediticia media BB.",
     "score": 65,
     "grupo": "RF flexible"
    },
    {
     "id": "IE00BDTYYP61",
     "w": 8,
     "rol": "Cupón extra con high yield",
     "motivo": "Bonos de menor calidad crediticia que aportan cupón adicional; con peso contenido porque los diferenciales ya están estrechos. Cuatro estrellas Morningstar, Sharpe a 3 años de 2,06 (puesto 1 de 9 de su grupo), alfa a 3 años de 3,59 (puesto 2 de 9 de su grupo), 6,4% anualizado a 3 años.",
     "vigilar": "Rentabilidad a 1 año negativa (-0,51%); calidad crediticia media B.",
     "score": 62,
     "grupo": "High yield"
    },
    {
     "id": "IE000MI53C66",
     "w": 8,
     "rol": "Crédito corporativo",
     "motivo": "Bonos de empresas con más cupón que la deuda pública, con más sensibilidad a tipos que la corta duración. Cinco estrellas Morningstar, Sharpe a 3 años de 1,39 (puesto 2 de 9 de su grupo), alfa a 3 años de 5,75 (puesto 1 de 9 de su grupo), 7,0% anualizado a 3 años.",
     "vigilar": "Rentabilidad a 1 año negativa (-0,73%); duración de 5,56 años: sensible a subidas de tipos.",
     "score": 66,
     "grupo": "Crédito corporativo"
    },
    {
     "id": "LU1670707527",
     "w": 14,
     "rol": "Bolsa europea",
     "motivo": "Aporta exposición a Europa y diversifica el peso de EE.UU. en la renta variable. Cinco estrellas Morningstar, Sharpe a 3 años de 1,71 (puesto 1 de 23 de su grupo), caída máxima a 3 años de 7,2% (puesto 3 de 23 de su grupo), volatilidad a 3 años de 10,1% (puesto 3 de 23 de menor a mayor), 22,1% anualizado a 3 años.",
     "vigilar": "Sin alertas en los datos actuales.",
     "score": 85,
     "grupo": "Europa"
    },
    {
     "id": "LU0203975437",
     "w": 12,
     "rol": "Value global",
     "motivo": "Estilo value: empresas baratas frente a sus fundamentales, con un perfil más defensivo. Sharpe a 3 años de 1,32 (puesto 3 de 23 de su grupo), caída máxima a 3 años de 5,8% (puesto 1 de 23 de su grupo), volatilidad a 3 años de 9,9% (puesto 1 de 23 de menor a mayor), 17,8% anualizado a 3 años.",
     "vigilar": "Alfa negativo (-0,18) a 3 años.",
     "score": 74,
     "grupo": "Global value"
    },
    {
     "id": "LU0826452848",
     "w": 11,
     "rol": "Núcleo global",
     "motivo": "Cartera global que sirve de núcleo de la parte de bolsa. Cinco estrellas Morningstar, Sharpe a 3 años de 1,41 (puesto 2 de 23 de su grupo), alfa a 3 años de 6,37 (puesto 1 de 23 de su grupo), 25,1% anualizado a 3 años.",
     "vigilar": "Sin alertas en los datos actuales.",
     "score": 76,
     "grupo": "Global blend"
    },
    {
     "id": "LU0329355670",
     "w": 9,
     "rol": "Emergentes",
     "motivo": "Diversifica fuera de los mercados desarrollados. Cinco estrellas Morningstar, alfa a 3 años de 4,21 (puesto 5 de 23 de su grupo), 20,3% anualizado a 3 años.",
     "vigilar": "Estado Alerta en la web (la caída consume el 69% de su drawdown a 3 años).",
     "score": 70,
     "grupo": "Emergentes"
    },
    {
     "id": "LU0302296495",
     "w": 9,
     "rol": "Tecnología",
     "motivo": "Temática de crecimiento: motor de rentabilidad, con más volatilidad que el resto de la cartera. Cuatro estrellas Morningstar, alfa a 3 años de 6,21 (puesto 2 de 23 de su grupo), 29,6% anualizado a 3 años.",
     "vigilar": "65% en EE.UU..",
     "score": 69,
     "grupo": "Tecnología"
    }
   ],
   "fuera": {
    "rf": [
     {
      "n": "Renta 4 Renta Fija R FI",
      "score": 62
     },
     {
      "n": "Buy & Hold Luxembourg B&H Bond Class 2",
      "score": 60
     },
     {
      "n": "Renta 4 Valor Relativo R FI",
      "score": 42
     },
     {
      "n": "Euro Credit Fund W1 EUR",
      "score": 42
     }
    ],
    "rv": [
     {
      "n": "Blended Research European Equity Fund A1 EUR",
      "score": 76
     },
     {
      "n": "Global Equity A EUR (C)",
      "score": 72
     },
     {
      "n": "Jupiter Merian World Equity Fund L EUR Acc",
      "score": 65
     },
     {
      "n": "Groupama Opportunities Europe NC",
      "score": 62
     }
    ]
   },
   "criterios": {
    "sharpe": 0.25,
    "dd": 0.15,
    "vol": 0.1,
    "alpha": 0.15,
    "mar": 0.05,
    "stars": 0.1,
    "y3": 0.1,
    "cost": 0.1
   }
  },
  {
   "id": "dinamico",
   "nombre": "Dinámico",
   "obj": "Maximizar el crecimiento a largo plazo aceptando caídas de bolsa importantes.",
   "hor": "Ocho años o más",
   "pesos": "15% renta fija, 85% renta variable",
   "tesis": "Reparto de 15% renta fija y 85% renta variable. La bolsa se reparte entre estilos y regiones: Europa (M&G European Strategic Value y Blended Research European, 24% del total), alta convicción global (DWS), tecnología (DNB), emergentes (Robeco QI Emerging Markets), mediana y pequeña capitalización (Jupiter Merian), value global (Contrarian Value) y Asia (Federated Hermes Asia ex-Japan). La renta fija se limita a dos fondos de crédito: Man Euro Corporate Bond (corporativo en euros) y Man Dynamic Income (flexible). Es la cartera que más depende de la bolsa, por eso ninguna posición supera el 14%.",
   "riesgos": [
    "Una caída de bolsa del 15% al 20% restaría entre 13 y 17 puntos a la cartera.",
    "DNB Technology y Jupiter Merian concentran más del 60% en EE.UU. (21% del peso).",
    "Robeco QI Emerging Markets y Federated Hermes Asia están en estado Alerta en la web: se vigilan.",
    "Contrarian Value tiene beta de 1,17 y alfa negativo a 3 años."
   ],
   "cambiar": [
    "Reducir Robeco QI Emerging Markets o Federated Hermes Asia si siguen en Alerta dos revisiones seguidas.",
    "Rebajar DNB Technology y Jupiter Merian si la amplitud NYSE sigue débil y el SPX queda bajo el G-Flip varias semanas.",
    "Subir renta fija al 20% si la Fed da señales de pausa y el Treasury baja del 4,5%."
   ],
   "fondos": [
    {
     "id": "IE000JM1MJ59",
     "w": 8,
     "rol": "Crédito corporativo",
     "motivo": "Bonos de empresas con más cupón que la deuda pública, con más sensibilidad a tipos que la corta duración. Cinco estrellas Morningstar, caída máxima a 3 años de 1,6% (puesto 3 de 11 de su grupo), 8,7% anualizado a 3 años.",
     "vigilar": "Duración de 4,55 años: sensible a subidas de tipos.",
     "score": 78,
     "grupo": "Crédito corporativo"
    },
    {
     "id": "IE00008TZ2E8",
     "w": 7,
     "rol": "Renta fija flexible",
     "motivo": "Gestión flexible de bonos, con libertad para ajustar duración y calidad crediticia. Cinco estrellas Morningstar, 10,0% anualizado a 3 años.",
     "vigilar": "Calidad crediticia media BB.",
     "score": 77,
     "grupo": "RF flexible"
    },
    {
     "id": "LU1670707527",
     "w": 14,
     "rol": "Bolsa europea",
     "motivo": "Aporta exposición a Europa y diversifica el peso de EE.UU. en la renta variable. Cinco estrellas Morningstar, Sharpe a 3 años de 1,71 (puesto 1 de 29 de su grupo), caída máxima a 3 años de 7,2% (puesto 3 de 29 de su grupo), volatilidad a 3 años de 10,1% (puesto 3 de 29 de menor a mayor), 22,1% anualizado a 3 años.",
     "vigilar": "Sin alertas en los datos actuales.",
     "score": 82,
     "grupo": "Europa"
    },
    {
     "id": "LU0826452848",
     "w": 13,
     "rol": "Núcleo global",
     "motivo": "Cartera global que sirve de núcleo de la parte de bolsa. Cinco estrellas Morningstar, Sharpe a 3 años de 1,41 (puesto 2 de 29 de su grupo), alfa a 3 años de 6,37 (puesto 3 de 29 de su grupo), 25,1% anualizado a 3 años.",
     "vigilar": "Sin alertas en los datos actuales.",
     "score": 83,
     "grupo": "Global blend"
    },
    {
     "id": "LU0302296495",
     "w": 11,
     "rol": "Tecnología",
     "motivo": "Temática de crecimiento: motor de rentabilidad, con más volatilidad que el resto de la cartera. Cuatro estrellas Morningstar, Sharpe a 3 años de 1,26 (puesto 7 de 29 de su grupo), alfa a 3 años de 6,21 (puesto 5 de 29 de su grupo), 29,6% anualizado a 3 años.",
     "vigilar": "65% en EE.UU..",
     "score": 78,
     "grupo": "Tecnología"
    },
    {
     "id": "LU0329355670",
     "w": 11,
     "rol": "Emergentes",
     "motivo": "Diversifica fuera de los mercados desarrollados. Cinco estrellas Morningstar, 20,3% anualizado a 3 años.",
     "vigilar": "Estado Alerta en la web (la caída consume el 69% de su drawdown a 3 años).",
     "score": 74,
     "grupo": "Emergentes"
    },
    {
     "id": "IE00BYR8H148",
     "w": 10,
     "rol": "Pequeña y mediana capitalización",
     "motivo": "Empresas más pequeñas, que suelen ir por delante en la recuperación del ciclo. Cinco estrellas Morningstar, 19,8% anualizado a 3 años.",
     "vigilar": "Estado Vigilar en la web (movimiento de +1.8 sigmas (semana)); 73% en EE.UU..",
     "score": 69,
     "grupo": "Pequeña y mediana"
    },
    {
     "id": "LU0648597655",
     "w": 10,
     "rol": "Bolsa europea",
     "motivo": "Aporta exposición a Europa y diversifica el peso de EE.UU. en la renta variable. Cinco estrellas Morningstar, Sharpe a 3 años de 1,30 (puesto 5 de 29 de su grupo), caída máxima a 3 años de 6,4% (puesto 2 de 29 de su grupo), volatilidad a 3 años de 10,1% (puesto 2 de 29 de menor a mayor), 16,8% anualizado a 3 años.",
     "vigilar": "Sin alertas en los datos actuales.",
     "score": 65,
     "grupo": "Europa"
    },
    {
     "id": "LU2459474701",
     "w": 9,
     "rol": "Value global",
     "motivo": "Estilo value: empresas baratas frente a sus fundamentales, con un perfil más defensivo. Cuatro estrellas Morningstar, caída máxima a 3 años de 7,2% (puesto 4 de 29 de su grupo), 20,3% anualizado a 3 años.",
     "vigilar": "Beta de 1,17: sube y baja más que su referencia; alfa negativo (-0,67) a 3 años.",
     "score": 64,
     "grupo": "Global value"
    },
    {
     "id": "IE00B88WFS66",
     "w": 7,
     "rol": "Asia",
     "motivo": "Exposición a Asia fuera de Japón, con ciclo distinto al de EE.UU. y Europa. Cinco estrellas Morningstar, 19,5% anualizado a 3 años.",
     "vigilar": "Estado Alerta en la web (semana de +2.6 sigmas).",
     "score": 56,
     "grupo": "Asia"
    }
   ],
   "fuera": {
    "rf": [
     {
      "n": "Man Global Investment Grade Opportunities D H EUR",
      "score": 74
     },
     {
      "n": "Diversified Short-Term Bond Select A EUR ND",
      "score": 69
     },
     {
      "n": "Man High Yield Opportunities D EUR",
      "score": 67
     },
     {
      "n": "Buy & Hold Luxembourg B&H Bond Class 2",
      "score": 60
     }
    ],
    "rv": [
     {
      "n": "Global Equity A EUR (C)",
      "score": 73
     },
     {
      "n": "Global Technology Class DE (EUR Accumulation Shares)",
      "score": 67
     },
     {
      "n": "Robeco BP Global Premium Equities D EUR",
      "score": 64
     },
     {
      "n": "Groupama Opportunities Europe NC",
      "score": 61
     }
    ]
   },
   "criterios": {
    "sharpe": 0.2,
    "dd": 0.1,
    "vol": 0.05,
    "alpha": 0.2,
    "mar": 0.05,
    "stars": 0.1,
    "y3": 0.25,
    "cost": 0.05
   }
  }
 ],
 "revisiones": [
  {
   "fecha": "05/12/2026",
   "titulo": "Sin penalización por gestora",
   "resumen": "Se elimina del motor la penalización por repetir gestora. Los fondos se eligen solo por puntuación y por los límites de categoría, exposición a EE.UU. y tecnología. Se actualizan las carteras moderada y dinámica.",
   "cambios": [
    "Conservador: mismos fondos, con pesos ajustados.",
    "Moderado: entran Man Dynamic Income D H EUR, Man Global Investment Grade Opportunitie, Robeco QI Emerging Markets Active Equiti; salen Renta 4 Renta Fija, Buy & Hold Luxembourg B&H Bond Class 2, Blended Research European Equity Fund A1.",
    "Dinámico: entran Man Dynamic Income D H EUR, Blended Research European Equity Fund A1; salen Diversified Short-Term Bond Select ND, Groupama Opportunities Europe."
   ]
  },
  {
   "fecha": "05/12/2026",
   "titulo": "Selección con motor cuantitativo",
   "resumen": "Las carteras se regeneran con un motor reproducible. Cada fondo se puntúa dentro de su grupo (renta fija o variable) con Sharpe, caída máxima, volatilidad, alfa, estrellas, rentabilidad a 3 años y coste (pesos distintos según el perfil), y se elige con límites de diversificación por categoría, exposición a EE.UU. y tecnología. Los pesos se ajustan por puntuación y riesgo. Esto sustituye a la primera selección manual.",
   "cambios": [
    "Conservador: entran Blended Research European Equity Fund ; salen Wellington Enduring Infrastructure Ass.",
    "Moderado: entran Renta 4 Renta Fija, Buy & Hold Luxembourg B&H Bond Class 2, Blended Research European Equity Fund , DNB Fund - Technology (Acc); salen Man Dynamic Income D H EUR, Renta 4 Valor Relativo, Global Equity (C), Big Data A-EUR accumulating.",
    "Dinámico: entran Man Euro Corporate Bond, Diversified Short-Term Bond Select ND, Groupama Opportunities Europe, Federated Hermes Asia ex-Japan Equity ; salen Man Dynamic Income D H EUR, Man High Yield Opportunities, Global Equity (C), Groupama Global Disruption."
   ]
  },
  {
   "fecha": "05/12/2026",
   "titulo": "Alta inicial",
   "resumen": "Primera propuesta de las tres carteras con los datos del 4 de diciembre. Sin fondos indexados, 10 fondos por cartera y duración corta en renta fija por el ciclo de subidas de tipos.",
   "cambios": []
  }
 ],
 "proceso": {
  "universo": 53,
  "sin_indexados": 48,
  "con_3_anos_de_historia": 44,
  "con_3_o_mas_estrellas": 42,
  "elegibles_rf": 11,
  "elegibles_rv": 31
 },
 "fecha_datos": "04/12/2026"
};
