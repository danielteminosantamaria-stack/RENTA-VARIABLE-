# Cambios en las carteras modelo

Lo mantiene `tools/revisar_modelos.js` (revisión trimestral). Un fondo incorporado no se cambia otra vez hasta pasados 90 días.
- 2026-12-26 | equilibrado | LU0329355670 (fuera de la web) | LU1648456991 (Robeco QI Emerging Markets 3D Active Equities D EUR) | Robeco QI Emerging Markets Active Equities salió de la hoja; lo sustituye su sucesor 3D Active (misma categoría, Sharpe 3A 1,21 frente a 1,07 y alpha 5,26 frente a 2,94)
- 2026-12-26 | agresivo | LU0329355670 (fuera de la web) | LU1648456991 (Robeco QI Emerging Markets 3D Active Equities D EUR) | Robeco QI Emerging Markets Active Equities salió de la hoja; lo sustituye su sucesor 3D Active (misma categoría, Sharpe 3A 1,21 frente a 1,07 y alpha 5,26 frente a 2,94)
- 2026-12-26 | agresivo-mas | LU0329355670 (fuera de la web) | LU1648456991 (Robeco QI Emerging Markets 3D Active Equities D EUR) | Robeco QI Emerging Markets Active Equities salió de la hoja; lo sustituye su sucesor 3D Active (misma categoría, Sharpe 3A 1,21 frente a 1,07 y alpha 5,26 frente a 2,94)
- 2026-12-28 | conservador | LU0203975437 (Robeco BP Global Premium Equities D EUR) | LU2459474701 (Contrarian Value A1 EUR) | Misma categoría: Sharpe 3A 1,48 frente a 1,49, alpha -0,68 frente a -1,88, 4 estrellas frente a 3 y menor coste
- 2026-12-28 | equilibrado | LU1648456991 (fuera de la web) | IE00B88WFS66 (Federated Hermes Asia ex-Japan Equity Fund Class R EUR Accumulating) | Robeco QI Emerging Markets 3D salió de la hoja por decisión de Daniel; queda este como único fondo activo de emergentes y Asia (Sharpe 3A 1,03, alpha 2,39, 4 estrellas)
- 2026-12-28 | agresivo | LU1648456991 (fuera de la web) | IE00B88WFS66 (Federated Hermes Asia ex-Japan Equity Fund Class R EUR Accumulating) | Robeco QI Emerging Markets 3D salió de la hoja por decisión de Daniel; queda este como único fondo activo de emergentes y Asia (Sharpe 3A 1,03, alpha 2,39, 4 estrellas)
- 2026-12-28 | agresivo-mas | LU1648456991 (fuera de la web) | IE00B88WFS66 (Federated Hermes Asia ex-Japan Equity Fund Class R EUR Accumulating) | Robeco QI Emerging Markets 3D salió de la hoja por decisión de Daniel; queda este como único fondo activo de emergentes y Asia (Sharpe 3A 1,03, alpha 2,39, 4 estrellas)
- 2026-12-28 | agresivo | LU0203975437 (Robeco BP Global Premium Equities D EUR) | LU1883342377 (Global Equity A EUR (C)) | Mismo bloque global, pasa de value a blend: alpha 1,37 frente a -1,88, 5 estrellas frente a 3, Sharpe 3A 1,42 frente a 1,49
- 2026-12-28 | agresivo-mas | LU0203975437 (Robeco BP Global Premium Equities D EUR) | LU1883342377 (Global Equity A EUR (C)) | Mismo bloque global, pasa de value a blend: alpha 1,37 frente a -1,88, 5 estrellas frente a 3, Sharpe 3A 1,42 frente a 1,49
- 2026-12-28 | agresivo-mas | LU0757431738 (Global Technology Class DE) | LU0171305526 (World Gold Fund A2 (EUR)) | Sale de la hoja por decisión de Daniel; su 8% se reparte entre oro (5%) y DNB Technology (3%), con Sharpe 3A estimado 1,64 frente a 1,56

## Cambios de pesos del 2026-12-28 (mismos bloques)

