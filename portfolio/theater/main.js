import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { STYLES, EXPLODE } from './styles.js';
import { Notes } from './notes.js';
import { FloorView } from './floorview.js';
import { FLOORS } from './floors.js';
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
scene.fog = new THREE.Fog(new THREE.Color(), 600, 1600);
const envMap = new THREE.PMREMGenerator(renderer).fromScene(new RoomEnvironment(), 0.04).texture;

const camera = new THREE.PerspectiveCamera(35, innerWidth / innerHeight, 0.3, 5000);
const controls = new OrbitControls(camera, canvas);
controls.enableDamping = true;
controls.dampingFactor = 0.08;
controls.maxPolarAngle = THREE.MathUtils.degToRad(88);
controls.minDistance = 2;
controls.maxDistance = 900;
const hemi = new THREE.HemisphereLight();
scene.add(hemi);
const sun = new THREE.DirectionalLight();
sun.castShadow = true;
sun.shadow.mapSize.set(4096, 4096);
Object.assign(sun.shadow.camera, { left: -70, right: 70, top: 70, bottom: -70, near: 1, far: 400 });
sun.shadow.bias = -0.0003;
sun.shadow.normalBias = 0.04;
scene.add(sun, sun.target);
function setSun(deg) {
  const a = THREE.MathUtils.degToRad(deg), e = THREE.MathUtils.degToRad(42), r = 160;
  sun.position.set(Math.cos(a) * Math.cos(e) * r, Math.sin(e) * r, Math.sin(a) * Math.cos(e) * r);
}
const sunInput = document.getElementById('sun');
setSun(+sunInput.value);
sunInput.addEventListener('input', () => setSun(+sunInput.value));
const GROUPS = [
  { id: 'structure', label: 'Steel structure' },
  { id: 'roof', label: 'Roof space truss' },
  { id: 'panels', label: 'Perforated panels' },
  { id: 'glazing', label: 'Curtain wall' },
  { id: 'walls', label: 'Walls & core tubes' },
  { id: 'slab', label: 'Floor slabs' },
  { id: 'circulation', label: 'Stairs & railings' },
  { id: 'interior', label: 'Theatre interior' },
  { id: 'site', label: 'Jing’an Villa & context' },
];
const groupNodes = {};   // 分组 id -> [Object3D]
const swatches = {};
const entries = [];      // { mesh, material, group, mat }
const list = document.getElementById('layers');
for (const g of GROUPS) {
  const li = document.createElement('li');
  li.innerHTML = `<span class="sw"></span>${g.label}`;
  swatches[g.id] = li.querySelector('.sw');
  li.addEventListener('click', () => {
    li.classList.toggle('off');
    const off = li.classList.contains('off');
    for (const n of groupNodes[g.id] || []) {
      n.userData.userOff = off;
      if (g.id === 'site') updateSiteVisibility();
    }
    floorView?.updateVisibility();
  });
  list.appendChild(li);
}
const SECTION_AXES = {
  ew: { def: 52, normal: [-1, 0, 0], from: 18.5, to: -17.5, edge: -17.5, face: 'west', view: { pos: [44, 18, -2], target: [0, 13, -2] } },
  ns: { def: 70, normal: [0, 0, -1], from: 27, to: -24.5, edge: -23.5, face: 'north', view: { pos: [8, 34, 58], target: [0, 11, -2] } },
};
let sectionAxis = 'ew';
const clipPlane = new THREE.Plane(new THREE.Vector3(-1, 0, 0), 1e5);
const sectionInput = document.getElementById('section');
const floorPlane = new THREE.Plane(new THREE.Vector3(0, -1, 0), 1e5);   // 单层显示时保留 y <= 剖切高度
function setSection(v, axis = sectionAxis) {
  sectionAxis = axis;
  const a = SECTION_AXES[axis];
  clipPlane.normal.set(...a.normal);
  sectionInput.value = v;
  const c = a.from + (a.to - a.from) * (v / 100);
  clipPlane.constant = v > 0 ? c : 1e5;
  document.querySelectorAll('#section-axis button').forEach((b) => b.classList.toggle('active', b.dataset.axis === axis));
  document.getElementById('section-hint').textContent = v > 0 ? `Cut ${Math.max(0, c - a.edge).toFixed(1)} m from the ${a.face} façade` : 'Drag to cut through the building';
}
sectionInput.addEventListener('input', () => setSection(+sectionInput.value));
document.querySelectorAll('#section-axis button').forEach((b) => b.addEventListener('click', () => {
  const v = +sectionInput.value || SECTION_AXES[b.dataset.axis].def;   // 滑块在 0 时直接切到观众厅
  setSection(v, b.dataset.axis);
  goPose(SECTION_AXES[b.dataset.axis].view);
}));
function register(root, site) {
  const cache = new Map();
  root.traverse((o) => {
    if (!o.isMesh) return;
    let p = o; while (p && !p.userData.group) p = p.parent;
    const group = site ? 'site' : (p?.userData.group || 'site');
    const mat = o.userData.mat || o.material.name;
    const red = o.userData.layer === 'a1' || o.userData.layer === 'a2';
    const key = `${group}|${mat}${red ? '|red' : ''}`;
    if (!cache.has(key)) {
      const m = o.userData.keepMaterial ? o.material : new THREE.MeshStandardMaterial({ name: key });
      if (!site) { m.clippingPlanes = [clipPlane, floorPlane]; m.clipShadows = true; }
      cache.set(key, m);
    }
    o.material = cache.get(key);
    o.receiveShadow = true;
    entries.push({ mesh: o, material: o.material, group, mat });
  });
}
const outlines = [];
const outlineMat = new THREE.LineBasicMaterial({ color: '#2a2c2e', transparent: true, opacity: 0.6, clippingPlanes: [clipPlane, floorPlane] });
function addOutlines(ids) {
  for (const id of ids) for (const node of groupNodes[id] || []) node.traverse((o) => {
    if (!o.isMesh) return;
    const l = new THREE.LineSegments(new THREE.EdgesGeometry(o.geometry, 35), outlineMat);
    l.visible = false; o.add(l); outlines.push(l);
  });
}
let style = STYLES[params.get('style')] ? params.get('style') : 'model';
let siteShown = true;
let floorView = null;
function applyStyle(name) {
  style = name;
  const s = STYLES[name];
  scene.background.set(s.background);
  scene.fog.color.set(s.background); scene.fog.near = s.fog[0]; scene.fog.far = s.fog[1];
  hemi.color.set(s.hemi[0]); hemi.groundColor.set(s.hemi[1]); hemi.intensity = s.hemi[2];
  sun.color.set(s.sun[0]); sun.intensity = s.sun[1];
  renderer.toneMappingExposure = s.exposure;
  scene.environment = s.environment ? envMap : null;
  applyMaterials();
  for (const g of GROUPS) swatches[g.id].style.background = s.swatch[g.id];
  document.querySelectorAll('#style button').forEach((b) => b.classList.toggle('active', b.dataset.style === name));
  for (const l of outlines) l.visible = !!s.outlines;
  document.body.classList.toggle('diagram', name === 'diagram');
  updateNotes();
  setExplode(s.explode);
  const u = new URL(location.href); u.searchParams.set('style', name); history.replaceState(null, '', u);
}
function applyMaterials() {
  const s = STYLES[style];
  const done = new Set();
  for (const e of entries) {
    const m = e.material;
    if (!done.has(m)) {
      done.add(m);
      const p = s.mat(e.group, e.mat) || { color: '#cccccc' };
      m.color.set(p.color);
      m.roughness = p.roughness ?? 0.85;
      m.metalness = p.metalness ?? 0;
      m.envMapIntensity = s.environment ? (p.env ?? 0.25) : 0;
      const op = p.opacity ?? 1;
      const was = m.transparent;
      m.transparent = op < 1; m.opacity = op; m.depthWrite = op >= 1;
      m.side = op < 1 || e.group === 'site' || e.group === 'panels' ? THREE.DoubleSide : THREE.FrontSide;
      if (was !== m.transparent) m.needsUpdate = true;
    }
    const transparent = e.material.opacity < 1;
    e.mesh.castShadow = !transparent && e.mat !== 'ground' && e.mat !== 'road';
    e.mesh.renderOrder = transparent ? 2 : 0;
  }
  floorView?.tint();
}
function updateNotes() { notes.setEnabled(style === 'diagram' && !(floorView && floorView.active)); }
document.querySelectorAll('#style button').forEach((b) => b.addEventListener('click', () => applyStyle(b.dataset.style)));
let explodeTarget = 0, explodeValue = 0;
const explodeBtn = document.getElementById('explode');
const explodable = [];   // { node, dir: Vector3 }
const offsetOf = (node) => (node.userData.dir ? node.userData.dir.clone().multiplyScalar(easeK()) : new THREE.Vector3());
const easeK = () => (explodeValue < 0.5 ? 2 * explodeValue ** 2 : 1 - (-2 * explodeValue + 2) ** 2 / 2);
function setExplode(on) {
  const changed = explodeTarget !== (on ? 1 : 0);
  explodeTarget = on ? 1 : 0;
  if (changed && currentView === 'building') goTo('building');
  explodeBtn.classList.toggle('active', on);
  explodeBtn.textContent = on ? 'Collapse layers' : 'Explode layers';
  updateSiteVisibility();
}
function updateSiteVisibility() {
  const away = explodeTarget === 1 || !!floorView?.stacked;
  for (const n of groupNodes.site || []) n.visible = siteShown && !n.userData.userOff && !away;
}
explodeBtn.addEventListener('click', () => setExplode(explodeTarget === 0));
function updateExplode(dt) {
  if (Math.abs(explodeValue - explodeTarget) < 1e-3) return;
  explodeValue += Math.sign(explodeTarget - explodeValue) * Math.min(Math.abs(explodeTarget - explodeValue), dt / 0.9);
  for (const { node, base } of explodable) node.position.copy(base).add(offsetOf(node));
}
function makeExplodable(node, dir) {
  node.userData.dir = dir;
  explodable.push({ node, base: node.position.clone() });
}
const SIDE_DIR = { E: [1, 0, 0], W: [-1, 0, 0], N: [0, 0, -1], S: [0, 0, 1] };
const notes = new Notes({
  camera, layer: document.getElementById('notes-layer'),
  nodesFor: (n) => {
    if (n.group) return groupNodes[n.group] || [];
    const out = [];
    scene.traverse((o) => { if (o.isMesh && (o.name === n.node || o.userData.layer === n.node)) out.push(o); });
    return out;
  },
  offsetFor: (n) => {
    if (n.group === 'roof') return new THREE.Vector3(0, EXPLODE.roof * easeK(), 0);
    if (n.node === 'panels:E') return new THREE.Vector3(EXPLODE.panels * easeK(), 0, 0);
    return new THREE.Vector3();
  },
});
const loader = new GLTFLoader();
const loadingEl = document.getElementById('loading');
const loadingBar = document.getElementById('loading-bar');
const loadingText = document.getElementById('loading-text');
const MODEL_MB = 4.2;   // theater.glb 解压后大小（GitHub Pages gzip 传输时 total 不准）

