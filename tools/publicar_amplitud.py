#!/usr/bin/env python3
"""Escribe amplitud.js con los datos de amplitud del NYSE y del NASDAQ (sin contraseña).

Uso:  python3 tools/publicar_amplitud.py ENTRADA [amplitud.js]

El NASDAQ solo se publica cuando ENTRADA es la hoja .xlsx (pestaña NASDAQ).

ENTRADA puede ser:
  - hoja.xlsx: la hoja de amplitud del Drive exportada a Excel (pestaña NYSE). Es la forma más barata
    para las tareas programadas: download_file_content guarda el archivo en disco sin pasar por el contexto.
  - valores.json: la respuesta de Google Sheets (get_values) de NYSE!A2:O421, una lista de filas con las
    columnas A a O de la pestaña NYSE (la más reciente primero), o un objeto con la clave "values".

Se publican las 420 sesiones más recientes. Si la última sesión aún no trae los porcentajes sobre medias
(se publican más tarde), la web usa el dato de la sesión anterior y lo indica.

Histórico: además se mantiene amplitud_hist.js (NYSE y NASDAQ desde 2006), que la web solo descarga cuando
se elige "5 años" o "20 años" en los gráficos. Con la hoja .xlsx se rehace entero desde la hoja; con
valores.json (solo 420 filas) se añaden o actualizan las sesiones nuevas del NYSE en el histórico existente.
"""
import datetime
import json
import sys

FILAS = 420


def num(x):
    if isinstance(x, (int, float)):
        return float(x)
    s = str(x if x is not None else "").strip()
    if not s:
        return None
    try:
        return float(s.replace(".", "").replace(",", ".")) if "," in s and "." in s else float(s.replace(",", "."))
    except ValueError:
        return None


def fecha(x):
    """datetime de Excel o texto dd/mm/aaaa -> aaaa-mm-dd"""
    if isinstance(x, (datetime.datetime, datetime.date)):
        return x.strftime("%Y-%m-%d")
    s = str(int(x) if isinstance(x, (int, float)) else (x or "")).strip()
    if s.isdigit() and len(s) in (7, 8):  # ddmmaaaa (pestaña NASDAQ)
        s = s.zfill(8)
        return f"{s[4:]}-{s[2:4]}-{s[:2]}"
    d = s.split("/")
    if len(d) != 3 or not all(p.strip().isdigit() for p in d):
        return None
    return f"{d[2]}-{d[1].zfill(2)}-{d[0].zfill(2)}"


def filas_xlsx(path, hoja="NYSE", cols=19, tope=FILAS):
    import openpyxl
    ws = openpyxl.load_workbook(path, read_only=True, data_only=True)[hoja]
    return [list(r) for r in ws.iter_rows(min_row=2, max_row=(tope + 1) if tope else None, max_col=cols, values_only=True)]


def filas(vals, indices, ancho, limite=FILAS):
    rows = []
    for r in vals:
        r = list(r) + [""] * (ancho - len(r))
        f = fecha(r[0])
        if f:
            rows.append([f] + [num(r[i]) for i in indices])
    rows.sort(key=lambda x: x[0])
    return rows[-limite:] if limite else rows


def filas_json(path):
    raw = json.load(open(path, encoding="utf-8"))
    if isinstance(raw, list) and raw and isinstance(raw[0], dict) and "text" in raw[0]:
        raw = json.loads(raw[0]["text"])
    return raw["values"] if isinstance(raw, dict) else raw


def pestana(wb, nombre, indices):
    """Filas [fecha, valores...] de una pestaña, ordenadas de más antigua a más reciente."""
    out = {}
    for r in wb[nombre].iter_rows(min_row=2, values_only=True):
        f = fecha(r[0]) if r and r[0] not in (None, "") else None
        if f:
            out[f] = [num(r[i]) if i < len(r) else None for i in indices]
    return [[f] + out[f] for f in sorted(out)]


