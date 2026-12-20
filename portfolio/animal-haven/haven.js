



(() => {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  const svg = document.querySelector('.trail');
  const path = document.getElementById('trail-path');
  function layoutTrail() {
    const W = document.documentElement.clientWidth;
    const H = document.documentElement.scrollHeight;
    svg.setAttribute('width', W); svg.setAttribute('height', H);
    svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
    svg.style.height = `${H}px`;
    const pts = [];
    const start = document.querySelector('.hero .pill').getBoundingClientRect();
    pts.push([start.left + start.width / 2 + scrollX, start.bottom + scrollY + 10]);
    document.querySelectorAll('.ch-head .num').forEach((n) => {
      const r = n.getBoundingClientRect();
      pts.push([r.left + r.width / 2 + scrollX, r.top + r.height / 2 + scrollY]);
    });
    const foot = document.querySelector('.foot-paw').getBoundingClientRect();
    pts.push([foot.left + foot.width / 2 + scrollX, foot.top + scrollY]);

    let d = `M${pts[0][0]},${pts[0][1]}`;
    for (let i = 1; i < pts.length; i++) {
      const [x0, y0] = pts[i - 1], [x1, y1] = pts[i];
      const dy = y1 - y0;
      const side = i % 2 ? W * 0.94 : W * 0.5;
      d += ` C${side},${y0 + dy * 0.25} ${side},${y1 - dy * 0.35} ${x1},${y1}`;
    }
    path.setAttribute('d', d);
    drawTrail();
  }
  function drawTrail() {
    const H = document.documentElement.scrollHeight;
    const y = scrollY + innerHeight * 0.7;           // 画到屏幕偏下的位置
    svg.style.clipPath = reduce ? 'none' : `inset(0 0 ${Math.max(0, H - y)}px 0)`;
  }
  addEventListener('scroll', drawTrail, { passive: true });
  new ResizeObserver(() => requestAnimationFrame(layoutTrail)).observe(document.body);
  addEventListener('load', layoutTrail);

  const hero = document.querySelector('.hero');
  const paws = hero.querySelector('.paws');
  let last = null, step = 0;
  if (!reduce) hero.addEventListener('pointermove', (e) => {
    if (e.pointerType === 'touch') return;
    const r = hero.getBoundingClientRect();
    const x = e.clientX - r.left, y = e.clientY - r.top;
    if (last && Math.hypot(x - last[0], y - last[1]) < 46) return;
    const ang = last ? Math.atan2(y - last[1], x - last[0]) * 180 / Math.PI + 90 : 0;
    last = [x, y];
    step++;
    const off = step % 2 ? -9 : 9;                    // 左右脚错开
    const rad = (ang - 90) * Math.PI / 180;
    const el = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    el.innerHTML = '<use href="#paw" />';
    el.style.left = `${x - 11 + Math.cos(rad + Math.PI / 2) * off}px`;
    el.style.top = `${y - 11 + Math.sin(rad + Math.PI / 2) * off}px`;
    el.style.setProperty('--t', `rotate(${ang}deg)`);
    paws.appendChild(el);
    setTimeout(() => el.remove(), 2500);
  });

  const items = document.querySelectorAll('[data-reveal]');
  if (reduce || !('IntersectionObserver' in window)) { items.forEach((el) => el.classList.add('in')); return; }
  const io = new IntersectionObserver((entries) => {
    for (const en of entries) if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); }
  }, { rootMargin: '0px 0px -10% 0px', threshold: 0.04 });
  items.forEach((el) => io.observe(el));
})();
