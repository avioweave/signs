import * as THREE from 'three';
import { OrbitControls } from 'three/addons/OrbitControls.js';
import { CATALOG } from './src/catalog.js';
import { buildSign } from './src/sign.js';
import { setHeadlightAngle } from './src/materials.js';

const canvas = document.getElementById('scene');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
renderer.setClearColor(0x0a0d14);

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(45, 1, 0.05, 200);
camera.position.set(9, 9, 20);

const controls = new OrbitControls(camera, canvas);
controls.target.set(4, 1, 7);
controls.enableDamping = true;

scene.add(new THREE.HemisphereLight(0x8899bb, 0x111115, 0.9));
const sun = new THREE.DirectionalLight(0xffffff, 0.4);
sun.position.set(5, 8, 3);
scene.add(sun);

// Ground plane so the gallery reads as "on the roadside".
const ground = new THREE.Mesh(
  new THREE.PlaneGeometry(60, 60),
  new THREE.MeshStandardMaterial({ color: 0x2b2f33, roughness: 1 }),
);
ground.rotation.x = -Math.PI / 2;
scene.add(ground);

const COLS = 3;
const SPACING_X = 2.6;
const SPACING_Z = 2.6;

const signGroups = []; // { entry, group, facing }

function layoutGallery() {
  CATALOG.forEach((entry, i) => {
    const col = i % COLS;
    const row = Math.floor(i / COLS);
    const facing = state.facingMap[entry.key] || 0;
    const group = buildSign(entry.key, {
      facing,
      weathering: state.weathering,
      retroreflective: state.retroreflective,
      seed: 10 + i,
    });
    group.position.set(col * SPACING_X, 0, row * SPACING_Z);
    scene.add(group);
    signGroups.push({ entry, group, index: i });
  });
}

function clearGallery() {
  for (const { group } of signGroups) scene.remove(group);
  signGroups.length = 0;
}

function rebuildGallery() {
  clearGallery();
  layoutGallery();
  applyHeadlight();
}

function applyHeadlight() {
  for (const { group } of signGroups) {
    const panel = group.getObjectByName('panel');
    if (panel && panel.material.userData.isRetroreflective) {
      setHeadlightAngle(panel.material, state.headlightAngleRad, { beamMode: state.beamMode });
    }
  }
}

const state = {
  weathering: 0,
  retroreflective: true,
  headlightAngleRad: 0,
  beamMode: 'low',
  facingMap: {},
};

layoutGallery();
applyHeadlight();

// --- labels ---
const labelsEl = document.getElementById('labels');
function updateLabels() {
  labelsEl.innerHTML = '';
  for (const { entry, group } of signGroups) {
    const panel = group.getObjectByName('panel');
    const worldPos = new THREE.Vector3();
    panel.getWorldPosition(worldPos);
    worldPos.y += entry.heightM / 2 + 0.15;
    const screen = worldPos.clone().project(camera);
    const x = (screen.x * 0.5 + 0.5) * canvas.clientWidth;
    const y = (-screen.y * 0.5 + 0.5) * canvas.clientHeight;
    const div = document.createElement('div');
    div.className = 'tag';
    div.style.left = `${x}px`;
    div.style.top = `${y}px`;
    div.textContent = entry.title;
    labelsEl.appendChild(div);
  }
}

// --- UI wiring ---
const weatheringInput = document.getElementById('weathering');
const weatheringOut = document.getElementById('weatheringOut');
weatheringInput.addEventListener('input', () => {
  state.weathering = parseFloat(weatheringInput.value);
  weatheringOut.textContent = state.weathering.toFixed(2);
  rebuildGallery();
});

const headlightInput = document.getElementById('headlightAngle');
const headlightOut = document.getElementById('headlightAngleOut');
headlightInput.addEventListener('input', () => {
  const deg = parseFloat(headlightInput.value);
  state.headlightAngleRad = (deg * Math.PI) / 180;
  headlightOut.textContent = `${deg.toFixed(0)}°`;
  applyHeadlight();
});

const beamSel = document.getElementById('beamMode');
beamSel.addEventListener('change', () => {
  state.beamMode = beamSel.value;
  applyHeadlight();
});

const retroToggle = document.getElementById('retroToggle');
retroToggle.addEventListener('change', () => {
  state.retroreflective = retroToggle.checked;
  rebuildGallery();
});

const facingSel = document.getElementById('facingSign');
const facingToggle = document.getElementById('facingToggle');
CATALOG.forEach((entry) => {
  const opt = document.createElement('option');
  opt.value = entry.key;
  opt.textContent = entry.title;
  facingSel.appendChild(opt);
});
facingToggle.addEventListener('click', () => {
  const key = facingSel.value;
  state.facingMap[key] = (state.facingMap[key] || 0) ? 0 : 1;
  rebuildGallery();
});

const nightToggle = document.getElementById('nightToggle');
nightToggle.addEventListener('change', () => {
  const night = nightToggle.checked;
  sun.intensity = night ? 0.02 : 0.4;
  scene.children.find((c) => c instanceof THREE.HemisphereLight).intensity = night ? 0.08 : 0.9;
  renderer.setClearColor(night ? 0x02030a : 0x0a0d14);
});

// --- resize/render loop ---
function resize() {
  const rect = canvas.parentElement.getBoundingClientRect();
  canvas.width = rect.width * renderer.getPixelRatio();
  canvas.height = rect.height * renderer.getPixelRatio();
  renderer.setSize(rect.width, rect.height, false);
  camera.aspect = rect.width / rect.height;
  camera.updateProjectionMatrix();
}
window.addEventListener('resize', resize);
resize();

function animate() {
  requestAnimationFrame(animate);
  controls.update();
  renderer.render(scene, camera);
  updateLabels();
}
animate();

// Debug/testing hook — not part of the public API, just lets automated
// checks (and curious users via devtools) introspect live demo state.
window.__signsDemo = { scene, camera, state, signGroups };
