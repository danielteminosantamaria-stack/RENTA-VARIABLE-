#!/usr/bin/env python3
"""Actualiza data.js y etfdata.js desde los CSV de las hojas y resume el resultado.

Uso (desde cualquier carpeta):
  python3 tools/actualizar.py rv.csv rf.csv etf.csv            # solo revisa
  python3 tools/actualizar.py rv.csv rf.csv etf.csv --publicar # revisa, commit y push
Si alguna hoja no está fresca sale con código 3 sin tocar nada; --forzar sigue igualmente.
"""
import csv, json, re, subprocess, sys, tempfile, shutil
from datetime import date, datetime, timedelta
from pathlib import Path
from zoneinfo import ZoneInfo

REPO = Path(__file__).resolve().parent.parent
HOY = datetime.now(ZoneInfo("Europe/Madrid")).date()
ISIN = re.compile(r"^[A-Z]{2}[A-Z0-9]{9}\d$")


def sh(*a, check=True):
    r = subprocess.run(a, cwd=REPO, capture_output=True, text=True)
    if check and r.returncode:
        sys.exit("ERROR en %s: %s" % (" ".join(a[:3]), (r.stderr or r.stdout).strip()[-400:]))
    return r


def hoja(path):
    """ISIN de la hoja con la fecha de su último LAST_RUN."""
    filas = {}
    for r in csv.reader(open(path, encoding="utf-8-sig")):
        if len(r) > 1 and ISIN.match(r[0].strip()) and r[1].strip():
            m = re.findall(r"LAST_RUN\|'?(\d{4}-\d\d-\d\d)", "\n".join(r))
            filas[r[0].strip()] = (r[1].strip(), date.fromisoformat(max(m)) if m else None)
    return filas


def isins_hoja(*paths):
    """Todos los ISIN que siguen en la hoja, aunque su fila venga con Error y sin nombre."""
    return {r[0].strip() for p in paths for r in csv.reader(open(p, encoding="utf-8-sig")) if r and ISIN.match(r[0].strip())}


def conservar(viejo, nuevo, en_hoja, destino):
    """Si un fondo sigue en la hoja pero llega sin datos (fila con Error), mantiene su ficha anterior
    (con su fecha de VL) en vez de borrarlo de la web. Si Daniel lo quita de la hoja, sí desaparece."""
    ids = {f["id"] for f in nuevo["funds"]}
    perdidos = [(k, f) for k, f in enumerate(viejo["funds"]) if f["id"] not in ids and f["id"] in en_hoja]
    if not perdidos:
        return []
    for k, f in perdidos:
        nuevo["funds"].insert(min(k, len(nuevo["funds"])), f)
    t = destino.read_text(encoding="utf-8")
    ini = t.index("{")
    fin = json.JSONDecoder().raw_decode(t, ini)[1]
    cuerpo = json.dumps(nuevo, ensure_ascii=False, separators=(",", ":"))
    destino.write_text(t[:ini] + cuerpo + t[fin:], encoding="utf-8")
    return ["Conservada la ficha anterior (fila con Error en la hoja): %s (VL del %s)" % (f["n"], f.get("nd")) for k, f in perdidos]


def leer(path):
    t = Path(path).read_text(encoding="utf-8")
    return json.JSONDecoder().raw_decode(t, t.index("{"))[0]


def dia(s):
    try:
        return datetime.strptime(s, "%d/%m/%Y").date()
    except (TypeError, ValueError):
        return None


def num(s):
    m = re.search(r"-?[\d.]+", str(s or "").replace(",", ""))
    return float(m.group()) if m else None


