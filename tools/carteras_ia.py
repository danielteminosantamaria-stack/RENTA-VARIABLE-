#!/usr/bin/env python3
"""Motor de seleccion de Carteras IA.

Lee data.js (Morningstar) y estado.js, puntua los fondos elegibles, construye tres
carteras de 10 fondos (conservador, moderado, dinamico) con restricciones de
diversificacion y calcula pesos. Escribe un informe JSON (por defecto /tmp/carteras_motor.json)
con la seleccion, los hechos verificados de cada fondo, las alertas a vigilar y el embudo del proceso.

Uso: python3 tools/carteras_ia.py [ruta_repo] [salida.json]
No usa datos externos. Todas las cifras salen de data.js y estado.js.
"""
import json, re, sys, os, math, statistics

REPO = sys.argv[1] if len(sys.argv) > 1 else os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = sys.argv[2] if len(sys.argv) > 2 else "/tmp/carteras_motor.json"


def load(fn):
    t = open(os.path.join(REPO, fn), encoding="utf-8").read()
    return json.JSONDecoder().raw_decode(t[t.index("=") + 1:].strip())[0]


DATA = load("data.js")
try:
    ESTADO = load("estado.js").get("fondos", {})
except Exception:
    ESTADO = {}
FUNDS = DATA["funds"]

# Perfiles: reparto RF/RV, numero de fondos por tramo, pesos de la puntuacion y limites
PERFILES = {
    "conservador": dict(excl=("High yield", "Deuda emergente"), durcap=8, rf=75, rv=25, nrf=6, nrv=4, capRF=22, capRV=10, minw=4, beta=0.5, volmax_rv=14.0, sector_ok=("Infraestructuras",), tech=0,
                        w=dict(sharpe=.25, dd=.25, vol=.15, alpha=.10, mar=.05, stars=.10, y3=.05, cost=.05)),
    "moderado": dict(excl=("Deuda emergente",), durcap=10, rf=45, rv=55, nrf=5, nrv=5, capRF=14, capRV=14, minw=5, beta=0.3, volmax_rv=18.0, sector_ok=("Infraestructuras", "Salud", "Tecnología"), tech=1,
                     w=dict(sharpe=.25, dd=.15, vol=.10, alpha=.15, mar=.05, stars=.10, y3=.10, cost=.10)),
    "dinamico": dict(excl=("Deuda emergente",), durcap=9, rf=15, rv=85, nrf=2, nrv=8, capRF=9, capRV=15, minw=5, beta=0.2, volmax_rv=30.0, sector_ok=("Infraestructuras", "Salud", "Tecnología", "Industria"), tech=1,
                     w=dict(sharpe=.20, dd=.10, vol=.05, alpha=.20, mar=.05, stars=.10, y3=.25, cost=.05)),
}


def num(x):
    try:
        v = float(str(x).replace("%", "").replace(",", "."))
        return v if math.isfinite(v) else None
    except Exception:
        return None


def g(lst, i):
    return lst[i] if isinstance(lst, list) and len(lst) > i and lst[i] is not None else None


def fm(v):
    return {"y3": (v.get("ret") or {}).get("y3"), "y1": (v.get("ret") or {}).get("y1"),
            "sharpe": g(v.get("sharpe"), 1), "vol": g(v.get("vol"), 1), "dd": g(v.get("dd"), 1),
            "alpha": v.get("alpha"), "mar": g(v.get("mar"), 1), "stars": v.get("stars"), "cost": num(v.get("cost"))}


def pctrank(vals, x, higher_better=True):
    xs = [a for a in vals if a is not None]
    if x is None or not xs:
        return None
    below = sum(1 for a in xs if a < x) + 0.5 * sum(1 for a in xs if a == x)
    p = below / len(xs)
    return p if higher_better else 1 - p


def fmt(v, d=1):
    return ("%0." + str(d) + "f") % v if v is not None else "-"


def es(v, d=1):
    return fmt(v, d).replace(".", ",")


