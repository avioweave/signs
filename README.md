# AvioWeave Signs

<img src="icon.svg" width="72" height="72" alt="icon" align="right">

A sign/billboard system for the AvioWeave family: post + bracket + sign-face geometry (diamond,
rectangle, square, octagon), correct colors, mount heights, and placement at a point, driven by
real field observations instead of guesswork.

Built to serve roads first, then airports, railroads and walking/trail paths — anywhere a sign on
a post needs to show up consistently across AvioWeave repos (Trace while tracing, Railroad,
Sim/Terrain for the final render).

**[Live demo](https://avioweave.github.io/signs/)** — a gallery of all 19 catalog signs (9 from
the Crooked Run field batch + 10 general-catalog road/trail/school signs), with a
weathering slider (issue #2) and a headlight-angle/beam-mode slider (issue #3) showing dim
ambient vs. bright retroreflective return.

## What's implemented
- `src/catalog.js` — 19 signs total: the 9 from `docs/CATALOG.md`'s field batch, plus a
  `GENERAL_CATALOG` of 10 common US road/trail/school signs (yield, speed limit, one way,
  do not enter, deer crossing, curve warning, school zone, railroad advance warning, trail
  blaze marker, mile marker) added so the library can serve roads, trails, parks and schools
  across the whole AvioWeave sim, not just the one field batch. Every entry still has shape,
  size, post type, mount height and a `dimensionSource` ('measured' or 'assumed') flag; for the
  general-catalog entries, `note` cites the real MUTCD sign code behind the "assumed" size
  instead of an invented number.
- `src/shapes.js` — diamond/rectangle/square/octagon/**triangle/pentagon/circle** 2D shapes,
  extruded into thin panel geometry (triangle = yield, pentagon = school zone, circle =
  railroad advance warning — the three new shapes added for the general catalog).
- `src/face.js` + `src/textures.js` — procedural RGBA pixel buffers (no canvas/DOM dependency, so
  it runs identically in Node tests and the browser) for each sign's artwork: diagonal
  amber/black stripes, a tiny pixel font for the short text signs, a golf-cart silhouette, a
  no-parking circle-slash, and the Carson trail marker's banner/body/portrait layout.
- `src/materials.js` — two face materials:
  - `createPaintMaterial`: plain painted panel; `weathering` (0..1) raises roughness for a
    matte/worn look.
  - `createRetroreflectiveMaterial` (issue #3): a `ShaderMaterial` that computes brightness from
    the angle between a simulated headlight direction and the panel normal — dim under ambient
    light, bright and tightly directional when the "headlight" lines up with the panel, with a
    low-beam vs. high-beam distinction (intensity + cone tightness). `setHeadlightAngle(material,
    angleRad, { beamMode })` drives it from a UI slider.
  - `applyWeathering` in `textures.js` (issue #2): desaturation/grime that scales with
    `weathering`, plus random-walk crack strokes whose count scales with `weathering`, seeded for
    reproducibility.
- `src/post.js` — round galvanized-steel post with a drilled-hole column (round-metal-holes),
  square 4x4 wood post (square-wood-4x4, used for the stop sign), twin-post mount (Carson trail
  marker), a thin round wooden post (round-wood-post, trail blaze markers), and a no-post
  flush-mount case (guardrail-end marker).
- `src/bracket.js` — a simple strap + bolt mount connecting panel to post.
- `src/sign.js` — `buildSign(key, opts)` assembles post + bracket + face panel into one
  `THREE.Group`, mounted at the catalog's recorded height. `buildAllSigns(opts)` builds all 19.

## Demo
`docs/index.html` (served as GitHub Pages) renders all 19 signs in a grid with:
- a weathering slider (issue #2) rebuilding every sign's face texture live,
- a retroreflective on/off toggle, headlight-angle slider, low/high beam selector and a night
  toggle (dims scene ambient so the retroreflective boost is visible) for issue #3,
- a facing/mirror toggle for the two signs with a field-observed second facing variant
  (pedestrian-crossing diamond, guardrail-end marker).

## Tests
`npm test` runs `node --test test/` — 35 tests covering:
- every catalog shape (including the 3 general-catalog additions: triangle, pentagon, circle)
  produces a valid, finite 2D `THREE.Shape` and a non-degenerate `BufferGeometry` (no NaN/Inf
  vertices, correct bounding-box dimensions, sane panel thickness),
- texture-buffer helpers (solid fill, text, diagonal stripes, circle-slash, weathering) stay in
  bounds, are deterministic per seed, and actually darken with increasing weathering,
- material parameter ranges clamp correctly (paint roughness in [0,1], retroreflective uniforms
  in their documented ranges, high beam strictly brighter/tighter than low beam),
- `buildSign`/`buildAllSigns` assemble a mounted panel for every one of the 19 catalog signs, posts
  are tall enough for their panel, flush-mount signs have no post, and weathering/retroreflective
  options are actually forwarded into the built material/texture.

## General-catalog signs: why a second tier
The 9 signs above are a specific field-survey batch; everything else in this section is a
deliberate second tier of common US road/trail/school signs (`GENERAL_CATALOG` in
`src/catalog.js`) added because 9 signs — all from one small bridge crossing — is too thin to
serve the whole AvioWeave sim (roads, trails, parks, schools). These are:
- **Yield** (R1-2, triangle), **Speed limit 25** (R2-1), **One way** (R6-1), **Do not enter**
  (R5-1), **Deer crossing** (W11-3), **Curve warning** (W1-2), **School zone warning** (S1-1,
  pentagon), **Railroad advance warning** (W10-1, circle), **Trail blaze marker** (informal,
  thin wood post), **Mile marker** (informal).
- Their sizes are real published MUTCD minimums (cited by code in each entry's `note`), not
  Lewis's field measurements — `dimensionSource: 'assumed'` still applies, but it means "not
  measured in the field", not "invented".
- Three new sign SHAPES were needed and added to `src/shapes.js`: `triangleShape` (yield),
  `pentagonShape` (school zone), `circleShape` (railroad advance warning, via `THREE.Shape
  .absarc`).
- One new POST type was needed and added to `src/post.js`: `round-wood-post`, a thin wooden
  post for trail blaze markers (distinct from the thicker `square-wood-4x4` stop-sign post).
- Artwork for these (deer silhouette, curve arrow, crossbuck X, one-way arrow, yield border)
  follows this repo's existing convention of simplified blocky pixel-buffer glyphs, not traced
  vector art — same honesty-flagging approach as the golf-cart silhouette and Carson trail
  marker portrait in the original 9.

## Judgment calls and open items (read before treating this as "done")
- **Exact panel dimensions for most signs are assumed, not measured.** Lewis's field notes
  measured some things precisely (the "3:1 ratio" on Share The Road, the "2:1" on End State
  Maintenance, the ~10in guardrail-marker squares, several post-mount heights) but most panel
  widths/heights are standard-MUTCD-size assumptions, flagged per-entry via
  `dimensionSource: 'assumed'` in `src/catalog.js` — see each entry's `note` field for specifics.
- **The stop sign's front face was never observed.** Only the gray/green-painted back on the wood
  post was seen; the red octagon front here is a standard assumption (`frontObserved: false`).
- **The guardrail-end object marker collapses 3 distinct field observations into one type with a
  `facings` toggle** — the field notes actually describe a tall on-post striped sign (~6-8in wide,
  2ft tall) and two separate flush-mounted guardrail-end squares (~10x10in, mirrored stripe
  direction) in the same small area. Only the flush-mount version is modeled; the on-post variant
  isn't built separately.
- **Artwork is procedurally approximated, not traced.** The golf-cart silhouette, the chevron/
  stripe patterns, and especially the Carson trail marker's portrait photo are simplified
  pixel-buffer approximations of what the field notes describe in prose — there's no source image
  to reproduce, so the portrait is a plain silhouette placeholder, not a likeness.
- **Drilled holes on the round metal post are visual indentations, not literal through-holes**
  (no CSG) — a deliberate simplification, not a missing feature.
- Retroreflectivity (issue #3) is modeled with a camera-independent `ShaderMaterial` (brightness
  depends only on the panel normal vs. the simulated headlight direction, matching how real
  retroreflective sheeting returns light toward its source regardless of viewing angle) rather
  than wired into whatever lighting model the sim/terrain renderer eventually uses — that
  integration is still open, per issue #3's own "ties into whatever lighting model..." language.

## Data source
Field observations traced in [avioweave/trace](https://github.com/avioweave/trace), exported as
GeoJSON and pasted in for review. First batch (Crooked Run bridge area, Front Royal golf course):
see `docs/observations/` for the raw intake and `docs/CATALOG.md` for the sign types identified so
far. More observations get appended the same way, not opened as new issues — see this repo's
running intake issue (#1).
