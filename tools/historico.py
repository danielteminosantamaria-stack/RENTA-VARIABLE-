#!/usr/bin/env python3
"""Histórico diario de los fondos y ETF, para calcular el riesgo real de las carteras.

Cada publicación guarda en tools/historico.json las rentabilidades que da la hoja (nunca la variación del VL),
con la fecha de VL de cada fondo. Con ellas se genera historico.js, que es lo que lee la web:
  window.HIST = {"id": [[aaaammdd, ...], [nivel, ...]]}   (nivel 100 = cierre de 2025)

Un solo día da varios puntos: la rentabilidad del año fija el nivel de hoy y las de 1 semana, 1, 3 y 6 meses y 1 año
fijan el nivel de esas fechas pasadas. Cada plazo solo se usa si, donde coincide con días guardados, el error es mínimo.
"""
import calendar, json, statistics
from datetime import date, datetime, timedelta
from pathlib import Path

PLAZOS = ["w1", "m1", "m3", "m6", "y1"]
TOL, MIN_PRUEBAS = 0.03, 20  # % de error mediano admitido y coincidencias necesarias para fiarse de un plazo


def dia(s):
    try:
        return datetime.strptime(s or "", "%d/%m/%Y").date()
    except ValueError:
        return None


def meses_atras(d, n):
    m = d.year * 12 + d.month - 1 - n
    y, m = divmod(m, 12)
    return date(y, m + 1, min(d.day, calendar.monthrange(y, m + 1)[1]))


def origen(d, p):
    return d - timedelta(7) if p == "w1" else meses_atras(d, {"m1": 1, "m3": 3, "m6": 6, "y1": 12}[p])


def anotar(H, funds, cabecera):
    """Añade la foto de hoy. cabecera: fecha de la columna del año en curso de la hoja (dd/mm/aaaa)."""
    hy = dia(cabecera)
    for f in funds:
        d, r = dia(f.get("nd")), f.get("ret") or {}
        if not d or r.get("ytd") is None:
            continue
        e = H.setdefault(f["id"], {"y": {}, "d": {}})
        e["d"][d.isoformat()] = [r["ytd"]] + [r.get(p) for p in PLAZOS]
        for i, v in enumerate(f.get("ann") or []):
            y = (hy.year if hy else d.year) - i
            if v is not None and y < d.year:
                e["y"][str(y)] = v
    return H


def base(e, y):
    """Nivel al cierre del año y-1, con 100 = cierre de 2025."""
    n = 100.0
    for k in range(2026, y):
        if str(k) not in e["y"]:
            return None
        n *= 1 + e["y"][str(k)] / 100
    for k in range(y, 2026):
        if str(k) not in e["y"]:
            return None
        n /= 1 + e["y"][str(k)] / 100
    return n


def directos(e):
    o = {}
    for k, v in e["d"].items():
        d = date.fromisoformat(k)
        b = base(e, d.year)
        if b is not None:
            o[d] = b * (1 + v[0] / 100)
    return o


def plazos_fiables(H):
    err = {p: [] for p in PLAZOS}
    for e in H.values():
        L = directos(e)
        for k, v in e["d"].items():
            d = date.fromisoformat(k)
            for p, r in zip(PLAZOS, v[1:]):
                o = origen(d, p)
                if d in L and r is not None and o in L and o.weekday() < 5:
                    err[p].append(abs((L[d] / L[o] - 1) * 100 - r))
    return {p: len(x) >= MIN_PRUEBAS and statistics.median(x) <= TOL for p, x in err.items()}


def generar(H, activos=None):
    ok, out = plazos_fiables(H), {}
    for i, e in H.items():
        if activos and i not in activos:
            continue
        L = directos(e)
        S = dict(L)
        for k, v in e["d"].items():
            d = date.fromisoformat(k)
            for p, r in zip(PLAZOS, v[1:]):
                o = origen(d, p)
                if ok[p] and d in L and r is not None and o.weekday() < 5 and o not in S:
                    S[o] = L[d] / (1 + r / 100)
        ds = sorted(S)
        out[i] = [[int(d.strftime("%Y%m%d")) for d in ds], [round(S[d], 3) for d in ds]]
    return out, ok


def leer(p):
    try:
        return json.loads(Path(p).read_text(encoding="utf-8"))
    except (OSError, ValueError):
        return {}


def guardar(H, crudo, js, activos=None):
    out, ok = generar(H, activos)
    Path(crudo).write_text(json.dumps(H, separators=(",", ":"), sort_keys=True), encoding="utf-8")
    Path(js).write_text("/* Histórico diario (lo genera tools/historico.py con cada actualización de datos). */\nwindow.HIST="
                        + json.dumps(out, separators=(",", ":")) + ";\n", encoding="utf-8")
    n = [len(v[0]) for v in out.values()]
    return "Histórico: %d productos, de %d a %d días; plazos usados hacia atrás: %s" % (
        len(out), min(n, default=0), max(n, default=0), ", ".join(p for p in PLAZOS if ok[p]) or "ninguno")