* conservador: IE000JM1MJ59 20→25, LU2278574988 10→5, LU1706854152 15→5, ES0176954008 10→20, LU0826452848 8→7, LU2459474701 7→8
* moderado: IE000JM1MJ59 15→25, LU2278574988 10→0, LU1706854152 15→0, ES0176954008 0→15, LU0826452848 10→8, LU2459474701 8→10
* equilibrado: IE000JM1MJ59 15→20, LU2278574988 10→5, LU0826452848 12→9, LU2459474701 10→13
* agresivo: LU0826452848 14→11, LU2459474701 12→16, LU1883342377 8→7, LU0302296495 8→10, IE000JMRXFF8 6→4
* agresivo-mas: LU0826452848 14→12, LU2459474701 14→16, LU0302296495 10→13, LU0757431738 8→0, LU0171305526 0→5

## Rediseño del 2026-12-28 (petición de Daniel)

Hasta doce fondos por cartera, al menos un fondo de renta fija y uno de renta variable de Renta 4 en cada una, y sin oro.

* conservador-mas: LU1706854152 20→15, ES0176954008 10→15, LU2278574988 20→10, ES0128522002 0→7, ES0173057011 0→3
* conservador: LU2278574988 5→0, LU1670707527 5→6, LU0826452848 7→6, LU2459474701 8→6, ES0128522002 0→5, ES0173057011 0→2
* moderado: IE000JM1MJ59 25→21, LU0826452848 8→6, LU2459474701 10→12, LU1232087814 6→4, LU0302296495 4→6, IE000JMRXFF8 4→2, ES0128522002 0→4, ES0173057011 0→2
* equilibrado: LU2278574988 5→0, LU0826452848 9→6, LU1232087814 8→6, IE00B88WFS66 7→5, LU0302296495 8→10, IE000JMRXFF8 5→3, ES0128522002 0→5, LU1883342377 0→4, ES0173057011 0→3
* agresivo: IE000JM1MJ59 10→6, LU0826452848 11→10, LU1883342377 7→8, LU1232087814 10→8, IE00B88WFS66 8→6, LU0302296495 10→12, IE000JMRXFF8 4→3, ES0128522002 0→4, ES0173057011 0→3
* agresivo-mas: LU1670707527 14→15, LU0826452848 12→14, IE00B88WFS66 10→5, LU0302296495 13→15, IE000JMRXFF8 6→5, LU0171305526 5→0, ES0128522002 0→3, ES0173057011 0→3

## Segundo rediseño del 2026-12-28 (petición de Daniel)

Más peso en fondos globales, MFS y Amundi; Renta 4 EEUU con un 6% donde está; AB Select US completa la parte americana. Amundi Income Opportunities es un mixto (cerca del 45% en acciones) y la web lo cuenta en renta fija flexible.

* conservador-mas: IE000WFG9PJ8 25→22, LU2278574988 10→0, ES0128522002 7→10, ES0176954008 15→22, ES0173057011 3→0, LU1894680757 0→4, ES0173130024 0→2
* conservador: IE000WFG9PJ8 25→22, ES0128522002 5→6, ES0176954008 20→18, LU1670707527 6→4, LU0826452848 6→3, LU2459474701 6→8, ES0173057011 2→0, LU1894680757 0→4, LU1883342377 0→3, ES0173130024 0→2
* moderado: IE000WFG9PJ8 20→18, ES0128522002 4→5, ES0176954008 15→10, LU1670707527 8→6, LU2459474701 12→13, LU0826452848 6→4, LU1232087814 4→0, ES0173057011 2→6, IE000JMRXFF8 2→0, LU1894680757 0→6, LU1883342377 0→5
* equilibrado: IE000JM1MJ59 20→16, IE000WFG9PJ8 15→12, LU1670707527 10→8, LU2459474701 13→16, LU0826452848 6→7, LU1883342377 4→8, LU1232087814 6→3, ES0173057011 3→6, IE00B88WFS66 5→0, LU0302296495 10→9, IE000JMRXFF8 3→0, LU1894680757 0→7, LU0787776565 0→3
* agresivo: IE000JM1MJ59 6→0, LU1670707527 14→7, LU2459474701 16→18, LU1883342377 8→12, LU1232087814 8→7, ES0173057011 3→6, IE00B88WFS66 6→0, LU0302296495 12→10, IE000JMRXFF8 3→0, LU1894680757 0→6, LU0648597655 0→5, LU0787776565 0→5
* agresivo-mas: LU1670707527 15→8, LU2459474701 16→18, LU1883342377 10→14, LU1232087814 14→9, ES0173057011 3→6, IE00B88WFS66 5→4, LU0302296495 15→13, IE000JMRXFF8 5→0, LU0648597655 0→6, LU0787776565 0→5

