// Procedural pixel buffers for sign faces. Uses plain Uint8ClampedArray RGBA
// buffers (fed to THREE.DataTexture) instead of a 2D canvas, so this module
// works identically in Node (tests) and the browser (demo) with no DOM.

// Minimal 3x5 bitmap font — only the characters this catalog actually needs.
// Each glyph is 5 rows of a 3-bit-wide string ('1' = ink, '0' = blank).
const FONT = {
  A: ['010', '101', '111', '101', '101'],
  B: ['110', '101', '110', '101', '110'],
  C: ['011', '100', '100', '100', '011'],
  D: ['110', '101', '101', '101', '110'],
  E: ['111', '100', '110', '100', '111'],
  F: ['111', '100', '110', '100', '100'],
  G: ['011', '100', '101', '101', '011'],
  H: ['101', '101', '111', '101', '101'],
  I: ['111', '010', '010', '010', '111'],
  K: ['101', '110', '100', '110', '101'],
  L: ['100', '100', '100', '100', '111'],
  M: ['101', '111', '111', '101', '101'],
  N: ['101', '111', '111', '111', '101'],
  O: ['010', '101', '101', '101', '010'],
  P: ['110', '101', '110', '100', '100'],
  R: ['110', '101', '110', '110', '101'],
  S: ['011', '100', '010', '001', '110'],
  T: ['111', '010', '010', '010', '010'],
  U: ['101', '101', '101', '101', '011'],
  W: ['101', '101', '111', '111', '101'],
  Y: ['101', '101', '010', '010', '010'],
  '0': ['010', '101', '101', '101', '010'],
  '1': ['010', '110', '010', '010', '111'],
  '2': ['110', '001', '010', '100', '111'],
  '3': ['110', '001', '010', '001', '110'],
  '4': ['101', '101', '111', '001', '001'],
  '5': ['111', '100', '110', '001', '110'],
  "'": ['010', '010', '000', '000', '000'],
  '"': ['101', '101', '000', '000', '000'],
  '-': ['000', '000', '111', '000', '000'],
  ' ': ['000', '000', '000', '000', '000'],
};

function setPixel(buf, w, h, x, y, rgba) {
  if (x < 0 || y < 0 || x >= w || y >= h) return;
  const i = (y * w + x) * 4;
  buf[i] = rgba[0];
  buf[i + 1] = rgba[1];
  buf[i + 2] = rgba[2];
  buf[i + 3] = rgba[3] ?? 255;
}

/** Fill the whole buffer with a solid RGBA color. */
export function fillSolid(width, height, rgba) {
  const buf = new Uint8ClampedArray(width * height * 4);
  for (let p = 0; p < width * height; p++) {
    buf[p * 4] = rgba[0];
    buf[p * 4 + 1] = rgba[1];
    buf[p * 4 + 2] = rgba[2];
    buf[p * 4 + 3] = rgba[3] ?? 255;
  }
  return buf;
}

/** Draw one line of text (left to right, chars not in FONT render blank). */
export function drawText(buf, width, height, text, x0, y0, scale, rgba) {
  let x = x0;
  for (const ch of text.toUpperCase()) {
    const glyph = FONT[ch] || FONT[' '];
    for (let row = 0; row < 5; row++) {
      for (let col = 0; col < 3; col++) {
        if (glyph[row][col] === '1') {
          for (let sy = 0; sy < scale; sy++) {
            for (let sx = 0; sx < scale; sx++) {
              setPixel(buf, width, height, x + col * scale + sx, y0 + row * scale + sy, rgba);
            }
          }
        }
      }
    }
    x += 4 * scale;
  }
  return x; // end x, useful for centering follow-up calls
}

export function drawTextCentered(buf, width, height, text, centerX, y0, scale, rgba) {
  const textWidth = text.toUpperCase().length * 4 * scale - scale;
  drawText(buf, width, height, text, Math.round(centerX - textWidth / 2), y0, scale, rgba);
}

/** Diagonal two-color stripe pattern (object markers, amber/black bars). */
export function diagonalStripes(width, height, { colorA, colorB, stripeWidth = 8, angleDeg = -45, mirror = false }) {
  const buf = new Uint8ClampedArray(width * height * 4);
  const rad = (angleDeg * Math.PI) / 180;
  const dx = Math.cos(rad);
  const dy = Math.sin(rad);
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const sx = mirror ? width - 1 - x : x;
      const proj = sx * dx + y * dy;
      const band = Math.floor(proj / stripeWidth);
      const rgba = band % 2 === 0 ? colorA : colorB;
      setPixel(buf, width, height, x, y, rgba);
    }
  }
  return buf;
}

/** A filled circle with a diagonal slash through it (no-parking "P" badge). */
export function circleSlash(buf, width, height, cx, cy, radius, thickness, rgba) {
  for (let y = -radius; y <= radius; y++) {
    for (let x = -radius; x <= radius; x++) {
      const d = Math.sqrt(x * x + y * y);
      const onRing = Math.abs(d - radius) < thickness;
      const onSlash = Math.abs(x - y) < thickness && x > -radius * 0.9 && x < radius * 0.9;
      if (onRing || onSlash) setPixel(buf, width, height, cx + x, cy + y, rgba);
    }
  }
}

function hexToRgba(hex, a = 255) {
  return [(hex >> 16) & 255, (hex >> 8) & 255, hex & 255, a];
}

/**
 * Seeded PRNG (mulberry32) so weathering/crack patterns are reproducible
 * for a given sign + seed, instead of re-randomizing every render.
 */
export function seededRandom(seed) {
  let a = seed >>> 0 || 1;
  return function () {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * Overlay cracked/weathered paint on top of an existing RGBA buffer.
 * `weathering` is 0 (brand new) .. 1 (decades old). Issue #2: cracked/
 * weathered paint as a base-material parameter, independent of post rust.
 */
export function applyWeathering(buf, width, height, weathering, seed = 1) {
  const w = Math.max(0, Math.min(1, weathering));
  if (w <= 0) return buf;
  const rand = seededRandom(seed);
  const out = new Uint8ClampedArray(buf);

  // 1) Overall fade/desaturation + grime darkening scales with weathering.
  for (let p = 0; p < width * height; p++) {
    const i = p * 4;
    const gray = (out[i] + out[i + 1] + out[i + 2]) / 3;
    const fade = 0.35 * w;
    const grime = 1 - 0.3 * w;
    out[i] = out[i] * (1 - fade) * grime + gray * fade * grime;
    out[i + 1] = out[i + 1] * (1 - fade) * grime + gray * fade * grime;
    out[i + 2] = out[i + 2] * (1 - fade) * grime + gray * fade * grime;
  }

  // 2) Crack lines: short random-walk strokes, count scales with weathering.
  const crackCount = Math.round(w * (width + height) * 0.15);
  const crackColor = [20, 18, 14, 255];
  for (let c = 0; c < crackCount; c++) {
    let x = rand() * width;
    let y = rand() * height;
    let dir = rand() * Math.PI * 2;
    const steps = 6 + Math.floor(rand() * 14);
    for (let s = 0; s < steps; s++) {
      dir += (rand() - 0.5) * 0.9;
      x += Math.cos(dir) * 1.6;
      y += Math.sin(dir) * 1.6;
      setPixel(out, width, height, Math.round(x), Math.round(y), crackColor);
      // the occasional branch, more likely at higher weathering
      if (rand() < 0.08 * w) dir += (rand() - 0.5) * 2.4;
    }
  }

  return out;
}

export { hexToRgba };
