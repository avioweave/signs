import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import { CATALOG } from '../src/catalog.js';
import { shapeFor, panelGeometry } from '../src/shapes.js';

function assertFiniteBox(box) {
  for (const v of [box.min, box.max]) {
    assert.ok(Number.isFinite(v.x) && Number.isFinite(v.y) && Number.isFinite(v.z), 'bbox must be finite');
  }
}

test('every catalog shape produces a valid 2D THREE.Shape', () => {
  for (const entry of CATALOG) {
    const shape = shapeFor(entry.shape, entry.widthM, entry.heightM);
    const pts = shape.getPoints();
    assert.ok(pts.length >= 3, `${entry.key}: shape needs at least 3 points`);
    for (const p of pts) {
      assert.ok(Number.isFinite(p.x) && Number.isFinite(p.y), `${entry.key}: non-finite point`);
    }
  }
});

test('every catalog panel geometry is a valid, non-degenerate BufferGeometry', () => {
  for (const entry of CATALOG) {
    const geom = panelGeometry(entry.shape, entry.widthM, entry.heightM);
    assert.ok(geom instanceof THREE.BufferGeometry, `${entry.key}: not a BufferGeometry`);
    const pos = geom.getAttribute('position');
    assert.ok(pos && pos.count > 0, `${entry.key}: no vertices`);
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i), y = pos.getY(i), z = pos.getZ(i);
      assert.ok(Number.isFinite(x) && Number.isFinite(y) && Number.isFinite(z), `${entry.key}: NaN/Inf vertex`);
    }
    geom.computeBoundingBox();
    assertFiniteBox(geom.boundingBox);
    const size = new THREE.Vector3();
    geom.boundingBox.getSize(size);
    assert.ok(size.x > 0 && size.y > 0, `${entry.key}: zero-area panel`);
    // Extruded thickness should be present but small (sheet-metal scale).
    assert.ok(size.z > 0 && size.z < 0.05, `${entry.key}: unreasonable panel thickness ${size.z}`);
  }
});

test('diamond shape width/height bounding box matches requested dimensions', () => {
  const shape = shapeFor('diamond', 0.6, 0.9);
  const pts = shape.getPoints();
  const xs = pts.map((p) => p.x);
  const ys = pts.map((p) => p.y);
  const width = Math.max(...xs) - Math.min(...xs);
  const height = Math.max(...ys) - Math.min(...ys);
  assert.ok(Math.abs(width - 0.6) < 1e-6);
  assert.ok(Math.abs(height - 0.9) < 1e-6);
});

test('octagon shape has 8 points and stays within its bounding width/height', () => {
  const shape = shapeFor('octagon', 0.762, 0.762);
  const pts = shape.getPoints();
  assert.equal(pts.length, 9); // getPoints repeats the first point to close the loop -> 8 unique + 1
  for (const p of pts) {
    assert.ok(Math.abs(p.x) <= 0.762 / 2 + 1e-9);
    assert.ok(Math.abs(p.y) <= 0.762 / 2 + 1e-9);
  }
});

test('unknown shape name throws instead of silently returning something', () => {
  assert.throws(() => shapeFor('hexagon', 1, 1));
});

test('triangle shape (yield) produces 3 points within its bounding box', () => {
  const shape = shapeFor('triangle', 0.9, 0.8);
  const pts = shape.getPoints();
  assert.equal(pts.length, 4); // 3 unique + repeated close point
  for (const p of pts) {
    assert.ok(Math.abs(p.x) <= 0.45 + 1e-9);
    assert.ok(Math.abs(p.y) <= 0.4 + 1e-9);
  }
});

test('pentagon shape (school zone) has 5 points and stays within bounds', () => {
  const shape = shapeFor('pentagon', 0.9, 0.9);
  const pts = shape.getPoints();
  assert.equal(pts.length, 6); // 5 unique + repeated close point
  for (const p of pts) {
    assert.ok(Math.abs(p.x) <= 0.45 + 1e-9);
    assert.ok(Math.abs(p.y) <= 0.45 + 1e-9);
  }
});

test('circle shape (railroad advance warning) stays within its radius', () => {
  const shape = shapeFor('circle', 0.9, 0.9);
  const pts = shape.getPoints();
  assert.ok(pts.length > 8, 'circle should be approximated with many points');
  for (const p of pts) {
    const d = Math.sqrt(p.x * p.x + p.y * p.y);
    assert.ok(d <= 0.45 + 1e-6);
  }
});
