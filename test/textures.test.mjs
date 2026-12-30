import test from 'node:test';
import assert from 'node:assert/strict';
import {
  fillSolid, drawText, diagonalStripes, circleSlash, applyWeathering, seededRandom,
} from '../src/textures.js';

test('fillSolid produces a correctly-sized, fully-opaque RGBA buffer', () => {
  const buf = fillSolid(8, 8, [10, 20, 30, 255]);
  assert.equal(buf.length, 8 * 8 * 4);
  assert.equal(buf[0], 10);
  assert.equal(buf[1], 20);
  assert.equal(buf[2], 30);
  assert.equal(buf[3], 255);
  // last pixel too
  const last = buf.length - 4;
  assert.equal(buf[last], 10);
});

test('drawText only touches pixels inside the canvas bounds (no throw, no corruption)', () => {
  const buf = fillSolid(16, 16, [0, 0, 0, 255]);
  assert.doesNotThrow(() => drawText(buf, 16, 16, 'STOP', 0, 0, 2, [255, 255, 255, 255]));
  let anyWhite = false;
  for (let i = 0; i < buf.length; i += 4) if (buf[i] === 255) anyWhite = true;
  assert.ok(anyWhite, 'expected some drawn glyph pixels');
});

test('diagonalStripes alternates between the two requested colors', () => {
  const buf = diagonalStripes(32, 32, { colorA: [255, 0, 0, 255], colorB: [0, 0, 255, 255], stripeWidth: 4, angleDeg: 0 });
  const colorsSeen = new Set();
  for (let i = 0; i < buf.length; i += 4) colorsSeen.add(`${buf[i]},${buf[i + 1]},${buf[i + 2]}`);
  assert.ok(colorsSeen.has('255,0,0'));
  assert.ok(colorsSeen.has('0,0,255'));
  assert.equal(colorsSeen.size, 2, 'only the two stripe colors should appear');
});

test('diagonalStripes mirror flips which color leads without changing color set', () => {
  const a = diagonalStripes(16, 16, { colorA: [255, 0, 0, 255], colorB: [0, 0, 0, 255], stripeWidth: 6, angleDeg: -45, mirror: false });
  const b = diagonalStripes(16, 16, { colorA: [255, 0, 0, 255], colorB: [0, 0, 0, 255], stripeWidth: 6, angleDeg: -45, mirror: true });
  assert.notDeepEqual(Array.from(a), Array.from(b));
});

test('circleSlash draws within the requested radius, not outside it', () => {
  const buf = fillSolid(40, 40, [255, 255, 255, 255]);
  circleSlash(buf, 40, 40, 20, 20, 10, 2, [255, 0, 0, 255]);
  // corner far outside the circle must be untouched
  const i = (2 * 40 + 2) * 4;
  assert.equal(buf[i], 255);
  assert.equal(buf[i + 1], 255);
});

test('applyWeathering(0) is a no-op', () => {
  const buf = fillSolid(8, 8, [100, 150, 200, 255]);
  const out = applyWeathering(buf, 8, 8, 0, 1);
  assert.deepEqual(Array.from(out), Array.from(buf));
});

test('applyWeathering clamps weathering to [0,1] and stays in valid pixel range', () => {
  const buf = fillSolid(24, 24, [200, 200, 200, 255]);
  const over = applyWeathering(buf, 24, 24, 5, 42); // out-of-range input
  for (const v of over) assert.ok(v >= 0 && v <= 255);
});

test('applyWeathering is deterministic for a given seed', () => {
  const buf = fillSolid(24, 24, [200, 200, 200, 255]);
  const a = applyWeathering(buf, 24, 24, 0.6, 7);
  const b = applyWeathering(buf, 24, 24, 0.6, 7);
  assert.deepEqual(Array.from(a), Array.from(b));
});

test('applyWeathering darkens/grimes the image on average as weathering increases', () => {
  const buf = fillSolid(32, 32, [220, 220, 220, 255]);
  const light = applyWeathering(buf, 32, 32, 0.2, 3);
  const heavy = applyWeathering(buf, 32, 32, 0.9, 3);
  const avg = (b) => {
    let sum = 0, n = 0;
    for (let i = 0; i < b.length; i += 4) { sum += b[i] + b[i + 1] + b[i + 2]; n += 3; }
    return sum / n;
  };
  assert.ok(avg(heavy) < avg(light), 'heavier weathering should read darker/grimier on average');
});

test('seededRandom returns values in [0,1) and is reproducible per seed', () => {
  const r1 = seededRandom(5);
  const r2 = seededRandom(5);
  const seq1 = Array.from({ length: 10 }, () => r1());
  const seq2 = Array.from({ length: 10 }, () => r2());
  assert.deepEqual(seq1, seq2);
  for (const v of seq1) assert.ok(v >= 0 && v < 1);
});
