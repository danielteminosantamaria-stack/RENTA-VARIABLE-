#!/usr/bin/env python3
"""Convierte las hojas de Morningstar (exportadas a CSV desde Google Drive)
en data.js, el fichero de datos que lee la web.

Uso:
    python3 tools/build_data.py rf.csv rv.csv data.js

rf.csv  = hoja "Fondos Renta Fija"     (pestaña Indexados, exportada como CSV)
rv.csv  = hoja "Fondos Renta Variable" (pestaña Indexados, exportada como CSV)
"""
import csv
import json
import re
import sys
from datetime import datetime

# Gestora a partir del nombre completo de Morningstar (primer patron que coincida)
MANAGERS = [
    (r"^Renta 4", "Renta 4"),
    (r"^Morgan Stanley", "Morgan Stanley IM"),
    (r"^Man Funds", "Man Group"),
    (r"^Algebris", "Algebris"),
    (r"^PIMCO", "PIMCO"),
    (r"^Buy & Hold", "Buy & Hold"),
    (r"^Vontobel", "Vontobel"),
    (r"M&G", "M&G"),
    (r"^Amundi", "Amundi"),
    (r"^MFS", "MFS"),
    (r"^BlackRock", "BlackRock"),
    (r"^T\. Rowe", "T. Rowe Price"),
    (r"^Alger", "Alger"),
    (r"^JPMorgan", "JPMorgan AM"),
    (r"^Jupiter", "Jupiter"),
    (r"^Findlay", "Findlay Park"),
    (r"^Groupama", "Groupama"),
    (r"^Nomura", "Nomura"),
    (r"^DNB", "DNB"),
    (r"^Federated", "Federated Hermes"),
    (r"^DWS", "DWS"),
    (r"^Goldman", "Goldman Sachs AM"),
    (r"^Goehring", "Goehring & Rozencwajg"),
    (r"^Fidelity", "Fidelity"),
    (r"^Robeco", "Robeco"),
    (r"^Eleva", "Eleva"),
    (r"^Wellington", "Wellington"),
    (r"^CT \(Lux\)", "Columbia Threadneedle"),
    (r"^Polar Capital", "Polar Capital"),
    (r"^Vanguard", "Vanguard"),
    (r"^Allianz", "Allianz GI"),
    (r"^Echiquier", "La Financière de l'Echiquier"),
    (r"^Edmond de Rothschild", "Edmond de Rothschild"),
    (r"BrightGate", "BrightGate"),
]

# Prefijos de "paraguas" que se quitan del nombre (ej. "Man Funds plc - Man Euro...")
UMBRELLAS = [
    r"^Man Funds (VI )?plc - ", r"^Algebris UCITS Funds plc - ",
    r"^Morgan Stanley Investment Funds - ", r"^European Specialist Investment Funds - ",
    r"^Vontobel Fund - ", r"^MFS Meridian Funds - ", r"^T\. Rowe Price Funds SICAV - ",
    r"^Amundi S\.F\. - ", r"^Amundi Funds - ", r"^Alger SICAV - ", r"^JPMorgan Funds - ",
    r"^Robeco Capital Growth Funds - ", r"^Fidelity Funds - ",
    r"^Allianz Global Investors Fund - ", r"^Edmond de Rothschild Fund - ",
    r"^Polar Capital Funds PLC - ", r"^Nomura Funds Ireland plc - ",
    r"^BlackRock Global Funds - ", r"^CT \(Lux\) - ", r"^SIH FCP - ",
]

INDEXED = re.compile(r"^Vanguard")


def manager(name):
    for pat, label in MANAGERS:
        if re.search(pat, name):
            return label
    return name.split()[0]


def clean_name(name):
    for pat in UMBRELLAS:
        if re.search(pat, name):
            return re.sub(pat, "", name)
    return name


def num(s):
    """'▲ 0.19%' / '3.65 %' / '-3.18' -> float, vacio o '-' -> None"""
    if s is None:
        return None
    s = str(s).replace("▲", "").replace("▼", "").replace("%", "").replace(",", "").strip()
    if s in ("", "-", "~"):
        return None
    try:
        return float(s)
    except ValueError:
        return None


