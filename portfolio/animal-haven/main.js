import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { STYLES, EXPLODE } from './styles.js';
import { Annotations } from './annotations.js';
if (new URLSearchParams(location.search).has('embed')) document.body.classList.add('embed');
const canvas = document.getElementById('scene');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(window.devicePixelRatio, innerWidth < 760 ? 1.35 : 2));
renderer.setSize(innerWidth, innerHeight);
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;

const scene = new THREE.Scene();
scene.background = new THREE.Color();
scene.fog = new THREE.Fog(new THREE.Color(), 1400, 4200);

const pmrem = new THREE.PMREMGenerator(renderer);
const envMap = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;

const camera = new THREE.PerspectiveCamera(35, innerWidth / innerHeight, 1, 20000);
const controls = new OrbitControls(camera, canvas);
controls.enableDamping = true;
controls.dampingFactor = 0.08;
controls.maxPolarAngle = THREE.MathUtils.degToRad(86);
controls.minDistance = 15;
controls.maxDistance = 4000;
const hemi = new THREE.HemisphereLight();
scene.add(hemi);
const sun = new THREE.DirectionalLight();
sun.castShadow = true;
sun.shadow.mapSize.set(4096, 4096);
const sc = sun.shadow.camera;
sc.left = -300; sc.right = 300; sc.top = 300; sc.bottom = -300; sc.near = 10; sc.far = 1600;
sun.shadow.bias = -0.0004;
sun.shadow.normalBias = 0.6;
scene.add(sun, sun.target);

function setSun(deg) {
  const a = THREE.MathUtils.degToRad(deg);
  const elev = THREE.MathUtils.degToRad(38);
  const r = 700;
  sun.position.set(Math.cos(a) * Math.cos(elev) * r, Math.sin(elev) * r, Math.sin(a) * Math.cos(elev) * r);
}
setSun(+document.getElementById('sun').value);
document.getElementById('sun').addEventListener('input', (e) => setSun(+e.target.value));
const GROUPS = [
  { id: 'structure', label: 'Structure' },
  { id: 'walls', label: 'Walls' },
  { id: 'facade', label: 'Facade & glazing' },
  { id: 'roof', label: 'Roof' },
  { id: 'slab', label: 'Ground slab' },
  { id: 'circulation', label: 'Stairs' },
  { id: 'railing', label: 'Waterfront railing' },
  { id: 'kennel', label: 'Kennels' },
  { id: 'site', label: 'Site (500 × 500 m)' },
];
const groupNodes = {};      // 分组 id -> [Object3D]
const swatches = {};        // 分组 id -> 色块元素
const entries = [];         // { mesh, material, group, mat, outer }
let outerRoot = null;

let explodeTarget = 0, explodeValue = 0;
const annotations = new Annotations({ camera, controls, scene, groupNodes, explodeHeights: EXPLODE });

const list = document.getElementById('layers');
for (const g of GROUPS) {
  const li = document.createElement('li');
  li.innerHTML = `<span class="sw"></span>${g.label}`;
  swatches[g.id] = li.querySelector('.sw');
  li.addEventListener('click', () => {
    li.classList.toggle('off');
    for (const n of groupNodes[g.id] || []) n.visible = !li.classList.contains('off');
  });
  list.appendChild(li);
}
function register(root, outer) {
  const cache = new Map();
  root.traverse((o) => {
    if (!o.isMesh) return;
    let p = o; while (p && !p.userData.group) p = p.parent;
    const group = outer ? 'site' : (p?.userData.group || 'site');
    const mat = o.material.name;
    const key = `${group}|${mat}`;
    if (!cache.has(key)) cache.set(key, new THREE.MeshStandardMaterial({ name: key }));
    o.material = cache.get(key);
    o.receiveShadow = true;
    entries.push({ mesh: o, material: o.material, group, mat, outer });
  });
}
const outlines = [];
const outlineMat = new THREE.LineBasicMaterial({ color: '#2a2c2e', transparent: true, opacity: 0.7 });
function addOutlines(ids) {
  for (const id of ids) for (const node of groupNodes[id] || []) {
    node.traverse((o) => {
      if (!o.isMesh) return;
      const l = new THREE.LineSegments(new THREE.EdgesGeometry(o.geometry, 35), outlineMat);
      l.visible = false;
      o.add(l);
      outlines.push(l);
    });
  }
}
let style = STYLES[new URLSearchParams(location.search).get('style')] ? new URLSearchParams(location.search).get('style') : 'model';
let outerOpacity = 1;