def bloque(cols, rows):
    return {"actualizado": rows[-1][0], "cols": cols, "rows": rows}


def extras(path, data):
    """Añade el EuroStoxx a data y escribe bonos.js y sentimiento.js (solo con la hoja .xlsx)."""
    import openpyxl
    wb = openpyxl.load_workbook(path, read_only=True, data_only=True)
    eu = pestana(wb, "EUROSTOXX", (1, 2, 3, 5, 6, 7))[-FILAS:]
    if len(eu) >= 100:
        data["eurostoxx"] = bloque(["f", "idx", "suben", "bajan", "ad", "wma", "adn"], eu)
    # bonos: se cruzan por fecha las pestañas; la línea AD high yield no llega por la API y no se publica
    series = [dict((r[0], r[1]) for r in pestana(wb, n, (1,))) for n in
              ("SP500", "Línea AD Bonos CEF", "Bonos 10 años", "Bonos 30 años", "Ratio Bonos 10 años 2 años")]
    fechas = sorted(set(series[1]) & set(series[2]))[-721:]  # 470 visibles más 251 para calcular el máximo de 12 meses
    bonos = bloque(["f", "sp", "cef", "b10", "b30", "curva"], [[f] + [x.get(f) for x in series] for f in fechas])
    ratios = [dict((r[0], r[1]) for r in pestana(wb, n, (1,))) for n in
              ("Ratio PUT CALL", "SMA10 Ratio PUT CALL", "Límite Superior Ratio PUT CALL", "Límite Inferior Ratio PUT CALL", "Ratio VIX VXV")]
    fechas = sorted(ratios[1])[-FILAS:]
    sent = {
        "aaii": bloque(["f", "sp", "al", "ne", "ba"], pestana(wb, "AAII", (1, 2, 3, 4))[-160:]),
        "ii": bloque(["f", "sp", "al", "ba", "co"], pestana(wb, "INVESTORS INTELLIGENCE", (1, 2, 3, 4))[-160:]),
        "ratios": bloque(["f", "pc", "sma", "sup", "inf", "vxv"], [[f] + [x.get(f) for x in ratios] for f in fechas]),
        "fg": pestana(wb, "FEAR GREED", (1,))[-260:],
    }
    for nombre, var, contenido in (("bonos.js", "BONOS_DATA", bonos), ("sentimiento.js", "SENT_DATA", sent)):
        open(nombre, "w", encoding="utf-8").write("window." + var + " = " + json.dumps(contenido, separators=(",", ":")) + ";\n")
        print(nombre, "escrito")


COLS_NYSE = ["f", "nyse", "nmax", "nmin", "ad", "wma", "adn", "rasi", "mcos", "sum", "p50", "p200", "cmax", "cmin", "vol", "suben", "bajan"]
COLS_NASDAQ = ["f", "idx", "nmax", "nmin", "ad", "wma", "adn", "vol", "suben", "bajan"]