def split_num(s):
    """'Estados Unidos 74.46', 'Zona Euro 66,82' o 'Canadá65.73' -> ['Estados Unidos', 74.46] (decimal con punto o con coma)"""
    s = (s or "").strip()
    m = re.match(r"^(.*?)\s*(\d+(?:[.,]\d+)?)$", s)
    if not m:
        return None
    return [m.group(1).strip(), float(m.group(2).replace(",", "."))]


def dmy(s):
    """'2026-12-08' -> '08/12/2026' (las hojas nuevas traen fechas ISO; la web espera dd/mm/aaaa)"""
    s = (s or "").lstrip("'").strip()
    m = re.match(r"^(\d{4})-(\d{2})-(\d{2})", s)
    return f"{m.group(3)}/{m.group(2)}/{m.group(1)}" if m else s


def es_num(t):
    """'9.576,05' -> 9576.05 (formato español de las hojas Copia); None si no es un número"""
    t = (t or "").strip()
    if not re.match(r"^-?[\d.]+(,\d+)?$", t):
        return None
    try:
        return float(t.replace(".", "").replace(",", "."))
    except ValueError:
        return None


def importe(s, divisa):
    """'34.58', 'USD' -> '34.58 USD' (la hoja guarda la divisa aparte; sin dato, EUR).
    Las hojas Copia traen '9.576,05 EUR' (número y divisa juntos, formato español)."""
    m = re.match(r"^\s*([-\d.,]+)\s+([A-Z]{3})\s*$", s or "")
    if m and es_num(m.group(1)) is not None:
        return f"{es_num(m.group(1)):,.2f} {m.group(2)}"
    v = num(s)
    return "" if v is None else f"{v:,.2f} {divisa or 'EUR'}"


def precio(s, divisa):
    """VL: 'EUR 15,66' (hojas Copia) o '15.79' + divisa aparte -> 'EUR 15.79'"""
    s = (s or "").strip()
    m = re.match(r"^([A-Z]{3})\s+([-\d.,]+)$", s)
    if m and es_num(m.group(2)) is not None:
        return f"{m.group(1)} {es_num(m.group(2)):.2f}"
    if re.match(r"^[A-Z]{3}\s+-?$", s) or s in ("-", "--"):
        return ""  # la hoja no trae el VL de este producto
    return ((divisa or "EUR") + " " + s) if s else ""


def coma(s):
    """'1.67%' o '1,67%' -> '1,67%' (la coma del coste es decimal, no de miles)"""
    t = str(s or "").replace("%", "").strip()
    if "," in t:
        t = t.replace(".", "").replace(",", ".")
    v = num(t)
    return "" if v is None else f"{v:.2f}".replace(".", ",") + "%"


def reg_col(s):
    """'Canada (65.7%)' (columna visible) -> ['Canada', 65.7]"""
    m = re.match(r"^(.*?)\s*\((\d+(?:[.,]\d+)?)%\)\s*$", (s or "").strip())
    return [m.group(1).strip(), float(m.group(2).replace(",", "."))] if m else None


def scale(v, k):
    return None if v is None else round(v * k, 2)


def parse_kv(raw):
    parts = raw.split("|")
    d = {}
    for i in range(0, len(parts) - 1, 2):
        d[parts[i]] = parts[i + 1].strip()
    return d


def trio(d, prefix, scale=1.0):
    out = []
    for suf in ("1", "3", "5"):
        v = num(d.get(f"{prefix}_{suf}"))
        out.append(None if v is None else round(v * scale, 2))
    return out


