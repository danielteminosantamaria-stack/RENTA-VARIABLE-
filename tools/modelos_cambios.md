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