# ---------------------------------------------------------------- elegibilidad y embudo
embudo = {"universo": len(FUNDS)}
noidx = [f for f in FUNDS if not f.get("idx")]
embudo["sin_indexados"] = len(noidx)
con3a = [f for f in noidx if fm(f)["y3"] is not None and (fm(f)["dd"] is not None)]
embudo["con_3_anos_de_historia"] = len(con3a)
estrellas = [f for f in con3a if (f.get("stars") or 0) >= 3]
embudo["con_3_o_mas_estrellas"] = len(estrellas)
ELEG = estrellas
RF = [f for f in ELEG if f["t"] == "rf"]
RV = [f for f in ELEG if f["t"] == "rv"]
embudo["elegibles_rf"] = len(RF)
embudo["elegibles_rv"] = len(RV)


def scores(group, prof):
    W = PERFILES[prof]["w"]
    M = {f["id"]: fm(f) for f in group}
    col = lambda k: [M[i][k] for i in M]
    out = {}
    for f in group:
        m = M[f["id"]]
        parts = {
            "sharpe": pctrank(col("sharpe"), m["sharpe"]),
            "dd": pctrank(col("dd"), m["dd"]),  # menos negativo es mejor
            "vol": pctrank(col("vol"), m["vol"], False),
            "alpha": pctrank(col("alpha"), m["alpha"]),
            "mar": pctrank(col("mar"), m["mar"]),
            "stars": (m["stars"] - 1) / 4.0 if m["stars"] else None,
            "y3": pctrank(col("y3"), m["y3"]),
            "cost": pctrank(col("cost"), m["cost"], False),
        }
        have = {k: v for k, v in parts.items() if v is not None}
        wsum = sum(W[k] for k in have)
        s = sum(W[k] * v for k, v in have.items()) / wsum if wsum else 0
        conf = wsum  # confianza: peso de los factores disponibles
        s *= (0.85 + 0.15 * conf)  # penaliza datos incompletos
        out[f["id"]] = {"score": round(s, 4), "parts": {k: (round(v, 3) if v is not None else None) for k, v in parts.items()}, "conf": round(conf, 2)}
    return out


def cat_group(f):
    c = f.get("c") or ""
    if f["t"] == "rf":
        if "Corto" in c: return "RF corto plazo"
        if "Global Macro" in c or c.startswith("Alt"): return "Alternativo macro"
        if "High Yield" in c: return "High yield"
        if "Corporativa" in c: return "Crédito corporativo"
        if "Emergente" in c: return "Deuda emergente"
        return "RF flexible"
    if "Tecnolog" in c: return "Tecnología"
    if "Sector" in c or c.startswith("Acciones Sector"): return "Sector " + c.replace("RV Sector ", "").replace("Acciones Sector ", "")
    if "Emergente" in c: return "Emergentes"
    if "Asia" in c: return "Asia"
    if "Europa" in c or "Zona Euro" in c: return "Europa"
    if "USA" in c: return "EE.UU."
    if "Small" in c or "Med/Peq" in c: return "Pequeña y mediana"
    if "Value" in c: return "Global value"
    if "Growth" in c: return "Global growth"
    return "Global blend"


def us_heavy(f):
    r = f.get("reg")
    return bool(r and "Estados Unidos" in str(r[0]) and (num(r[1]) or 0) >= 60)


def allowed(f, prof):
    P = PERFILES[prof]
    if cat_group(f) in P.get("excl", ()):
        return False
    if f["t"] == "rv":
        v = fm(f)["vol"]
        if v is not None and v > P["volmax_rv"]:
            return False
        c = f.get("c") or ""
        if ("Sector" in c or "Tecnolog" in c):
            if not any(k in c for k in P["sector_ok"]):
                return False
        if "Oro" in c or "Recursos" in c:
            return False
    return True


def adjusted(f, base, chosen, prof):
    P = PERFILES[prof]
    s = base
    cg = cat_group(f)
    s -= 0.12 * sum(1 for x in chosen if cat_group(x) == cg)
    s -= 0.10 * sum(1 for x in chosen if x["g"] == f["g"])
    if f["t"] == "rv" and us_heavy(f):
        s -= 0.07 * sum(1 for x in chosen if x["t"] == "rv" and us_heavy(x))
    if cg == "Tecnología":
        n = sum(1 for x in chosen if cat_group(x) == "Tecnología")
        if n >= P["tech"]:
            return -9
    return s


