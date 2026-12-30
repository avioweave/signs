import * as THREE from 'three';

/**
 * Base paint material: a normal MeshStandardMaterial driven by a face
 * texture and a weathering-scaled roughness bump (cracked paint reads
 * rougher/matte, not just darker). `weathering` 0..1, independent of post
 * rust (tracked separately per the Crooked Run guardrail/bridge notes).
 */
export function createPaintMaterial(texture, { weathering = 0 } = {}) {
  const w = clamp01(weathering);
  return new THREE.MeshStandardMaterial({
    map: texture,
    roughness: 0.55 + 0.35 * w,
    metalness: 0.05,
    side: THREE.DoubleSide,
  });
}

function clamp01(v) {
  return Math.max(0, Math.min(1, v));
}

/**
 * Retroreflective sign-face material (issue #3): dim under plain ambient
 * light, bright and tightly directional when a simulated headlight cone
 * lines up with the view direction — approximating real glass-bead/
 * prismatic retroreflective sheeting, which returns light back toward its
 * source far more than a diffuse surface does.
 *
 * Modeled as a ShaderMaterial so the retroreflective boost can depend on
 * the angle between the *simulated headlight direction* and the panel
 * normal as seen from the camera, rather than on scene lights, which is
 * how the real sheeting behaves (bright specifically for the driver whose
 * headlights are hitting it, not for a bystander at a different angle).
 *
 * Uniforms (all tunable, all range-tested):
 *  - uHeadlightDir: normalized world-space direction the light travels
 *  - uHeadlightIntensity: 0 (off) .. ~3 (high beam)
 *  - uBeamSpread: retroreflective cone tightness exponent, bigger = tighter/brighter return
 *  - uAmbient: base ambient-only brightness multiplier (dim, e.g. 0.12-0.35)
 */
export function createRetroreflectiveMaterial(texture, opts = {}) {
  const uniforms = {
    map: { value: texture },
    uHeadlightDir: { value: new THREE.Vector3(0, 0, 1) },
    uHeadlightIntensity: { value: clampRange(opts.headlightIntensity ?? 0, 0, 4) },
    uBeamSpread: { value: clampRange(opts.beamSpread ?? 24, 2, 128) },
    uAmbient: { value: clampRange(opts.ambient ?? 0.2, 0, 1) },
  };

  const material = new THREE.ShaderMaterial({
    uniforms,
    side: THREE.DoubleSide,
    vertexShader: `
      varying vec2 vUv;
      varying vec3 vWorldNormal;
      void main() {
        vUv = uv;
        vWorldNormal = normalize(mat3(modelMatrix) * normal);
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: `
      uniform sampler2D map;
      uniform vec3 uHeadlightDir;
      uniform float uHeadlightIntensity;
      uniform float uBeamSpread;
      uniform float uAmbient;
      varying vec2 vUv;
      varying vec3 vWorldNormal;
      void main() {
        vec4 base = texture2D(map, vUv);
        vec3 n = normalize(vWorldNormal);
        // Retroreflection: brightest when the headlight ray is close to
        // perpendicular to (i.e. hitting straight-on) the panel face.
        float facing = clamp(dot(n, -normalize(uHeadlightDir)), 0.0, 1.0);
        float retro = pow(facing, uBeamSpread) * uHeadlightIntensity;
        float brightness = uAmbient + retro;
        gl_FragColor = vec4(base.rgb * brightness, base.a);
      }
    `,
  });

  material.userData.isRetroreflective = true;
  return material;
}

/** Update a retroreflective material from a UI "headlight angle" slider. */
export function setHeadlightAngle(material, angleRad, { beamMode = 'low' } = {}) {
  // angleRad: 0 = headlight beam aimed straight at the sign (brightest),
  // +-PI/2 = beam well off to the side (dim). uHeadlightDir is the
  // direction light TRAVELS (source -> surface); the demo's camera and the
  // notional driver share the +Z side of the gallery, so at angle 0 the
  // light must travel mostly in -Z (from the camera's side, into the sign)
  // for retro = dot(normal, -headlightDir) to peak on the face the camera
  // actually sees.
  const dir = new THREE.Vector3(Math.sin(angleRad), -0.08, -Math.cos(angleRad));
  material.uniforms.uHeadlightDir.value.copy(dir.normalize());
  material.uniforms.uHeadlightIntensity.value = beamMode === 'high' ? 3.2 : 1.4;
  material.uniforms.uBeamSpread.value = beamMode === 'high' ? 10 : 30;
}

function clampRange(v, lo, hi) {
  return Math.max(lo, Math.min(hi, v));
}

export const RETRO_RANGES = {
  headlightIntensity: [0, 4],
  beamSpread: [2, 128],
  ambient: [0, 1],
};
