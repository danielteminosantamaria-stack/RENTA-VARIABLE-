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


def filas_xlsx(path, hoja="NYSE", cols=19):
    import openpyxl
    ws = openpyxl.load_workbook(path, read_only=True, data_only=True)[hoja]
    return [list(r) for r in ws.iter_rows(min_row=2, max_row=FILAS + 1, max_col=cols, values_only=True)]


def filas(vals, indices, ancho):
    rows = []
    for r in vals:
        r = list(r) + [""] * (ancho - len(r))
        f = fecha(r[0])
        if f:
            rows.append([f] + [num(r[i]) for i in indices])
    rows.sort(key=lambda x: x[0])
    return rows[-FILAS:]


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
    open(out, "w", encoding="utf-8").write(
        "/* Datos de amplitud del NYSE y del NASDAQ (abiertos). */\nwindow.AMPLITUD_DATA = " + json.dumps(data, separators=(",", ":")) + ";\n")
    print(out, "escrito con", len(rows), "sesiones, hasta", rows[-1][0])


if __name__ == "__main__":
    main()