def _pascua(y):
    a, b, c = y % 19, y // 100, y % 100
    d, e, f = b // 4, b % 4, (b + 8) // 25
    g = (b - f + 1) // 3
    h = (19 * a + b - d - g + 15) % 30
    i, k = c // 4, c % 4
    l = (32 + 2 * e + 2 * i - h - k) % 7
    m = (a + 11 * h + 22 * l) // 451
    return date(y, (h + l - 7 * m + 114) // 31, ((h + l - 7 * m + 114) % 31) + 1)


def _enesimo(y, mes, dia_sem, n):
    """n-ésimo día de la semana (lunes=0) del mes; n=-1 es el último."""
    if n > 0:
        d = date(y, mes, 1)
        return d + timedelta(days=(dia_sem - d.weekday()) % 7 + 7 * (n - 1))
    d = (date(y + (mes == 12), mes % 12 + 1, 1)) - timedelta(days=1)
    return d - timedelta(days=(d.weekday() - dia_sem) % 7)


def festivos(y):
    """Días sin valor liquidativo ni sesión: calendario TARGET y bolsa de EE. UU. (mismo criterio que la web)."""
    p = _pascua(y)
    fs = {date(y, 1, 1), p - timedelta(days=2), p + timedelta(days=1), date(y, 5, 1), date(y, 12, 26),
          _enesimo(y, 1, 0, 3), _enesimo(y, 2, 0, 3), _enesimo(y, 5, 0, -1), _enesimo(y, 9, 0, 1), _enesimo(y, 11, 3, 4)}
    for d in (date(y, 6, 19), date(y, 7, 4), date(y, 12, 25)):  # si cae en fin de semana, se pasa al viernes o al lunes
        fs.add(d - timedelta(days=1) if d.weekday() == 5 else d + timedelta(days=1) if d.weekday() == 6 else d)
    return fs


def es_habil(d):
    return d.weekday() < 5 and d not in festivos(d.year)


def anterior_habil(d):
    d -= timedelta(days=1)
    while not es_habil(d):
        d -= timedelta(days=1)
    return d


def fresca(path):
    """Algún LAST_RUN de hoy y algún VL del último día hábil o posterior."""
    t = Path(path).read_text(encoding="utf-8-sig")
    runs = re.findall(r"LAST_RUN\|'?(\d{4}-\d\d-\d\d)", t)
    vls = re.findall(r"FECHA\|(\d{4}-\d\d-\d\d)", t) + [m[2] + "-" + m[1] + "-" + m[0] for m in re.findall(r"FECHA\|'?(\d\d)/(\d\d)/(\d{4})", t)]
    ok = bool(runs and vls) and max(runs) == HOY.isoformat() and max(vls) >= anterior_habil(HOY).isoformat()
    return ok, "último LAST_RUN %s, último VL %s" % (max(runs, default="-"), max(vls, default="-"))


def revisar(nombre, viejo, nuevo, filas):
    """Devuelve (publicable, líneas de aviso)."""
    a = {f["id"]: f for f in viejo["funds"]}
    b = {f["id"]: f for f in nuevo["funds"]}
    av = []
    if not b or (len(a) - len(b) > 3 and "--reducir" not in sys.argv):  # --reducir: cambio de hojas a propósito
        return False, ["%s NO publicable: de %d a %d" % (nombre, len(a), len(b))]
    sin_run = [n for n, d in filas.values() if d != HOY]
    if sin_run:
        av.append("Filas sin refrescar hoy (%d): %s" % (len(sin_run), "; ".join(sin_run[:6])))
    faltan = [filas[i][0] for i in filas if i not in b]
    if faltan:
        av.append("En la hoja pero no en la web: " + "; ".join(faltan[:6]))
    for i, f in b.items():
        o, nd = a.get(i), dia(f.get("nd"))
        if not nd or (HOY - nd).days > 4:
            av.append("VL antiguo: %s (%s)" % (f["n"], f.get("nd")))
        if num(f.get("nav")) is None:
            av.append("Sin VL: " + f["n"])
        # el analisis va con las rentabilidades de la hoja, no con la variacion del VL
        d1 = (f.get("ret") or {}).get("d1")
        if d1 is None:
            av.append("Sin rentabilidad del dia: " + f["n"])
        elif abs(d1) > 15:
            av.append("RARO, rentabilidad del dia extrema: %s (%.2f%%)" % (f["n"], d1))
        if not o:
            continue
        od = dia(o.get("nd"))
        if nd and od and nd < od:
            av.append("RARO, la fecha de VL retrocede: %s (%s a %s)" % (f["n"], o["nd"], f["nd"]))
        # aviso solo para mi revision (no va a la web): la variacion del VL frente a la rentabilidad de la hoja
        v0, v1 = num(o.get("nav")), num(f.get("nav"))
        if v0 and v1 and abs(v1 / v0 - 1) > 0.10:
            av.append("RARO, salto de VL: %s (%s a %s)" % (f["n"], o["nav"], f["nav"]))
        misma_divisa = str(o.get("nav"))[:3] == str(f.get("nav"))[:3] == "EUR"
        if v0 and v1 and d1 is not None and misma_divisa and nd and od == anterior_habil(nd):
            var = (v1 / v0 - 1) * 100
            if abs(var - d1) > 0.5:
                av.append("RARO, VL y rentabilidad del día no cuadran: %s (VL %.2f%%, día %.2f%%)" % (f["n"], var, d1))
    return True, av


def main():
    args = [x for x in sys.argv[1:] if not x.startswith("--")]
    if len(args) != 3:
        sys.exit(__doc__)
    rv, rf, etf = (str(Path(x).resolve()) for x in args)
    publicar = "--publicar" in sys.argv
    viejas = ["%s: %s" % (n, i) for n, p in (("RV", rv), ("RF", rf), ("ETF", etf)) for ok, i in [fresca(p)] if not ok]
    if viejas:
        print("NO FRESCA " + "; ".join(viejas))
        if "--forzar" not in sys.argv:
            sys.exit(3)
    sh("git", "pull", "-q", "--rebase", "origin", "main")

    tmp = Path(tempfile.mkdtemp())
    cambiados, avisos = [], []
    trabajos = [
        ("data.js", ["tools/build_data.py", rf, rv], {**hoja(rv), **hoja(rf)}),
        ("etfdata.js", ["tools/build_etf.py", etf], hoja(etf)),
    ]
    en_hoja = {"data.js": isins_hoja(rv, rf), "etfdata.js": isins_hoja(etf)}
    for nombre, cmd, filas in trabajos:
        shutil.copy(REPO / nombre, tmp / nombre)  # el builder conserva datos del anterior
        sh(sys.executable, "-B", *cmd, str(tmp / nombre))
        sh("node", "--check", str(tmp / nombre))
        viejo, nuevo = leer(REPO / nombre), leer(tmp / nombre)
        extra = conservar(viejo, nuevo, en_hoja[nombre], tmp / nombre)
        if extra:
            sh("node", "--check", str(tmp / nombre))
            nuevo = leer(tmp / nombre)
        avisos += extra
        ok, av = revisar(nombre, viejo, nuevo, filas)
        avisos += av
        n = sum(1 for f in nuevo["funds"] if f not in viejo["funds"])
        # publica si cambia algo más que la cabecera "meta" (fondos o la foto semanal)
        resto = lambda p: (p / nombre).read_text(encoding="utf-8").split("\n", 1)[1:]
        distinto = viejo["funds"] != nuevo["funds"] or resto(REPO) != resto(tmp)
        print("%s: %d productos, %d con cambios" % (nombre, len(nuevo["funds"]), n))
        if ok and distinto:
            cambiados.append(nombre)

    # histórico diario: se anota siempre que haya datos publicables; un fallo aquí nunca frena la publicación
    if cambiados:
        try:
            sys.path.insert(0, str(REPO / "tools"))
            import historico
            dat, etf_ = (leer((tmp if n in cambiados else REPO) / n) for n in ("data.js", "etfdata.js"))
            H = historico.leer(REPO / "tools" / "historico.json")
            if not H:
                raise ValueError("tools/historico.json falta o está dañado")
            fondos = dat["funds"] + etf_["funds"]
            historico.anotar(H, fondos, dat["meta"].get("annDate"))
            print(historico.guardar(H, tmp / "historico.json", tmp / "historico.js", {f["id"] for f in fondos}))
            sh("node", "--check", str(tmp / "historico.js"))
            cambiados.append("historico.js")
        except Exception as e:
            avisos.append("El histórico diario no se ha podido anotar: %s" % e)

    print("\n".join(avisos) or "Sin avisos")
    if not cambiados:
        print("Nada que publicar")
        return
    if not publicar:
        print("Publicable (sin publicar): " + ", ".join(cambiados))
        return

    idx = REPO / "index.html"
    html = idx.read_text(encoding="utf-8")
    for nombre in cambiados:
        shutil.copy(tmp / nombre, REPO / nombre)
        html, k = re.subn(r'(src="%s\?v=)(\d+)' % re.escape(nombre), lambda m: m[1] + str(int(m[2]) + 1), html)
        if k != 1:
            sh("git", "checkout", *cambiados)
            sys.exit("ERROR: no encuentro la versión de %s en index.html" % nombre)
    idx.write_text(html, encoding="utf-8")
    if "historico.js" in cambiados:
        shutil.copy(tmp / "historico.json", REPO / "tools" / "historico.json")
        cambiados.append("tools/historico.json")
    sh("git", "add", "index.html", *cambiados)
    sh("git", "-c", "user.name=Claude", "-c", "user.email=noreply@anthropic.com",
       "commit", "-qm", "Actualizacion de datos (%s)" % HOY.strftime("%d/%m/%Y"))
    sh("git", "pull", "-q", "--rebase", "origin", "main")
    sh("git", "push", "-q", "origin", "HEAD:main")
    print("Publicado: " + ", ".join(cambiados))


main()
