import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { STYLES } from './styles.js';
import { LEVELS, TOWER } from './levels.js';
const params = new URLSearchParams(location.search);
if (params.has('embed')) document.body.classList.add('embed');

const canvas = document.getElementById('scene');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(window.devicePixelRatio, innerWidth < 760 ? 1.35 : 2));
renderer.setSize(innerWidth, innerHeight);
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.localClippingEnabled = true;

const scene = new THREE.Scene();
scene.background = new THREE.Color();
scene.fog = new THREE.Fog(new THREE.Color(), 900, 2200);
const envMap = new THREE.PMREMGenerator(renderer).fromScene(new RoomEnvironment(), 0.04).texture;
const aspect = () => (innerWidth > 0 && innerHeight > 0 ? innerWidth / innerHeight : 1.6);
const camera = new THREE.PerspectiveCamera(35, aspect(), 0.3, 6000);
const controls = new OrbitControls(camera, canvas);
controls.enableDamping = true;
controls.dampingFactor = 0.08;
controls.minDistance = 2;
controls.maxDistance = 1400;
const hemi = new THREE.HemisphereLight();
scene.add(hemi);
const sun = new THREE.DirectionalLight();
sun.castShadow = true;
sun.shadow.mapSize.set(4096, 4096);
Object.assign(sun.shadow.camera, { left: -150, right: 150, top: 150, bottom: -150, near: 1, far: 900 });
sun.shadow.bias = -0.0003;
sun.shadow.normalBias = 0.05;
scene.add(sun, sun.target);
function setSun(deg) {
  const a = THREE.MathUtils.degToRad(deg), e = THREE.MathUtils.degToRad(42), r = 380;
  sun.position.set(Math.cos(a) * Math.cos(e) * r, Math.sin(e) * r, Math.sin(a) * Math.cos(e) * r);
}
const sunInput = document.getElementById('sun');
setSun(+sunInput.value);
sunInput.addEventListener('input', () => setSun(+sunInput.value));
const GROUPS = [
  { id: 'hall', label: 'Exhibition pavilion · above ground & B1' },
  { id: 'tower', label: 'Underground office tower' },
  { id: 'kiosk', label: 'Parking kiosks' },
  { id: 'ground', label: 'Lawn, pier & lakeside' },
  { id: 'site', label: 'Lake, roads & neighbours' },
];
const groupNodes = {};
const swatches = {};
const entries = [];
const list = document.getElementById('layers');
for (const g of GROUPS) {
  const li = document.createElement('li');
  li.innerHTML = `<span class="sw"></span>${g.label}`;
  swatches[g.id] = li.querySelector('.sw');
  li.addEventListener('click', () => {
    li.classList.toggle('off');
    for (const n of groupNodes[g.id] || []) n.userData.userOff = li.classList.contains('off');
    updateVisibility();
  });
  list.appendChild(li);
}
let xray = params.get('ground') !== 'solid';
let belowCut = false;
const isGroundSkin = (e) => (e.group === 'site' || e.group === 'ground') && ['grass', 'road', 'ground', 'pier'].includes(e.mat);
function updateVisibility() {
  for (const g of GROUPS) for (const n of groupNodes[g.id] || []) n.visible = !n.userData.userOff && !(g.id === 'site' && belowCut);
  for (const e of entries) e.mesh.visible = !(xray && /a5/.test(e.layer));
}
const SECTION_AXES = {
  along: { def: 52, normal: [0, 0, -1], from: 100, to: -110, view: { pos: [-30, -6, 230], target: [-24, -22, -10] } },
  across: { def: 50, normal: [-1, 0, 0], from: 100, to: -100, view: { pos: [230, -6, -16], target: [-24, -22, -10] } },
  top: { def: 0, plan: true, view: { pos: [45, 95, 95], target: [-26, -30, -10] } },
};
let sectionAxis = 'along';
const clipPlane = new THREE.Plane(new THREE.Vector3(0, 0, -1), 1e5);
const sectionInput = document.getElementById('section');
const liftEl = document.querySelector('.lift');
const liftFloor = document.getElementById('lift-floor');
const liftZ = document.getElementById('lift-z');
const fmtZ = (z) => (Math.abs(z) < 0.0005 ? '±0.000' : (z > 0 ? '+' : '−') + Math.abs(z).toFixed(3));
function setLift(level) {
  liftEl.classList.toggle('on', !!level);
  liftFloor.textContent = level ? level.id : '—';
  liftZ.textContent = level ? `${fmtZ(level.z)} · ${level.name}` : sectionAxis === 'top' ? 'whole building' : 'section';
}
function setSection(v, axis = sectionAxis) {
  sectionAxis = axis;
  const a = SECTION_AXES[axis];
  sectionInput.value = v;
  document.querySelectorAll('#section-axis button').forEach((b) => b.classList.toggle('active', b.dataset.axis === axis));
  const hint = document.getElementById('section-hint');
  if (a.plan) {
    if (v <= 0) { clipPlane.constant = 1e5; belowCut = false; updateVisibility(); setLift(null); hint.textContent = 'Drag down, floor by floor'; return; }
    const i = Math.min(LEVELS.length - 1, Math.round((v / 100) * (LEVELS.length - 1)));
    const lv = LEVELS[i];
    clipPlane.normal.set(0, -1, 0);
    clipPlane.constant = lv.floor + 1.5;
    belowCut = lv.floor < 0;               // 切到地面以下时，周边建筑挡视线，先隐藏
    updateVisibility();
    setLift(lv);
    hint.textContent = `${lv.id} ${fmtZ(lv.z)} — ${lv.name}${belowCut ? ' · neighbours hidden' : ''}`;
    return;
  }
  if (belowCut) { belowCut = false; updateVisibility(); }
  clipPlane.normal.set(...a.normal);
  const c = a.from + (a.to - a.from) * (v / 100);
  clipPlane.constant = v > 0 ? c : 1e5;
  setLift(null);
  hint.textContent = v <= 0 ? 'Drag to cut through the building' : `Cut ${(a.from - c).toFixed(0)} m in`;
}
sectionInput.addEventListener('input', () => {
  setSection(+sectionInput.value);
  if (sectionAxis === 'top') followFloor();
});
let lastFloor = null;
function followFloor() {
  const i = Math.round((+sectionInput.value / 100) * (LEVELS.length - 1));
  const lv = +sectionInput.value > 0 ? LEVELS[Math.min(LEVELS.length - 1, i)] : null;
  const key = lv ? lv.id : 'all';
  if (key === lastFloor) return;
  lastFloor = key;
  const fy = lv ? lv.floor : 0;
  const t = new THREE.Vector3(lv && lv.floor < 0 ? TOWER.cx : -10, fy, lv && lv.floor < 0 ? TOWER.cz : -12);
  const dir = camera.position.clone().sub(controls.target); dir.y = 0;
  if (dir.lengthSq() < 1) dir.set(1, 0, 1);
  dir.normalize();
  const d = lv && lv.floor < 0 ? 100 : 170, e = THREE.MathUtils.degToRad(50);
  const pos = t.clone().addScaledVector(dir, d * Math.cos(e)); pos.y += d * Math.sin(e);
  goPose({ pos: pos.toArray(), target: t.toArray() });
}
document.querySelectorAll('#section-axis button').forEach((b) => b.addEventListener('click', () => {
  const ax = SECTION_AXES[b.dataset.axis];
  setSection(ax.plan ? Math.max(+sectionInput.value, 1) : (+sectionInput.value || ax.def), b.dataset.axis);
  if (ax.plan) { lastFloor = null; followFloor(); } else goPose(ax.view);
}));

