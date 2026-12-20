
import * as THREE from 'three';

export const NOTES = [
  { title: 'Community Centre', text: 'A column-beam main structure with 300 × 300 mm concrete columns as the core load-bearing elements; a few cantilevers are carried by steel to keep the whole stable.', group: 'cc', at: [0.5, 1, 0.5] },
  { title: 'The Bridge', text: 'The senior centre and the community centre are connected by a bridge — one near the old community and its historic buildings, the other beside new construction.', group: 'bridge', at: [0.5, 1, 0.55] },
  { title: 'Tea House', text: 'A tea house on the first floor, out over the moat, along the bridge between the two banks.', group: 'tea', at: [0.6, 1, 0.5] },
  { title: 'Senior Centre', text: 'Covered with soil and nestled among the woods. To carry the weight of the soil, the column-beam structure is thickened, with 500 × 500 mm columns.', group: 'senior', at: [0.5, 1, 0.5] },
];

export class Notes {
  constructor({ camera, layer, nodesFor, offsetFor, leftEdge = 32, rightEdge = 290 }) {
    this.camera = camera; this.layer = layer; this.nodesFor = nodesFor; this.offsetFor = offsetFor;
    this.leftEdge = leftEdge; this.rightEdge = rightEdge;
    this.enabled = false; this.items = [];
    this.svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    layer.appendChild(this.svg);
    for (const n of NOTES) {
      const el = document.createElement('div');
      el.className = 'note';
      el.innerHTML = `<b>${n.title}</b><p>${n.text}</p>`;
      layer.appendChild(el);
      const line = document.createElementNS('http://www.w3.org/2000/svg', 'polyline');
      const dot = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
      dot.setAttribute('r', 2.5);
      this.svg.append(line, dot);
      this.items.push({ n, el, line, dot, box: null, h: 0 });
    }
  }
  measure() {
    for (const it of this.items) {
      const nodes = this.nodesFor(it.n);
      if (!nodes.length) continue;
      const box = new THREE.Box3();
      for (const o of nodes) box.expandByObject(o);
      it.box = box; it.nodes = nodes;
      it.h = it.el.offsetHeight || 90;
    }
  }

  setEnabled(on) { this.enabled = on; this.layer.classList.toggle('on', on); }

  update(w, h) {
    if (!this.enabled) return;
    const pts = [];
    for (const it of this.items) {
      const visible = it.box && it.nodes.some((o) => o.visible && (!o.parent || o.parent.visible));
      it.el.style.display = visible ? '' : 'none';
      it.line.style.display = it.dot.style.display = visible ? '' : 'none';
      if (!visible) continue;
      const { min, max } = it.box; const [ax, ay, az] = it.n.at;
      const p = new THREE.Vector3(min.x + (max.x - min.x) * ax, min.y + (max.y - min.y) * ay, min.z + (max.z - min.z) * az);
      p.add(this.offsetFor(it.n));
      p.project(this.camera);
      if (p.z > 1) { it.el.style.display = 'none'; it.line.style.display = it.dot.style.display = 'none'; continue; }
      pts.push({ it, x: (p.x + 1) / 2 * w, y: (1 - p.y) / 2 * h });
    }
    if (!pts.length) return;
    const cx = pts.reduce((s, q) => s + q.x, 0) / pts.length;
    const cols = { L: pts.filter((q) => q.x < cx), R: pts.filter((q) => q.x >= cx) };
    while (cols.L.length > 3 && cols.L.length > cols.R.length + 1) cols.R.push(cols.L.sort((a, b) => b.x - a.x).shift());
    while (cols.R.length > 3 && cols.R.length > cols.L.length + 1) cols.L.push(cols.R.sort((a, b) => a.x - b.x).shift());
    const W = 230, top = 130, bottom = h - 100;
    for (const [side, list] of Object.entries(cols)) {
      list.sort((a, b) => a.y - b.y);
      let y = top;
      const placed = list.map((q) => { const yy = Math.max(y, q.y - 20); y = yy + q.it.h + 14; return yy; });
      const over = y - 14 - bottom;
      if (over > 0) for (let i = 0; i < placed.length; i++) placed[i] = Math.max(top, placed[i] - over);
      list.forEach((q, i) => {
        const lx = side === 'L' ? this.leftEdge : w - this.rightEdge - W;
        const ly = placed[i];
        q.it.el.style.transform = `translate(${lx}px, ${ly}px)`;
        const ex = side === 'L' ? lx + W : lx; const ey = ly + 12;
        const bend = side === 'L' ? ex + 24 : ex - 24;
        q.it.line.setAttribute('points', `${ex},${ey} ${bend},${ey} ${q.x},${q.y}`);
        q.it.dot.setAttribute('cx', q.x); q.it.dot.setAttribute('cy', q.y);
      });
    }
  }
}