def sin_saltos(rows, tope=0.35):
    """Quita cotizaciones erróneas del índice (columna 1): las que se alejan más de un 35% de la mediana de sus vecinas
    y que las vecinas no confirman. Evita que un dato roto de la hoja estropee la escala de los gráficos."""
    out = []
    for i, r in enumerate(rows):
        v = r[1]
        vec = [x[1] for x in rows[max(0, i - 3):i] + rows[i + 1:i + 4] if x[1]]
        if v and vec:
            m = sorted(vec)[len(vec) // 2]
            if m and abs(v / m - 1) > tope:
                print("  dato descartado:", r[0], v)
                continue
        out.append(r)
    return out


def fusionar(viejas, nuevas):
    """Une por fecha: lo nuevo manda, salvo que venga vacío (los % sobre medias llegan más tarde)."""
    por = {r[0]: r for r in viejas}
    for r in nuevas:
        a = por.get(r[0])
        por[r[0]] = r if a is None else [r[0]] + [n if n is not None else o for n, o in zip(r[1:], a[1:])]
    return [por[f] for f in sorted(por)]


def escribe_hist(nyse, nasdaq, out="amplitud_hist.js"):
    data = {"cols": {"nyse": COLS_NYSE, "nasdaq": COLS_NASDAQ}, "nyse": sin_saltos(nyse)}
    if nasdaq:
        data["nasdaq"] = sin_saltos(nasdaq)
    data["actualizado"] = data["nyse"][-1][0]
    open(out, "w", encoding="utf-8").write(
        "/* Histórico de amplitud del NYSE y del NASDAQ desde 2006. Se carga solo al elegir 5 o 20 años. */\nwindow.AMPLITUD_HIST = "
        + json.dumps(data, separators=(",", ":")) + ";\n")
    print(out, "escrito:", len(data["nyse"]), "sesiones del NYSE" + (", " + str(len(data["nasdaq"])) + " del NASDAQ" if nasdaq else ""))


def hist_previo(ruta="amplitud_hist.js"):
    try:
        t = open(ruta, encoding="utf-8").read()
        return json.loads(t[t.index("=") + 1:].strip().rstrip(";"))
    except (OSError, ValueError):
        return None


def main():
    if len(sys.argv) < 2:
        sys.exit(__doc__)
    src, out = sys.argv[1], (sys.argv[2] if len(sys.argv) > 2 else "amplitud.js")
    xlsx = src.lower().endswith((".xlsx", ".xlsm"))
    vals = filas_xlsx(src) if xlsx else filas_json(src)
    rows = filas(vals, (1, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 18, 2, 3), 19)
    if len(rows) < 100:
        sys.exit("Muy pocas filas válidas: no se escribe nada")
    data = {"actualizado": rows[-1][0], "cols": ["f", "nyse", "nmax", "nmin", "ad", "wma", "adn", "rasi", "mcos", "sum", "p50", "p200", "cmax", "cmin", "vol", "suben", "bajan"], "rows": rows}
    if xlsx:
        nq = filas(filas_xlsx(src, "NASDAQ", 12), (1, 5, 6, 7, 8, 9, 11, 2, 3), 12)
        if len(nq) >= 100:
            data["nasdaq"] = {"actualizado": nq[-1][0], "cols": ["f", "idx", "nmax", "nmin", "ad", "wma", "adn", "vol", "suben", "bajan"], "rows": nq}
        extras(src, data)
    # histórico completo (la hoja trae todas las sesiones); con valores.json solo se actualiza el NYSE
    ruta_hist = out.rsplit("amplitud.js", 1)[0] + "amplitud_hist.js" if out.endswith("amplitud.js") else "amplitud_hist.js"
    if xlsx:
        full_n = filas(filas_xlsx(src, "NYSE", 19, None), (1, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 18, 2, 3), 19, None)
        full_q = filas(filas_xlsx(src, "NASDAQ", 12, None), (1, 5, 6, 7, 8, 9, 11, 2, 3), 12, None)
        if len(full_n) >= 1000:
            escribe_hist(full_n, full_q if len(full_q) >= 1000 else None, ruta_hist)
        else:
            print("Histórico sin cambios: la hoja trae pocas filas")
    else:
        previo = hist_previo(ruta_hist)
        if previo and previo.get("nyse"):
            nyse = fusionar(previo["nyse"], rows)
            escribe_hist(nyse, previo.get("nasdaq"), ruta_hist)
        else:
            print("Histórico sin cambios: no existe amplitud_hist.js y no hay hoja .xlsx")
    open(out, "w", encoding="utf-8").write(
        "/* Datos de amplitud del NYSE y del NASDAQ (abiertos). */\nwindow.AMPLITUD_DATA = " + json.dumps(data, separators=(",", ":")) + ";\n")
    print(out, "escrito con", len(rows), "sesiones, hasta", rows[-1][0])


if __name__ == "__main__":
    main()