## Tercer rediseño del 2026-12-28 (petición de Daniel)

Búsqueda por ordenador entre todos los fondos activos de la lista, con pesos máximos por fondo, reparto fijo por perfil y al menos un 42% a 46% de la renta variable en Estados Unidos (estimado). Mejora el Sharpe a 3 y 5 años estimado o lo iguala en todas las carteras.

* conservador-mas: IE000WFG9PJ8 22→16, ES0128522002 10→12, LU1894680757 4→5, ES0176954008 22→24, LU1706854152 15→16
* conservador: IE000WFG9PJ8 22→0, ES0128522002 6→12, LU1894680757 4→7, ES0176954008 18→24, LU1706854152 5→12, LU2459474701 8→7, LU0826452848 3→4
* moderado: IE000JM1MJ59 21→25, IE000WFG9PJ8 18→0, LU1894680757 6→8, ES0128522002 5→8, ES0176954008 10→19, LU1670707527 6→5, LU2459474701 13→14
* equilibrado: IE000JM1MJ59 16→20, IE000WFG9PJ8 12→4, LU1894680757 7→8, ES0128522002 5→8, LU2459474701 16→20, LU1883342377 8→9, LU0826452848 7→5, LU0787776565 3→0
* agresivo: IE000WFG9PJ8 10→0, LU1894680757 6→8, ES0128522002 4→8, LU1670707527 7→12, LU0648597655 5→0, LU2459474701 18→20, LU1883342377 12→15, LU0826452848 10→8, LU1232087814 7→5, LU0787776565 5→0, LU0302296495 10→11, IE000JM1MJ59 0→4, LU1670710075 0→3
* agresivo-mas: LU1670707527 8→10, LU0648597655 6→4, LU2459474701 18→20, LU1883342377 14→15, LU0826452848 14→12, LU1232087814 9→8, IE00B88WFS66 4→0, LU0302296495 13→14, LU1670710075 0→3

## Cuarto rediseño del 2026-12-28 (petición de Daniel)

Menos peso en MFS Contrarian (tope del 11%), un fondo de Groupama en todas las carteras con renta variable relevante, más temáticos en Equilibrado, Agresivo y Agresivo+ y ningún fondo de renta variable por encima del 12%. Cada fondo se puntúa con todos los ratios de la hoja (Sharpe, Sortino, MAR, alpha, caídas, peor mes, meses en positivo, asimetría, curtosis, PER y estrellas).

* conservador: IE000JM1MJ59 25→24, ES0128522002 12→10, LU1894680757 7→8, ES0176954008 24→22, LU1706854152 12→16, LU1670707527 4→3, LU2459474701 7→5, LU1883342377 3→4, FR0010627851 0→2
* moderado: LU2459474701 14→7, LU1883342377 5→7, LU0826452848 4→5, LU0302296495 6→4, FR0010722348 0→3, IE000JMRXFF8 0→3
* equilibrado: IE000JM1MJ59 20→24, IE000WFG9PJ8 4→0, LU2459474701 20→9, LU0826452848 5→7, LU1232087814 3→0, LU0302296495 9→8, FR0010722348 0→4, IE000JMRXFF8 0→5, LU1244893696 0→4
* agresivo: ES0128522002 8→7, IE000JM1MJ59 4→5, LU2459474701 20→11, LU1883342377 15→11, LU0826452848 8→9, LU1670710075 3→0, LU1232087814 5→0, FR0010722348 0→6, IE000JMRXFF8 0→8, LU1244893696 0→6
* agresivo-mas: LU1670707527 10→12, LU0648597655 4→0, LU2459474701 20→11, LU1883342377 15→12, LU0826452848 12→11, LU1670710075 3→0, LU1232087814 8→6, LU0787776565 5→0, LU0302296495 14→12, FR0010722348 0→6, IE000JMRXFF8 0→9, LU1244893696 0→7, LU2504555777 0→5