def fund(row, kind):
    # la celda con todos los datos es la columna DN; detrás puede haber columnas propias (como "Score nuevo")
    crudo = next((c for c in row if "|NOMBRE|" in c), "")
    d = parse_kv(crudo.lstrip("'"))
    if (d.get("STATUS") or row[3]).strip() != "DONE":
        return None
    name = d.get("NOMBRE") or row[1]
    mid = d.get("ID") or row[4]
    acum = (d.get("ACUMULADA") or "").split("~")
    acum += ["-"] * (10 - len(acum))
    ret = dict(zip(["d1", "w1", "m1", "m3", "m6", "ytd", "y1", "y3", "y5", "y10"],
                   [num(x) for x in acum[:10]]))
    anual = [num(x) for x in (d.get("ANUAL") or "").split("~")] if d.get("ANUAL") else []
    stars = re.search(r"img/(\d)stars", d.get("RATING", ""))
    last = (d.get("LAST_RUN") or "").lstrip("'")[:10]
    while anual and anual[-1] is None:
        anual.pop()
    dd = [num(d.get(f"DRAWDOWN_{k}")) for k in ("1", "3", "5", "10", "MAX")]
    f = {
        "id": row[0],
        "n": clean_name(name),
        "g": manager(name),
        "c": d.get("CATEGORIA", ""),
        "t": kind,
        "idx": bool(INDEXED.search(name)),
        "stars": int(stars.group(1)) if stars else None,
        "cost": coma(d.get("COSTE_NETO", "")),
        "cre": dmy(d.get("CREACION", "")),
        "aum": importe(d.get("PATRIMONIO", ""), d.get("DIVISA_PATRIMONIO")),
        "aumc": importe(d.get("PATRIMONIO_CLASE", ""), d.get("DIVISA_PATRIMONIO_CLASE")),
        "nd": dmy(d.get("FECHA", "")),
        # el valor liquidativo va en la divisa de la clase; las rentabilidades, en euros
        "nav": precio(d.get("PRECIO"), d.get("DIVISA")),
        "top10": num(d.get("TOP_10")),
        "mix": [num(d.get("ACCIONES")), num(d.get("OBLIGACIONES")),
                num(d.get("EFECTIVO")), num(d.get("OTRO"))],
        "nEq": num(d.get("TOTAL_ACCIONES")),
        "nBo": num(d.get("TOTAL_OBLIGACIONES")),
        "per": num(d.get("PER")), "pcf": num(d.get("PCF")), "gro": num(d.get("CRECIMIENTO")),
        "cap": [num(d.get(k)) for k in ("CAP_GIGANTE", "CAP_GRANDE", "CAP_MEDIANO",
                                        "CAP_PEQUENO", "CAP_MICRO")],
        "reg": split_num(d.get("RV_REGION")) or reg_col(row[36]),
        "sec": split_num(d.get("RV_SECTOR")) or reg_col(row[37]),
        "vto": num(d.get("RF_VTO")),
        "dur": num(d.get("RF_DURACION")),
        "cal": d.get("RF_CALIDAD") or None,
        "ret": ret,
        "ann": anual,
        "vol": trio(d, "VOLATILIDAD"),
        "dd": dd,
        # la hoja puede dar el peor mes como fraccion (-0.0773) o ya en porcentaje ("-7.73%")
        "worst": [scale(num(d.get(f"WORST_MONTH_{k}")), 1 if "%" in str(d.get(f"WORST_MONTH_{k}") or "") else 100) for k in ("1", "3", "5")],
        "pos": trio(d, "RATIO", 100.0),
        "sharpe": trio(d, "SHARPE"),
        "sortino": trio(d, "SORTINO"),
        "mar": trio(d, "MAR"),
        "skew": trio(d, "ASIMETRIA"),
        "kurt": trio(d, "CURTOSIS"),
        "score": [num(d.get("SCORE_1")), num(d.get("SCORE_3")), num(d.get("SCORE_5")), num(d.get("SCORE_TOTAL"))],
        "rmed": num(d.get("RENTABILIDAD_MEDIA")),
        "mrent": d.get("RENTABILIDAD_MORNINGSTAR") or None,
        "mris": d.get("RIESGO_MORNINGSTAR") or None,
        "alpha": num(d.get("ALPHA")),
        "beta": num(d.get("BETA")),
        "r2": num(d.get("RATIO_CUADRADO")),
        "ms": ("https://global.morningstar.com/es/inversiones/fondos/%s/cotizacion" % mid) if mid else None,
        "ficha": "https://www.inversis.com/fondos/contenidos/kiid/%s_kiid_es_ES.pdf" % row[0],
        "informe": "https://www.inversis.com/fondos/contenidos/inf_semestral/%s_inf_semestral_es_ES.pdf" % row[0],
        "xray": ("https://lt.morningstar.com/j2uwuwirpv/xraypdf/default.aspx?LanguageId=es-ES&CurrencyId=EUR&securityIds=%s&marketValues=1%%7C&typeids=FO%%7C" % mid) if mid else None,
        "run": last,
    }
    if row[0].startswith("US") and d.get("LEGACY_URL"):  # la ficha global en español de Morningstar no abre los ETF de EE. UU., y no tienen documentos en Inversis
        f["ms"], f["ficha"], f["informe"] = d["LEGACY_URL"], None, None
    return sanitize(uno_enero(f))


