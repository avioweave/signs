# AvioWeave Signs

<img src="icon.svg" width="72" height="72" alt="icon" align="right">


A sign/billboard system for the AvioWeave family: post + sign-face geometry (diamond, rectangle,
octagon, circle, custom shapes), correct colors, mount heights, and placement at a point, driven
by real field observations instead of guesswork.

Built to serve roads first, then airports, railroads and walking/trail paths — anywhere a sign on
a post needs to show up consistently across AvioWeave repos (Trace while tracing, Railroad,
Sim/Terrain for the final render).

## Vision
- A small catalog of sign shapes/materials (reflective diamond, rectangle, octagon stop sign,
  circular restriction sign, custom band/billboard) parameterized by size, color pattern, mount
  height and post type (round, square wood, U-channel) rather than one baked texture per sign
- Road signs first: warning diamonds (pedestrian, golf cart, object markers), regulatory
  (stop, no parking), guide/information (share the road, clearance height), historical/trail
  markers
- Airport signage (taxiway/runway signs, wind socks, mandatory instruction signs) as a later
  addition — different shape/color conventions (FAA L-858 style) from road signs
- Railroad signage (crossbucks, yard/milepost markers) — distinct again from both of the above,
  and distinct from active train signals which stay in
  [avioweave/railroad](https://github.com/avioweave/railroad) (those aren't static signs)
- Walking/trail path signage (trailhead markers, mile markers, historical plaques) as observed
  in the field, same pattern as the road signs

## Data source
Field observations traced in [avioweave/trace](https://github.com/avioweave/trace), exported as
GeoJSON and pasted in for review. First batch (Crooked Run bridge area, Front Royal golf course):
see `docs/observations/` for the raw intake and `docs/CATALOG.md` for the sign types identified so
far. More observations get appended the same way, not opened as new issues — see this repo's
running intake issue.
