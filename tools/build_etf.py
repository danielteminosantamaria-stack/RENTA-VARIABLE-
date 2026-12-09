#!/usr/bin/env python3
"""Convierte la hoja ETF de Morningstar (Drive, pestaña Indexados, CSV) en etfdata.js.
Uso: python3 tools/build_etf.py etf.csv etfdata.js"""
import csv, json, re, sys
sys.path.insert(0, __file__.rsplit("/", 1)[0])
import build_data as B

GEST = [(r"^Amundi", "Amundi"), (r"^L&G", "L&G"), (r"^(Mirae Asset )?Global X", "Global X"), (r"^Invesco", "Invesco"),
        (r"^iShares", "iShares"), (r"^KraneShares", "KraneShares"), (r"^VanEck", "VanEck"),
        (r"^WisdomTree", "WisdomTree"), (r"^Xtrackers", "Xtrackers"), (r"^State Street", "State Street SPDR")]

def gest(n):
    for p, l in GEST:
        if re.search(p, n):
            return l
    return n.split()[0]

def clean(n):
    n = re.sub(r"^Mirae Asset ", "", n)
    n = re.sub(r"^Amundi Index Solutions - ", "", n)
    n = re.sub(r"^iShares VII PLC - ", "", n)
    n = n.replace("State Street SPDR®", "State Street SPDR")
    return re.sub(r"\s*\((EUR|USD|CHF|MXN)\)$", "", n)

rows = list(csv.reader(open(sys.argv[1], encoding="utf-8-sig")))
out = []
for r in rows[2:]:
    if r and r[0].strip() and len(r) >= 118:
        f = B.fund(r, "etf")
        if f:
            f["g"] = gest(f["n"]); f["n"] = clean(f["n"]); out.append(f)
B.validate(out, "ETF")
kept = B.carry_static(out, B.previous(sys.argv[2], "DATAETF"))
if kept:
    print(f"AVISO: {kept} ETF sin coste en la hoja; se mantiene el coste ya publicado")
meta = {"etf": B.fmt(max((f["run"] for f in out), default=""))}
open(sys.argv[2], "w", encoding="utf-8").write("window.DATAETF=" + json.dumps({"meta": meta, "funds": out}, ensure_ascii=False, separators=(",", ":")) + ";\n")
print(len(out), "ETF ->", sys.argv[2], meta)