function applyStyle(name) {
  style = name;
  const s = STYLES[name];
  scene.background.set(s.background);
  scene.fog.color.set(s.background);
  scene.fog.near = s.fog[0]; scene.fog.far = s.fog[1];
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
      m.roughness = p.roughness ?? 0.8;
      m.metalness = p.metalness ?? 0;
      m.envMapIntensity = s.environment ? (p.env ?? 0.25) : 0;
      m.userData.baseOpacity = p.opacity ?? 1;
      const wasTransparent = m.transparent;
      m.transparent = e.outer || m.userData.baseOpacity < 1;
      m.opacity = m.userData.baseOpacity * (e.outer ? outerOpacity : 1);
      m.depthWrite = m.userData.baseOpacity >= 1 && (!e.outer || outerOpacity > 0.98);
      m.side = m.userData.baseOpacity < 1 || e.group === 'site' ? THREE.DoubleSide : THREE.FrontSide;
      if (wasTransparent !== m.transparent) m.needsUpdate = true;
    }
    const transparent = e.material.userData.baseOpacity < 1;
    e.mesh.castShadow = !e.outer && e.group !== 'site' && !transparent;
    e.mesh.renderOrder = transparent ? 2 : 0;
  }
  for (const g of GROUPS) swatches[g.id].style.background = s.swatch[g.id];
  document.querySelectorAll('#style button').forEach((b) => b.classList.toggle('active', b.dataset.style === name));
  for (const l of outlines) l.visible = !!s.outlines;
  annotations.setEnabled(name === 'diagram');
  document.body.classList.toggle('diagram', name === 'diagram');
  setExplode(s.explode);
  const u = new URL(location.href); u.searchParams.set('style', name); history.replaceState(null, '', u);
}

document.querySelectorAll('#style button').forEach((b) => b.addEventListener('click', () => applyStyle(b.dataset.style)));
document.querySelectorAll('#notes button').forEach((b) =>
  b.addEventListener('click', () => {
    document.querySelectorAll('#notes button').forEach((x) => x.classList.toggle('active', x === b));
    annotations.setMode(b.dataset.mode);
  })
);
const explodeBtn = document.getElementById('explode');
function setExplode(on) {
  const changed = explodeTarget !== (on ? 1 : 0);
  explodeTarget = on ? 1 : 0;
  if (changed && currentView && currentView !== 'overview' && currentView !== 'eye') goTo(currentView);
  explodeBtn.classList.toggle('active', on);
  explodeBtn.textContent = on ? 'Collapse layers' : 'Explode layers';
}
explodeBtn.addEventListener('click', () => setExplode(explodeTarget === 0));

function updateExplode(dt) {
  if (Math.abs(explodeValue - explodeTarget) < 1e-3) return;
  explodeValue += Math.sign(explodeTarget - explodeValue) * Math.min(Math.abs(explodeTarget - explodeValue), dt / 0.9);
  const k = explodeValue < 0.5 ? 2 * explodeValue ** 2 : 1 - (-2 * explodeValue + 2) ** 2 / 2;
  for (const [id, h] of Object.entries(EXPLODE)) for (const n of groupNodes[id] || []) n.position.y = h * k;
  annotations.explode = k;
}
const loader = new GLTFLoader();
const loadingEl = document.getElementById('loading');
const loadingBar = document.getElementById('loading-bar');
const loadingText = document.getElementById('loading-text');

loader.load(
  'models/building.glb',
  (gltf) => {
    const root = gltf.scene;
    for (const child of root.children) (groupNodes[child.userData.group || child.name] ||= []).push(child);
    register(root, false);
    scene.add(root);
    addOutlines(['roof', 'walls', 'kennel']);
    annotations.measure();
    applyStyle(style);
    loadingEl.classList.add('done');
    loadOuter();
  },
  (e) => {
    const MODEL_MB = 5.7; // building.glb 解压后大小，用于估算进度
    const mb = e.loaded / 1048576;
    loadingBar.style.width = `${Math.min(98, (mb / MODEL_MB) * 100).toFixed(0)}%`;
    loadingText.textContent = `Loading model… ${mb.toFixed(1)} / ${MODEL_MB} MB`;
  },
  (err) => { loadingText.textContent = 'Failed to load model'; console.error(err); }
);