## Quinto rediseño del 2026-12-28 (petición de Daniel)

Cada fondo pesa entre un 6% y un 15%, salvo en Conservador+. En Conservador+ y Conservador la renta variable es solo de dividendos y value, sin tecnología. En Agresivo+ sale Alger y entra Jupiter Merian World Equity.

* conservador-mas: LU1894680757 5→8, ES0176954008 24→21, ES0173130024 2→0, LU1670710075 0→2
* conservador: IE000JM1MJ59 24→15, LU1894680757 8→10, ES0176954008 22→15, LU1706854152 16→15, LU1670707527 3→6, FR0010627851 2→0, LU2459474701 5→7, LU1883342377 4→0, LU0826452848 4→0, ES0173130024 2→0, IE000WFG9PJ8 0→15, LU1670710075 0→7
* moderado: IE000JM1MJ59 25→15, ES0128522002 8→7, LU1894680757 8→10, ES0176954008 19→15, LU1670707527 5→7, LU2459474701 7→8, LU0826452848 5→6, FR0010722348 3→0, LU0302296495 4→6, IE000JMRXFF8 3→0, LU1706854152 0→13
* equilibrado: IE000JM1MJ59 24→15, ES0128522002 8→6, LU1894680757 8→10, LU1670707527 8→9, LU1883342377 9→8, LU0826452848 7→8, FR0010722348 4→6, IE000JMRXFF8 5→6, LU1244893696 4→0, LU1706854152 0→9
* agresivo: ES0128522002 7→6, IE000JM1MJ59 5→6, LU1883342377 11→10, LU2459474701 11→10, LU0826452848 9→11
* agresivo-mas: ES0128522002 3→6, LU2459474701 11→10, LU0826452848 11→12, LU1232087814 6→0, IE000JMRXFF8 9→11, LU2504555777 5→0, IE00BYR8H148 0→6

## Ajuste de Conservador del 2026-12-28 (petición de Daniel)

Entra Amundi Global Equity en lugar de M&G Global Dividend y sube Amundi Income Opportunities.

* conservador: IE000WFG9PJ8 15→13, LU1894680757 10→12, LU1670710075 7→0, LU1883342377 0→7

## Fondos incorporados el 2026-12-28 (cuentan para el plazo de 90 días)

