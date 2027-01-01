#!/usr/bin/env python3
"""Reparte las tres hojas de Drive (CSV) en rv.csv, rf.csv y etf.csv.

Uso: python3 tools/dividir_monetarios.py fondos.csv ucits.csv usa.csv carpeta_salida
  fondos.csv = hoja "FONDOS" (antes "Copia de 1 - Monetarios"); ucits.csv = "ETF UCITS"; usa.csv = "ETF USA".
Todo lo de las dos hojas de ETF va a etf.csv. En FONDOS, los productos que ya estan en la web conservan su tipo
(data.js y etfdata.js) y un ISIN nuevo va a etf si el nombre contiene "ETF"; a rv si su categoria empieza por RV,
Acciones o Equity (o contiene Equity); y a rf en cualquier otro caso. Un ISIN de EE. UU. (como el QQQ) va siempre a etf. Avisa de cada ISIN nuevo y de los repetidos.
"""
import csv, json, re, sys
from pathlib import Path

REPO = Path(__file__).resolve().parent.parent
ISIN = re.compile(r"^[A-Z]{2}[A-Z0-9]{9}\d$")


def leer(p):
    t = (REPO / p).read_text(encoding="utf-8")
    return json.JSONDecoder().raw_decode(t, t.index("{"))[0]


def main(srcs, out):
    tipo = {}
    for fn in ("data.js", "etfdata.js"):
        for f in leer(fn)["funds"]:
            tipo[f["id"]] = f["t"]
    res, vistos, cab = {"rv": [], "rf": [], "etf": []}, {}, None
    for k, src in enumerate(srcs):
        filas = list(csv.reader(open(src, encoding="utf-8-sig")))
        if "Categoría" not in filas[1]:
            sys.exit("ERROR: %s no tiene el formato de la plantilla" % src)
        cab = cab or filas[:2]
        ci, n = filas[1].index("Categoría"), 0
        for r in filas[2:]:
            i = r[0].strip() if r else ""
            if not ISIN.match(i):
                continue
            n += 1
            if i in vistos:
                print("ISIN repetido %s (%s): ya estaba en %s, se ignora en %s" % (i, r[1], vistos[i], src))
                continue
            vistos[i] = src
            t = "etf" if k or i.startswith("US") else tipo.get(i)  # un ISIN de EE. UU. es siempre un ETF americano
            if not t:
                t = "etf" if re.search(r"\bETF\b", r[1]) else ("rv" if re.match(r"(RV|Acciones|.*Equity)", r[ci]) else "rf")
            if i not in tipo:
                print("ISIN nuevo %s (%s) asignado a %s" % (i, r[1], t))
            res[t].append(r)
        if not n:
            sys.exit("ERROR: %s no trae ningun ISIN" % src)
    o = Path(out)
    o.mkdir(parents=True, exist_ok=True)
    for t, rows in res.items():
        with open(o / (t + ".csv"), "w", newline="", encoding="utf-8") as f:
            csv.writer(f).writerows(cab + rows)
        print(t, len(rows))


if __name__ == "__main__":
    if len(sys.argv) != 5:
        sys.exit(__doc__)
    main(sys.argv[1:4], sys.argv[4])