function loadOuter() {
  loader.load('models/site_outer.glb', (gltf) => {
    outerRoot = gltf.scene;
    register(outerRoot, true);
    scene.add(outerRoot);
    applyStyle(style);
    updateOuter(true);
  });
}
let outerMode = 'auto';
const FADE_DEFAULT = [650, 1000];

function updateOuter(force = false) {
  if (!outerRoot) return;
  let target;
  if (outerMode === 'show') target = 1;
  else if (outerMode === 'hide') target = 0;
  else {
    const [near, far] = STYLES[style].outerFade || FADE_DEFAULT;
    target = THREE.MathUtils.smoothstep(camera.position.distanceTo(controls.target), near, far);
  }
  if (!force && Math.abs(target - outerOpacity) < 0.005) return;
  outerOpacity = target;
  outerRoot.visible = target > 0.01;
  for (const e of entries) {
    if (!e.outer) continue;
    e.material.opacity = e.material.userData.baseOpacity * target;
    e.material.depthWrite = target > 0.98;
  }
}

document.querySelectorAll('#outer-mode button').forEach((b) =>
  b.addEventListener('click', () => {
    document.querySelectorAll('#outer-mode button').forEach((x) => x.classList.toggle('active', x === b));
    outerMode = b.dataset.mode;
    updateOuter(true);
  })
);
const VIEWS = {
plan:{pos:[22,590,10],target:[22,0,9]},
slice:{pos:[70,27,234],target:[70,3,30]},
  overview: { pos: [980, 820, 1180], target: [0, 0, 0] },
  building: { pos: [300, 250, 380], target: [15, 0, 10] },
  kennel: { pos: [215, 85, 250], target: [90, 0, 85] },
  eye: { pos: [70, 3, 250], target: [40, 6, 120] },
};
const VIEWS_EXPLODED = {
  building: { pos: [470, 285, 470], target: [125, 92, 75] },
  kennel: { pos: [330, 170, 420], target: [70, 60, 70] },
};

let tween = null;
let currentView = null;
renderer.localClippingEnabled=true;
const gate=new THREE.Plane(new THREE.Vector3(0,0,-1),40);
function goTo(name, instant = false) {
renderer.clippingPlanes=name==='slice'?[gate]:[];
  currentView = name;
  const v = (explodeTarget === 1 && VIEWS_EXPLODED[name]) || VIEWS[name];
  const to = { pos: new THREE.Vector3(...v.pos), target: new THREE.Vector3(...v.target) };
if(innerWidth<900 && !['inside','street','eye','bridge','facade'].includes(name))to.pos.sub(to.target).multiplyScalar(Math.min(2.35,Math.max(1,1.16/camera.aspect))).add(to.target);
  document.querySelectorAll('.views button').forEach((b) => b.classList.toggle('active', b.dataset.view === name));
  if (instant) {
    camera.position.copy(to.pos); controls.target.copy(to.target); controls.update(); return;
  }
  tween = { t: 0, from: { pos: camera.position.clone(), target: controls.target.clone() }, to };
}
document.querySelectorAll('.views button').forEach((b) => b.addEventListener('click', () => goTo(b.dataset.view)));
controls.addEventListener('start', () => { tween = null; });
applyStyle(style);
const startView = new URLSearchParams(location.search).get('view');
if(new URLSearchParams(location.search).get('explode')==='1')setExplode(true);
goTo(VIEWS[startView] ? startView : 'building', true);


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
  updateOuter();
  updateExplode(dt);
  annotations.update(innerWidth, innerHeight);
  northEl.style.transform = `rotate(${THREE.MathUtils.radToDeg(controls.getAzimuthalAngle())}deg)`;
  renderer.render(scene, camera);
});

addEventListener('resize', () => {
  camera.aspect = innerWidth / innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(innerWidth, innerHeight);
});


if(['long','cross','inside','slice'].includes(new URLSearchParams(location.search).get('view')))document.querySelector('[data-mode=hide]')?.click();
document.querySelector('[data-view=overview]')?.addEventListener('click',()=>document.querySelector('[data-mode=show]')?.click());
