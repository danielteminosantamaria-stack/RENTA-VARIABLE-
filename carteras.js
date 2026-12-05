/* Carteras IA: las propone y revisa cada mes la tarea programada. Cada fondo lleva id (ISIN), w (peso), rol, motivo y vigilar. */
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
   "tesis": "Cartera construida alrededor de la corta duración. Con los bancos centrales todavía subiendo tipos, lo prudente es cobrar cupón sin asumir demasiada sensibilidad a las rentabilidades de los bonos. La parte de renta fija reparte el riesgo entre corta duración, crédito flexible, un alternativo macro y algo de crédito corporativo en euros. La parte de bolsa es pequeña y defensiva: value global de calidad, calidad global, infraestructuras y value europeo, con volatilidades de entre 9,9% y 11,8% a 3 años, de las más bajas de la selección de renta variable.",
   "riesgos": [
    "Una subida de tipos mayor de la descontada penaliza al fondo corporativo en euros (duración de 4,55 años) y, en menor medida, al resto.",
    "Si los diferenciales de crédito se abren, sufre Man Dynamic Income (calidad BB).",
    "El 25% en renta variable puede restar unos puntos en una corrección fuerte de bolsa."
   ],
   "cambiar": [
    "Subir el peso de Man Euro Corporate Bond solo si el BCE da señales de acabar el ciclo de subidas.",
    "Reducir el crédito flexible si el diferencial high yield de EE.UU. supera el 4,5%.",
    "Aumentar renta variable solo con mejora de amplitud NYSE y de la volatilidad."
   ],
   "fondos": [
    {
     "id": "ES0176954008",
     "w": 20,
     "rol": "Ancla de liquidez",
     "motivo": "Renta fija diversificada a corto plazo con volatilidad a 3 años de 0,93% y caída máxima de 0,7%. Con los tipos todavía subiendo, la corta duración limita el daño si los bonos siguen cayendo. Cuatro estrellas Morningstar y el coste más bajo de la renta fija seleccionada (0,71%).",
     "vigilar": "Rentabilidad a 1 año de 1,37%: aporta estabilidad, no crecimiento."
    },
    {
     "id": "LU1706854152",
     "w": 15,
     "rol": "Segundo pilar de corta duración",
     "motivo": "Cinco estrellas Morningstar, Sharpe a 3 años de 1,36, volatilidad de 2,12% y caída máxima de 1,8%. Diversifica gestora y emisores respecto al fondo de Renta 4.",
     "vigilar": "Volatilidad algo mayor que la del fondo de Renta 4; si el crédito se abre, lo notará más."
    },
    {
     "id": "IE00008TZ2E8",
     "w": 12,
     "rol": "Motor de rentabilidad de la renta fija",
     "motivo": "Crédito flexible con duración de 2,39 años, 10,0% anualizado a 3 años y 2,59% en el último año, cinco estrellas. La duración corta le permite cobrar cupón sin asumir el riesgo de tipos de los bonos largos.",
     "vigilar": "Calidad media BB. Con el diferencial high yield en el 3,48% ya estrecho, la ganancia vendrá del cupón, no de más estrechamiento."
    },
    {
     "id": "LU2278574988",
     "w": 10,
     "rol": "Renta fija flexible en euros",
     "motivo": "Cuatro estrellas, Sharpe a 3 años de 1,02 con volatilidad de 2,97% y beta de 0,55: gestión de convicción con baja sensibilidad al movimiento general de la renta fija.",
     "vigilar": "Rentabilidad a 1 año de solo 0,29%: el último año ha sido flojo."
    },
    {
     "id": "ES0128522002",
     "w": 10,
     "rol": "Diversificador alternativo",
     "motivo": "Alternativo macro global con beta de 0,39 y volatilidad de 1,9%. Sirve para cuando bolsa y bonos caen a la vez. Tres estrellas y gestora propia.",
     "vigilar": "Sharpe a 3 años de 0,44 y rentabilidad a 1 año de 0,37%: su función es diversificar, no rentar. Coste de 0,95%."
    },
    {
     "id": "IE000JM1MJ59",
     "w": 8,
     "rol": "Crédito corporativo en euros",
     "motivo": "Crédito corporativo en euros con calidad BBB, cinco estrellas y 8,67% anualizado a 3 años. Da exposición a un mercado donde el BCE ya va a subir y con menos riesgo de impago que el high yield.",
     "vigilar": "Duración de 4,55 años: es el fondo más sensible a tipos de la cartera, por eso pesa solo un 8%."
    },
    {
     "id": "LU0203975437",
     "w": 8,
     "rol": "Bolsa global defensiva",
     "motivo": "Renta variable global value de calidad con la volatilidad más baja de los fondos de bolsa seleccionados (9,88% a 3 años), caída máxima de 5,8% y Sharpe de 1,32.",
     "vigilar": "Alfa de menos 0,18: bate poco a su índice. Se mantiene por su perfil defensivo, no por rentabilidad extra."
    },
    {
     "id": "LU1883342377",
     "w": 6,
     "rol": "Calidad global",
     "motivo": "Cinco estrellas, Sharpe a 3 años de 1,30, caída máxima de 8,7% y alfa de 2,36. Cartera concentrada en compañías de calidad con un 65% en EE.UU.",
     "vigilar": "Estado Vigilar en la web por una semana de más 1,9 sigmas. Coste de 1,93%."
    },
    {
     "id": "IE000JMRXFF8",
     "w": 6,
     "rol": "Infraestructuras globales",
     "motivo": "Activos con ingresos regulados o contractuales, muchos ligados a la inflación (3,7% en la zona euro). Volatilidad de 10,5% y caída máxima de 5,1%, la más baja de toda la renta variable seleccionada.",
     "vigilar": "Es sensible a las rentabilidades de los bonos. Estado Vigilar por una semana de más 2,1 sigmas."
    },
    {
     "id": "LU1670707527",
     "w": 5,
     "rol": "Value europeo defensivo",
     "motivo": "Cinco estrellas y el mejor Sharpe de toda la renta variable seleccionada (1,71 a 3 años), con volatilidad de 10,1% y caída máxima de 7,2%. Añade Europa a una bolsa por lo demás global y con sesgo estadounidense.",
     "vigilar": "Peso pequeño por ser renta variable en una cartera conservadora. Europa con el BCE todavía subiendo tipos."
    }
   ]
  },
  {
   "id": "moderado",
   "nombre": "Moderado",
   "obj": "Crecimiento del capital con riesgo medio, aceptando caídas temporales de la parte de bolsa.",
   "hor": "Cinco años o más",
   "pesos": "45% renta fija, 55% renta variable",
   "tesis": "Mitad de crédito de corta duración y mitad de bolsa de calidad. En renta fija se mantienen los fondos de corta duración y se añade un poco de high yield por el cupón, con peso pequeño porque los diferenciales ya están estrechos. En renta variable se combinan tres estilos: value europeo (el fondo con mejor Sharpe de toda la selección de bolsa), calidad global y un fondo de alta convicción con mucho alfa, más una temática de datos con beta baja para el crecimiento. Se evita concentrar en tecnología estadounidense y se tiene en cuenta la debilidad de la amplitud NYSE.",
   "riesgos": [
    "Una corrección de bolsa de 15% restaría unos 8 puntos a la cartera (la parte de renta variable pesa el 55%).",
    "DWS Global Equity High Conviction sube un 40,9% en un año: existe riesgo de reversión.",
    "Man High Yield Opportunities sufre primero si los diferenciales de crédito se abren."
   ],
   "cambiar": [
    "Recortar DWS Global Equity High Conviction si su caída desde máximos supera su caída máxima histórica a 3 años (12,9%).",
    "Subir renta fija si el Treasury a 10 años supera con claridad el 5,5% y el crédito sigue estrecho.",
    "Sustituir Big Data si el estado de fondos lo marca como Alerta dos semanas seguidas."
   ],
   "fondos": [
    {
     "id": "LU1706854152",
     "w": 12,
     "rol": "Base de corta duración",
     "motivo": "Cinco estrellas, Sharpe a 3 años de 1,36, volatilidad de 2,12% y caída máxima de 1,8%. Es el colchón de la parte de renta fija.",
     "vigilar": "Rentabilidad moderada (4,9% anualizado a 3 años): su papel es amortiguar."
    },
    {
     "id": "IE00008TZ2E8",
     "w": 12,
     "rol": "Crédito flexible con cupón",
     "motivo": "Duración de 2,39 años y 10,0% anualizado a 3 años, cinco estrellas. Motor de rentabilidad de la parte de bonos con poca sensibilidad a tipos.",
     "vigilar": "Calidad media BB: depende de que el crédito siga estable."
    },
    {
     "id": "IE000JM1MJ59",
     "w": 10,
     "rol": "Crédito corporativo en euros",
     "motivo": "Calidad BBB, cinco estrellas y 8,67% anualizado a 3 años. Da exposición al crédito del euro, con menos riesgo que el high yield.",
     "vigilar": "Duración de 4,55 años: el más sensible a tipos de la parte de bonos."
    },
    {
     "id": "ES0128522002",
     "w": 6,
     "rol": "Diversificador alternativo",
     "motivo": "Alternativo macro global con beta de 0,39 y volatilidad de 1,9%: reduce la correlación con bolsa y con los bonos.",
     "vigilar": "Sharpe a 3 años de 0,44: peso pequeño, función de diversificación."
    },
    {
     "id": "IE00BDTYYP61",
     "w": 5,
     "rol": "Cupón extra con high yield",
     "motivo": "Duración de 3,03 años, Sharpe a 3 años de 2,06 (el mejor de toda la renta fija seleccionada) y caída máxima de 4,2%. Cuatro estrellas. Añade cupón con peso pequeño.",
     "vigilar": "Calidad B y rentabilidad a 1 año de menos 0,51%. Con el diferencial en el 3,48% ya estrecho, es el primero en sufrir si se abre."
    },
    {
     "id": "LU1883342377",
     "w": 12,
     "rol": "Calidad global",
     "motivo": "Cinco estrellas, Sharpe de 1,30, caída máxima de 8,7% y alfa de 2,36. Núcleo de bolsa de la cartera.",
     "vigilar": "Estado Vigilar por una semana de más 1,9 sigmas. Coste de 1,93%."
    },
    {
     "id": "LU0203975437",
     "w": 12,
     "rol": "Value global defensivo",
     "motivo": "La volatilidad más baja de los fondos de bolsa seleccionados (9,88%), caída máxima de 5,8% y Sharpe de 1,32. Estabiliza la parte de renta variable.",
     "vigilar": "Alfa de menos 0,18 y tres estrellas: se mantiene por perfil, no por rentabilidad extra."
    },
    {
     "id": "LU1670707527",
     "w": 11,
     "rol": "Value europeo",
     "motivo": "Cinco estrellas y el mejor Sharpe de toda la renta variable seleccionada (1,71 a 3 años), volatilidad de 10,1%, caída máxima de 7,2%, alfa de 2,21 y 22,1% anualizado a 3 años. Aporta Europa (65% en zona euro) y estilo value frente al sesgo estadounidense del resto.",
     "vigilar": "Europa con el BCE todavía subiendo tipos. Coste de 1,65%."
    },
    {
     "id": "LU0826452848",
     "w": 10,
     "rol": "Alta convicción global",
     "motivo": "Cinco estrellas, alfa de 6,37 a 3 años, Sharpe de 1,41 y 40,9% de rentabilidad a 1 año. Fondo concentrado que busca batir al mercado.",
     "vigilar": "Gran año: riesgo de reversión. Volatilidad de 14,2% y 47% en EE.UU."
    },
    {
     "id": "LU1244893696",
     "w": 10,
     "rol": "Crecimiento con beta baja",
     "motivo": "Tecnología de datos con beta de 0,37, alfa de 5,53, Sharpe de 1,28, volatilidad de 12,0% y caída máxima de 9,7%: crecimiento con volatilidad contenida para esa temática.",
     "vigilar": "Coste de 2,09%, el más alto de la cartera. Estado Vigilar con una semana de más 1,8 sigmas. El 60% está en EE.UU."
    }
   ]
  },
  {
   "id": "dinamico",
   "nombre": "Dinámico",
   "obj": "Maximizar el crecimiento a largo plazo aceptando caídas de bolsa importantes.",
   "hor": "Ocho años o más",
   "pesos": "15% renta fija, 85% renta variable",
   "tesis": "Cartera casi toda en bolsa, repartida en estilos y regiones para no depender de un solo motor: calidad global, alta convicción, dos fondos value (global y europeo), un fondo de empresas medianas y pequeñas, tecnología con una caída máxima moderada para su categoría, emergentes cuantitativo y disrupción. La renta fija se limita a dos fondos de crédito de duración corta para dar algo de cupón y amortiguar. Es la cartera que más depende de que la bolsa estadounidense no corrija con fuerza, así que se ha repartido entre Europa, emergentes y estilos distintos.",
   "riesgos": [
    "Caída máxima esperable de bolsa de 15% a 20% en una corrección fuerte, con la cartera cayendo unos 13 a 17 puntos.",
    "Concentración en EE.UU. en varios fondos (Jupiter 73%, Groupama 76%, DNB 65%): revisar el peso total.",
    "Tecnología y disrupción pueden caer más que el mercado si suben las rentabilidades de los bonos."
   ],
   "cambiar": [
    "Rebajar DNB Technology y Groupama Global Disruption si la amplitud NYSE sigue débil y el SPX queda bajo el G-Flip varias semanas.",
    "Aumentar el peso del fondo de emergentes si su estado en la web deja de estar en Alerta.",
    "Subir renta fija a 20% si la Fed da señales de pausa y el Treasury baja del 4,5%."
   ],
   "fondos": [
    {
     "id": "IE00008TZ2E8",
     "w": 8,
     "rol": "Colchón de cupón",
     "motivo": "Crédito flexible con duración de 2,39 años y 10,0% anualizado a 3 años. Da cupón y amortigua con poca sensibilidad a tipos.",
     "vigilar": "Calidad media BB."
    },
    {
     "id": "IE00BDTYYP61",
     "w": 7,
     "rol": "Cupón extra con high yield",
     "motivo": "Sharpe a 3 años de 2,06, duración de 3,03 años y caída máxima de 4,2%. Complementa al anterior con más carry.",
     "vigilar": "Calidad B. Si los diferenciales se abren, es el primero en sufrir."
    },
    {
     "id": "LU1883342377",
     "w": 14,
     "rol": "Calidad global",
     "motivo": "Cinco estrellas, Sharpe de 1,30, caída máxima de 8,7% y alfa de 2,36. Núcleo de la cartera de bolsa.",
     "vigilar": "Estado Vigilar por una semana de más 1,9 sigmas. Coste de 1,93%."
    },
    {
     "id": "LU0826452848",
     "w": 12,
     "rol": "Alta convicción global",
     "motivo": "Cinco estrellas, alfa de 6,37 a 3 años, Sharpe de 1,41 y 40,9% a 1 año.",
     "vigilar": "Riesgo de reversión tras un año muy fuerte. Volatilidad de 14,2%."
    },
    {
     "id": "LU2459474701",
     "w": 11,
     "rol": "Value global",
     "motivo": "Rentabilidad de 32,9% a 1 año, Sharpe de 1,22 y caída máxima de 7,2%. Captura la rotación hacia el estilo value; solo un 40% está en zona euro y el resto en otros mercados.",
     "vigilar": "Beta de 1,17 y alfa de menos 0,67 a 3 años: sube más que el mercado, y también puede caer más."
    },
    {
     "id": "LU1670707527",
     "w": 10,
     "rol": "Value europeo",
     "motivo": "Cinco estrellas y Sharpe de 1,71 a 3 años (el mejor de la renta variable seleccionada), con caída máxima de 7,2% y alfa de 2,21. Aporta Europa.",
     "vigilar": "Europa con el BCE subiendo tipos. Coste de 1,65%."
    },
    {
     "id": "IE00BYR8H148",
     "w": 10,
     "rol": "Mediana y pequeña capitalización global",
     "motivo": "Cinco estrellas, 17,3% a 1 año, Sharpe de 1,23 y alfa de 2,82. Aporta empresas más pequeñas, que suelen ir por delante en la recuperación del ciclo.",
     "vigilar": "Un 73% en EE.UU. Entra en vigilancia por una semana de más 1,8 sigmas y la caída máxima a 3 años fue 12,8%."
    },
    {
     "id": "LU0302296495",
     "w": 10,
     "rol": "Tecnología con control de riesgo",
     "motivo": "29,6% anualizado a 3 años, Sharpe de 1,26, alfa de 6,21 y caída máxima de 12,4%, bastante menor que otros fondos de tecnología de la lista (Global Technology Class DE, 23,9%; Echiquier Space, 32,2%).",
     "vigilar": "Un 65% en EE.UU. y temática concentrada: la más sensible a las rentabilidades de los bonos."
    },
    {
     "id": "LU0329355670",
     "w": 8,
     "rol": "Emergentes cuantitativo",
     "motivo": "Cinco estrellas, Sharpe de 1,22, alfa de 4,21 y 20,3% anualizado a 3 años. Casi la mitad en Asia desarrollada. Diversifica fuera de EE.UU. y de Europa.",
     "vigilar": "Alerta en la web: la caída actual consume el 69% de su peor caída a 3 años (9,2%). Peso reducido a 8% por esto."
    },
    {
     "id": "LU1897556517",
     "w": 10,
     "rol": "Disrupción",
     "motivo": "Cinco estrellas, beta de 0,84, alfa de 3,72 y 18,6% anualizado a 3 años. Aporta crecimiento por innovación con menos beta que el mercado.",
     "vigilar": "Un 76% en EE.UU. y caída máxima de 15,2%: solapa en parte con el fondo de tecnología."
    }
   ]
  }
 ],
 "revisiones": [
  {
   "fecha": "05/12/2026",
   "titulo": "Alta inicial",
   "resumen": "Primera propuesta de las tres carteras con los datos del 4 de diciembre. Sin fondos indexados, 10 fondos por cartera y duración corta en renta fija por el ciclo de subidas de tipos.",
   "cambios": []
  }
 ]
};
