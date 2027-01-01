// AvioWeave Signs — procedural road-sign geometry (post + bracket + face
// panel) driven by real field observations. See README.md for the vision
// and docs/CATALOG.md for the source data this module implements.

export { CATALOG, COLORS, getSign } from './catalog.js';
export {
  diamondShape, rectangleShape, squareShape, octagonShape, triangleShape, pentagonShape,
  circleShape, shapeFor, panelGeometry,
} from './shapes.js';
export { buildFaceBuffer, faceTexture } from './face.js';
export {
  createPaintMaterial, createRetroreflectiveMaterial, setHeadlightAngle, RETRO_RANGES,
} from './materials.js';
export { createPost } from './post.js';
export { createBracket } from './bracket.js';
export { buildSign, buildAllSigns } from './sign.js';