function register(root, site) {
  const cache = new Map();
  root.traverse((o) => {
    if (!o.isMesh) return;
    let p = o; while (p && !p.userData.group) p = p.parent;
    const group = site ? 'site' : (p?.userData.group || 'site');
    const mat = o.material.name;
    const layer = o.userData.layer || '';
    const key = `${group}|${mat}|${/a5/.test(layer) ? 'base' : ''}`;
    if (!cache.has(key)) {
      const m = new THREE.MeshStandardMaterial({ name: key });
      if (!site || group === 'ground') { m.clippingPlanes = [clipPlane]; m.clipShadows = true; }
      cache.set(key, m);
    }
    o.material = cache.get(key);
    o.receiveShadow = true;
    entries.push({ mesh: o, material: o.material, group, mat, layer });
  });
}
let style = STYLES[params.get('style')] ? params.get('style') : 'realistic';
function applyStyle(name) {
  style = name;
  const s = STYLES[name];
  scene.background.set(s.background);
  scene.fog.color.set(s.background); scene.fog.near = s.fog[0]; scene.fog.far = s.fog[1];
  hemi.color.set(s.hemi[0]); hemi.groundColor.set(s.hemi[1]); hemi.intensity = s.hemi[2];
  sun.color.set(s.sun[0]); sun.intensity = s.sun[1];
  renderer.toneMappingExposure = s.exposure;
  scene.environment = s.environment ? envMap : null;
  const done = new Set();
  for (const e of entries) {
    const m = e.material;
    if (!done.has(m)) {
      done.add(m);
      const p = s.mat(e.group, e.mat) || { color: '#cccccc' };
      m.color.set(p.color);
      m.roughness = p.roughness ?? 0.85; m.metalness = p.metalness ?? 0;
      m.envMapIntensity = s.environment ? (p.env ?? 0.25) : 0;
      let op = p.opacity ?? 1;
      if (xray && isGroundSkin(e)) op = Math.min(op, 0.1);
      const was = m.transparent;
      m.transparent = op < 1; m.opacity = op; m.depthWrite = op >= 1;
      m.side = op < 1 || e.group === 'site' || e.group === 'ground' ? THREE.DoubleSide : THREE.FrontSide;
      if (was !== m.transparent) m.needsUpdate = true;
    }
    const tr = e.material.opacity < 1;
    e.mesh.castShadow = !tr && !['water', 'road', 'grass', 'ground'].includes(e.mat);
    e.mesh.renderOrder = tr ? 2 : 0;
  }
  for (const g of GROUPS) swatches[g.id].style.background = s.swatch[g.id];
  document.querySelectorAll('#style button').forEach((b) => b.classList.toggle('active', b.dataset.style === name));
  document.body.classList.toggle('diagram', name === 'diagram');
  updateVisibility();
  const u = new URL(location.href); u.searchParams.set('style', name); history.replaceState(null, '', u);
}
document.querySelectorAll('#style button').forEach((b) => b.addEventListener('click', () => applyStyle(b.dataset.style)));
document.querySelectorAll('#ground button').forEach((b) => b.addEventListener('click', () => {
  xray = b.dataset.ground === 'xray';
  document.querySelectorAll('#ground button').forEach((x) => x.classList.toggle('active', x === b));
  applyStyle(style);
}));
const LIFT = 46;
let liftTarget = 0, liftValue = 0;
const liftBtn = document.getElementById('lift-pavilion');
const easeIO = (t) => (t < 0.5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2);
function setLiftPavilion(on) {
  liftTarget = on ? 1 : 0;
  liftBtn.classList.toggle('active', on);
  liftBtn.textContent = on ? 'Put the pavilion back' : 'Lift the pavilion';
}
liftBtn.addEventListener('click', () => setLiftPavilion(liftTarget === 0));
function updateLift(dt) {
  if (Math.abs(liftValue - liftTarget) < 1e-3) return;
  liftValue += Math.sign(liftTarget - liftValue) * Math.min(Math.abs(liftTarget - liftValue), dt / 1.1);
  const y = LIFT * easeIO(liftValue);
  for (const id of ['hall', 'kiosk', 'ground']) for (const n of groupNodes[id] || []) n.position.y = y;
}
const tagLayer = document.getElementById('tags');
const HALL = { x0: -90, x1: 90, z0: -70, z1: 70, y1: 26, cx: 0, cz: 0 };
function boxOf(id, layer) {
  const b = new THREE.Box3();
  for (const n of groupNodes[id] || []) n.traverse((o) => { if (o.isMesh && (!layer || o.userData.layer === layer)) b.expandByObject(o); });
  return b;
}
function fitToModel() {
  let t = boxOf('tower', 'a4');
  if (t.isEmpty()) t = boxOf('tower');
  const h = boxOf('hall');
  if (!t.isEmpty()) Object.assign(TOWER, { x0: t.min.x, x1: t.max.x, z0: t.min.z, z1: t.max.z, cx: (t.min.x + t.max.x) / 2, cz: (t.min.z + t.max.z) / 2 });
  if (!h.isEmpty()) Object.assign(HALL, { x0: h.min.x, x1: h.max.x, z0: h.min.z, z1: h.max.z, y1: h.max.y, cx: (h.min.x + h.max.x) / 2, cz: (h.min.z + h.max.z) / 2 });
  const zMax = Math.max(TOWER.z1, HALL.z1) + 2, zMin = Math.min(TOWER.z0, HALL.z0) - 2;
  const xMax = Math.max(TOWER.x1, HALL.x1) + 2, xMin = Math.min(TOWER.x0, HALL.x0) - 2;
  Object.assign(SECTION_AXES.along, { from: zMax, to: zMin, def: Math.round(((zMax - TOWER.cz) / (zMax - zMin)) * 100) });
  Object.assign(SECTION_AXES.across, { from: xMax, to: xMin, def: Math.round(((xMax - TOWER.cx) / (xMax - xMin)) * 100) });
  const mid = -26;
  SECTION_AXES.along.view = { pos: [TOWER.cx - 6, -6, zMax + 150], target: [TOWER.cx, mid, TOWER.cz] };
  SECTION_AXES.across.view = { pos: [xMax + 150, -6, TOWER.cz - 6], target: [TOWER.cx, mid, TOWER.cz] };
  VIEWS.section = { ...SECTION_AXES.along.view, section: SECTION_AXES.along.def, axis: 'along' };
  VIEWS.tower = { pos: [TOWER.cx - 150, 40, TOWER.cz + 160], target: [TOWER.cx, -30, TOWER.cz], section: 0 };
}

