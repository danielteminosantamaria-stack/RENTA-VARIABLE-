#!/usr/bin/env python3
"""Reparte la hoja "Copia de 1 - Monetarios" (CSV) en rv.csv, rf.csv y etf.csv.

Uso: python3 tools/dividir_monetarios.py monetarios.csv carpeta_salida
Los productos que ya estan en la web conservan su tipo (data.js y etfdata.js).
Un ISIN nuevo va a etf si el nombre contiene "ETF"; a rv si su categoria empieza por RV,
Acciones o Equity (o contiene Equity); y a rf en cualquier otro caso. Avisa de cada ISIN nuevo.
"""
import csv, json, re, sys
from pathlib import Path

REPO = Path(__file__).resolve().parent.parent
ISIN = re.compile(r"^[A-Z]{2}[A-Z0-9]{9}\d$")


def leer(p):
    t = (REPO / p).read_text(encoding="utf-8")
    return json.JSONDecoder().raw_decode(t, t.index("{"))[0]


def main(src, out):
    tipo = {}
    for fn in ("data.js", "etfdata.js"):
        for f in leer(fn)["funds"]:
            tipo[f["id"]] = f["t"]
    filas = list(csv.reader(open(src, encoding="utf-8-sig")))
    cab = filas[:2]
    ci = cab[1].index("Categoría")
    res = {"rv": [], "rf": [], "etf": []}
    for r in filas[2:]:
        if not r or not ISIN.match(r[0].strip()):
            continue
        t = tipo.get(r[0].strip())
        if not t:
            cat, nom = r[ci], r[1]
            t = "etf" if re.search(r"\bETF\b", nom) else ("rv" if re.match(r"(RV|Acciones|.*Equity)", cat) else "rf")
            print("ISIN nuevo %s (%s) asignado a %s" % (r[0], nom, t))
        res[t].append(r)
    o = Path(out)
    o.mkdir(parents=True, exist_ok=True)
    for t, rows in res.items():
        with open(o / (t + ".csv"), "w", newline="", encoding="utf-8") as f:
            csv.writer(f).writerows(cab + rows)
        print(t, len(rows))


if __name__ == "__main__":
    main(sys.argv[1], sys.argv[2])
