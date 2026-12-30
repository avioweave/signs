import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import { createPaintMaterial, createRetroreflectiveMaterial, setHeadlightAngle, RETRO_RANGES } from '../src/materials.js';
import { faceTexture } from '../src/face.js';
import { getSign } from '../src/catalog.js';

function dummyTexture() {
  const data = new Uint8ClampedArray(4 * 4 * 4).fill(128);
  const tex = new THREE.DataTexture(data, 4, 4, THREE.RGBAFormat);
  tex.needsUpdate = true;
  return tex;
}

test('createPaintMaterial roughness scales within a sane [0,1] range with weathering', () => {
  const tex = dummyTexture();
  const fresh = createPaintMaterial(tex, { weathering: 0 });
  const worn = createPaintMaterial(tex, { weathering: 1 });
  assert.ok(fresh.roughness >= 0 && fresh.roughness <= 1);
  assert.ok(worn.roughness >= 0 && worn.roughness <= 1);
  assert.ok(worn.roughness > fresh.roughness, 'weathered paint should be rougher/matte, not glossier');
});

test('createPaintMaterial clamps out-of-range weathering input', () => {
  const tex = dummyTexture();
  const over = createPaintMaterial(tex, { weathering: 50 });
  const under = createPaintMaterial(tex, { weathering: -10 });
  assert.ok(over.roughness <= 1);
  assert.ok(under.roughness >= 0 && under.roughness <= 1);
});

test('createRetroreflectiveMaterial clamps every uniform into its documented range', () => {
  const tex = dummyTexture();
  const mat = createRetroreflectiveMaterial(tex, { headlightIntensity: 999, beamSpread: -5, ambient: 2 });
  const [hiMin, hiMax] = RETRO_RANGES.headlightIntensity;
  const [bsMin, bsMax] = RETRO_RANGES.beamSpread;
  const [amMin, amMax] = RETRO_RANGES.ambient;
  assert.ok(mat.uniforms.uHeadlightIntensity.value >= hiMin && mat.uniforms.uHeadlightIntensity.value <= hiMax);
  assert.ok(mat.uniforms.uBeamSpread.value >= bsMin && mat.uniforms.uBeamSpread.value <= bsMax);
  assert.ok(mat.uniforms.uAmbient.value >= amMin && mat.uniforms.uAmbient.value <= amMax);
});

test('setHeadlightAngle: high beam is brighter and tighter than low beam at the same angle', () => {
  const tex = dummyTexture();
  const mat = createRetroreflectiveMaterial(tex);
  setHeadlightAngle(mat, 0, { beamMode: 'low' });
  const lowIntensity = mat.uniforms.uHeadlightIntensity.value;
  const lowSpread = mat.uniforms.uBeamSpread.value;
  setHeadlightAngle(mat, 0, { beamMode: 'high' });
  const highIntensity = mat.uniforms.uHeadlightIntensity.value;
  const highSpread = mat.uniforms.uBeamSpread.value;
  assert.ok(highIntensity > lowIntensity, 'high beam should be more intense than low beam');
  assert.ok(highSpread < lowSpread, 'high beam should be a tighter (lower-exponent-tolerant) cone in this model');
});

test('setHeadlightAngle produces a normalized headlight direction vector', () => {
  const tex = dummyTexture();
  const mat = createRetroreflectiveMaterial(tex);
  for (const angle of [-Math.PI / 2, -0.3, 0, 0.3, Math.PI / 2]) {
    setHeadlightAngle(mat, angle);
    const dir = mat.uniforms.uHeadlightDir.value;
    const len = dir.length();
    assert.ok(Math.abs(len - 1) < 1e-6, `direction must stay unit-length at angle ${angle}, got ${len}`);
  }
});

test('faceTexture produces a correctly-sized DataTexture for every catalog sign and both facings', () => {
  const keys = ['pedestrian-crossing', 'guardrail-end-marker', 'stop-sign', 'carson-trail-marker'];
  for (const key of keys) {
    const entry = getSign(key);
    for (const facing of [0, 1]) {
      const tex = faceTexture(entry, { facing, weathering: 0.4, seed: 2 });
      assert.ok(tex instanceof THREE.DataTexture);
      assert.equal(tex.image.width, tex.image.height);
      assert.ok(tex.image.data.length === tex.image.width * tex.image.height * 4);
    }
  }
});
