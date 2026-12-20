



import * as THREE from 'three';




export const LEVELS = [


  { id: 'B', name: 'Below ground', sub: 'terrain · foundations · piers', bands: { cc: [-12, 1.0], tea: [-12, 4.6], terrain_cc: [-40, 60], terrain_sen: [-40, -1.5] } },

  { id: 'G', name: 'Ground floor', sub: '±0.000', bands: { cc: [1.0, 5.0], senior: [-3, 4.0], terrain_sen: [-1.5, 4.0] } },

  { id: '1F', name: 'First floor', sub: '+4.000', bands: { cc: [5.0, 9.0], tea: [4.6, 9.5], senior: [4.0, 9], terrain_sen: [4.0, 60] } },
  { id: '2F', name: 'Second floor', sub: '+8.000', bands: { cc: [9.0, 13.0] } },
  { id: 'R', name: 'Roof', sub: '+12.000 – +18.000', bands: { cc: [13.0, 30], tea: [9.5, 25] } },
];
const BUILDINGS = ['cc', 'tea', 'senior', 'terrain_cc', 'terrain_sen'];
const GAP = 16;                                         // 楼层拉开时每层多拉开的高度（米）
const GAP_B = 14;                                      // 地下层（地形最厚约 10 m）和首层之间再多拉开一些

export const isStructure = (layer) => /b2|b3|b4/.test(layer || '');

const STRUCT_GROUPS = new Set(['cc', 'terrain_cc']);

export class Levels {
  constructor({ scene, camera, groupNodes, labelLayer, onChange }) {
    Object.assign(this, { scene, camera, groupNodes, labelLayer, onChange });
    this.level = 'all'; this.stacked = false; this.structureOnly = false;
    this.k = 0; this.kTarget = 0; this.slices = null;

    this.planes = {};
    for (const b of [...BUILDINGS, 'bridge']) this.planes[b] = [new THREE.Plane(new THREE.Vector3(0, 1, 0), 1e5), new THREE.Plane(new THREE.Vector3(0, -1, 0), 1e5)];
    this.tags = LEVELS.map((lv) => {
      const el = document.createElement('div');
      el.className = 'ltag'; el.innerHTML = `${lv.name}<small>${lv.sub}</small>`;
      el.addEventListener('click', () => this.onPick?.(lv.id));
      labelLayer.appendChild(el);
      return { lv, el };
    });
  }

  planesFor(group) { return this.planes[group] || []; }
  get active() { return this.level !== 'all' || this.stacked || this.structureOnly; }
  ease() { const v = this.k; return v < 0.5 ? 2 * v * v : 1 - (-2 * v + 2) ** 2 / 2; }

  setLevel(id) { this.level = id; this.apply(); }
  setStacked(on) { this.stacked = on; this.kTarget = on ? 1 : 0; if (on) this.ensureSlices(); this.apply(); }
  setStructureOnly(on) { this.structureOnly = on; this.apply(); }

  apply() {
    const lv = LEVELS.find((l) => l.id === this.level);
    const stackShown = this.stacked || this.k > 0;
    this.updateVisibility(lv, false, stackShown);
    if (this.slices) {
      this.sliceRoot.visible = stackShown;

      const idx = lv ? LEVELS.indexOf(lv) : LEVELS.length - 1;
      for (const s of this.slices) s.group.visible = s.i <= idx;
      this.syncMaterials();
    }
    this.onChange?.();
  }

  updateVisibility(lv = LEVELS.find((l) => l.id === this.level), single = lv && !this.stacked, stackShown = this.stacked || this.k > 0) {
    for (const g of ['cc', 'bridge', 'tea', 'senior', 'terrain_cc', 'terrain_sen']) for (const node of this.groupNodes[g] || []) {
      node.traverse((o) => {
        if (!o.isMesh) return;
        let show = (!this.structureOnly || (STRUCT_GROUPS.has(g) && (isStructure(o.userData.layer) || g.startsWith('terrain')))) && !o.userData.planHidden;
        if (stackShown) show = false;                                   // 拉开时由切片代替
        o.visible = show;
      });
    }
    if (this.slices) for (const s of this.slices) for (const c of s.group.children) {
      c.visible = (!this.structureOnly || (STRUCT_GROUPS.has(c.userData.group) && (isStructure(c.userData.layer) || c.userData.terrain))) && !c.userData.src.parentHidden?.();
    }
  }

