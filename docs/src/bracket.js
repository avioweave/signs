import * as THREE from 'three';

/**
 * Simple U-bracket / strap-and-bolt mount connecting a flat panel to a
 * round or square post. Not a literal hardware reproduction — field notes
 * never zoomed in on mounting hardware — but geometrically real (box strap
 * + two bolt cylinders), sized to the panel it's passed.
 */
export function createBracket(panelThickness = 0.003, { postRadius = 0.03 } = {}) {
  const group = new THREE.Group();
  group.name = 'bracket';

  const strapGeom = new THREE.BoxGeometry(0.05, 0.015, postRadius * 2 + panelThickness + 0.01);
  const strapMat = new THREE.MeshStandardMaterial({ color: 0x4a4a4a, metalness: 0.7, roughness: 0.4 });
  for (const yOff of [0.9, -0.9]) {
    const strap = new THREE.Mesh(strapGeom, strapMat);
    strap.position.set(0, 0, 0);
    strap.userData.relativeY = yOff; // consumer positions per-panel
    group.add(strap);
  }

  const boltGeom = new THREE.CylinderGeometry(0.004, 0.004, 0.02, 8);
  boltGeom.rotateX(Math.PI / 2);
  const boltMat = new THREE.MeshStandardMaterial({ color: 0x2b2b2b, metalness: 0.8, roughness: 0.3 });
  const bolt = new THREE.Mesh(boltGeom, boltMat);
  group.add(bolt);

  return group;
}