- 2026-12-28 | conservador-mas | rediseño | ES0128522002 (Renta 4 Valor Relativo R FI) | Incorporado en los rediseños del 28/12/2026 a petición de Daniel
- 2026-12-28 | conservador-mas | rediseño | LU1894680757 (Income Opportunities A2 EUR (C)) | Incorporado en los rediseños del 28/12/2026 a petición de Daniel
- 2026-12-28 | conservador-mas | rediseño | LU1670710075 (M&G (Lux) Global Dividend Fund EUR A Acc) | Incorporado en los rediseños del 28/12/2026 a petición de Daniel
- 2026-12-28 | conservador | rediseño | LU1894680757 (Income Opportunities A2 EUR (C)) | Incorporado en los rediseños del 28/12/2026 a petición de Daniel
- 2026-12-28 | conservador | rediseño | ES0128522002 (Renta 4 Valor Relativo R FI) | Incorporado en los rediseños del 28/12/2026 a petición de Daniel
- 2026-12-28 | conservador | rediseño | LU2459474701 (Contrarian Value A1 EUR) | Incorporado en los rediseños del 28/12/2026 a petición de Daniel
- 2026-12-28 | conservador | rediseño | LU1883342377 (Global Equity A EUR (C)) | Incorporado en los rediseños del 28/12/2026 a petición de Daniel
- 2026-12-28 | moderado | rediseño | LU1894680757 (Income Opportunities A2 EUR (C)) | Incorporado en los rediseños del 28/12/2026 a petición de Daniel
- 2026-12-28 | moderado | rediseño | ES0128522002 (Renta 4 Valor Relativo R FI) | Incorporado en los rediseños del 28/12/2026 a petición de Daniel
- 2026-12-28 | moderado | rediseño | ES0176954008 (Renta 4 Renta Fija R FI) | Incorporado en los rediseños del 28/12/2026 a petición de Daniel
- 2026-12-28 | moderado | rediseño | LU1883342377 (Global Equity A EUR (C)) | Incorporado en los rediseños del 28/12/2026 a petición de Daniel
- 2026-12-28 | moderado | rediseño | ES0173057011 (Renta 4 EEUU Acciones R FI) | Incorporado en los rediseños del 28/12/2026 a petición de Daniel
- 2026-12-28 | equilibrado | rediseño | LU1894680757 (Income Opportunities A2 EUR (C)) | Incorporado en los rediseños del 28/12/2026 a petición de Daniel
- 2026-12-28 | equilibrado | rediseño | ES0128522002 (Renta 4 Valor Relativo R FI) | Incorporado en los rediseños del 28/12/2026 a petición de Daniel
- 2026-12-28 | equilibrado | rediseño | LU1706854152 (Diversified Short-Term Bond Select A EUR ND) | Incorporado en los rediseños del 28/12/2026 a petición de Daniel
- 2026-12-28 | equilibrado | rediseño | LU1883342377 (Global Equity A EUR (C)) | Incorporado en los rediseños del 28/12/2026 a petición de Daniel
- 2026-12-28 | equilibrado | rediseño | FR0010722348 (Groupama Global Active Equity NC) | Incorporado en los rediseños del 28/12/2026 a petición de Daniel
- 2026-12-28 | equilibrado | rediseño | ES0173057011 (Renta 4 EEUU Acciones R FI) | Incorporado en los rediseños del 28/12/2026 a petición de Daniel
- 2026-12-28 | agresivo | rediseño | LU1894680757 (Income Opportunities A2 EUR (C)) | Incorporado en los rediseños del 28/12/2026 a petición de Daniel
- 2026-12-28 | agresivo | rediseño | ES0128522002 (Renta 4 Valor Relativo R FI) | Incorporado en los rediseños del 28/12/2026 a petición de Daniel
- 2026-12-28 | agresivo | rediseño | LU1883342377 (Global Equity A EUR (C)) | Incorporado en los rediseños del 28/12/2026 a petición de Daniel
- 2026-12-28 | agresivo | rediseño | FR0010722348 (Groupama Global Active Equity NC) | Incorporado en los rediseños del 28/12/2026 a petición de Daniel
- 2026-12-28 | agresivo | rediseño | ES0173057011 (Renta 4 EEUU Acciones R FI) | Incorporado en los rediseños del 28/12/2026 a petición de Daniel
- 2026-12-28 | agresivo | rediseño | LU1244893696 (Big Data A-EUR accumulating) | Incorporado en los rediseños del 28/12/2026 a petición de Daniel
- 2026-12-28 | agresivo-mas | rediseño | ES0128522002 (Renta 4 Valor Relativo R FI) | Incorporado en los rediseños del 28/12/2026 a petición de Daniel
- 2026-12-28 | agresivo-mas | rediseño | LU1883342377 (Global Equity A EUR (C)) | Incorporado en los rediseños del 28/12/2026 a petición de Daniel
- 2026-12-28 | agresivo-mas | rediseño | IE00BYR8H148 (Jupiter Merian World Equity Fund L EUR Acc) | Incorporado en los rediseños del 28/12/2026 a petición de Daniel
- 2026-12-28 | agresivo-mas | rediseño | FR0010722348 (Groupama Global Active Equity NC) | Incorporado en los rediseños del 28/12/2026 a petición de Daniel
- 2026-12-28 | agresivo-mas | rediseño | ES0173057011 (Renta 4 EEUU Acciones R FI) | Incorporado en los rediseños del 28/12/2026 a petición de Daniel
- 2026-12-28 | agresivo-mas | rediseño | LU1244893696 (Big Data A-EUR accumulating) | Incorporado en los rediseños del 28/12/2026 a petición de Daniel