const TAGS = [
  { text: 'Exhibition pavilion', sub: '±0.000 → +25.000', at: () => [HALL.cx, HALL.y1 + 3, HALL.cz], c: '#5d75d8', lift: true },
  { text: 'Basement 1', sub: '−2.000 · under the halls', at: () => [HALL.x1 - 8, -2, HALL.cz], c: '#45507a', lift: true },
  { text: 'Sunken plaza', sub: '−7.000', at: () => [TOWER.cx, -7, TOWER.z1], c: '#45507a' },
  { text: 'Underground office tower', sub: '−12.000 → −57.000', at: () => [TOWER.x1, -42, TOWER.cz], c: '#2f45a8' },
  { text: 'Atrium', sub: 'light and air down the tower', at: () => [TOWER.cx, -22, TOWER.cz], c: '#1d2a6e' },
  { text: 'Underground garden & stage', sub: '−64.000', at: () => [TOWER.cx, -63, TOWER.cz], c: '#1d2a6e' },
];
for (const t of TAGS) {
  t.el = document.createElement('div');
  t.el.className = 'tag';
  t.el.style.setProperty('--c', t.c);
  t.el.innerHTML = `${t.text}<small>${t.sub}</small>`;
  tagLayer.appendChild(t.el);
}
const tmp = new THREE.Vector3();
function updateTags() {
  if (style !== 'diagram') return;
  for (const t of TAGS) {
    tmp.set(...t.at());
    if (t.lift) tmp.y += LIFT * easeIO(liftValue);
    tmp.project(camera);
    const off = tmp.z > 1 || Math.abs(tmp.x) > 1.1 || Math.abs(tmp.y) > 1.1;
    t.el.style.display = off ? 'none' : '';
    t.el.style.transform = `translate(${((tmp.x + 1) / 2) * innerWidth}px, ${((1 - tmp.y) / 2) * innerHeight}px)`;
  }
}
const loader = new GLTFLoader();
const loadingEl = document.getElementById('loading');
const loadingBar = document.getElementById('loading-bar');
const loadingText = document.getElementById('loading-text');
const loadingFloor = document.getElementById('loading-floor');
const MODEL_MB = 4.5;
const LCD = ['G', 'B1', 'B2', 'B3', 'B4', 'B5', 'B6', 'B7', 'B8'];
loader.load('models/center.glb', (gltf) => {
  const root = gltf.scene;
  for (const child of root.children) (groupNodes[child.userData.group || child.name] ||= []).push(child);
  register(root, false);
  fitToModel();
  if (['section', 'tower'].includes(params.get('view'))) goTo(params.get('view'), true);
  if (params.get('cut') === 'across') { setSection(SECTION_AXES.across.def, 'across'); goPose(SECTION_AXES.across.view); }
  scene.add(root);
  applyStyle(style);
  loadingEl.classList.add('done');
  loader.load('models/context.glb', (g2) => {
    groupNodes.site = [g2.scene];
    register(g2.scene, true);
    scene.add(g2.scene);
    applyStyle(style);
  });
}, (e) => {
  const mb = e.loaded / 1048576, k = Math.min(1, mb / MODEL_MB);
  loadingBar.style.width = `${Math.min(98, k * 100).toFixed(0)}%`;
  loadingText.textContent = `Loading model… ${mb.toFixed(1)} / ${MODEL_MB} MB`;
  loadingFloor.textContent = LCD[Math.min(LCD.length - 1, Math.floor(k * LCD.length))];
}, (err) => { loadingText.textContent = 'Failed to load model'; console.error(err); });
const VIEWS = {
  overview: { pos: [300, 70, 150], target: [-10, -12, -10], section: 0 },
  pavilion: { pos: [150, 38, 110], target: [0, 8, -14], section: 0 },
  tower: { pos: [-175, 40, 150], target: [-24, -30, -10], section: 0 },
  section: { pos: [-30, -6, 230], target: [-24, -22, -10], section: 52, axis: 'along' },
};
let tween = null;
function goPose(v) {
  document.querySelectorAll('.views button').forEach((b) => b.classList.remove('active'));
  tween = { t: 0, from: { pos: camera.position.clone(), target: controls.target.clone() }, to: { pos: new THREE.Vector3(...v.pos), target: new THREE.Vector3(...v.target) } };
}
function goTo(name, instant = false) {
  const v = VIEWS[name];
  const to = { pos: new THREE.Vector3(...v.pos), target: new THREE.Vector3(...v.target) };
  const k = Math.max(1, Math.min(2.2, 1.25 / aspect()));
  to.pos.sub(to.target).multiplyScalar(k).add(to.target);
  document.querySelectorAll('.views button').forEach((b) => b.classList.toggle('active', b.dataset.view === name));
  setSection(v.section, v.axis || (sectionAxis === 'top' ? 'along' : sectionAxis));
  if (instant) { camera.position.copy(to.pos); controls.target.copy(to.target); controls.update(); return; }
  tween = { t: 0, from: { pos: camera.position.clone(), target: controls.target.clone() }, to };
}
document.querySelectorAll('.views button').forEach((b) => b.addEventListener('click', () => goTo(b.dataset.view)));
controls.addEventListener('start', () => { tween = null; });

