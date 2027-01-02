#!/usr/bin/env python3
"""Convierte las hojas "ETF UCITS" y "ETF USA" (ya juntas en etf.csv por dividir_monetarios.py) en etfdata.js.
Cada ETF lleva m = "usa" (ISIN de EE. UU.) o "ucits" (el resto): es la página de la web en la que sale.
Uso: python3 tools/build_etf.py etf.csv etfdata.js"""
import csv, json, re, sys
sys.path.insert(0, __file__.rsplit("/", 1)[0])
import build_data as B

GEST = [(r"^Amundi", "Amundi"), (r"^L&G", "L&G"), (r"^(Mirae Asset )?Global X", "Global X"), (r"^Invesco", "Invesco"),
        (r"^iShares", "iShares"), (r"^KraneShares", "KraneShares"), (r"^VanEck", "VanEck"),
        (r"^WisdomTree", "WisdomTree"), (r"^Xtrackers", "Xtrackers"), (r"^(State Street|SPDR)", "State Street SPDR"),
        (r"^Multi Units Lux", "Amundi"), (r"^Ishares", "iShares"), (r"^First Trust", "First Trust"), (r"^Franklin", "Franklin Templeton"),
        (r"^JPM", "JPMorgan AM"), (r"^HSBC", "HSBC"), (r"^Goldman", "Goldman Sachs AM"), (r"^Vanguard", "Vanguard"), (r"^Fidelity", "Fidelity"),
        (r"^UBS", "UBS"), (r"^Schwab", "Schwab"), (r"^Alerian", "Alerian")]

def gest(n):
    for p, l in GEST:
        if re.search(p, n):
            return l
    return n.split()[0]

def clean(n):
    n = re.sub(r"^Mirae Asset ", "", n)
    n = re.sub(r"^Amundi Index Solutions - ", "", n)
    n = re.sub(r"^iShares VII PLC - ", "", n)
    n = re.sub(r"^HANetf ICAV - ", "HANetf ", n)
    n = re.sub(r"^JPMorgan ETFs \(Ireland\) ICAV -? ?", "JPMorgan ", n)
    n = re.sub(r"^Ishares", "iShares", n)
    n = re.sub(r"(State Street|SPDR)®", r"\1", n).replace("SPDR®", "SPDR")
    n = n.replace("Vanguard Funds PLC - ", "")
    n = re.sub(r"\s+", " ", n.replace("(DE) EUR", "(DE)")).strip()
    return re.sub(r"\s*\((EUR|USD|CHF|MXN)\)$", "", n)

rows = list(csv.reader(open(sys.argv[1], encoding="utf-8-sig")))
out = []
for r in rows[2:]:
    if r and r[0].strip() and len(r) >= 118:
        f = B.fund(r, "etf")
        if f:
            f["g"] = gest(f["n"]); f["n"] = clean(f["n"]); f["m"] = "usa" if f["id"].startswith("US") else "ucits"; out.append(f)
B.validate(out, "ETF")
kept = B.carry_static(out, B.previous(sys.argv[2], "DATAETF"))
if kept:
    print(f"AVISO: {kept} ETF sin coste en la hoja; se mantiene el coste ya publicado")
meta = {"etf": B.fmt(max((f["run"] for f in out), default=""))}
# Foto semanal fija de los ETF (misma regla que los fondos): se guarda en el propio etfdata.js
import datetime, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import build_weekly as BW
state = {"f": {}, "p": {}}
try:
    for line in open(sys.argv[2], encoding="utf-8"):
        if line.startswith("window.WEEKLYETF="):
            st = json.loads(line[len("window.WEEKLYETF="):].strip().rstrip(";"))
            state = {"f": st.get("f", {}), "p": st.get("p", {})}
except OSError:
    pass
for m in ("ucits", "usa"):  # cada hoja cierra su semana por separado
    BW.update(state, {"funds": [f for f in out if f["m"] == m]}, datetime.date.today(), 0.9)
vivos = {f["id"] for f in out}
state = {k: {i: v for i, v in state[k].items() if i in vivos} for k in state}
with open(sys.argv[2], "w", encoding="utf-8") as fh:
    fh.write("window.DATAETF=" + json.dumps({"meta": meta, "funds": out}, ensure_ascii=False, separators=(",", ":")) + ";\n")
    fh.write("window.WEEKLYETF=" + json.dumps(state, ensure_ascii=False, separators=(",", ":")) + ";\n")
print(len(out), "ETF ->", sys.argv[2], meta)
