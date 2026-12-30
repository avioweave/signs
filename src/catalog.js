// Sign catalog data, transcribed from docs/CATALOG.md and the raw field
// observation docs/observations/2026-12-29-lewie-crooked-run-bridge.geojson.
//
// Units: feet/inches from the field notes are converted to meters (scene
// unit). Where Lewis's notes gave no explicit dimension, `dimensionSource`
// is set to "assumed" and a standard MUTCD-style size is used instead of
// inventing false precision — see each entry's `note`.

const FT = 0.3048;
const IN = 0.0254;

// Fluorescent/standard sign colors, as described ("yellow", "amber/black",
// "white", "red", "green") rather than measured swatches.
export const COLORS = {
  warningYellow: 0xf4c81a,
  amberStripe: 0xd98a1f,
  blackStripe: 0x101010,
  stopRed: 0xb3141a,
  white: 0xf2f2ee,
  textBlack: 0x14120f,
  galvSteel: 0x9aa0a6,
  woodPostGreen: 0x3a5c3e,
  trailBanner: 0xf3c927,
  trailGreen: 0x2f5a3c,
};

/**
 * @typedef {Object} SignCatalogEntry
 * @property {string} key
 * @property {string} title
 * @property {'diamond'|'rectangle'|'square'|'octagon'} shape
 * @property {number} widthM
 * @property {number} heightM
 * @property {'measured'|'assumed'} dimensionSource
 * @property {string} postType  'round-metal-holes' | 'square-wood-4x4' | 'twin-post'
 * @property {number} mountHeightM  height of panel bottom above grade
 * @property {string} note
 */

export const CATALOG = [
  {
    key: 'pedestrian-crossing',
    title: 'Pedestrian crossing warning',
    shape: 'diamond',
    widthM: 30 * IN,
    heightM: 30 * IN,
    dimensionSource: 'assumed', // field note gives pattern, not measured size
    postType: 'round-metal-holes',
    mountHeightM: 0.9,
    pattern: 'warning-diamond-plain',
    note: 'Yellow diamond with black chevron/arrow bars; two facing variants ' +
      '(chevron direction mirrors). Exact size not measured in the field — ' +
      'standard 30in MUTCD warning diamond assumed.',
    facings: 2,
  },
  {
    key: 'bridge-clearance',
    title: 'Bridge clearance',
    shape: 'diamond',
    widthM: 30 * IN,
    heightM: 30 * IN,
    dimensionSource: 'assumed',
    postType: 'round-metal-holes',
    mountHeightM: 1.0,
    text: ["14'-2\""],
    note: 'Yellow diamond, "14\'-2\"" text — the clearance height is the one ' +
      'hard measured number in this set; panel size itself is assumed.',
  },
  {
    key: 'golf-cart-crossing',
    title: 'Golf cart crossing',
    shape: 'diamond',
    widthM: 30 * IN,
    heightM: 30 * IN,
    dimensionSource: 'assumed',
    postType: 'round-metal-holes',
    mountHeightM: 0.75,
    pattern: 'golf-cart-silhouette',
    note: 'Yellow diamond, golf cart silhouette. Silhouette rendered as a ' +
      'simplified blocky glyph, not a traced vector of the real artwork.',
  },
  {
    key: 'share-the-road',
    title: 'Share the road',
    shape: 'rectangle',
    widthM: 24 * IN,
    heightM: 8 * IN, // field note: "about 3:1 ratio"
    dimensionSource: 'measured', // ratio measured; absolute size assumed
    postType: 'round-metal-holes',
    mountHeightM: 0.6,
    text: ['SHARE', 'THE ROAD'],
    note: 'Yellow rectangle, "SHARE THE ROAD" two-line text. Field note ' +
      'measured the ~3:1 width:height ratio directly; absolute size (24x8in) ' +
      'is an assumed scale that preserves that ratio.',
  },
  {
    key: 'guardrail-end-marker',
    title: 'Guardrail-end object marker',
    shape: 'square',
    widthM: 10 * IN,
    heightM: 10 * IN,
    dimensionSource: 'measured', // "Seems about 10in x 10in" in two separate notes
    postType: 'flush-mount', // no post — bolted to the flat guardrail end
    mountHeightM: 0, // flush with or just above grade per field notes
    pattern: 'diagonal-stripes',
    note: 'Amber/black diagonal stripes, flush-mounted on guardrail ends. ' +
      'Field notes describe at least 3 physically distinct amber/black ' +
      'striped markers in the same small area (one on a tall yellow post, ' +
      'two flush-mounted at opposite guardrail ends with mirrored stripe ' +
      'direction) — the catalog collapses these to one type with a ' +
      '`facings` toggle; the on-post variant\'s exact size (note says ' +
      '"6-8 inches wide, 2 ft high") differs from the flush ones and is not ' +
      'modeled separately here.',
    facings: 2,
  },
  {
    key: 'stop-sign',
    title: 'Stop sign',
    shape: 'octagon',
    widthM: 30 * IN,
    heightM: 30 * IN,
    dimensionSource: 'assumed', // only the unpainted/green-painted BACK was observed
    postType: 'square-wood-4x4',
    mountHeightM: 1.2,
    pattern: 'stop-octagon',
    note: 'Standard red octagon assumed for the front face — Lewis\'s field ' +
      'note explicitly says the front was never observed, only the gray ' +
      'metal / green-painted back on the wood post. The red face here is a ' +
      'standard-MUTCD assumption, flagged rather than presented as traced.',
    frontObserved: false,
  },
  {
    key: 'end-state-maintenance',
    title: 'End state maintenance',
    shape: 'rectangle',
    widthM: 24 * IN,
    heightM: 12 * IN, // field note: "2:1" ratio
    dimensionSource: 'measured',
    postType: 'round-metal-holes',
    mountHeightM: 2.5 * FT, // field note: "sits on a post about 2.5ft high"
    text: ['END STATE', 'MAINTENANCE'],
    note: 'White rectangle (2:1 measured ratio), black text, unpainted ' +
      'gray/metal post about 2.5ft high — mount height is a direct field ' +
      'measurement, panel absolute size assumed from the measured ratio.',
  },
  {
    key: 'no-parking',
    title: 'No parking',
    shape: 'square',
    widthM: 18 * IN,
    heightM: 18 * IN,
    dimensionSource: 'assumed',
    postType: 'round-metal-holes',
    mountHeightM: 2 * FT, // field note: "post about 2ft above ground"
    pattern: 'no-parking-p',
    note: 'White square, red circle-slash over "P". Mount height (~2ft) is ' +
      'measured; panel size is assumed.',
  },
  {
    key: 'carson-trail-marker',
    title: 'William E. Carson Trail historical marker',
    shape: 'rectangle',
    widthM: 36 * IN,
    heightM: 30 * IN,
    dimensionSource: 'assumed',
    postType: 'twin-post',
    mountHeightM: 0.9,
    pattern: 'trail-marker',
    note: 'Yellow banner + green body, a brownish black & white portrait ' +
      'bust photo, a timeline with two text columns, title repeated in the ' +
      'yellow banner and a black sign below it, on two black posts. The ' +
      'portrait is rendered here as a simplified silhouette placeholder, ' +
      'not a reproduction of the real photo (we have no image, only a text ' +
      'description), and exact panel size is assumed.',
  },
];

export function getSign(key) {
  const entry = CATALOG.find((s) => s.key === key);
  if (!entry) throw new Error(`Unknown sign key: ${key}`);
  return entry;
}