def build(prof):
    P = PERFILES[prof]
    chosen = []
    SC = {}
    for sleeve, n in (("rf", P["nrf"]), ("rv", P["nrv"])):
        group = [f for f in (RF if sleeve == "rf" else RV) if allowed(f, prof)]
        sc = scores(group, prof)
        SC.update(sc)
        pool = list(group)
        got = []
        while len(got) < n and pool:
            best = max(pool, key=lambda f: (adjusted(f, sc[f["id"]]["score"], chosen + got, prof), f.get("stars") or 0))
            if adjusted(best, sc[best["id"]]["score"], chosen + got, prof) <= -9:
                pool.remove(best); continue
            got.append(best); pool.remove(best)
        chosen += got
    # pesos
    W = {}
    for sleeve in ("rf", "rv"):
        grp = [f for f in chosen if f["t"] == sleeve]
        tot = P[sleeve]
        cap0 = P["capRF" if sleeve == "rf" else "capRV"]
        capf = {f["id"]: (min(cap0, P["durcap"]) if (sleeve == "rf" and (num(f.get("dur")) or 0) >= 4.5) else cap0) for f in grp}
        vols = [fm(f)["vol"] for f in grp if fm(f)["vol"]]
        medv = statistics.median(vols) if vols else 5.0
        raw = {}
        for f in grp:
            v = fm(f)["vol"] or medv
            raw[f["id"]] = max(SC[f["id"]]["score"], 0.05) ** 1.5 * (1.0 / max(v, 0.5)) ** P["beta"]
        w = {k: tot * v / sum(raw.values()) for k, v in raw.items()}
        for _ in range(30):  # recorta a limites y reparte
            over = {k for k, v in w.items() if v > capf[k] + 1e-9}
            under = {k for k, v in w.items() if v < P["minw"]}
            if not over and not under: break
            fixed = {k: (capf[k] if k in over else P["minw"]) for k in over | under}
            free = [k for k in w if k not in fixed]
            rest = tot - sum(fixed.values())
            sraw = sum(raw[k] for k in free) or 1
            w = {k: (fixed[k] if k in fixed else rest * raw[k] / sraw) for k in w}
        # enteros con suma exacta (metodo del mayor resto)
        fl = {k: int(math.floor(v)) for k, v in w.items()}
        rem = tot - sum(fl.values())
        for k in sorted(w, key=lambda k: w[k] - fl[k], reverse=True)[:rem]:
            fl[k] += 1
        W.update(fl)
    return chosen, W, SC


def hechos(f, prof, SC, group):
    m = fm(f)
    ids = [x["id"] for x in group]
    Mg = {x["id"]: fm(x) for x in group}
    def rank(k, hb=True):
        vals = [(Mg[i][k], i) for i in ids if Mg[i][k] is not None]
        vals.sort(key=lambda t: t[0], reverse=hb)
        for pos, (v, i) in enumerate(vals, 1):
            if i == f["id"]:
                return pos, len(vals)
        return None, len(vals)
    H = []
    if m["stars"] and m["stars"] >= 4:
        H.append({"k": "stars", "t": ["", "", "", "", "Cuatro estrellas", "Cinco estrellas"][m["stars"]] + " Morningstar"})
    for k, lab, hb, d in (("sharpe", "Sharpe a 3 años", True, 2), ("dd", "caída máxima a 3 años", True, 1), ("alpha", "alfa a 3 años", True, 2)):
        r, n = rank(k, hb)
        if m[k] is not None and r and n >= 4 and r <= max(2, round(n * 0.25)):
            val = es(abs(m[k]), d) + ("%" if k == "dd" else "")
            if k == "dd": val = es(abs(m[k]), 1) + "%"
            H.append({"k": k, "t": "%s de %s (puesto %d de %d de su grupo)" % (lab, val, r, n)})
    if m["vol"] is not None:
        r, n = rank("vol", False)
        if r and n >= 4 and r <= max(2, round(n * 0.25)):
            H.append({"k": "vol", "t": "volatilidad a 3 años de %s%% (puesto %d de %d de menor a mayor)" % (es(m["vol"], 1), r, n)})
    if m["y3"] is not None:
        H.append({"k": "y3", "t": "%s%% anualizado a 3 años" % es(m["y3"], 1)})
    return H


