/* Datos del apartado Macro. La tarea diaria (Nota diaria) actualiza este fichero.
   Cada variable: g grupo, n nombre, u unidad (% | pb | idx), v valor, d periodo del dato, p valor anterior, pd periodo anterior,
   ser = serie [[etiqueta, valor], ...] (se amplía cada día; con 3 o más puntos se dibuja la línea). */
window.MACRO = {
 "fecha": "09/12/2026",
 "fuentes": "Eurostat, INE, BCE, Reserva Federal y LSEG, recogidos en la Nota diaria",
 "lecturas": {
  "inf": "La inflación baja en Europa (3,7% en la zona euro) pero sigue por encima del objetivo del 2%. En EE.UU. aún se mueve en torno al 3,7%.",
  "tip": "Los bancos centrales siguen subiendo tipos: el mercado da por casi segura una subida de 25 pb de la Fed el 9 de diciembre y del BCE el 17.",
  "bon": "Las rentabilidades de los bonos a 10 años siguen altas: EE.UU. ronda el 5% y el Bund el 3,17%. La prima de riesgo de España baja a unos 55 pb.",
  "act": "La actividad se mantiene: el PMI de la zona euro cerró noviembre en 51,9 (más de 50 es expansión) y el paro en EE.UU. fue del 4,1% en octubre."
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
   "d": "sep 2026",
   "p": 3.4,
   "pd": "ago 2026",
   "ser": [
    [
     "ago",
     3.4
    ],
    [
     "sep",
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
   "n": "Tipos Fed (punto medio del rango 3,75% a 4,00%)",
   "u": "%",
   "v": 3.875,
   "d": "28 oct 2026",
   "p": 3.875,
   "pd": "16 sep 2026",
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
   "v": 3.32,
   "d": "1 dic 2026",
   "p": 3.341,
   "pd": "27 nov 2026",
   "dec": 2,
   "ser": [
    [
     "27 nov",
     3.341
    ],
    [
     "1 dic",
     3.32
    ]
   ]
  },
  {
   "id": "bund",
   "g": "bon",
   "n": "Bono alemán a 10 años",
   "u": "%",
   "v": 3.17,
   "d": "9 dic 2026, intradía",
   "p": 3.24,
   "pd": "4 dic 2026, intradía",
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
    ]
   ]
  },
  {
   "id": "es10",
   "g": "bon",
   "n": "Bono español a 10 años",
   "u": "%",
   "v": 3.72,
   "d": "9 dic 2026, intradía",
   "dec": 2,
   "short": "España 10 años",
   "p": 3.81,
   "pd": "4 dic 2026, intradía"
  },
  {
   "id": "ust10",
   "g": "bon",
   "n": "Bono EE.UU. a 10 años",
   "u": "%",
   "v": 5.097,
   "d": "3 dic 2026, intradía",
   "p": 5.07,
   "pd": "2 dic 2026, intradía",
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
    ]
   ]
  },
  {
   "id": "pend",
   "g": "bon",
   "n": "Pendiente 2 a 10 años EE.UU.",
   "u": "pb",
   "v": 23,
   "d": "27 nov 2026",
   "p": 24,
   "pd": "25 nov 2026",
   "dec": 0
  },
  {
   "id": "pr_es",
   "g": "bon",
   "n": "Prima de riesgo España frente a Alemania",
   "u": "pb",
   "v": 55,
   "d": "9 dic 2026, intradía",
   "p": 57,
   "pd": "4 dic 2026, intradía",
   "dec": 0,
   "short": "Prima de riesgo España"
  },
  {
   "id": "pmi_ez",
   "g": "act",
   "n": "PMI compuesto zona euro",
   "u": "idx",
   "v": 51.9,
   "d": "nov 2026",
   "dec": 1,
   "p": 51.7,
   "pd": "oct 2026"
  },
  {
   "id": "paro_us",
   "g": "act",
   "n": "Paro EE.UU.",
   "u": "%",
   "v": 4.1,
   "d": "oct 2026",
   "p": 4.2,
   "pd": "sep 2026",
   "dec": 1
  }
 ],
 "expect": [
  {
   "n": "Fed, subida el 9 dic",
   "v": 94
  },
  {
   "n": "BCE, subida el 17 dic",
   "v": 94
  }
 ],
 "agenda": [
  {
   "f": "9 dic",
   "t": "Reunión de la Reserva Federal",
   "s": "El mercado descuenta una subida de 25 pb (94%); en foco la senda de tipos para 2027"
  },
  {
   "f": "10 dic",
   "t": "IPC de EE.UU. (noviembre)",
   "s": "Consenso no verificado; el dato anterior fue 3,7% (septiembre)"
  },
  {
   "f": "17 dic",
   "t": "Reunión del BCE",
   "s": "El mercado descuenta una subida de 25 pb (94%)"
  }
 ]
};
