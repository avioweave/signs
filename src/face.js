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
    // --- General-catalog signs (see catalog.js's GENERAL_CATALOG comment) ---
    case 'yield-sign': {
      const buf = fillSolid(w, h, hexToRgba(COLORS.white));
      const red = hexToRgba(COLORS.stopRed);
      const border = Math.round(w * 0.07);
      for (let y = 0; y < h; y++) {
        for (let x = 0; x < w; x++) {
          const onEdge = x < border || x >= w - border || y < border || y >= h - border;
          if (onEdge) {
            const i = (y * w + x) * 4;
            buf[i] = red[0]; buf[i + 1] = red[1]; buf[i + 2] = red[2];
          }
        }
      }
      drawTextCentered(buf, w, h, 'YIELD', w / 2, h * 0.5 - 2, 3, red);
      return buf;
    }
    case 'speed-limit-25': {
      const buf = fillSolid(w, h, hexToRgba(COLORS.white));
      drawTextCentered(buf, w, h, 'SPEED', w / 2, h * 0.18, 3, hexToRgba(COLORS.textBlack));
      drawTextCentered(buf, w, h, 'LIMIT', w / 2, h * 0.42, 3, hexToRgba(COLORS.textBlack));
      drawTextCentered(buf, w, h, '25', w / 2, h * 0.68, 6, hexToRgba(COLORS.textBlack));
      return buf;
    }
    case 'one-way': {
      const buf = fillSolid(w, h, hexToRgba(COLORS.textBlack));
      const white = hexToRgba(COLORS.white);
      // simplified blocky rightward arrow shaft + head, same convention as
      // the other silhouette/glyph signs in this file.
      for (let y = Math.floor(h * 0.3); y < h * 0.5; y++) {
        for (let x = Math.floor(w * 0.15); x < w * 0.7; x++) {
          const i = (y * w + x) * 4;
          buf[i] = white[0]; buf[i + 1] = white[1]; buf[i + 2] = white[2];
        }
      }
      for (let y = Math.floor(h * 0.18); y < h * 0.62; y++) {
        for (let x = Math.floor(w * 0.65); x < w * 0.85; x++) {
          const dy = Math.abs(y - h * 0.4);
          if (dy < (x - w * 0.65) * 0.9) continue; // carve a triangular arrowhead
          const i = (y * w + x) * 4;
          buf[i] = white[0]; buf[i + 1] = white[1]; buf[i + 2] = white[2];
        }
      }
      drawTextCentered(buf, w, h, 'ONE WAY', w / 2, h * 0.75, 2, white);
      return buf;
    }
    case 'do-not-enter': {
      const buf = fillSolid(w, h, hexToRgba(COLORS.stopRed));
      const white = hexToRgba(COLORS.white);
      for (let y = Math.floor(h * 0.38); y < h * 0.62; y++) {
        for (let x = 0; x < w; x++) {
          const i = (y * w + x) * 4;
          buf[i] = white[0]; buf[i + 1] = white[1]; buf[i + 2] = white[2];
        }
      }
      drawTextCentered(buf, w, h, 'DO NOT', w / 2, h * 0.4, 2, hexToRgba(COLORS.stopRed));
      drawTextCentered(buf, w, h, 'ENTER', w / 2, h * 0.52, 2, hexToRgba(COLORS.stopRed));
      return buf;
    }
    case 'deer-crossing': {
      const buf = fillSolid(w, h, hexToRgba(COLORS.warningYellow));
      const black = hexToRgba(COLORS.textBlack);
      // simplified blocky deer silhouette: body + neck/head + thin legs
      for (let y = 48; y < 66; y++) {
        for (let x = 36; x < 86; x++) {
          const i = (y * w + x) * 4;
          buf[i] = black[0]; buf[i + 1] = black[1]; buf[i + 2] = black[2];
        }
      }
      for (let y = 34; y < 50; y++) {
        for (let x = 72; x < 84; x++) {
          const i = (y * w + x) * 4;
          buf[i] = black[0]; buf[i + 1] = black[1]; buf[i + 2] = black[2];
        }
      }
      // antlers + legs as thin strokes
      const legsX = [40, 50, 68, 80];
      for (const lx of legsX) {
        for (let y = 66; y < 86; y++) {
          for (let x = lx; x < lx + 3; x++) {
            const i = (y * w + x) * 4;
            buf[i] = black[0]; buf[i + 1] = black[1]; buf[i + 2] = black[2];
          }
        }
      }
      return buf;
    }
    case 'curve-warning': {
      const buf = fillSolid(w, h, hexToRgba(COLORS.warningYellow));
      const black = hexToRgba(COLORS.textBlack);
      // blocky curved-arrow glyph: a quarter-ring plus an arrowhead
      const cx = w * 0.42; const cy = h * 0.58; const rOuter = 30; const rInner = 20;
      for (let y = 0; y < h; y++) {
        for (let x = 0; x < w; x++) {
          const dx = x - cx; const dy = y - cy;
          const d = Math.sqrt(dx * dx + dy * dy);
          const angle = Math.atan2(dy, dx);
          if (d >= rInner && d <= rOuter && angle >= -Math.PI / 2 && angle <= 0) {
            const i = (y * w + x) * 4;
            buf[i] = black[0]; buf[i + 1] = black[1]; buf[i + 2] = black[2];
          }
        }
      }
      for (let y = 30; y < 44; y++) {
        for (let x = 70; x < 92; x++) {
          if (Math.abs((y - 37)) > (92 - x) * 0.5) continue;
          const i = (y * w + x) * 4;
          buf[i] = black[0]; buf[i + 1] = black[1]; buf[i + 2] = black[2];
        }
      }
      return buf;
    }
    case 'school-zone': {
      const buf = fillSolid(w, h, hexToRgba(COLORS.schoolGreen));
      drawTextCentered(buf, w, h, 'SCHOOL', w / 2, h * 0.56, 3, hexToRgba(COLORS.textBlack));
      return buf;
    }
    case 'railroad-advance-warning': {
      const buf = fillSolid(w, h, hexToRgba(COLORS.warningYellow));
      const black = hexToRgba(COLORS.textBlack);
      const thickness = 6;
      for (let y = 0; y < h; y++) {
        for (let x = 0; x < w; x++) {
          const onDiag1 = Math.abs((x - w * 0.2) - (y - h * 0.2)) < thickness;
          const onDiag2 = Math.abs((x - w * 0.2) + (y - h * 0.8)) < thickness;
          const inBounds = x > w * 0.12 && x < w * 0.88 && y > h * 0.12 && y < h * 0.88;
          if (inBounds && (onDiag1 || onDiag2)) {
            const i = (y * w + x) * 4;
            buf[i] = black[0]; buf[i + 1] = black[1]; buf[i + 2] = black[2];
          }
        }
      }
      return buf;
    }
    case 'trail-blaze-marker': {
      return fillSolid(w, h, hexToRgba(COLORS.blazeBlue));
    }
    case 'mile-marker': {
      const buf = fillSolid(w, h, hexToRgba(COLORS.highwayGreen));
      drawTextCentered(buf, w, h, '12', w / 2, h * 0.38, 6, hexToRgba(COLORS.white));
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
