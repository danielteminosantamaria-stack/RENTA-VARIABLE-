/* Datos del apartado Macro. La tarea diaria (Nota diaria) actualiza este fichero.
   Cada variable: g grupo, n nombre, u unidad (% | pb | idx), v valor, d periodo del dato, p valor anterior, pd periodo anterior,
   ser = serie [[etiqueta, valor], ...] (se amplía cada día; con 3 o más puntos se dibuja la línea). */
window.MACRO = {
 "fecha": "10/12/2026",
 "fuentes": "Eurostat, INE, BCE, Reserva Federal y LSEG, recogidos en la Nota diaria",
 "lecturas": {
  "inf": "La inflación baja en Europa (3,7% en la zona euro) pero sigue por encima del objetivo del 2%. En EE.UU. aún se mueve en torno al 3,7%.",
  "tip": "La Reserva Federal subió tipos al rango del 4,00% a 4,25% y apunta a más subidas en 2027. En la zona euro se espera otra del BCE el 17.",
  "bon": "Las rentabilidades siguen altas aunque aflojaron tras la Fed: EE.UU. a 10 años ronda el 4,9% y Alemania el 3,17%. La prima de España está en unos 55 pb.",
  "act": "La zona euro sigue creciendo según su PMI (51,9). En EE.UU. se perdieron 6.000 empleos en noviembre, aunque el paro bajó al 4,0%."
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
   "v": 3.303,
   "d": "8 dic 2026",
   "p": 3.32,
   "pd": "1 dic 2026",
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
   "v": 4.94,
   "d": "9 dic 2026",
   "p": 5.097,
   "pd": "3 dic 2026, intradía",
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
   "v": 4.0,
   "d": "nov 2026",
   "p": 4.1,
   "pd": "oct 2026",
   "dec": 1
  }
 ],
 "expect": [],
 "agenda": [
  {
   "f": "10 dic",
   "t": "IPC de EE.UU. (noviembre)",
   "s": "Se espera un 3,7% interanual en la tasa general y un 2,9% en la subyacente"
  },
  {
   "f": "17 dic",
   "t": "Reunión del BCE",
   "s": "El mercado espera una subida de 25 pb, hasta el 2,75% de depósito"
  }
 ]
};
