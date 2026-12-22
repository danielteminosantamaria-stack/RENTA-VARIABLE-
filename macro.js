/* Datos del apartado Macro. La tarea diaria (Nota diaria) actualiza este fichero.
   Cada variable: g grupo, n nombre, u unidad (% | pb | idx), v valor, d periodo del dato, p valor anterior, pd periodo anterior,
   ser = serie [[etiqueta, valor], ...] (se amplía cada día; con 3 o más puntos se dibuja la línea). */
window.MACRO = {
 "fecha": "22/12/2026",
 "fuentes": "Eurostat, INE, BCE, Reserva Federal y LSEG, recogidos en la Nota diaria",
 "lecturas": {
  "inf": "En la zona euro los precios suben un 3,7% al año en noviembre y en EE.UU. un 3,7%, bastante por encima del objetivo del 2%.",
  "tip": "El BCE subió tipos hasta el 2,75% el 17 de diciembre. La Reserva Federal los tiene en el rango del 4,00% a 4,25%. El Banco de Inglaterra los mantuvo.",
  "bon": "A 10 años, EE.UU. vuelve a pagar algo más del 5%, España el 3,72% y Alemania el 3,18% (cierres del 18 de diciembre). La diferencia entre España y Alemania sigue contenida, en unos 54 puntos básicos.",
  "act": "La zona euro sigue creciendo, pero más despacio: su indicador PMI baja a 51,3 en diciembre. El paro en EE.UU. está en el 4,0%."
 },
 "vars": [
  {
   "id": "ipc_ez",
   "g": "inf",
   "n": "IPC zona euro",
   "u": "%",
   "v": 3.7,
   "d": "nov 2026",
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
   "v": 2.75,
   "d": "17 dic 2026",
   "p": 2.5,
   "pd": "29 oct 2026",
   "dec": 2
  },
  {
   "id": "fed",
   "g": "tip",
   "n": "Tipos Fed (rango objetivo)",
   "u": "%",
   "v": 4.125,
   "d": "9 dic 2026",
   "dec": 2,
   "short": "Tipos Fed",
   "vt": "4,00% a 4,25%"
  },
  {
   "id": "eur12",
   "g": "tip",
   "n": "Euríbor 12 meses",
   "u": "%",
   "v": 3.348,
   "d": "18 dic 2026",
   "p": 3.306,
   "pd": "15 dic 2026",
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
    ],
    [
     "18 dic",
     3.348
    ]
   ]
  },
  {
   "id": "bund",
   "g": "bon",
   "n": "Bono alemán a 10 años",
   "u": "%",
   "v": 3.18,
   "d": "18 dic 2026",
   "p": 3.11,
   "pd": "16 dic 2026",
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
    ],
    [
     "18 dic",
     3.18
    ]
   ]
  },
  {
   "id": "es10",
   "g": "bon",
   "n": "Bono español a 10 años",
   "u": "%",
   "v": 3.72,
   "d": "18 dic 2026",
   "dec": 2,
   "short": "España 10 años",
   "p": 3.66,
   "pd": "16 dic 2026"
  },
  {
   "id": "ust10",
   "g": "bon",
   "n": "Bono EE.UU. a 10 años",
   "u": "%",
   "v": 5.01,
   "d": "21 dic 2026, cierre aproximado",
   "p": 4.9,
   "pd": "16 dic 2026",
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
    ],
    [
     "21 dic",
     5.01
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
   "v": 54,
   "d": "18 dic 2026",
   "p": 55,
   "pd": "16 dic 2026",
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
   "n": "Fed, subida el 27 ene",
   "v": 80
  }
 ],
 "agenda": [
  {
   "f": "23 dic",
   "t": "PCE de EE.UU. (noviembre)",
   "s": "Se espera un subyacente de +0,2% mensual; Oxford Economics apunta a un 3,3% interanual."
  },
  {
   "f": "23 dic",
   "t": "PIB final de EE.UU. (T3)",
   "s": "Previsión de 4,3% anualizado, según Trading Economics."
  },
  {
   "f": "24 dic",
   "t": "Nochebuena y Navidad",
   "s": "Cierran Alemania, Italia y Suiza el 24 y todos los mercados el 25; poca liquidez."
  }
 ]
};
