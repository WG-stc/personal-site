import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { STYLES, EXPLODE } from './styles.js';
import { Notes } from './notes.js';
import { Levels, LEVELS } from './levels.js';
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
scene.fog = new THREE.Fog(new THREE.Color(), 700, 1900);
const envMap = new THREE.PMREMGenerator(renderer).fromScene(new RoomEnvironment(), 0.04).texture;

const camera = new THREE.PerspectiveCamera(35, innerWidth / innerHeight, 0.3, 6000);
const controls = new OrbitControls(camera, canvas);
controls.enableDamping = true;
controls.dampingFactor = 0.08;
controls.maxPolarAngle = THREE.MathUtils.degToRad(88);
controls.minDistance = 2;
controls.maxDistance = 1200;
const hemi = new THREE.HemisphereLight();
scene.add(hemi);
const sun = new THREE.DirectionalLight();
sun.castShadow = true;
sun.shadow.mapSize.set(4096, 4096);
Object.assign(sun.shadow.camera, { left: -130, right: 130, top: 130, bottom: -130, near: 1, far: 700 });
sun.shadow.bias = -0.0003;
sun.shadow.normalBias = 0.05;
scene.add(sun, sun.target);
function setSun(deg) {
  const a = THREE.MathUtils.degToRad(deg), e = THREE.MathUtils.degToRad(40), r = 300;
  sun.position.set(Math.cos(a) * Math.cos(e) * r, Math.sin(e) * r, Math.sin(a) * Math.cos(e) * r);
}
const sunInput = document.getElementById('sun');
setSun(+sunInput.value);
sunInput.addEventListener('input', () => setSun(+sunInput.value));
const GROUPS = [
  { id: 'cc', label: 'Community centre · new town' },
  { id: 'bridge', label: 'The bridge' },
  { id: 'tea', label: 'Tea house' },
  { id: 'senior', label: 'Senior centre · old city' },
  { id: 'terrain', label: 'Terrain & soil cover' },
  { id: 'site', label: 'Moat, woods & neighbours' },
];
const groupNodes = {};
const swatches = {};
const entries = [];
let siteShown = true;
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
function updateVisibility() {
  for (const g of GROUPS) for (const n of groupNodes[g.id] || []) {
    n.visible = !n.userData.userOff && (g.id !== 'site' || (siteShown && !levels?.stacked && !levels?.structureOnly));
  }
  levels?.updateVisibility();
}
function updateSiteVisibility() { updateVisibility(); }
const SECTION_AXES = {
  ew: { def: 50, normal: [-1, 0, 0], from: 48, to: -40, edge: -40, face: 'north', view: { pos: [120, 30, 10], target: [0, 8, 0] } },
  ns: { def: 55, normal: [0, 0, -1], from: 95, to: -95, edge: -95, face: 'east', view: { pos: [20, 60, 190], target: [0, 6, 0] } },
  top: { def: 84, plan: true, view: { pos: [40, 205, 0], target: [0, 0, 0] } },   // 北朝上，和作品集平面图同一个方向
};
const FULL = 60;
const PLAN_CUTS = [
  { v: 8, id: 'R', name: 'Roof plan', cut: {} },
  { v: 36, id: '2F', name: 'Second floor plan', sub: 'community centre +8.000 · bridge deck', cut: { cc: 10.7 } },
  { v: 60, id: '1F', name: 'First floor plan', sub: 'community centre +4.000 · tea house · roof garden', cut: { cc: 6.7, tea: 6.1, bridge: 6.7, terrain_cc: 6.7 } },
  { v: 84, id: 'G', name: 'Ground floor plan', sub: 'community centre ±0.000 · sunken elderly centre', cut: { cc: 2.7, terrain_cc: 2.7, tea: 3.0, bridge: 2.7, senior: 0.0, terrain_sen: 0.0 } },
  { v: 100, id: 'B', name: 'Below ground', sub: 'foundations · piers', cut: { cc: 0.6, terrain_cc: 0.6, tea: 0.6, bridge: 0.6, senior: -2.0, terrain_sen: -2.0 } },
];
const PLAN_GROUPS = ['cc', 'bridge', 'tea', 'senior', 'terrain_cc', 'terrain_sen'];
const planCut = Object.fromEntries(PLAN_GROUPS.map((g) => [g, new THREE.Plane(new THREE.Vector3(0, -1, 0), 1e5)]));
let planCutOn = false;
function setPlanCut(v) {
  planCutOn = v > 0;
  let hint = 'Drag to cut through the buildings';
  if (planCutOn) {
    let near = PLAN_CUTS.find((k) => Math.abs(k.v - v) <= 3);
    if (near) { v = near.v; sectionInput.value = v; }
    const i = Math.max(0, PLAN_CUTS.findIndex((k) => k.v >= v));
    const b = PLAN_CUTS[i], a = PLAN_CUTS[Math.max(0, i - 1)];
    const t = b.v === a.v ? 1 : Math.min(1, Math.max(0, (v - a.v) / (b.v - a.v)));
    for (const g of PLAN_GROUPS) {
      const h0 = a.cut[g] ?? FULL, h1 = b.cut[g] ?? FULL;
      planCut[g].constant = v < PLAN_CUTS[0].v ? FULL : h0 + (h1 - h0) * t;
    }
    near = near || (t < 0.5 ? a : b);
    hint = `${Math.abs(near.v - v) < 1 ? '' : 'Towards '}${near.name}${near.sub ? ' — ' + near.sub : ''}`;
  } else for (const g of PLAN_GROUPS) planCut[g].constant = 1e5;
  hideBridgeRoof(planCutOn);
  return hint;
}
function hideBridgeRoof(on) {
  for (const n of groupNodes.bridge || []) n.traverse((o) => { if (o.isMesh && /a9/.test(o.userData.layer || '')) o.userData.planHidden = on; });
  levels?.updateVisibility();
}
let sectionAxis = 'ew';
const clipPlane = new THREE.Plane(new THREE.Vector3(-1, 0, 0), 1e5);
const sectionInput = document.getElementById('section');
function setSection(v, axis = sectionAxis) {
  sectionAxis = axis;
  const a = SECTION_AXES[axis];
  sectionInput.value = v;
  if (a.plan || planCutOn) {
    const hint = setPlanCut(a.plan ? v : 0);
    if (a.plan) {
      clipPlane.constant = 1e5;
      document.querySelectorAll('#section-axis button').forEach((b) => b.classList.toggle('active', b.dataset.axis === axis));
      document.getElementById('section-hint').textContent = hint;
      return;
    }
  }
  clipPlane.normal.set(...a.normal);
  const c = a.from + (a.to - a.from) * (v / 100);
  clipPlane.constant = v > 0 ? c : 1e5;
  document.querySelectorAll('#section-axis button').forEach((b) => b.classList.toggle('active', b.dataset.axis === axis));
  document.getElementById('section-hint').textContent = v <= 0 ? 'Drag to cut through the buildings'
    : a.hint ? a.hint(c) : `Cut ${Math.max(0, c - a.edge).toFixed(0)} m in from the ${a.face} edge`;
}
sectionInput.addEventListener('input', () => setSection(+sectionInput.value));
document.querySelectorAll('#section-axis button').forEach((b) => b.addEventListener('click', () => {
  setSection(+sectionInput.value || SECTION_AXES[b.dataset.axis].def, b.dataset.axis);
  goPose(SECTION_AXES[b.dataset.axis].view);
}));