## Carteras definitivas del 2026-12-28 (petición de Daniel)

Búsqueda final con todas las reglas fijas, midiendo rentabilidad anualizada, Sharpe, alpha y caída máxima a 3 años.

* conservador-mas: IE000WFG9PJ8 16→13, ES0176954008 21→24, LU1670710075 2→0, LU2459474701 0→2
* conservador: IE000WFG9PJ8 13→0, LU1706854152 15→13, LU1670707527 6→0, LU1883342377 7→6, IE000MI53C66 0→15, LU0210531983 0→7
* moderado: ES0128522002 7→8, ES0176954008 15→14, LU1670707527 7→0, LU0210531983 0→7
* equilibrado: LU1894680757 10→11, ES0128522002 6→7, LU1706854152 9→0, LU1670707527 9→0, LU2459474701 9→10, LU1883342377 8→7, LU0826452848 8→7, LU0302296495 8→9, IE000MI53C66 0→7, LU0210531983 0→9
* agresivo: LU1670707527 12→0, LU2459474701 10→11, LU0302296495 11→12, IE000JMRXFF8 8→6, LU0210531983 0→12
* agresivo-mas: LU1670707527 12→6, LU1883342377 12→11, LU2459474701 10→11, IE000JMRXFF8 11→10, LU0210531983 0→7

- 2026-12-28 | conservador-mas | rediseño | LU2459474701 (Contrarian Value A1 EUR) | Incorporado en las carteras definitivas del 28/12/2026
- 2026-12-28 | conservador | rediseño | IE000MI53C66 (Man Global Investment Grade Opportunities D H EUR) | Incorporado en las carteras definitivas del 28/12/2026
- 2026-12-28 | conservador | rediseño | LU0210531983 (Europe Strategic Value Fund A (acc) EUR) | Incorporado en las carteras definitivas del 28/12/2026
- 2026-12-28 | moderado | rediseño | LU0210531983 (Europe Strategic Value Fund A (acc) EUR) | Incorporado en las carteras definitivas del 28/12/2026
- 2026-12-28 | equilibrado | rediseño | IE000MI53C66 (Man Global Investment Grade Opportunities D H EUR) | Incorporado en las carteras definitivas del 28/12/2026
- 2026-12-28 | equilibrado | rediseño | LU0210531983 (Europe Strategic Value Fund A (acc) EUR) | Incorporado en las carteras definitivas del 28/12/2026
- 2026-12-28 | agresivo | rediseño | LU0210531983 (Europe Strategic Value Fund A (acc) EUR) | Incorporado en las carteras definitivas del 28/12/2026
- 2026-12-28 | agresivo-mas | rediseño | LU0210531983 (Europe Strategic Value Fund A (acc) EUR) | Incorporado en las carteras definitivas del 28/12/2026

## Ajuste del 2026-12-28 (petición de Daniel)

M&G European Strategic Value como fondo europeo, más fondos de Estados Unidos (AB y Alger) y Conservador+ sin renta variable ni mixtos.

* conservador-mas: IE000WFG9PJ8 13→19, LU1894680757 8→0, LU1706854152 16→20, LU2459474701 2→0
* conservador: LU0210531983 7→0, LU1670707527 0→7
* moderado: ES0128522002 8→7, ES0176954008 14→8, LU1706854152 13→11, LU0210531983 7→0, LU1883342377 7→6, LU0826452848 6→0, IE000MI53C66 0→9, LU1670707527 0→8, LU0787776565 0→6
* equilibrado: LU0210531983 9→0, LU2459474701 10→9, LU0826452848 7→8, FR0010722348 6→0, LU1670707527 0→9, LU0787776565 0→6
* agresivo: LU0210531983 12→0, LU0826452848 11→10, LU1883342377 10→9, FR0010722348 6→0, LU0302296495 12→11, IE000JMRXFF8 6→9, LU1244893696 6→0, LU1670707527 0→12, LU0787776565 0→6, LU1232087814 0→6
* agresivo-mas: LU0210531983 7→0, LU1670707527 6→11, LU0826452848 12→11, LU2459474701 11→10, IE00BYR8H148 6→0, IE000JMRXFF8 10→9, LU1244893696 7→6, LU1232087814 0→6, LU0787776565 0→6

