#!/usr/bin/env python3
"""Mantiene weekly.js: foto semanal fija de cada fondo.

La foto semanal (rentabilidad de la semana w1 y del año ytd) se publica solo cuando todos los fondos
tienen el valor liquidativo del viernes que cierra la semana, y no cambia hasta que ocurra lo mismo
la semana siguiente.
Uso:  python3 tools/build_weekly.py data.js weekly.js [fecha_de_ejecucion AAAA-MM-DD]
"""
import datetime, json, re, sys


def load(path):
    s = open(path, encoding="utf-8").read()
    return json.loads(s[s.index("=") + 1:].rstrip().rstrip(";"))


def dmy(x):
    m = re.match(r"(\d{2})/(\d{2})/(\d{4})$", x or "")
    return datetime.date(int(m[3]), int(m[2]), int(m[1])) if m else None


def wk(d):
    return d - datetime.timedelta(days=d.weekday())  # lunes de esa semana


def update(state, data, today):
    """La foto semanal solo cambia cuando TODOS los fondos tienen el VL de cierre de la semana
    (el del viernes, o el ultimo de la semana si ya empezo la siguiente), todos con la misma fecha."""
    snap, pend = state["f"], state["p"]
    ids = []
    for f in data["funds"]:
        d = dmy(f.get("nd"))
        r = f.get("ret") or {}
        if not d or r.get("w1") is None:
            continue
        i = f["id"]
        ids.append(i)
        e = {"d": f["nd"], "w1": r.get("w1"), "ytd": r.get("ytd")}
        p = pend.get(i)
        if p is None or d >= dmy(p["d"]):
            pend[i] = e
    if not ids:
        return state
    ds = set(pend[i]["d"] for i in ids if i in pend)
    if len(ds) != 1 or any(i not in pend for i in ids):
        return state
    d = dmy(next(iter(ds)))
    if d.weekday() == 4 or wk(today) > wk(d):
        for i in ids:
            promote(snap, i, pend[i])
    return state


def promote(snap, i, e):
    old = dmy((snap.get(i) or {}).get("d"))
    if old is None or dmy(e["d"]) > old:
        snap[i] = dict(e)


if __name__ == "__main__":
    data_path, out = sys.argv[1], sys.argv[2]
    today = datetime.date.fromisoformat(sys.argv[3]) if len(sys.argv) > 3 else datetime.date.today()
    try:
        s = open(out, encoding="utf-8").read()
        st = json.loads(s[s.index("=") + 1:].rstrip().rstrip(";"))
        st = {"f": st.get("f", {}), "p": st.get("p", {})}
    except Exception:
        st = {"f": {}, "p": {}}
    st = update(st, load(data_path), today)
    open(out, "w", encoding="utf-8").write("window.WEEKLY=" + json.dumps(st, separators=(",", ":"), ensure_ascii=False) + ";\n")
    print("weekly.js:", len(st["f"]), "fondos")