  ensureSlices() {
    if (this.slices) return;
    this.sliceRoot = new THREE.Group();
    this.scene.add(this.sliceRoot);
    this.scene.updateMatrixWorld(true);
    const box = new THREE.Box3();
    this.slices = [];
    LEVELS.forEach((lv, i) => {
      for (const b of BUILDINGS) {
        const band = lv.bands[b];
        if (!band) continue;
        const s = { lv, i, b, band, group: new THREE.Group(), mats: new Map(),
          lo: new THREE.Plane(new THREE.Vector3(0, 1, 0), -band[0]), hi: new THREE.Plane(new THREE.Vector3(0, -1, 0), band[1]) };
        this.sliceRoot.add(s.group);
        for (const node of this.groupNodes[b] || []) node.traverse((o) => {
          if (!o.isMesh) return;
          box.setFromObject(o, false);
          if (box.max.y < band[0] || box.min.y > band[1]) return;
          if (!s.mats.has(o.material)) {
            const m = o.material.clone(); m.clippingPlanes = [s.lo, s.hi]; m.clipShadows = true; s.mats.set(o.material, m);
          }
          const c = new THREE.Mesh(o.geometry, s.mats.get(o.material));
          c.matrixAutoUpdate = false; c.matrix.copy(o.matrixWorld);
          c.castShadow = o.castShadow; c.receiveShadow = true; c.renderOrder = o.renderOrder;
          c.userData = { group: b, layer: o.userData.layer, terrain: b.startsWith('terrain'), src: { parentHidden: () => (this.groupNodes[b] || []).some((n) => n.userData.userOff) } };
          s.group.add(c);
        });
        this.slices.push(s);
      }
    });
    this.sliceRoot.visible = false;
  }

  syncMaterials() {
    if (!this.slices) return;
    for (const s of this.slices) for (const [src, m] of s.mats) {
      m.color.copy(src.color); m.roughness = src.roughness; m.metalness = src.metalness; m.envMapIntensity = src.envMapIntensity; m.side = src.side;
      const op = m.userData.dim ? Math.min(src.opacity, 0.12) : src.opacity;
      const tr = op < 1;
      if (m.transparent !== tr) m.needsUpdate = true;
      m.transparent = tr; m.opacity = op; m.depthWrite = !tr;
    }
  }

  offset(i) { return (i * GAP + (i > 0 ? GAP_B : 0)) * this.ease(); }

  pose() {
    const i = LEVELS.findIndex((l) => l.id === this.level);
    if (this.stacked) {
      const y = i >= 0 ? 4 + i * GAP + (i > 0 ? GAP_B : 0) : 40;
      if (this.structureOnly) return { pos: [-205, y + 82, 15], target: [0, y + 4, -68] };   // 特写社区中心
      return { pos: [-250, y + 135, 190], target: [8, y, 14] };
    }
    if (this.structureOnly) return { pos: [-80, 48, -10], target: [0, 4, -68] };
    if (i >= 0) { const y = [-2, 1, 5, 9, 13][i]; return { pos: [-120, y + 90, 95], target: [5, y, 5] }; }
    return null;
  }

  update(dt, w, h) {
    if (Math.abs(this.k - this.kTarget) > 1e-3) {
      this.k += Math.sign(this.kTarget - this.k) * Math.min(Math.abs(this.kTarget - this.k), dt / 1.0);
      if (this.k < 1e-3 && !this.stacked) { this.k = 0; this.apply(); }
    }
    if (this.slices) for (const s of this.slices) {
      const dy = this.offset(s.i);
      s.group.position.y = dy;
      s.lo.constant = -(s.band[0] + dy);
      s.hi.constant = s.band[1] + dy;
    }

    const v = new THREE.Vector3();
    LEVELS.forEach((lv, i) => {
      const t = this.tags[i];
      const show = this.stacked && this.k > 0.6;
      if (!show) { t.el.style.display = 'none'; return; }
      const band = lv.bands.cc || lv.bands.tea;
      const lo = Math.max(band[0], band[1] - 5);           // 名牌放在这一层上部
      v.set(-45, (lo + Math.min(band[1], lo + 5)) / 2 + this.offset(i), -68).project(this.camera);
      t.el.style.display = '';
      t.el.classList.toggle('on', lv.id === this.level);
      const x = Math.max(12, (v.x + 1) / 2 * w - t.el.offsetWidth);      // 不出屏幕左边
      t.el.style.transform = `translate(${x}px, ${(1 - v.y) / 2 * h - 12}px)`;
    });
  }
}
