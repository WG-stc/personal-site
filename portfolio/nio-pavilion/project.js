
const TOP = 25, BOTTOM = -64;
const chapters = [...document.querySelectorAll('.chapter[data-z]')];
const needle = document.querySelector('.gauge .needle');
const zText = document.getElementById('gauge-z');
const ticks = document.querySelector('.gauge .ticks');
for (let z = TOP; z >= BOTTOM; z -= 5) {
  const li = document.createElement('li');
  li.style.top = `${((TOP - z) / (TOP - BOTTOM)) * 100}%`;
  if (z % 25 === 0) li.style.width = '12px';
  ticks.appendChild(li);
}
const fmt = (z) => (Math.abs(z) < 0.0005 ? '±0.000' : (z > 0 ? '+' : '−') + Math.abs(z).toFixed(3));
function depthAt() {
  const y = scrollY + innerHeight * 0.4;
  const pts = [{ y: 0, z: TOP }, ...chapters.map((c) => ({ y: c.offsetTop, z: +c.dataset.z })),
    { y: document.body.scrollHeight - innerHeight * 0.6, z: BOTTOM }];
  for (let i = 1; i < pts.length; i++) {
    if (y <= pts[i].y) {
      const a = pts[i - 1], b = pts[i];
      return a.z + (b.z - a.z) * Math.min(1, Math.max(0, (y - a.y) / Math.max(1, b.y - a.y)));
    }
  }
  return BOTTOM;
}
let ticking = false;
function onScroll() {
  if (ticking) return;
  ticking = true;
  requestAnimationFrame(() => {
    ticking = false;
    const z = depthAt();
    needle.style.top = `${((TOP - z) / (TOP - BOTTOM)) * 100}%`;
    zText.textContent = fmt(Math.round(z * 2) / 2);
    const d = Math.min(1, Math.max(0, (-z - 1) / 8));
    document.documentElement.style.setProperty('--depth', d.toFixed(3));
    document.documentElement.classList.toggle('under', d > 0.42);
  });
}
addEventListener('scroll', onScroll, { passive: true });
addEventListener('resize', onScroll);
onScroll();
const rv = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('in'); rv.unobserve(e.target); } }), { rootMargin: '0px 0px -8% 0px' });
document.querySelectorAll('[data-reveal]').forEach((el) => rv.observe(el));
const lb = document.getElementById('lightbox');
const lbImg = lb.querySelector('img');
document.querySelectorAll('.zoomable img').forEach((img) => {
  img.addEventListener('click', () => {
    lbImg.src = img.currentSrc || img.src;
    lbImg.alt = img.alt;
    lb.classList.remove('full');
    lb.hidden = false;
    document.body.style.overflow = 'hidden';
  });
});
lbImg.addEventListener('click', (e) => { e.stopPropagation(); lb.classList.toggle('full'); });
function closeLb() { lb.hidden = true; document.body.style.overflow = ''; }
lb.querySelector('.close').addEventListener('click', closeLb);
lb.addEventListener('click', (e) => { if (e.target === lb || e.target.classList.contains('lb-scroll')) closeLb(); });
addEventListener('keydown', (e) => { if (e.key === 'Escape' && !lb.hidden) closeLb(); });
const links = [...document.querySelectorAll('.topnav .links a')];
const targets = links.map((a) => document.querySelector(a.getAttribute('href')));
const io = new IntersectionObserver((entries) => {
  for (const en of entries) {
    if (!en.isIntersecting) continue;
    const i = targets.indexOf(en.target);
    links.forEach((a, j) => a.classList.toggle('on', j === i));
  }
}, { rootMargin: '-45% 0px -50% 0px' });
targets.forEach((t) => t && io.observe(t));
document.addEventListener('contextmenu', (e) => { if (e.target.closest('img, .viewer-cover')) e.preventDefault(); });
document.addEventListener('dragstart', (e) => { if (e.target.tagName === 'IMG') e.preventDefault(); });
