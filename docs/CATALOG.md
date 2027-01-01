# Sign catalog (identified so far)

Source: Crooked Run bridge crossing, Front Royal golf course area, traced 2026-12-29.
Raw observation: `docs/observations/2026-12-29-lewie-crooked-run-bridge.geojson`.

| # | Type | Shape/color | Notes |
|---|---|---|---|
| 1 | Pedestrian crossing warning | Yellow diamond, black chevron/arrow bars | 2 facing variants (chevron direction differs) |
| 2 | Bridge clearance | Yellow diamond, "14'-2\"" text | |
| 3 | Golf cart crossing | Yellow diamond, cart silhouette | |
| 4 | Share the road | Yellow rectangle, "SHARE THE ROAD" | |
| 5 | Guardrail-end object marker | Amber/black diagonal stripes, small square, flush-mounted on guardrail end | 2 facings observed |
| 6 | Stop sign | Red octagon (front not observed yet — only gray/painted-green back, wood post) | |
| 7 | End state maintenance | White rectangle, black text | |
| 8 | No parking | White square, red circle-slash over "P" | |
| 9 | Trail historical marker | Yellow banner + green body, portrait + timeline text (William E. Carson Trail) | |

Needs: a sign-face + post renderer (post types: round metal with holes, square wood 4x4) so these
can be placed and previewed while tracing, and rendered in the final 3D scene.

## General-catalog signs (not field-observed)

The 9 signs above are all from one field-survey batch. The library also ships a second,
deliberately separate set of common US road/trail signs — needed so this can serve roads,
trails, parks and schools across the whole AvioWeave sim, not just the Crooked Run crossing.
These are standard MUTCD (or common informal trail-marking) sizes, not things Lewis measured —
see each entry's `note` in `src/catalog.js` (`GENERAL_CATALOG`) for the cited sign code.

| # | Type | Shape/color | MUTCD code |
|---|---|---|---|
| 10 | Yield sign | White triangle, red border/text | R1-2 |
| 11 | Speed limit 25 | White rectangle, black text | R2-1 |
| 12 | One way | Black rectangle, white arrow + text | R6-1 |
| 13 | Do not enter | Red square, white bar + text | R5-1 |
| 14 | Deer crossing | Yellow diamond, deer silhouette | W11-3 |
| 15 | Curve warning | Yellow diamond, curve-arrow glyph | W1-2 |
| 16 | School zone warning | Fluorescent yellow-green pentagon | S1-1 |
| 17 | Railroad advance warning | Yellow circle, crossbuck glyph | W10-1 |
| 18 | Trail blaze marker | Solid-color small rectangle, wood post | informal (not MUTCD) |
| 19 | Mile marker | Green rectangle, white number | informal (not MUTCD) |