def vigilar(f, prof):
    m = fm(f); V = []
    e = ESTADO.get(f["id"]) or {}
    if e.get("e") == "ALERTA":
        V.append("estado Alerta en la web (%s)" % (e.get("p") or "movimiento poco común"))
    elif e.get("e") == "VIGILAR":
        V.append("estado Vigilar en la web (%s)" % (e.get("p") or "movimiento reciente"))
    if e.get("c") == "EMPEORA":
        V.append("empeora de estado esta semana")
    if m["y1"] is not None and m["y1"] < 0:
        V.append("rentabilidad a 1 año negativa (%s%%)" % es(m["y1"], 2))
    if f["t"] == "rf":
        d = num(f.get("dur"))
        if d is not None and d >= 4.5:
            V.append("duración de %s años: sensible a subidas de tipos" % es(d, 2))
        if f.get("cal") in ("B", "BB"):
            V.append("calidad crediticia media %s" % f["cal"])
    else:
        if us_heavy(f):
            V.append("%s%% en EE.UU." % es(num(f["reg"][1]), 0))
        if m["dd"] is not None and m["dd"] <= -15:
            V.append("caída máxima a 3 años de %s%%" % es(abs(m["dd"]), 1))
    if m["cost"] is not None and m["cost"] >= 1.9:
        V.append("coste alto (%s%%)" % es(m["cost"], 2))
    b = f.get("beta")
    if b is not None and b >= 1.15:
        V.append("beta de %s: sube y baja más que su referencia" % es(b, 2))
    if m["alpha"] is not None and m["alpha"] < 0:
        V.append("alfa negativo (%s) a 3 años" % es(m["alpha"], 2))
    return V


def main():
    res = {"fecha_datos": DATA["meta"].get("rv"), "embudo": embudo, "perfiles": {}}
    for prof in PERFILES:
        chosen, W, SC = build(prof)
        rfg = [f for f in RF if allowed(f, prof)]
        rvg = [f for f in RV if allowed(f, prof)]
        lst = []
        for f in sorted(chosen, key=lambda f: (f["t"] != "rf", -W[f["id"]])):
            grp = rfg if f["t"] == "rf" else rvg
            lst.append({"id": f["id"], "n": f["n"], "g": f["g"], "t": f["t"], "c": f["c"], "grupo": cat_group(f), "w": W[f["id"]],
                        "score": SC[f["id"]]["score"], "parts": SC[f["id"]]["parts"], "conf": SC[f["id"]]["conf"],
                        "hechos": hechos(f, prof, SC, grp), "vigilar": vigilar(f, prof)})
        # candidatos que quedaron fuera (los 4 mejores por tramo)
        fuera = {}
        for sleeve, grp in (("rf", rfg), ("rv", rvg)):
            sc = scores(grp, prof)
            ids = {f["id"] for f in chosen}
            top = sorted([f for f in grp if f["id"] not in ids], key=lambda f: -sc[f["id"]]["score"])[:4]
            fuera[sleeve] = [{"id": f["id"], "n": f["n"], "score": sc[f["id"]]["score"]} for f in top]
        res["perfiles"][prof] = {"cfg": {k: v for k, v in PERFILES[prof].items() if k in ("rf", "rv", "nrf", "nrv")}, "criterios": PERFILES[prof]["w"],
                                 "fondos": lst, "suma": sum(x["w"] for x in lst), "fuera": fuera,
                                 "gestoras": {g_: sum(x["w"] for x in lst if x["g"] == g_) for g_ in {x["g"] for x in lst}}}
    json.dump(res, open(OUT, "w", encoding="utf-8"), ensure_ascii=False, indent=1)
    print(json.dumps(embudo, ensure_ascii=False))
    for prof, r in res["perfiles"].items():
        print("==", prof, "suma", r["suma"], "fondos", len(r["fondos"]))
        for x in r["fondos"]:
            print("  %3d%% %-3s %-22s %-44s s=%.3f %s" % (x["w"], x["t"], x["grupo"][:22], x["n"][:44], x["score"], "; ".join(x["vigilar"])[:70]))
        print("  gestoras:", r["gestoras"])
        print("  fuera:", [(a["n"][:28], a["score"]) for a in r["fuera"]["rf"][:2]], [(a["n"][:28], a["score"]) for a in r["fuera"]["rv"][:3]])


if __name__ == "__main__":
    main()