const levels = new Levels({ scene, camera, groupNodes, labelLayer: document.getElementById('level-tags'),
  onChange: () => { levels.syncMaterials(); updateNotes(); updateSiteVisibility(); for (const l of outlines) l.visible = !!STYLES[style].outlines && !levels.active; } });
levels.onPick = (id) => pickLevel(id);

function register(root, site) {
  const cache = new Map();
  root.traverse((o) => {
    if (!o.isMesh) return;
    let p = o; while (p && !p.userData.group) p = p.parent;
    const group = site ? 'site' : (p?.userData.group || 'site');
    const mat = o.material.name;
    const key = `${group}|${mat}`;
    if (!cache.has(key)) {
      const m = new THREE.MeshStandardMaterial({ name: key });
      if (!site) { m.clippingPlanes = [clipPlane, ...(planCut[group] ? [planCut[group]] : []), ...levels.planesFor(group)]; m.clipShadows = true; }
      cache.set(key, m);
    }
    o.material = cache.get(key);
    o.receiveShadow = true;
    entries.push({ mesh: o, material: o.material, group, mat });
  });
}

const outlines = [];
const outlineMats = Object.fromEntries(['cc', 'tea', 'senior'].map((g) => [g, new THREE.LineBasicMaterial({ color: '#2a2c2e', transparent: true, opacity: 0.55, clippingPlanes: [clipPlane, planCut[g]] })]));
function addOutlines() {
  for (const id of ['cc', 'tea', 'senior']) for (const node of groupNodes[id] || []) node.traverse((o) => {
    if (!o.isMesh || /a6|a7|a8/.test(o.userData.layer || '')) return;
    const l = new THREE.LineSegments(new THREE.EdgesGeometry(o.geometry, 35), outlineMats[id]);
    l.visible = false; o.add(l); outlines.push(l);
  });
}
let style = STYLES[params.get('style')] ? params.get('style') : 'model';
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
      const op = p.opacity ?? 1, was = m.transparent;
      m.transparent = op < 1; m.opacity = op; m.depthWrite = op >= 1;
      m.side = op < 1 || e.group === 'site' || e.group.startsWith('terrain') ? THREE.DoubleSide : THREE.FrontSide;
      if (was !== m.transparent) m.needsUpdate = true;
    }
    const tr = e.material.opacity < 1;
    e.mesh.castShadow = !tr && !['ground', 'water', 'terrain', 'soil'].includes(e.mat);
    e.mesh.renderOrder = tr ? 2 : 0;
  }
  for (const g of GROUPS) swatches[g.id].style.background = s.swatch[g.id];
  document.querySelectorAll('#style button').forEach((b) => b.classList.toggle('active', b.dataset.style === name));
  for (const l of outlines) l.visible = !!s.outlines && !levels.active;
  updateNotes();
  levels.syncMaterials();
  document.body.classList.toggle('diagram', name === 'diagram');
  setExplode(s.explode);
  const u = new URL(location.href); u.searchParams.set('style', name); history.replaceState(null, '', u);
}
document.querySelectorAll('#style button').forEach((b) => b.addEventListener('click', () => applyStyle(b.dataset.style)));