applyStyle(style);
goTo(VIEWS[params.get('view')] ? params.get('view') : 'overview', true);
if (params.get('cut') === 'top') setSection(Math.round(100 * LEVELS.findIndex((l) => l.id === 'B1') / (LEVELS.length - 1)), 'top');
if (params.get('cut') === 'across') setSection(SECTION_AXES.across.def, 'across');

let awakeUntil = performance.now() + 4000;
const wake = (ms = 3000) => { awakeUntil = Math.max(awakeUntil, performance.now() + ms); };
for (const t of ['pointerdown', 'pointermove', 'pointerup', 'wheel', 'keydown', 'input', 'change', 'click', 'touchstart', 'touchmove', 'resize'])
  addEventListener(t, () => wake(), { passive: true, capture: true });
THREE.DefaultLoadingManager.onProgress = () => wake();
THREE.DefaultLoadingManager.onLoad = () => wake(4000);
window.__wake = wake;
const clock = new THREE.Clock();
renderer.setAnimationLoop(() => {
  const dt = Math.min(clock.getDelta(), 0.1);
  if (tween) {
    tween.t = Math.min(1, tween.t + dt / 1.6);
    const k = tween.t < 0.5 ? 4 * tween.t ** 3 : 1 - (-2 * tween.t + 2) ** 3 / 2;
    camera.position.lerpVectors(tween.from.pos, tween.to.pos, k);
    controls.target.lerpVectors(tween.from.target, tween.to.target, k);
    if (tween.t >= 1) tween = null;
  }
  if (controls.update() || tween) wake(800);
  if (performance.now() > awakeUntil) return;
  updateLift(dt);
  updateTags();
  renderer.render(scene, camera);
});
addEventListener('resize', () => {
  camera.aspect = aspect();
  camera.updateProjectionMatrix();
  renderer.setSize(innerWidth, innerHeight);
});
