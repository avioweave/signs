import * as THREE from 'three';

/** A regular diamond (square rotated 45°, axis-aligned bounding box w x h). */
export function diamondShape(width, height) {
  const w = width / 2;
  const h = height / 2;
  const shape = new THREE.Shape();
  shape.moveTo(0, h);
  shape.lineTo(w, 0);
  shape.lineTo(0, -h);
  shape.lineTo(-w, 0);
  shape.closePath();
  return shape;
}

export function rectangleShape(width, height) {
  const w = width / 2;
  const h = height / 2;
  const shape = new THREE.Shape();
  shape.moveTo(-w, -h);
  shape.lineTo(w, -h);
  shape.lineTo(w, h);
  shape.lineTo(-w, h);
  shape.closePath();
  return shape;
}

export function squareShape(size) {
  return rectangleShape(size, size);
}

/** Standard regulatory octagon (stop sign), flat-topped & flat-sided. */
export function octagonShape(width, height) {
  const w = width / 2;
  const h = height / 2;
  const cutX = w * 0.4142; // tan(22.5deg) of the inscribing square, approx
  const cutY = h * 0.4142;
  const pts = [
    [-w + cutX, -h], [w - cutX, -h],
    [w, -h + cutY], [w, h - cutY],
    [w - cutX, h], [-w + cutX, h],
    [-w, h - cutY], [-w, -h + cutY],
  ];
  const shape = new THREE.Shape();
  shape.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) shape.lineTo(pts[i][0], pts[i][1]);
  shape.closePath();
  return shape;
}

export function shapeFor(shapeName, width, height) {
  switch (shapeName) {
    case 'diamond': return diamondShape(width, height);
    case 'rectangle': return rectangleShape(width, height);
    case 'square': return squareShape(width);
    case 'octagon': return octagonShape(width, height);
    default: throw new Error(`Unknown sign shape: ${shapeName}`);
  }
}

/**
 * Extrude a 2D sign shape into a thin panel. `thickness` is the sign's
 * physical thickness (aluminum sheet-gauge scale, a few mm).
 */
export function panelGeometry(shapeName, width, height, thickness = 0.003) {
  const shape = shapeFor(shapeName, width, height);
  const geometry = new THREE.ExtrudeGeometry(shape, {
    depth: thickness,
    bevelEnabled: false,
    curveSegments: 8,
  });
  geometry.translate(0, 0, -thickness / 2);
  geometry.computeVertexNormals();
  geometry.computeBoundingBox();
  return geometry;
}