function updateNotes() { notes.setEnabled(style === 'diagram' && !levels.active); }
let explodeTarget = 0, explodeValue = 0;
const explodeBtn = document.getElementById('explode');
const roofs = [];
const ease = () => (explodeValue < 0.5 ? 2 * explodeValue ** 2 : 1 - (-2 * explodeValue + 2) ** 2 / 2);
function setExplode(on) {
  const changed = explodeTarget !== (on ? 1 : 0);
  explodeTarget = on ? 1 : 0;
  if (changed && currentView === 'overview') goTo('overview');
  explodeBtn.classList.toggle('active', on);
  explodeBtn.textContent = on ? 'Lower the roofs' : 'Lift the roofs';
}
explodeBtn.addEventListener('click', () => setExplode(explodeTarget === 0));
function updateExplode(dt) {
  if (Math.abs(explodeValue - explodeTarget) < 1e-3) return;
  explodeValue += Math.sign(explodeTarget - explodeValue) * Math.min(Math.abs(explodeTarget - explodeValue), dt / 0.9);
  for (const { node, base } of roofs) node.position.y = base + EXPLODE.roof * ease();
}
const notes = new Notes({
  camera, layer: document.getElementById('notes-layer'),
  nodesFor: (n) => groupNodes[n.group] || [],
  offsetFor: () => new THREE.Vector3(0, EXPLODE.roof * ease(), 0),
});
const loader = new GLTFLoader();
const loadingEl = document.getElementById('loading');
const loadingBar = document.getElementById('loading-bar');
const loadingText = document.getElementById('loading-text');
const MODEL_MB = 5.8;
loader.load('models/center.glb', (gltf) => {
  const root = gltf.scene;
  for (const child of root.children) (groupNodes[child.userData.group || child.name] ||= []).push(child);
  groupNodes.terrain = [...(groupNodes.terrain_cc || []), ...(groupNodes.terrain_sen || [])];
  register(root, false);
  scene.add(root);
  root.traverse((o) => { if (o.isMesh && /b1|a9/.test(o.userData.layer || '')) roofs.push({ node: o, base: o.position.y }); });
  addOutlines();
  notes.measure();
  applyStyle(style);
  if (params.get('structure') === '1') structBtn.click();
  if(params.get('explode')==='1')setExplode(true);
  if (params.get('stack') === '1') stackBtn.click();
  if (LEVELS.some((l) => l.id === params.get('level'))) pickLevel(params.get('level'));
  if (levels.active) { const p = levels.pose(); if (p) { camera.position.set(...p.pos); controls.target.set(...p.target); controls.update(); tween = null; } }
  loadingEl.classList.add('done');
  loader.load('models/context.glb', (g2) => {
    groupNodes.site = [g2.scene];
    register(g2.scene, true);
    scene.add(g2.scene);
    applyStyle(style);
    updateVisibility();
  });
}, (e) => {
  const mb = e.loaded / 1048576;
  loadingBar.style.width = `${Math.min(98, (mb / MODEL_MB) * 100).toFixed(0)}%`;
  loadingText.textContent = `Loading model… ${mb.toFixed(1)} / ${MODEL_MB} MB`;
}, (err) => { loadingText.textContent = 'Failed to load model'; console.error(err); });

document.querySelectorAll('#outer-mode button').forEach((b) => b.addEventListener('click', () => {
  document.querySelectorAll('#outer-mode button').forEach((x) => x.classList.toggle('active', x === b));
  siteShown = b.dataset.mode === 'show';
  updateVisibility();
}));
const levelSeg = document.getElementById('levels');
levelSeg.innerHTML = ['all', ...LEVELS.map((l) => l.id)].map((id) =>
  `<button data-level="${id}"${id === 'all' ? ' class="active"' : ''} title="${id === 'all' ? 'Everything' : LEVELS.find((l) => l.id === id).name + ' ' + LEVELS.find((l) => l.id === id).sub}">${id === 'all' ? 'All' : id === 'R' ? 'Roof' : id === 'B' ? 'Below' : id}</button>`).join('');