def uno_enero(f):
    """El 1 de enero no hay mercado: Morningstar repite el precio del último cierre, pone el año a cero y lo fecha el día 1.
    Se devuelve al 31 de diciembre, con la rentabilidad del año cerrado (a esa fecha es la de 1 año)."""
    m = re.match(r"^01/01/(\d{4})$", f.get("nd") or "")
    r = f.get("ret") or {}
    if m and not r.get("ytd"):
        f["nd"] = "31/12/%d" % (int(m.group(1)) - 1)
        r["ytd"], r["d1"] = r.get("y1"), None
    return f


SHORT = ("d1", "w1", "m1", "m3", "m6", "ytd", "y1")


def sanitize(f):
    """Morningstar devuelve a veces ceros en lugar de huecos cuando no tiene datos de un fondo.
    Si todas las rentabilidades de corto plazo son 0 exacto, esos ceros se tratan como datos que faltan
    (rentabilidades, años naturales y ratios), para que no salgan como +0,00% ni entren en rankings.
    Una volatilidad de 0 tampoco es posible en un fondo: se trata siempre como dato que falta."""
    ret = f.get("ret") or {}
    if all(ret.get(k) == 0 for k in SHORT):
        for k in list(ret):
            if ret[k] == 0:
                ret[k] = None
        f["ann"] = [None if v == 0 else v for v in (f.get("ann") or [])]
        for key in ("vol", "sharpe", "sortino", "mar", "pos", "skew", "kurt", "worst"):
            f[key] = [None if v == 0 else v for v in (f.get(key) or [])]
    f["vol"] = [None if v == 0 else v for v in (f.get("vol") or [])]
    # una caída máxima menor que el peor mes del mismo plazo es imposible: es un error del proveedor y arrastra al MAR
    for k in range(3):
        d, w = f["dd"][k], f["worst"][k]
        if d is not None and w is not None and w < -2 and abs(d) < abs(w) * 0.5:
            f["dd"][k] = None
            f["mar"][k] = None
    return f


# Fondos que Daniel ha decidido sacar de la web (Fondos Selección 50): se descartan aunque sigan en las hojas.
EXCLUIDOS = {
    "LU2482630675",  # M&G Total Return Credit Investment P EUR Acc
    "IE00BDT57Y96",  # PIMCO GIS Low Duration Income E Hedged
    "LU0599946893",  # DWS Concept Kaldemorgen EUR LC
}


def load(path, kind):
    rows = list(csv.reader(open(path, encoding="utf-8")))
    out = []
    for r in rows[2:]:
        # Sin nombre = Morningstar devolvió la ficha vacía aunque ponga DONE: se trata como fila con Error
        if r and r[0].strip() and len(r) >= 118 and r[1].strip():
            f = fund(r, kind)
            if f and f.get("id") not in EXCLUIDOS:
                out.append(f)
    return out


def fmt(date_iso):
    try:
        return datetime.strptime(date_iso, "%Y-%m-%d").strftime("%d/%m/%Y")
    except ValueError:
        return ""


def previous(path, var):
    """Lee los fondos publicados antes en `path` (window.<var>={...}) para rellenar datos fijos que falten."""
    try:
        for line in open(path, encoding="utf-8"):
            if line.startswith(f"window.{var}="):
                d = json.loads(line[len(f"window.{var}="):].strip().rstrip(";"))
                return {x["id"]: x for x in d.get("funds", [])}
    except (OSError, ValueError):
        pass
    return {}


