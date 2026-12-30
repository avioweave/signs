import * as THREE from 'three';
import {
  fillSolid, drawText, drawTextCentered, diagonalStripes, circleSlash,
  applyWeathering, hexToRgba,
} from './textures.js';
import { COLORS } from './catalog.js';

const TEX_SIZE = 128; // square texel grid; stretched over the real panel aspect by UV, not geometry

/**
 * Build the RGBA pixel buffer for one catalog sign's face, before
 * weathering is applied. Each `pattern`/`text` case mirrors the specific
 * field-observed artwork described in docs/CATALOG.md.
 */
export function buildFaceBuffer(entry, { facing = 0 } = {}) {
  const w = TEX_SIZE;
  const h = TEX_SIZE;
  const mirror = facing % 2 === 1;

  switch (entry.key) {
    case 'pedestrian-crossing': {
      const buf = fillSolid(w, h, hexToRgba(COLORS.warningYellow));
      const stripeBuf = diagonalStripes(w, h, {
        colorA: hexToRgba(COLORS.warningYellow),
        colorB: hexToRgba(COLORS.blackStripe),
        stripeWidth: 14,
        angleDeg: -45,
        mirror,
      });
      return stripeBuf.length ? stripeBuf : buf;
    }
    case 'bridge-clearance': {
      const buf = fillSolid(w, h, hexToRgba(COLORS.warningYellow));
      drawTextCentered(buf, w, h, '14\'-2"', w / 2, h / 2 - 6, 4, hexToRgba(COLORS.textBlack));
      return buf;
    }
    case 'golf-cart-crossing': {
      const buf = fillSolid(w, h, hexToRgba(COLORS.warningYellow));
      // Simplified blocky golf-cart silhouette, not traced art.
      const black = hexToRgba(COLORS.textBlack);
      for (let y = 50; y < 72; y++) {
        for (let x = 34; x < 90; x++) {
          if (y < 60 && (x < 44 || x > 80)) continue;
          buf[(y * w + x) * 4] = black[0];
          buf[(y * w + x) * 4 + 1] = black[1];
          buf[(y * w + x) * 4 + 2] = black[2];
        }
      }
      return buf;
    }
    case 'share-the-road': {
      const buf = fillSolid(w, h, hexToRgba(COLORS.warningYellow));
      drawTextCentered(buf, w, h, 'SHARE', w / 2, h * 0.28, 4, hexToRgba(COLORS.textBlack));
      drawTextCentered(buf, w, h, 'THE ROAD', w / 2, h * 0.58, 4, hexToRgba(COLORS.textBlack));
      return buf;
    }
    case 'guardrail-end-marker': {
      return diagonalStripes(w, h, {
        colorA: hexToRgba(COLORS.amberStripe),
        colorB: hexToRgba(COLORS.blackStripe),
        stripeWidth: 16,
        angleDeg: mirror ? 45 : -45,
        mirror: false,
      });
    }
    case 'stop-sign': {
      return fillSolid(w, h, hexToRgba(COLORS.stopRed));
    }
    case 'end-state-maintenance': {
      const buf = fillSolid(w, h, hexToRgba(COLORS.white));
      drawTextCentered(buf, w, h, 'END STATE', w / 2, h * 0.32, 4, hexToRgba(COLORS.textBlack));
      drawTextCentered(buf, w, h, 'MAINTENANCE', w / 2, h * 0.58, 3, hexToRgba(COLORS.textBlack));
      return buf;
    }
    case 'no-parking': {
      const buf = fillSolid(w, h, hexToRgba(COLORS.white));
      drawTextCentered(buf, w, h, 'P', w / 2, h / 2 - 10, 5, hexToRgba(COLORS.textBlack));
      circleSlash(buf, w, h, w / 2, h / 2, Math.floor(w * 0.32), 3, [179, 20, 26, 255]);
      return buf;
    }
    case 'carson-trail-marker': {
      const buf = fillSolid(w, h, hexToRgba(COLORS.trailGreen));
      // yellow banner strip across the top
      for (let y = 0; y < Math.floor(h * 0.18); y++) {
        for (let x = 0; x < w; x++) {
          const i = (y * w + x) * 4;
          const c = hexToRgba(COLORS.trailBanner);
          buf[i] = c[0]; buf[i + 1] = c[1]; buf[i + 2] = c[2];
        }
      }
      drawTextCentered(buf, w, h, "CARSON TRAIL", w / 2, 4, 2, hexToRgba(COLORS.textBlack));
      // simplified portrait-bust placeholder: a dark oval on a lighter panel
      const cx = w * 0.3; const cy = h * 0.52;
      for (let y = -18; y <= 18; y++) {
        for (let x = -14; x <= 14; x++) {
          if ((x * x) / (14 * 14) + (y * y) / (18 * 18) <= 1) {
            const i = ((cy + y) * w + (cx + x)) * 4;
            buf[i] = 70; buf[i + 1] = 60; buf[i + 2] = 52;
          }
        }
      }
      drawText(buf, w, h, 'TIMELINE', w * 0.48, h * 0.42, 1, hexToRgba(COLORS.white));
      return buf;
    }
    default:
      return fillSolid(w, h, hexToRgba(0x808080));
  }
}

export function faceTexture(entry, { facing = 0, weathering = 0, seed = 1 } = {}) {
  let buf = buildFaceBuffer(entry, { facing });
  buf = applyWeathering(buf, TEX_SIZE, TEX_SIZE, weathering, seed);
  const tex = new THREE.DataTexture(buf, TEX_SIZE, TEX_SIZE, THREE.RGBAFormat);
  tex.flipY = true;
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}
