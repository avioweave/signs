import * as THREE from 'three';
import { CATALOG, getSign } from './catalog.js';
import { panelGeometry } from './shapes.js';
import { faceTexture } from './face.js';
import { createPaintMaterial, createRetroreflectiveMaterial } from './materials.js';
import { createPost } from './post.js';
import { createBracket } from './bracket.js';

/**
 * Build one full sign: post + bracket + face panel, positioned so the
 * panel's bottom edge sits at the catalog's `mountHeightM`.
 *
 * @param {string} key one of CATALOG's `key` values
 * @param {Object} opts
 * @param {number} [opts.facing=0] 0 or 1 — which observed facing/mirror variant
 * @param {number} [opts.weathering=0] 0..1 cracked/weathered paint amount (issue #2)
 * @param {boolean} [opts.retroreflective=true] use the headlight-reactive material (issue #3) for the face
 * @param {number} [opts.seed=1] weathering pattern seed
 */
export function buildSign(key, opts = {}) {
  const entry = getSign(key);
  const {
    facing = 0,
    weathering = 0,
    retroreflective = true,
    seed = 1,
  } = opts;

  const group = new THREE.Group();
  group.name = `sign:${key}`;

  const postHeight = Math.max(0.3, entry.mountHeightM + entry.heightM + 0.1);
  const post = createPost(entry.postType, { height: postHeight });
  group.add(post);

  const geometry = panelGeometry(entry.shape, entry.widthM, entry.heightM);
  const texture = faceTexture(entry, { facing, weathering, seed });
  const material = retroreflective
    ? createRetroreflectiveMaterial(texture, { ambient: 0.18 + 0.05 * (1 - weathering) })
    : createPaintMaterial(texture, { weathering });

  const panel = new THREE.Mesh(geometry, material);
  panel.name = 'panel';
  panel.position.y = entry.mountHeightM + entry.heightM / 2;
  if (entry.postType === 'flush-mount') {
    panel.position.y = entry.heightM / 2; // flush at grade
  }
  group.add(panel);

  if (entry.postType !== 'flush-mount') {
    const bracket = createBracket(0.003, { postRadius: entry.postType === 'square-wood-4x4' ? 0.045 : 0.03 });
    bracket.position.y = panel.position.y;
    group.add(bracket);
  }

  group.userData.catalogEntry = entry;
  group.userData.weathering = weathering;
  group.userData.facing = facing;
  return group;
}

export function buildAllSigns(opts = {}) {
  return CATALOG.map((entry) => ({ entry, group: buildSign(entry.key, opts) }));
}
