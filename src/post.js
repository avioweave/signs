import * as THREE from 'three';
import { COLORS } from './catalog.js';

/**
 * Build a sign post. `type`:
 *  - 'round-metal-holes': galvanized round steel post with a drilled-hole
 *    column (represented as shallow cylindrical recesses, not literal
 *    through-holes, to keep the geometry simple/CSG-free).
 *  - 'square-wood-4x4': square wood post (observed painted green on the
 *    back of the stop sign, gray/bare elsewhere).
 *  - 'twin-post': two round/square posts side by side (Carson trail marker).
 *  - 'round-wood-post': thin round wooden post (trail blaze markers, nailed to
 *    a post rather than a tree so the sign can still stand alone here).
 *  - 'flush-mount': no post — caller mounts the panel directly (guardrail-end marker).
 */
export function createPost(type, { height = 1.8 } = {}) {
  const group = new THREE.Group();
  group.name = `post:${type}`;

  if (type === 'flush-mount') {
    return group; // intentionally empty; panel attaches to an external surface
  }

  if (type === 'round-metal-holes') {
    const radius = 0.03;
    const postGeom = new THREE.CylinderGeometry(radius, radius, height, 16);
    postGeom.translate(0, height / 2, 0);
    const postMat = new THREE.MeshStandardMaterial({ color: COLORS.galvSteel, metalness: 0.6, roughness: 0.45 });
    const post = new THREE.Mesh(postGeom, postMat);
    post.name = 'post-shaft';
    group.add(post);

    const holeCount = Math.max(3, Math.floor((height - 0.15) / 0.12) + 1);
    const holeGeom = new THREE.CylinderGeometry(radius * 0.35, radius * 0.35, 0.006, 8);
    holeGeom.rotateX(Math.PI / 2);
    const holeMat = new THREE.MeshStandardMaterial({ color: 0x3a3a3a, metalness: 0.2, roughness: 0.8 });
    for (let i = 0; i < holeCount; i++) {
      const y = 0.15 + i * 0.12;
      if (y > height) break; // never place a hole above the post's own height
      const hole = new THREE.Mesh(holeGeom, holeMat);
      hole.position.set(0, y, radius - 0.001);
      hole.name = `post-hole-${i}`;
      group.add(hole);
    }
    return group;
  }

  if (type === 'square-wood-4x4') {
    const size = 0.09; // ~4x4 in nominal lumber
    const postGeom = new THREE.BoxGeometry(size, height, size);
    postGeom.translate(0, height / 2, 0);
    const postMat = new THREE.MeshStandardMaterial({ color: COLORS.woodPostGreen, roughness: 0.9, metalness: 0 });
    const post = new THREE.Mesh(postGeom, postMat);
    post.name = 'post-shaft';
    group.add(post);
    return group;
  }

  if (type === 'round-wood-post') {
    const radius = 0.035;
    const postGeom = new THREE.CylinderGeometry(radius, radius * 1.1, height, 12);
    postGeom.translate(0, height / 2, 0);
    const postMat = new THREE.MeshStandardMaterial({ color: 0x6b4a30, roughness: 0.95, metalness: 0 });
    const post = new THREE.Mesh(postGeom, postMat);
    post.name = 'post-shaft';
    group.add(post);
    return group;
  }

  if (type === 'twin-post') {
    const spacing = 0.5;
    for (const sign of [-1, 1]) {
      const sub = createPost('round-metal-holes', { height });
      sub.position.x = sign * spacing;
      sub.children.forEach((c) => {
        c.material = c.material.clone();
        c.material.color = new THREE.Color(0x1a1a1a);
      });
      group.add(sub);
    }
    return group;
  }

  throw new Error(`Unknown post type: ${type}`);
}
