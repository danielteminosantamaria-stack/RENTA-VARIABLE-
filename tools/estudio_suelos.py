#!/usr/bin/env python3
"""Calcula suelos.js (pestaña Suelos de Amplitud): qué marcó los suelos del NYSE desde 2007.

Uso:  python3 tools/estudio_suelos.py hoja.xlsx

Son cifras fijas: solo hay que repetirlo si se quiere ampliar el estudio. La lectura de hoy la calcula la
web con amplitud.js y sentimiento.js. Las filas de NCFD se leyeron a mano en el gráfico INDEX:NCFD.
Suelo: mínimo de una caída de al menos el 10% desde el máximo previo, seguido de un rebote de al menos el 10%.
Episodio: la señal se cuenta una vez hasta que pasan más de 20 sesiones sin darse.
"""
import json, sys
import openpyxl
from publicar_amplitud import filas, filas_xlsx, pestana, COLS_NYSE

H = 63


def main():
    src = sys.argv[1]
    R = filas(filas_xlsx(src, "NYSE", 19, None), (1, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 18, 2, 3), 19, None)
    wb = openpyxl.load_workbook(src, read_only=True, data_only=True)
    col = lambda k: [r[COLS_NYSE.index(k)] for r in R]
    F, c, p50, p200, sub, baj = (col(k) for k in ("f", "nyse", "p50", "p200", "suben", "bajan"))
    vol = [None if v is None else 100 * v / (1 + v) for v in col("vol")]
    vxv, pc = (dict((r[0], r[1]) for r in pestana(wb, n, (1,))) for n in ("Ratio VIX VXV", "SMA10 Ratio PUT CALL"))
    n, z, zs = len(R), None, []
    for a, b in zip(sub, baj):
        x = a / (a + b); z = x if z is None else z + (x - z) * 2 / 11; zs.append(z)
    low = lambda a, i, k: min([v for v in a[max(0, i - k + 1):i + 1] if v is not None], default=999)
    lt = lambda a, t: [v is not None and v < t for v in a]
    sig = [
        ("p50", "Menos del 10% de valores sobre su media de 50", lt(p50, 10), 5),
        ("p200", "Menos del 20% de valores sobre su media de 200", lt(p200, 20), 5),
        ("vol90", "Día con el 90% del volumen al alza tras la sobreventa", [vol[i] >= 90 and low(p50, i, 20) < 15 for i in range(n)], 20),
        ("zweig", "Impulso de Zweig", [zs[i] > .615 and min(zs[max(0, i - 9):i + 1]) < .40 for i in range(n)], 20),
        ("vxv", "VIX por encima de 1,1 veces el VXV", [(vxv.get(f) or 0) > 1.1 for f in F], 5),
        ("pc", "Put/call medio de 10 sesiones sobre 1,05", [(pc.get(f) or 0) > 1.05 for f in F], 5),
    ]
    # suelos
    L, hi, lo, h0 = [], c[0], None, None
    for i, v in enumerate(c):
        if lo is None:
            hi = max(hi, v)
            if v <= hi * .9: lo, h0 = i, hi
        else:
            if v < c[lo]: lo = i
            if v >= c[lo] * 1.1: L.append((lo, h0)); lo, hi = None, v
    suelos = []
    fin = lambda a, k: min([n, a + k + 1] + [x for x, _ in L if x > a])  # una señal posterior al suelo siguiente ya es de ese otro
    for i, h in L:
        g = next((j for j in range(i + 1, fin(i, 20)) if sig[2][2][j]), None)
        suelos.append({"f": F[i], "dd": round((c[i] / h - 1) * 100, 1), "p50": round(low(p50, i, 11), 1), "p200": round(low(p200, i, 11), 1),
                       "g": F[g] if g else None, "gn": g - i if g else None, "r": round((c[i + H] / c[i] - 1) * 100, 1)})
    out = []
    for k, nom, s, post in sig:
        ev, last = [], -99
        for i in range(n):
            if s[i]:
                if i - last > 20: ev.append(i)
                last = i
        ev = [i for i in ev if i + H < n]
        r = [(c[i + H] / c[i] - 1) * 100 for i in ev]
        m = [min(range(i, i + H + 1), key=lambda j: c[j]) for i in ev]
        dd = [(c[j] / c[i] - 1) * 100 for i, j in zip(ev, m)]
        w = dd.index(min(dd))
        hit = sum(any(s[j] for j in range(max(0, i - 10), fin(i, post))) for i, _ in L)
        out.append({"k": k, "n": nom, "ep": len(ev), "hit": hit, "r": round(sum(r) / len(r), 1), "pos": round(100 * sum(x > 0 for x in r) / len(r)),
                    "dd": round(sum(dd) / len(dd), 1), "peor": round(dd[w], 1), "pf": F[ev[w]], "pt": F[m[w]]})
    b = [(c[i + H] / c[i] - 1) * 100 for i in range(n - H)]
    # NCFD: [primer cierre < 6]; rentabilidades del NASDAQ
    Q = filas(filas_xlsx(src, "NASDAQ", 12, None), (1,), 12, None); qf = [r[0] for r in Q]; q = [r[1] for r in Q]
    for i in range(1, len(q) - 1):  # cierres rotos de la hoja: media de sus vecinos, sin perder la sesión
        if abs(q[i] / q[i - 1] - 1) > .35: print("  cierre corregido:", qf[i], q[i]); q[i] = (q[i - 1] + q[i + 1]) / 2
    nc = []
    for f in "2020-02-25 2020-03-09 2020-06-11 2022-04-26 2022-06-13 2022-09-23 2023-03-10 2024-04-15 2024-08-05 2024-12-18 2025-04-04".split():
        i = qf.index(f); nc.append([f] + [round((x / q[i] - 1) * 100, 1) + 0.0 for x in (q[i + 21], q[i + H], min(q[i:i + H + 1]))])
    k0 = next(i for i, f in enumerate(qf) if f >= "2019-06-01"); bq = [(q[i + H] / q[i] - 1) * 100 for i in range(k0, len(q) - H)]
    D = {"datos": F[0] + " a " + F[-1], "base": {"r": round(sum(b) / len(b), 1), "pos": round(100 * sum(x > 0 for x in b) / len(b))}, "sig": out, "suelos": suelos,
         "ncfd": nc, "nbase": {"r": round(sum(bq) / len(bq), 1), "pos": round(100 * sum(x > 0 for x in bq) / len(bq))}}
    open("suelos.js", "w", encoding="utf-8").write("/* Qué marcó los suelos del NYSE desde 2007 (tools/estudio_suelos.py). Cifras fijas. */\nwindow.SUELOS = " + json.dumps(D, ensure_ascii=False, separators=(",", ":")) + ";\n")
    for x in out + suelos + nc: print(x)
    print(D["base"], D["nbase"], D["datos"])


main()
