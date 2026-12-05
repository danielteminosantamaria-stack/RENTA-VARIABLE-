#!/usr/bin/env python3
"""Construye carteras.js a partir del informe del motor (tools/carteras_ia.py).

Uso: python3 tools/carteras_build.py [ruta_repo] [motor.json]
Regenera por perfil la lista de fondos (peso, rol, motivo y vigilar con cifras verificadas) y el
bloque "proceso". Conserva sin tocar lo escrito a mano: obj, hor, pesos, tesis, riesgos, cambiar,
lectura, base, aviso, fecha, proxima y revisiones. Esos textos los actualiza la revision mensual.
"""
import json, os, sys, re
REPO = sys.argv[1] if len(sys.argv) > 1 else os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
MOT = sys.argv[2] if len(sys.argv) > 2 else "/tmp/carteras_motor.json"
mot = json.load(open(MOT, encoding="utf-8"))
txt = open(os.path.join(REPO, "carteras.js"), encoding="utf-8").read()
C = json.JSONDecoder().raw_decode(txt[txt.index("=") + 1:].strip())[0]

ROL = {
 "RF corto plazo": ("Base de corta duración", "Renta fija a corto plazo: limita la sensibilidad a las rentabilidades de los bonos mientras los bancos centrales siguen subiendo tipos."),
 "Crédito corporativo": ("Crédito corporativo", "Bonos de empresas con más cupón que la deuda pública, con más sensibilidad a tipos que la corta duración."),
 "High yield": ("Cupón extra con high yield", "Bonos de menor calidad crediticia que aportan cupón adicional; con peso contenido porque los diferenciales ya están estrechos."),
 "Alternativo macro": ("Diversificador alternativo", "Estrategia macro global con baja correlación con la bolsa y con los bonos."),
 "RF flexible": ("Renta fija flexible", "Gestión flexible de bonos, con libertad para ajustar duración y calidad crediticia."),
 "Deuda emergente": ("Deuda emergente", "Bonos de países emergentes con más cupón y más riesgo."),
 "Europa": ("Bolsa europea", "Aporta exposición a Europa y diversifica el peso de EE.UU. en la renta variable."),
 "Global value": ("Value global", "Estilo value: empresas baratas frente a sus fundamentales, con un perfil más defensivo."),
 "Global blend": ("Núcleo global", "Cartera global que sirve de núcleo de la parte de bolsa."),
 "Global growth": ("Crecimiento global", "Empresas de crecimiento a escala global."),
 "Tecnología": ("Tecnología", "Temática de crecimiento: motor de rentabilidad, con más volatilidad que el resto de la cartera."),
 "Emergentes": ("Emergentes", "Diversifica fuera de los mercados desarrollados."),
 "Asia": ("Asia", "Exposición a Asia fuera de Japón, con ciclo distinto al de EE.UU. y Europa."),
 "Pequeña y mediana": ("Pequeña y mediana capitalización", "Empresas más pequeñas, que suelen ir por delante en la recuperación del ciclo."),
 "EE.UU.": ("Bolsa de EE.UU.", "Exposición directa al mercado estadounidense."),
 "Sector Infraestructuras": ("Infraestructuras", "Activos con ingresos regulados o contractuales, muchos ligados a la inflación."),
 "Sector Salud": ("Salud", "Sector defensivo con crecimiento estructural."),
}


def up(s):
    return s[0].upper() + s[1:] if s else s


for prof in C["perfiles"]:
    m = mot["perfiles"][prof["id"]]
    out = []
    for f in m["fondos"]:
        rol, desc = ROL.get(f["grupo"], (f["grupo"], ""))
        h = [x["t"] for x in f["hechos"]]
        motivo = desc + (" " + up("; ".join([h[0]] + [x for x in h[1:]]).replace("; ", ", ", len(h)) + ".") if h else "")
        vig = up("; ".join(f["vigilar"])) + "." if f["vigilar"] else "Sin alertas en los datos actuales."
        out.append({"id": f["id"], "w": f["w"], "rol": rol, "motivo": motivo, "vigilar": vig, "score": round(f["score"] * 100), "grupo": f["grupo"]})
    prof["fondos"] = out
    prof["criterios"] = m["criterios"]
    prof["fuera"] = {k: [{"n": x["n"], "score": round(x["score"] * 100)} for x in v] for k, v in m["fuera"].items()}
C["proceso"] = mot["embudo"]
C["fecha_datos"] = mot["fecha_datos"]
open(os.path.join(REPO, "carteras.js"), "w", encoding="utf-8").write(
    "/* Carteras IA: las genera tools/carteras_ia.py + tools/carteras_build.py y las revisa cada mes la tarea programada. */\nwindow.CARTERASIA = " + json.dumps(C, ensure_ascii=False, indent=1) + ";\n")
for prof in C["perfiles"]:
    print(prof["id"], len(prof["fondos"]), sum(f["w"] for f in prof["fondos"]))
