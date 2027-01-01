# Signs — audit findings (2027-01-01)

## What was checked
- Fresh clone, `npm install`, `npm test` (35/35 passing, no changes needed).
- Live demo (https://avioweave.github.io/signs/) loaded in a real headless/CDP browser: renders
  the full 19-sign catalog grid, weathering/retroreflective/headlight controls work, zero console
  errors or failed requests.
- Cross-repo consumer check: is the `@avioweave/signs` catalog actually placed by anything, or is
  it catalog-only?

## Finding: the catalog is currently an orphan — no consumer repo imports it

Checked every repo signs' own README names as an intended consumer (roads/Trace, Railroad,
Sim/Terrain, and road-work, which signs' README doesn't name directly but which depends on sign
geometry by subject matter):

- **caverns**: no reference to `signs` anywhere in `src/` or `package.json`. Not applicable to its
  scope (no roadside signage in a cave), so this is expected, not a gap.
- **railroad**: the only hits for the string "signs" are a code comment in `structures.js`
  ("Trackside signs and buildings...") and one in `texture.js`. Railroad builds its own
  whistle-post/milepost/signal-mast geometry independently in `structures.js` — it does not import
  `@avioweave/signs`, and `@avioweave/signs` is not listed in `package.json` dependencies at all.
- **parks**: no reference to `signs` in `src/` or `package.json`. Parks' `scenic_overlook` builder
  includes "a two-post interpretive sign" (per its own README) built from scratch in
  `overlook.js`, not via `@avioweave/signs`.
- **road-work** (not one of the four audited repos, but explicitly named by signs' own README as
  the first intended consumer — "Built to serve roads first"): road-work's own README states in
  its "Scoping vs. avioweave/signs" section that it **"depends on `@avioweave/signs` for every
  sign face and post."** This claim does not match the actual code: road-work's `package.json` has
  no `@avioweave/signs` dependency, and `src/sign.js` implements its own independent diamond-panel
  + A-frame-stand geometry (own shape code, own materials, no import from `@avioweave/signs`).
  Road-work's tests (19/19 passing) exercise only its own local sign builder.

**Net result:** all 19 catalog signs in this repo are demonstrated only in signs' own demo page.
Nothing in the AvioWeave org currently builds a scene by calling into `@avioweave/signs` and
placing one of its signs. This isn't a bug in this repo's own code (its tests and demo are
genuinely solid) — it's an integration gap across the family.

## Needs Lewis's decision
1. Should road-work actually be migrated to import and reuse `@avioweave/signs`' geometry (as its
   own README already commits to in writing), or was that README section aspirational/written
   ahead of the actual wiring? Right now the README overstates the real integration state.
2. Should railroad's trackside whistle-post/milepost signs and parks' overlook interpretive sign
   be refactored to call into `@avioweave/signs` for the post/panel geometry (per signs' own stated
   goal of being "the one place a sign on a post needs to show up consistently across AvioWeave
   repos"), or is duplicating simple sign geometry locally in each consumer acceptable for now?
3. If the answer to either is "yes, wire it up," that's real integration work best scoped and
   dispatched as its own task per consumer repo, not guessed at here — each consumer's sign
   geometry has its own local assumptions (road-work's A-frame stand, railroad's mast mounting)
   that would need to be reconciled with `@avioweave/signs`' API (`buildSign(key, opts)`) rather
   than assumed compatible.

No code changes were made to this repo as part of this audit — its own tests/demo were already
correct; the gap found is cross-repo, not local.
