/* Datos del apartado Macro. La tarea diaria (Nota diaria) actualiza este fichero.
   Cada variable: g grupo, n nombre, u unidad (% | pb | idx), v valor, d periodo del dato, p valor anterior, pd periodo anterior,
   ser = serie [[etiqueta, valor], ...] (se amplía cada día; con 3 o más puntos se dibuja la línea). */
window.MACRO = {
 "fecha": "17/12/2026",
 "fuentes": "Eurostat, INE, BCE, Reserva Federal y LSEG, recogidos en la Nota diaria",
 "lecturas": {
  "inf": "En la zona euro y en EE.UU. los precios suben un 3,7% al año, bastante por encima del objetivo del 2%.",
  "tip": "La Reserva Federal subió tipos al rango del 4,00% a 4,25%. Hoy se espera que el BCE suba los suyos hasta el 2,75%.",
  "bon": "A 10 años, EE.UU. paga cerca del 4,90%, España el 3,66% y Alemania el 3,11%. La diferencia entre España y Alemania se mantiene contenida.",
  "act": "La zona euro sigue creciendo, pero más despacio: su indicador PMI baja a 51,3 en diciembre. El paro en EE.UU. está en el 4,0%."
 },
 "vars": [
  {
   "id": "ipc_ez",
   "g": "inf",
   "n": "IPC zona euro",
   "u": "%",
   "v": 3.7,
   "d": "nov 2026, adelantado",
   "p": 4.0,
   "pd": "oct 2026",
   "ser": [
    [
     "oct",
     4.0
    ],
    [
     "nov",
     3.7
    ]
   ]
  },
  {
   "id": "ipc_es",
   "g": "inf",
   "n": "IPC España",
   "u": "%",
   "v": 4.1,
   "d": "nov 2026, adelantado",
   "p": 4.9,
   "pd": "oct 2026",
   "ser": [
    [
     "oct",
     4.9
    ],
    [
     "nov",
     4.1
    ]
   ]
  },
  {
   "id": "ipc_us",
   "g": "inf",
   "n": "IPC EE.UU.",
   "u": "%",
   "v": 3.7,
   "d": "nov 2026",
   "p": 3.7,
   "pd": "sep 2026",
   "ser": [
    [
     "ago",
     3.4
    ],
    [
     "sep",
     3.7
    ],
    [
     "nov",
     3.7
    ]
   ]
  },
  {
   "id": "pce_us",
   "g": "inf",
   "n": "PCE subyacente EE.UU.",
   "u": "%",
   "v": 3.3,
   "d": "oct 2026",
   "p": 3.0,
   "pd": "ago 2026",
   "ser": [
    [
     "ago",
     3.0
    ],
    [
     "oct",
     3.3
    ]
   ]
  },
  {
   "id": "bce",
   "g": "tip",
   "n": "Tipo de depósito BCE",
   "u": "%",
   "v": 2.5,
   "d": "29 oct 2026",
   "p": 2.5,
   "pd": "10 sep 2026",
   "dec": 2
  },
  {
   "id": "fed",
   "g": "tip",
   "n": "Tipos Fed (punto medio del rango 4,00% a 4,25%)",
   "u": "%",
   "v": 4.125,
   "d": "9 dic 2026",
   "p": 3.875,
   "pd": "28 oct 2026",
   "dec": 2,
   "short": "Tipos Fed",
   "vt": "3,75% a 4,00%"
  },
  {
   "id": "estr",
   "g": "tip",
   "n": "€STR",
   "u": "%",
   "v": 2.44,
   "d": "oct 2026",
   "dec": 2
  },
  {
   "id": "eur12",
   "g": "tip",
   "n": "Euríbor 12 meses",
   "u": "%",
   "v": 3.306,
   "d": "15 dic 2026",
   "p": 3.303,
   "pd": "8 dic 2026",
   "dec": 2,
   "ser": [
    [
     "27 nov",
     3.341
    ],
    [
     "1 dic",
     3.32
    ],
    [
     "8 dic",
     3.303
    ],
    [
     "15 dic",
     3.306
    ]
   ]
  },
  {
   "id": "bund",
   "g": "bon",
   "n": "Bono alemán a 10 años",
   "u": "%",
   "v": 3.11,
   "d": "16 dic 2026",
   "p": 3.17,
   "pd": "9 dic 2026, intradía",
   "dec": 2,
   "short": "Bund 10 años",
   "ser": [
    [
     "26 nov",
     3.25
    ],
    [
     "27 nov",
     3.28
    ],
    [
     "4 dic",
     3.24
    ],
    [
     "9 dic",
     3.17
    ],
    [
     "16 dic",
     3.11
    ]
   ]
  },
  {
   "id": "es10",
   "g": "bon",
   "n": "Bono español a 10 años",
   "u": "%",
   "v": 3.66,
   "d": "16 dic 2026",
   "dec": 2,
   "short": "España 10 años",
   "p": 3.72,
   "pd": "9 dic 2026, intradía"
  },
  {
   "id": "ust10",
   "g": "bon",
   "n": "Bono EE.UU. a 10 años",
   "u": "%",
   "v": 4.9,
   "d": "16 dic 2026",
   "p": 4.94,
   "pd": "9 dic 2026",
   "dec": 2,
   "short": "EE.UU. 10 años",
   "ser": [
    [
     "27 nov",
     4.93
    ],
    [
     "2 dic",
     5.07
    ],
    [
     "3 dic",
     5.097
    ],
    [
     "9 dic",
     4.94
    ],
    [
     "16 dic",
     4.9
    ]
   ]
  },
  {
   "id": "pend",
   "g": "bon",
   "n": "Pendiente 2 a 10 años EE.UU.",
   "u": "pb",
   "v": 16,
   "d": "9 dic 2026, intradía tras la Fed",
   "p": 23,
   "pd": "27 nov 2026",
   "dec": 0
  },
  {
   "id": "pr_es",
   "g": "bon",
   "n": "Prima de riesgo España frente a Alemania",
   "u": "pb",
   "v": 55,
   "d": "16 dic 2026",
   "p": 55,
   "pd": "9 dic 2026, intradía",
   "dec": 0,
   "short": "Prima de riesgo España"
  },
  {
   "id": "pmi_ez",
   "g": "act",
   "n": "PMI compuesto zona euro",
   "u": "idx",
   "v": 51.3,
   "d": "dic 2026, adelantado",
   "dec": 1,
   "p": 51.9,
   "pd": "nov 2026"
  },
  {
   "id": "paro_us",
   "g": "act",
   "n": "Paro EE.UU.",
   "u": "%",
   "v": 4.0,
   "d": "nov 2026",
   "p": 4.1,
   "pd": "oct 2026",
   "dec": 1
  }
 ],
 "expect": [
  {
   "n": "BCE, subida el 17 dic",
   "v": 99
  }
 ],
 "agenda": [
  {
   "f": "17 dic",
   "t": "Reunión del BCE",
   "s": "Se espera una subida de 25 pb, hasta el 2,75% de depósito, y nuevas previsiones hasta 2029"
  },
  {
   "f": "17 dic",
   "t": "Banco de Inglaterra",
   "s": "Saxo espera una subida de 25 pb, hasta el 4,25%"
  },
  {
   "f": "17 dic",
   "t": "IPC final zona euro",
   "s": "Dato de noviembre; el adelantado fue del 3,7% interanual tras el 4,0% de octubre"
  }
 ]
};
