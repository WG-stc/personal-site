
import * as THREE from 'three';
import { Line2 } from 'three/addons/lines/Line2.js';
import { LineGeometry } from 'three/addons/lines/LineGeometry.js';
import { LineMaterial } from 'three/addons/lines/LineMaterial.js';
import { FLOORS, PROGRAM, ROUTES } from './floors.js';

const STACK_GROUPS = ['walls', 'slab', 'circulation', 'interior', 'glazing'];
const GAP = 8;                                   // 楼层炸开时每层多拉开的高度（米）
const RED_LAYERS = ['a1', 'a2'];

export class FloorView {
  constructor({ scene, camera, groupNodes, entries, floorPlane, labelLayer, legend, onChange }) {
    Object.assign(this, { scene, camera, groupNodes, entries, floorPlane, labelLayer, legend, onChange });
    this.floor = 'all'; this.stacked = false; this.circulation = false;
    this.k = 0; this.kTarget = 0;              // 炸开动画进度
    this.bands = null; this.lines = [];
    this.lowPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 1e5);
    this.dots = [];
    this.buildLabels();
    this.buildRoutes();
  }
  setFloor(id) { this.floor = id; this.apply(); }
  setStacked(on) { this.stacked = on; this.kTarget = on ? 1 : 0; if (on) this.ensureBands(); this.apply(); }
  setCirculation(on) { this.circulation = on; this.apply(); }
  get active() { return this.floor !== 'all' || this.stacked || this.circulation; }

  floorIndex(id) { return FLOORS.findIndex((f) => f.id === id); }
  bandOf(y) { const i = FLOORS.findIndex((f) => y >= f.band[0] && y < f.band[1]); return i < 0 ? FLOORS.length - 1 : i; }
  offset(i) { return i * GAP * this.ease(); }
  ease() { const v = this.k; return v < 0.5 ? 2 * v * v : 1 - (-2 * v + 2) ** 2 / 2; }

  apply() {
    const f = FLOORS[this.floorIndex(this.floor)];
    const cut = f && !this.stacked && f.cut != null;      // b1层不剖切
    this.floorPlane.constant = cut ? f.cut : 1e5;
    this.lowPlane.constant = f && !this.stacked ? -(f.band[0] + 0.05) : 1e5;
    if (this.bands) {
      const show = this.stacked || this.k > 0;
      this.bandRoot.visible = show;
      this.bands.forEach((b, i) => {
        const dim = this.stacked && f && FLOORS[i].id !== f.id;
        for (const m of b.mats.values()) m.userData.dim = dim;
      });
      this.syncMaterials();
    }
    for (const id of STACK_GROUPS.concat(['structure', 'roof', 'panels'])) {
      for (const n of this.groupNodes[id] || []) n.userData.hiddenByStack = this.stacked || this.k > 0;
    }
    this.updateVisibility();
    this.tint();
    for (const o of [...this.lines, ...this.dots]) o.visible = this.circulation;
    this.renderLegend();
    this.onChange?.();
  }
  updateVisibility() {
    for (const id of STACK_GROUPS.concat(['structure', 'roof', 'panels'])) {
      for (const n of this.groupNodes[id] || []) n.visible = !n.userData.hiddenByStack && !n.userData.userOff;
    }
    if (this.bands) {
      for (const b of this.bands) for (const c of b.group.children) c.visible = !this.groupNodes[c.userData.group]?.[0]?.userData.userOff;
    }
  }
  ensureBands() {
    if (this.bands) return;
    this.bandRoot = new THREE.Group();
    this.bandRoot.visible = false;
    this.scene.add(this.bandRoot);
    this.scene.updateMatrixWorld(true);
    this.bands = FLOORS.map((f) => {
      const group = new THREE.Group();
      this.bandRoot.add(group);
      return { f, group, lo: new THREE.Plane(new THREE.Vector3(0, 1, 0), -f.band[0]), hi: new THREE.Plane(new THREE.Vector3(0, -1, 0), f.band[1]), mats: new Map() };
    });
    const box = new THREE.Box3();
    const gids = [...new Set(STACK_GROUPS.concat(...FLOORS.map((f) => f.extra || [])))];
    for (const gid of gids) for (const node of this.groupNodes[gid] || []) node.traverse((o) => {
      if (!o.isMesh) return;
      box.setFromObject(o, false);
      for (const b of this.bands) {
        if (!STACK_GROUPS.includes(gid) && !(b.f.extra || []).includes(gid)) continue;   // b2、b1只放进b1这一片
        if (box.max.y < b.f.band[0] || box.min.y > b.f.band[1]) continue;
        if (!b.mats.has(o.material)) {
          const m = o.material.clone();
          m.clippingPlanes = [b.lo, b.hi];
          m.clipShadows = true;
          b.mats.set(o.material, m);
        }
        const c = new THREE.Mesh(o.geometry, b.mats.get(o.material));
        c.matrixAutoUpdate = false;
        c.matrix.copy(o.matrixWorld);
        c.castShadow = o.castShadow; c.receiveShadow = true; c.renderOrder = o.renderOrder;
        c.userData.group = gid;
        b.group.add(c);
      }
    });
  }
  syncMaterials() {
    if (!this.bands) return;
    for (const b of this.bands) for (const [src, m] of b.mats) {
      m.color.copy(src.color);
      m.roughness = src.roughness; m.metalness = src.metalness; m.envMapIntensity = src.envMapIntensity;
      m.side = src.side;
      const op = m.userData.dim ? Math.min(src.opacity, 0.12) : src.opacity;
      const tr = op < 1;
      if (m.transparent !== tr) m.needsUpdate = true;
      m.transparent = tr; m.opacity = op; m.depthWrite = !tr;
    }
  }
  tint() {
    for (const e of this.entries) {
      if (!RED_LAYERS.includes(e.mesh.userData.layer)) continue;
      if (this.circulation) e.material.color.set(ROUTES.tourist.color);
    }
    this.syncMaterials();
  }
  buildRoutes() {
    for (const [kind, r] of Object.entries(ROUTES)) {
      for (const pts of r.paths) {
        const geo = new LineGeometry();
        const mat = new LineMaterial({ color: r.color, linewidth: 3.2, dashed: true, dashSize: 0.9, gapSize: 0.55, depthTest: false, transparent: true });
        mat.clippingPlanes = [this.floorPlane, this.lowPlane];
        const line = new Line2(geo, mat);
        line.userData = { pts, kind };
        line.renderOrder = 20; line.visible = false; line.frustumCulled = false;
        this.scene.add(line); this.lines.push(line);
      }
      for (const p of r.dots) {
        const d = new THREE.Mesh(new THREE.SphereGeometry(0.55, 16, 12), new THREE.MeshBasicMaterial({ color: r.color, depthTest: false, transparent: true, clippingPlanes: [this.floorPlane, this.lowPlane] }));
        d.userData = { p }; d.renderOrder = 21; d.visible = false;
        this.scene.add(d); this.dots.push(d);
      }
    }
    this.layoutRoutes();
  }

  layoutRoutes() {
    for (const l of this.lines) {
      const flat = [];
      for (const [x, y, z] of l.userData.pts) flat.push(x, y + this.offset(this.bandOf(y)), z);
      l.geometry.setPositions(flat);
      l.computeLineDistances();
    }
    for (const d of this.dots) { const [x, y, z] = d.userData.p; d.position.set(x, y + this.offset(this.bandOf(y)), z); }
  }

  setResolution(w, h) { for (const l of this.lines) l.material.resolution.set(w, h); }
  buildLabels() {
    this.labels = [];
    for (const f of FLOORS) for (const [n, name, x, z, y] of PROGRAM[f.id]) {
      const el = document.createElement('div');
      el.className = 'fdot'; el.textContent = n; el.title = name;
      el.addEventListener('mouseenter', () => this.hot(f.id, n, true));
      el.addEventListener('mouseleave', () => this.hot(f.id, n, false));
      this.labelLayer.appendChild(el);
      this.labels.push({ f, n, name, el, p: new THREE.Vector3(x, (y ?? f.level) + 0.8, z) });
    }
    this.tags = FLOORS.map((f) => {
      const el = document.createElement('div');
      el.className = 'ftag'; el.textContent = f.short || f.id;
      el.addEventListener('click', () => { this.floor = f.id; this.onPick?.(f.id); this.apply(); });
      this.labelLayer.appendChild(el);
      return { f, el, p: new THREE.Vector3(-21, f.level + 0.5, 0) };
    });
  }

  hot(fid, n, on) {
    this.legend.querySelectorAll('li').forEach((li) => { if (li.dataset.key === `${fid}-${n}`) li.classList.toggle('hot', on); });
    for (const l of this.labels) if (l.f.id === fid && l.n === n) l.el.classList.toggle('hot', on);
  }

  renderLegend() {
    const f = FLOORS[this.floorIndex(this.floor)];
    let html = '';
    if (f && PROGRAM[f.id].length) {
      html += `<h3>${f.name}</h3><ol>${PROGRAM[f.id].map(([n, name]) => `<li data-key="${f.id}-${n}"><span>${n}</span>${name}</li>`).join('')}</ol>`;
    }
    if (this.circulation) {
      html += `<h3>Circulation</h3><ul class="circ">${Object.values(ROUTES).map((r) => `<li><i style="border-color:${r.color}"></i>${r.label}</li>`).join('')}
        <li><b style="background:${ROUTES.staff.color}"></b>Staff only</li><li><b style="background:${ROUTES.tourist.color}"></b>Elevator &amp; stairs for visitors</li></ul>`;
    }
    this.legend.innerHTML = html;
    this.legend.classList.toggle('on', !!html);
    this.legend.querySelectorAll('li[data-key]').forEach((li) => {
      const [fid, n] = li.dataset.key.split('-');
      li.addEventListener('mouseenter', () => this.hot(fid, +n, true));
      li.addEventListener('mouseleave', () => this.hot(fid, +n, false));
    });
  }
  pose() {
    const i = this.floorIndex(this.floor);
    if (this.stacked) {
      if (i < 0) return { pos: [-82, 52, 98], target: [0, 23, 0] };
      const y = FLOORS[i].level + i * GAP;
      return { pos: [-44, y + 30, 54], target: [0, y, 0] };
    }
    if (i >= 0 && FLOORS[i].cut == null) return { pos: [-48, 62, 60], target: [0, 18, 0] };   // b1：看整栋的顶
    if (i >= 0) { const y = FLOORS[i].level; return { pos: [-36, y + 44, 50], target: [0, y, 0] }; }
    return null;
  }
  update(dt, w, h) {
    if (Math.abs(this.k - this.kTarget) > 1e-3) {
      this.k += Math.sign(this.kTarget - this.k) * Math.min(Math.abs(this.kTarget - this.k), dt / 1.0);
      if (this.k < 1e-3 && !this.stacked) { this.k = 0; this.apply(); }
      this.layoutRoutes();
    }
    if (this.bands) this.bands.forEach((b, i) => {
      const dy = this.offset(i);
      b.group.position.y = dy;
      b.lo.constant = -(b.f.band[0] + dy);
      b.hi.constant = b.f.band[1] + dy;
    });
    const v = new THREE.Vector3();
    const fid = this.floor;
    for (const l of this.labels) {
      const show = fid === l.f.id;
      if (!show) { l.el.style.display = 'none'; continue; }
      v.copy(l.p); v.y += this.offset(this.floorIndex(l.f.id));
      v.project(this.camera);
      if (v.z > 1) { l.el.style.display = 'none'; continue; }
      l.el.style.display = '';
      l.el.style.transform = `translate(${(v.x + 1) / 2 * w - 10}px, ${(1 - v.y) / 2 * h - 10}px)`;
    }
    for (const t of this.tags) {
      const show = this.stacked && this.k > 0.6;
      if (!show) { t.el.style.display = 'none'; continue; }
      v.copy(t.p); v.y += this.offset(this.floorIndex(t.f.id)); v.project(this.camera);
      t.el.style.display = '';
      t.el.classList.toggle('on', t.f.id === fid);
      t.el.style.transform = `translate(${(v.x + 1) / 2 * w - 18}px, ${(1 - v.y) / 2 * h - 11}px)`;
    }
  }
}
