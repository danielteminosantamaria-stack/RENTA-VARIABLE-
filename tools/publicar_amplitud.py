#!/usr/bin/env python3
"""Escribe amplitud.js con los datos de amplitud del NYSE (sin contraseña).

Uso:  python3 tools/publicar_amplitud.py ENTRADA [amplitud.js]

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
    d = str(x or "").strip().split("/")
    if len(d) != 3 or not all(p.strip().isdigit() for p in d):
        return None
    return f"{d[2]}-{d[1].zfill(2)}-{d[0].zfill(2)}"


def filas_xlsx(path):
    import openpyxl
    ws = openpyxl.load_workbook(path, read_only=True, data_only=True)["NYSE"]
    return [list(r) for r in ws.iter_rows(min_row=2, max_row=FILAS + 1, max_col=15, values_only=True)]


def filas_json(path):
    raw = json.load(open(path, encoding="utf-8"))
    if isinstance(raw, list) and raw and isinstance(raw[0], dict) and "text" in raw[0]:
        raw = json.loads(raw[0]["text"])
    return raw["values"] if isinstance(raw, dict) else raw


def main():
    if len(sys.argv) < 2:
        sys.exit(__doc__)
    src, out = sys.argv[1], (sys.argv[2] if len(sys.argv) > 2 else "amplitud.js")
    vals = filas_xlsx(src) if src.lower().endswith((".xlsx", ".xlsm")) else filas_json(src)
    rows = []
    for r in vals:
        r = list(r) + [""] * (15 - len(r))
        f = fecha(r[0])
        if not f:
            continue
        rows.append([f] + [num(r[i]) for i in (1, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14)])
    rows.sort(key=lambda x: x[0])
    rows = rows[-FILAS:]
    if len(rows) < 100:
        sys.exit("Muy pocas filas válidas: no se escribe nada")
    data = {"actualizado": rows[-1][0], "cols": ["f", "nyse", "nmax", "nmin", "ad", "wma", "adn", "rasi", "mcos", "sum", "p50", "p200"], "rows": rows}
    open(out, "w", encoding="utf-8").write(
        "/* Datos de amplitud del NYSE (abiertos). */\nwindow.AMPLITUD_DATA = " + json.dumps(data, separators=(",", ":")) + ";\n")
    print(out, "escrito con", len(rows), "sesiones, hasta", rows[-1][0])


if __name__ == "__main__":
    main()
