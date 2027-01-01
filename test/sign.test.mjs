import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import { CATALOG } from '../src/catalog.js';
import { buildSign, buildAllSigns } from '../src/sign.js';
import { createPost } from '../src/post.js';

test('buildSign returns a Group with a named panel mesh for every catalog entry', () => {
  for (const entry of CATALOG) {
    const group = buildSign(entry.key);
    assert.ok(group instanceof THREE.Group);
    const panel = group.getObjectByName('panel');
    assert.ok(panel, `${entry.key}: missing panel mesh`);
    assert.ok(panel.geometry.getAttribute('position').count > 0, `${entry.key}: empty panel geometry`);
    assert.ok(Number.isFinite(panel.position.y) && panel.position.y >= 0, `${entry.key}: bad panel mount height`);
  }
});

test('flush-mount signs (guardrail-end marker) have no post geometry', () => {
  const group = buildSign('guardrail-end-marker');
  const post = group.getObjectByName('post-shaft');
  assert.equal(post, undefined);
});

test('postless signs still include a valid, mounted panel', () => {
  const group = buildSign('guardrail-end-marker');
  const panel = group.getObjectByName('panel');
  assert.ok(panel.position.y >= 0);
});

test('signs with a post have a post taller than the mounted panel top', () => {
  for (const entry of CATALOG) {
    if (entry.postType === 'flush-mount') continue;
    const group = buildSign(entry.key);
    const panel = group.getObjectByName('panel');
    const panelTop = panel.position.y + entry.heightM / 2;
    // find any post-shaft mesh (twin-post nests them one level deeper)
    let maxPostTop = 0;
    group.traverse((obj) => {
      if (obj.name === 'post-shaft') {
        obj.geometry.computeBoundingBox();
        const localTop = obj.geometry.boundingBox.max.y;
        maxPostTop = Math.max(maxPostTop, localTop);
      }
    });
    assert.ok(maxPostTop >= panelTop - 1e-6, `${entry.key}: post (${maxPostTop}) shorter than panel top (${panelTop})`);
  }
});

test('buildSign weathering option is forwarded and produces a different texture than weathering=0', () => {
  const a = buildSign('end-state-maintenance', { weathering: 0, seed: 9 });
  const b = buildSign('end-state-maintenance', { weathering: 1, seed: 9 });
  const dataA = a.getObjectByName('panel').material.uniforms.map.value.image.data;
  const dataB = b.getObjectByName('panel').material.uniforms.map.value.image.data;
  assert.notDeepEqual(Array.from(dataA), Array.from(dataB));
});

test('buildSign retroreflective=false falls back to a plain MeshStandardMaterial', () => {
  const group = buildSign('no-parking', { retroreflective: false });
  const panel = group.getObjectByName('panel');
  assert.ok(panel.material instanceof THREE.MeshStandardMaterial);
});

test('buildAllSigns returns exactly 19 catalog signs (9 field batch + 10 general-catalog)', () => {
  const all = buildAllSigns();
  assert.equal(all.length, 19);
  const keys = new Set(all.map((s) => s.entry.key));
  assert.equal(keys.size, 19, 'no duplicate keys');
});

test('createPost throws on an unknown post type instead of silently returning empty geometry', () => {
  assert.throws(() => createPost('unobtanium'));
});

test('createPost round-metal-holes places hole markers along the post height, within bounds', () => {
  const post = createPost('round-metal-holes', { height: 1.2 });
  let holeCount = 0;
  post.traverse((obj) => {
    if (obj.name && obj.name.startsWith('post-hole-')) {
      holeCount++;
      assert.ok(obj.position.y >= 0 && obj.position.y <= 1.2);
    }
  });
  assert.ok(holeCount > 0);
});

test('createPost round-wood-post (trail blaze) builds a single shaft, no holes', () => {
  const post = createPost('round-wood-post', { height: 1.4 });
  const shaft = post.getObjectByName('post-shaft');
  assert.ok(shaft);
  let holeCount = 0;
  post.traverse((obj) => { if (obj.name && obj.name.startsWith('post-hole-')) holeCount++; });
  assert.equal(holeCount, 0);
});

test('every general-catalog sign builds a valid mounted group (shapes + post type)', () => {
  for (const key of [
    'yield-sign', 'speed-limit-25', 'one-way', 'do-not-enter', 'deer-crossing',
    'curve-warning', 'school-zone', 'railroad-advance-warning', 'trail-blaze-marker',
    'mile-marker',
  ]) {
    const group = buildSign(key);
    const panel = group.getObjectByName('panel');
    assert.ok(panel, `${key}: missing panel mesh`);
    assert.ok(panel.geometry.getAttribute('position').count > 0, `${key}: empty geometry`);
  }
});