function markLevel(id) { levelSeg.querySelectorAll('button').forEach((b) => b.classList.toggle('active', b.dataset.level === id)); }
function pickLevel(id) {
  if (id !== 'all' && !levels.stacked) stackBtn.click();
  markLevel(id); levels.setLevel(id);
  if (levels.stacked) { setSection(0); const p = levels.pose(); if (p) goPose(p); }
}
levelSeg.addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) pickLevel(b.dataset.level); });
const stackBtn = document.getElementById('stack');
stackBtn.addEventListener('click', () => {
  const on = !levels.stacked;
  if (on) {   // 切片按当前位置复制几何：先把b1立即放回
    setExplode(false); explodeValue = 0;
    for (const { node, base } of roofs) node.position.y = base;
    scene.updateMatrixWorld(true); setSection(0);
  }
  if (!on) { markLevel('all'); levels.level = 'all'; }   // 收起时回到整栋
  levels.setStacked(on);
  stackBtn.classList.toggle('active', on);
  stackBtn.textContent = on ? 'Collapse floors' : 'Stack floors by plan';
  updateVisibility();
  const p = levels.pose(); goPose(p || VIEWS.overview);
});
const structBtn = document.getElementById('structure');
structBtn.addEventListener('click', () => {
  const on = !levels.structureOnly;
  levels.setStructureOnly(on);
  structBtn.classList.toggle('active', on);
  structBtn.textContent = on ? 'Show everything' : 'Structure only';
  updateVisibility();
  const p = levels.pose(); goPose(p || VIEWS.overview);
});
const VIEWS = {
 long:{pos:[260,28,4],target:[0,7,0],section:52,axis:'ew'},
 cross:{pos:[10,27,148],target:[0,8,-63],section:83,axis:'ns'},
  overview: { pos: [-150, 92, 105], target: [5, 0, 8], section: 0 },
  cc: { pos: [-70, 38, -150], target: [0, 8, -68], section: 0 },
  bridge: { pos: [1, 11.5, 2], target: [-2, 11, -60], section: 0 },
  tea: { pos: [62, 22, 52], target: [10, 5, 8], section: 0 },
  senior: { pos: [-70, 32, 150], target: [-5, 1, 62], section: 0 },
};
const VIEWS_EXPLODED = { overview: { pos: [-170, 115, 120], target: [5, 8, 8] } };
let tween = null, currentView = null;
function goPose(v) {
  currentView = null;
  document.querySelectorAll('.views button').forEach((b) => b.classList.remove('active'));
  tween = { t: 0, from: { pos: camera.position.clone(), target: controls.target.clone() }, to: { pos: new THREE.Vector3(...v.pos), target: new THREE.Vector3(...v.target) } };
}
function goTo(name, instant = false) {
  currentView = name;
  const v = (explodeTarget === 1 && VIEWS_EXPLODED[name]) || VIEWS[name];
  const to = { pos: new THREE.Vector3(...v.pos), target: new THREE.Vector3(...v.target) };
if(innerWidth<900 && !['inside','street','eye','bridge','facade'].includes(name))to.pos.sub(to.target).multiplyScalar(Math.min(2.35,Math.max(1,1.16/camera.aspect))).add(to.target);
  document.querySelectorAll('.views button').forEach((b) => b.classList.toggle('active', b.dataset.view === name));
  setSection(v.section,v.axis||'ew');
  if (instant) { camera.position.copy(to.pos); controls.target.copy(to.target); controls.update(); return; }
  tween = { t: 0, from: { pos: camera.position.clone(), target: controls.target.clone() }, to };
}
document.querySelectorAll('.views button').forEach((b) => b.addEventListener('click', () => goTo(b.dataset.view)));
controls.addEventListener('start', () => { tween = null; });

applyStyle(style);
goTo(VIEWS[params.get('view')] ? params.get('view') : 'overview', true);

const northEl = document.getElementById('north');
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
  updateExplode(dt);
  notes.update(innerWidth, innerHeight);
  levels.update(dt, innerWidth, innerHeight);
  northEl.style.transform = `rotate(${THREE.MathUtils.radToDeg(controls.getAzimuthalAngle()) + 90}deg)`;
  renderer.render(scene, camera);
});
addEventListener('resize', () => {
  camera.aspect = innerWidth / innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(innerWidth, innerHeight);
});

if(['long','cross','inside','slice'].includes(new URLSearchParams(location.search).get('view')))document.querySelector('[data-mode=hide]')?.click();
document.querySelector('[data-view=overview]')?.addEventListener('click',()=>document.querySelector('[data-mode=show]')?.click());