loader.load('models/theater.glb', async (gltf) => {
  const root = gltf.scene;
  for (const child of root.children) (groupNodes[child.userData.group || child.name] ||= []).push(child);
  register(root, false);
  scene.add(root);
  for (const n of groupNodes.roof || []) makeExplodable(n, new THREE.Vector3(0, EXPLODE.roof, 0));
  for (const n of groupNodes.panels || []) n.traverse((o) => {
    const side = ((o.userData.layer || '').match(/p:([EWNS])/) || [])[1];
    if (o.isMesh && side) makeExplodable(o, new THREE.Vector3(...SIDE_DIR[side]).multiplyScalar(EXPLODE.panels));
  });
  await addPanels(root);
  addOutlines(['walls', 'slab']);
  notes.measure();
  floorView = new FloorView({
    scene, camera, groupNodes, entries, floorPlane,
    labelLayer: document.getElementById('floor-labels'), legend: document.getElementById('floor-legend'),
    onChange: () => { applyMaterials(); updateNotes(); },
  });
  floorView.onPick = (id) => { markFloor(id); const p = floorView.pose(); if (p) goPose(p); };
  floorView.setResolution(innerWidth, innerHeight);
  applyStyle(style);
  if (params.get('circ') === '1') circBtn.click();
  if(params.get('explode')==='1')setExplode(true);
  if (params.get('stack') === '1') stackBtn.click();
  const f0 = params.get('floor');
  if (FLOORS.some((f) => f.id === f0)) floorSeg.querySelector(`[data-floor="${f0}"]`).click();
  if (floorView.active) { const p = floorView.pose(); if (p) { camera.position.set(...p.pos); controls.target.set(...p.target); controls.update(); tween = null; } }
  loadingEl.classList.add('done');
  loader.load('models/context.glb', (g2) => {
    groupNodes.site = [g2.scene];
    register(g2.scene, true);
    scene.add(g2.scene);
    applyStyle(style);
    updateSiteVisibility();
  });
}, (e) => {
  const mb = e.loaded / 1048576;
  loadingBar.style.width = `${Math.min(98, (mb / MODEL_MB) * 100).toFixed(0)}%`;
  loadingText.textContent = `Loading model… ${mb.toFixed(1)} / ${MODEL_MB} MB`;
}, (err) => { loadingText.textContent = 'Failed to load model'; console.error(err); });
async function addPanels(root) {
  const [info, tex] = await Promise.all([
    fetch('models/panels.json').then((r) => r.json()),
    new THREE.TextureLoader().loadAsync('models/panels.png'),
  ]);
  tex.colorSpace = THREE.NoColorSpace;
  tex.anisotropy = renderer.capabilities.getMaxAnisotropy();
  const bySide = {};
  for (const p of info.panels) {
    const [cx, , cz] = p.center;
    const side = p.normal === 'x' ? (cx > 0 ? 'E' : 'W') : (cz > 0 ? 'S' : 'N');
    (bySide[side] ||= []).push(p);
  }
  const group = new THREE.Group();
  group.userData.group = 'panels';
  for (const [side, ps] of Object.entries(bySide)) {
    const pos = [], uv = [], nor = [], idx = [];
    for (const p of ps) {
      const [x, y, z] = p.center, hw = p.width / 2, hh = p.height / 2;
      const [u0, v0, u1, v1] = p.uv;
      const base = pos.length / 3;
      if (p.normal === 'x') {
        pos.push(x, y - hh, z + hw, x, y - hh, z - hw, x, y + hh, z - hw, x, y + hh, z + hw);
        for (let i = 0; i < 4; i++) nor.push(1, 0, 0);
      } else {
        pos.push(x - hw, y - hh, z, x + hw, y - hh, z, x + hw, y + hh, z, x - hw, y + hh, z);
        for (let i = 0; i < 4; i++) nor.push(0, 0, 1);
      }
      uv.push(u0, v0, u1, v0, u1, v1, u0, v1);
      idx.push(base, base + 1, base + 2, base, base + 2, base + 3);
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    geo.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
    geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
    geo.setIndex(idx);
    const mat = new THREE.MeshStandardMaterial({ name: 'panels|alu', alphaMap: tex, alphaTest: 0.5, side: THREE.DoubleSide });
    const mesh = new THREE.Mesh(geo, mat);
    mesh.name = `panels:${side}`;
    mesh.userData.mat = 'alu';
    mesh.userData.keepMaterial = true;
    group.add(mesh);
    makeExplodable(mesh, new THREE.Vector3(...SIDE_DIR[side]).multiplyScalar(EXPLODE.panels));
  }
  root.add(group);
  (groupNodes.panels ||= []).push(group);
  register(group, false);
}

document.querySelectorAll('#outer-mode button').forEach((b) => b.addEventListener('click', () => {
  document.querySelectorAll('#outer-mode button').forEach((x) => x.classList.toggle('active', x === b));
  siteShown = b.dataset.mode === 'show';
  updateSiteVisibility();
}));
const floorSeg = document.getElementById('floors');
floorSeg.innerHTML = ['all', ...FLOORS.map((f) => f.id)]
  .map((id) => `<button data-floor="${id}"${id === 'all' ? ' class="active"' : ''}>${id === 'all' ? 'All' : (FLOORS.find((f) => f.id === id).short || id)}</button>`).join('');
function markFloor(id) { floorSeg.querySelectorAll('button').forEach((b) => b.classList.toggle('active', b.dataset.floor === id)); }
floorSeg.addEventListener('click', (e) => {
  const b = e.target.closest('button'); if (!b || !floorView) return;
  markFloor(b.dataset.floor);
  floorView.setFloor(b.dataset.floor);
  if (b.dataset.floor !== 'all' || floorView.stacked) { setSection(0); const p = floorView.pose(); if (p) goPose(p); }
});
const stackBtn = document.getElementById('stack');
stackBtn.addEventListener('click', () => {
  if (!floorView) return;
  const on = !floorView.stacked;
  if (on) {
    setExplode(false); explodeValue = 0;
    for (const { node, base } of explodable) node.position.copy(base);
    scene.updateMatrixWorld(true);
    setSection(0);
  }
  floorView.setStacked(on);
  updateSiteVisibility();
  stackBtn.classList.toggle('active', on);
  stackBtn.textContent = on ? 'Collapse floors' : 'Stack floors';
  const p = floorView.pose(); goPose(p || VIEWS.building);
});
const circBtn = document.getElementById('circ');
circBtn.addEventListener('click', () => {
  if (!floorView) return;
  const on = !floorView.circulation;
  floorView.setCirculation(on);
  circBtn.classList.toggle('active', on);
  circBtn.textContent = on ? 'Hide circulation' : 'Show circulation';
});
const VIEWS = {
 long:{pos:[94,17,1],target:[0,12,-1],section:52,axis:'ew'},
 cross:{pos:[2,16,67],target:[0,12,-10],section:70,axis:'ns'},
  overview: { pos: [-130, 95, 150], target: [0, 6, -10], section: 0 },
  building: { pos: [52, 34, 62], target: [0, 11, 0], section: 0 },
  facade: { pos: [36, 8, 44], target: [14, 15, 18], section: 0 },
  street: { pos: [-25, 1.7, 40], target: [2, 11, 12], section: 0 },
  inside: { pos: [innerWidth<900?65:42, 20, -8], target: [0, 14, -13], section: 52, axis: 'ew' },
};
const VIEWS_EXPLODED = { building: { pos: [104, 44, 118], target: [0, 29, 0] } };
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
  setSection(v.section, v.axis || sectionAxis);
  if (instant) { camera.position.copy(to.pos); controls.target.copy(to.target); controls.update(); return; }
  tween = { t: 0, from: { pos: camera.position.clone(), target: controls.target.clone() }, to };
}
document.querySelectorAll('.views button').forEach((b) => b.addEventListener('click', () => goTo(b.dataset.view)));
controls.addEventListener('start', () => { tween = null; });

applyStyle(style);
goTo(VIEWS[params.get('view')] ? params.get('view') : 'building', true);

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
  floorView?.update(dt, innerWidth, innerHeight);
  northEl.style.transform = `rotate(${THREE.MathUtils.radToDeg(controls.getAzimuthalAngle())}deg)`;
  renderer.render(scene, camera);
});
addEventListener('resize', () => {
  camera.aspect = innerWidth / innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(innerWidth, innerHeight);
  floorView?.setResolution(innerWidth, innerHeight);
});


if(['long','cross','inside','slice'].includes(new URLSearchParams(location.search).get('view')))document.querySelector('[data-mode=hide]')?.click();
document.querySelector('[data-view=overview]')?.addEventListener('click',()=>document.querySelector('[data-mode=show]')?.click());