- 2026-12-28 | conservador | rediseño | LU1670707527 (M&G (Lux) European Strategic Value Fund EUR A Acc) | Incorporado en el ajuste del 28/12/2026 (M&G en Europa, más fondos de Estados Unidos, Conservador+ sin bolsa)
- 2026-12-28 | moderado | rediseño | IE000MI53C66 (Man Global Investment Grade Opportunities D H EUR) | Incorporado en el ajuste del 28/12/2026 (M&G en Europa, más fondos de Estados Unidos, Conservador+ sin bolsa)
- 2026-12-28 | moderado | rediseño | LU1670707527 (M&G (Lux) European Strategic Value Fund EUR A Acc) | Incorporado en el ajuste del 28/12/2026 (M&G en Europa, más fondos de Estados Unidos, Conservador+ sin bolsa)
- 2026-12-28 | moderado | rediseño | LU0787776565 (AB SICAV I - Select US Equity Portfolio A EUR Acc) | Incorporado en el ajuste del 28/12/2026 (M&G en Europa, más fondos de Estados Unidos, Conservador+ sin bolsa)
- 2026-12-28 | equilibrado | rediseño | LU1670707527 (M&G (Lux) European Strategic Value Fund EUR A Acc) | Incorporado en el ajuste del 28/12/2026 (M&G en Europa, más fondos de Estados Unidos, Conservador+ sin bolsa)
- 2026-12-28 | equilibrado | rediseño | LU0787776565 (AB SICAV I - Select US Equity Portfolio A EUR Acc) | Incorporado en el ajuste del 28/12/2026 (M&G en Europa, más fondos de Estados Unidos, Conservador+ sin bolsa)
- 2026-12-28 | agresivo | rediseño | LU1670707527 (M&G (Lux) European Strategic Value Fund EUR A Acc) | Incorporado en el ajuste del 28/12/2026 (M&G en Europa, más fondos de Estados Unidos, Conservador+ sin bolsa)
- 2026-12-28 | agresivo | rediseño | LU0787776565 (AB SICAV I - Select US Equity Portfolio A EUR Acc) | Incorporado en el ajuste del 28/12/2026 (M&G en Europa, más fondos de Estados Unidos, Conservador+ sin bolsa)
- 2026-12-28 | agresivo | rediseño | LU1232087814 (Alger American Asset Growth Fund Class A EU) | Incorporado en el ajuste del 28/12/2026 (M&G en Europa, más fondos de Estados Unidos, Conservador+ sin bolsa)
- 2026-12-28 | agresivo-mas | rediseño | LU1232087814 (Alger American Asset Growth Fund Class A EU) | Incorporado en el ajuste del 28/12/2026 (M&G en Europa, más fondos de Estados Unidos, Conservador+ sin bolsa)
- 2026-12-28 | agresivo-mas | rediseño | LU0787776565 (AB SICAV I - Select US Equity Portfolio A EUR Acc) | Incorporado en el ajuste del 28/12/2026 (M&G en Europa, más fondos de Estados Unidos, Conservador+ sin bolsa)

## Amundi mixto en Conservador+ (2026-12-28, petición de Daniel)

Amundi Income Opportunities se mantiene en Conservador+, Conservador y Moderado.

* conservador-mas: IE000WFG9PJ8 19→13, ES0176954008 24→25, LU1706854152 20→17, LU1894680757 0→8

- 2026-12-28 | conservador-mas | rediseño | LU1894680757 (Income Opportunities A2 EUR (C)) | Vuelve a petición de Daniel
