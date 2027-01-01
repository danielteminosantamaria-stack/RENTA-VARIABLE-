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


def fin_semana(d):
    """Viernes, o jueves si el viernes es festivo fijo de bolsa (1 de enero, 1 de mayo, 25 de diciembre)."""
    v = d + datetime.timedelta(days=1)
    return d.weekday() == 4 or (d.weekday() == 3 and (v.month, v.day) in ((1, 1), (5, 1), (12, 25)))


def update(state, data, today, minimo=1.0):
    """Guarda, para cada fondo y cada semana, su ultimo valor liquidativo visto (el del viernes si ya
    esta). Asi el VL del viernes no se pierde cuando llega el del lunes. La foto semanal de una semana
    se publica cuando TODOS los fondos tienen su ultimo VL de esa semana con la misma fecha y esa fecha
    es viernes (o la semana ya termino). Se publica la semana mas reciente que cumple la regla.
    minimo: parte de los productos que deben coincidir en la fecha (1 = todos; en los ETF, que son muchos, 0,9)."""
    snap, pend = state["f"], state["p"]
    for i, v in list(pend.items()):  # migra el formato antiguo {id: entrada} a {id: {semana: entrada}}
        if isinstance(v, dict) and "d" in v:
            pend[i] = {wk(dmy(v["d"])).isoformat(): v} if dmy(v["d"]) else {}
    ids = []
    for f in data["funds"]:
        d = dmy(f.get("nd"))
        r = f.get("ret") or {}
        if not d or r.get("w1") is None:
            continue
        i = f["id"]
        ids.append(i)
        e = {"d": f["nd"], "w1": r.get("w1"), "ytd": r.get("ytd")}
        weeks = pend.setdefault(i, {})
        k = wk(d).isoformat()
        if k not in weeks or d >= dmy(weeks[k]["d"]):
            weeks[k] = e
        for old in sorted(weeks)[:-3]:  # solo se conservan las 3 ultimas semanas
            del weeks[old]
    if not ids:
        return state
    for k in sorted({k for i in ids for k in pend.get(i, {})}, reverse=True):
        es = [(i, pend.get(i, {}).get(k)) for i in ids]
        fechas = [e["d"] for _, e in es if e]
        moda = max(set(fechas), key=lambda x: (fechas.count(x), dmy(x)))
        if fechas.count(moda) < minimo * len(ids):
            continue
        d = dmy(moda)
        if fin_semana(d) or wk(today) > wk(d):
            for i, e in es:
                if e and e["d"] == moda:
                    promote(snap, i, e)
            break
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