def carry_static(funds, prev):
    """El coste de un fondo casi no cambia: si Morningstar lo deja en blanco, se mantiene el ya publicado."""
    n = 0
    for f in funds:
        old = prev.get(f["id"])
        if old and not f.get("cost") and old.get("cost"):
            f["cost"] = old["cost"]
            n += 1
    return n


DATE = re.compile(r"^\d{2}/\d{2}/\d{4}$")


def validate(funds, label):
    """Corta la publicacion si las hojas vuelven a cambiar de formato (fechas, numeros, enlaces)."""
    bad = []
    for f in funds:
        if not DATE.match(f.get("nd") or "") or not DATE.match(f.get("cre") or ""):
            bad.append(f"{f['n']}: fecha con formato raro (VL {f.get('nd')!r}, creacion {f.get('cre')!r})")
        elif f.get("nav") and not re.match(r"^[A-Z]{3} [\d.]+$", f.get("nav") or ""):
            bad.append(f"{f['n']}: valor liquidativo raro {f.get('nav')!r}")
        elif f.get("cost") and not re.match(r"^\d+,\d{2}%$", f["cost"]):
            bad.append(f"{f['n']}: coste raro {f['cost']!r}")
        elif any(x and (re.search(r"[\d,.]$", x[0]) or not 0 <= x[1] <= 101) for x in (f.get("reg"), f.get("sec"))):
            bad.append(f"{f['n']}: región o sector mal leído {f.get('reg')!r} {f.get('sec')!r}")
        elif any(v is not None and v > 100 for v in (f.get("worst") or [])):  # fondos nuevos de RF pueden no tener meses negativos (peor mes +0,06%)
            bad.append(f"{f['n']}: peor mes positivo {f['worst']}")
    n = len(funds)
    if n and sum(1 for f in funds if f["ret"].get("y1") is None) > 0.3 * n:
        bad.append("mas del 30% de los fondos sin rentabilidad a 1 año")
    if bad:
        print(f"ERROR de formato en {label}: no se publica.", *bad[:10], sep="\n  ")
        sys.exit(2)


def main():
    if len(sys.argv) != 4:
        sys.exit(__doc__)
    rf, rv, out = sys.argv[1:]
    funds_rf, funds_rv = load(rf, "rf"), load(rv, "rv")
    header = list(csv.reader(open(rv, encoding="utf-8")))[1]
    ann_date = next((c for c in header if re.fullmatch(r"\d{2}/\d{2}/\d{4}", c.strip())), "")
    meta = {
        "rf": fmt(max((f["run"] for f in funds_rf), default="")),
        "rv": fmt(max((f["run"] for f in funds_rv), default="")),
        "annDate": ann_date,
    }
    payload = {"meta": meta, "funds": funds_rf + funds_rv}
    validate(payload["funds"], "fondos")
    kept = carry_static(payload["funds"], previous(out, "DATA"))
    if kept:
        print(f"AVISO: {kept} fondos sin coste en la hoja; se mantiene el coste ya publicado")
    # Foto semanal fija (ultimo valor liquidativo de cada semana), guardada en el propio data.js
    import datetime, os
    sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
    import build_weekly as BW
    state = {"f": {}, "p": {}}
    try:
        for line in open(out, encoding="utf-8"):
            if line.startswith("window.WEEKLY="):
                st = json.loads(line[len("window.WEEKLY="):].strip().rstrip(";"))
                state = {"f": st.get("f", {}), "p": st.get("p", {})}
    except OSError:
        pass
    BW.update(state, payload, datetime.date.today())
    with open(out, "w", encoding="utf-8") as fh:
        fh.write("window.DATA=" + json.dumps(payload, ensure_ascii=False, separators=(",", ":")) + ";\n")
        fh.write("window.WEEKLY=" + json.dumps(state, ensure_ascii=False, separators=(",", ":")) + ";\n")
    print(f"RF: {len(funds_rf)} fondos, RV: {len(funds_rv)} fondos -> {out}")


if __name__ == "__main__":
    main()
