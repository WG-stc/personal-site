
(() => {
  const P = window.PORTFOLIO;
  const hero = (p) => `${p.dir}/images/${matchMedia('(max-width: 760px), (max-width: 980px) and (pointer: coarse)').matches?'mobile/':'desktop/'}hero.jpg`;
  const collage = document.getElementById('collage');
  const list = document.getElementById('projects');
  const backs = document.getElementById('backdrops');


  const STRIPS = [
    { x: 6, y: 118, w: 30, h: 205, p: 1, pos: 55, line: ['r', -60, 40] },
    { x: 40, y: 34, w: 28, h: 300, p: 0, pos: 40, line: ['r', 0, 20] },
    { x: 74, y: 102, w: 28, h: 280, p: 3, pos: 30, line: ['l', -10, 30] },
    { x: 106, y: 176, w: 30, h: 270, p: 2, pos: 50, line: ['r', -20, 30] },
    { x: 140, y: 140, w: 30, h: 220, p: 0, pos: 65, line: ['r', 0, 0] },
    { x: 174, y: 58, w: 28, h: 230, p: 3, pos: 70, line: ['l', -55, 70] },
    { x: 206, y: 70, w: 28, h: 255, p: 1, pos: 30, line: ['r', -20, 80] },
    { x: 238, y: 104, w: 30, h: 222, p: 2, pos: 75, line: ['l', -30, 0] },
    { x: 272, y: 150, w: 22, h: 160, p: 1, pos: 85, line: ['r', -25, 25] },
  ];
  const pct = (v, total) => `${(v / total) * 100}%`;
  const previews = collage.dataset.strips.split("|");
  const strips = STRIPS.map((s, i) => {
    const a = document.createElement('a');
    a.className = 'strip';
    a.href = `${P[s.p].dir}/index.html`;
    a.tabIndex = -1;
    a.dataset.p = s.p;
    Object.assign(a.style, {
      left: pct(s.x, 300), top: pct(s.y, 470), width: pct(s.w, 300), height: pct(s.h, 470),
      backgroundImage: `url("${previews[i]}")`, backgroundPosition: `${s.pos}% 50%`,
    });
    collage.appendChild(a);

    const [side, up, down] = s.line;
    const l = document.createElement('span');
    l.className = 'vline';
    Object.assign(l.style, {
      left: pct(side === 'l' ? s.x - 3 : s.x + s.w + 1.5, 300),
      top: pct(s.y + up, 470), height: pct(s.h - up + down, 470),
    });
    collage.appendChild(l);
    setTimeout(() => { a.classList.add('in'); l.classList.add('in'); }, 120 + i * 70);
    return a;
  });

  const rows = P.map((p, i) => {
    const li = document.createElement('li');
    li.innerHTML = `<a href="${p.dir}/index.html"><span class="no">${p.no}</span><span class="t"><b></b><i></i></span></a>`;
    li.querySelector('b').textContent = p.title;
    li.querySelector('i').textContent = p.meta;
    list.appendChild(li);
    const bg = document.createElement('div');
    bg.dataset.hero=hero(p);
    backs.appendChild(bg);
    const a = li.querySelector('a');
    setTimeout(() => a.classList.add('in'), 500 + i * 120);
    return { a, bg };
  });

  let cur = -1;
  const focus = (i) => {
    if (i === cur) return;
    cur = i; if(i>=0 && matchMedia("(hover:hover)").matches){const bg=rows[i].bg;bg.style.backgroundImage="url("+bg.dataset.hero+")"}
    const on = i >= 0;
    collage.classList.toggle('focus', on);
    list.classList.toggle('focus', on);
    strips.forEach((s) => s.classList.toggle('on', +s.dataset.p === i));
    rows.forEach((r, k) => { r.a.classList.toggle('on', k === i); r.bg.classList.toggle('on', k === i); });
  };
  rows.forEach((r, i) => {
    r.a.addEventListener('mouseenter', () => focus(i));
    r.a.addEventListener('focus', () => focus(i));
    r.a.addEventListener('mouseleave', () => focus(-1));
    r.a.addEventListener('blur', () => focus(-1));
  });
  strips.forEach((s) => {
    s.addEventListener('mouseenter', () => focus(+s.dataset.p));
    s.addEventListener('mouseleave', () => focus(-1));
  });
})();

