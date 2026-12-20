
(() => {
  const P = window.PORTFOLIO;
  const segs = location.pathname.split('/');
  const i = P.findIndex((p) => segs.includes(p.dir));
  if (i < 0) return;
  const prev = P[i - 1];
  const next = P[i + 1];

  const css = document.createElement('style');
  css.textContent = `
  .pf-dock { position: fixed; left: 16px; bottom: 16px; z-index: 45; display: flex; gap: 6px; align-items: stretch; }
  .pf-dock .lang-slot { display: flex; background: #0b0b0b; color: #fff; --lt-bg: #0b0b0b; padding: 4px; box-shadow: 0 4px 16px rgba(0,0,0,.18); }
  .pf-dock .lang-toggle { border-color: #555; }
  .pf-chip { display: flex; align-items: center; gap: 10px; padding: 9px 14px 9px 11px;
    background: #0b0b0b; color: #fff; text-decoration: none; font: 500 11px/1 "Helvetica Neue", "Segoe UI", Arial, sans-serif; letter-spacing: .14em; text-transform: uppercase;
    box-shadow: 0 4px 16px rgba(0,0,0,.18); transition: transform .2s; }
  .pf-chip:hover { transform: translateY(-2px); }
  .pf-chip svg { width: 13px; height: 13px; }
  .pf-chip em { font-style: italic; letter-spacing: .04em; color: #aaa; }
  .pf-next { position: relative; z-index: 1; display: grid; grid-template-columns: 1fr 1fr; background: #0b0b0b; color: #fff; font-family: "Helvetica Neue", "Segoe UI", Arial, sans-serif; }
  .pf-next a { position: relative; overflow: hidden; display: flex; flex-direction: column; justify-content: flex-end; gap: 10px; min-height: 260px; padding: 40px 5vw 72px; color: #fff; text-decoration: none; }
  .pf-next a + a { border-left: 1px solid #262626; }
  .pf-next a.r { align-items: flex-end; text-align: right; }
  .pf-next a::before { content: ''; position: absolute; inset: 0; background: var(--img) center 40% / cover; opacity: .0; filter: grayscale(1); transition: opacity .5s, filter .5s; }
  .pf-next a::after { content: ''; position: absolute; inset: 0; background: linear-gradient(0deg, rgba(11,11,11,.95), rgba(11,11,11,.35)); }
  .pf-next a:hover::before { opacity: .9; filter: none; }
  .pf-next span, .pf-next b { position: relative; z-index: 1; }
  .pf-next a > span { font-size: 11px; letter-spacing: .3em; text-transform: uppercase; color: #9a9a9a; }
  .pf-next b { font-weight: 400; font-size: clamp(20px, 2.2vw, 30px); }
  .pf-next b i { font-size: .6em; color: #bbb; margin-right: .6em; }
  @media (max-width: 760px) {
    .pf-next { grid-template-columns: 1fr; }
    .pf-next a { min-height: 170px; }
    .pf-next a + a { border-left: 0; border-top: 1px solid #262626; }
    .pf-dock { position:relative;inset:auto;display:flex;justify-content:space-between;background:#101010;padding:6px 12px;margin-top:54px;z-index:22 }
    .pf-dock .lang-toggle,.pf-chip{min-height:38px}
    .pf-dock .lang-toggle span{padding:8px 12px}
    .lightbox .lb-scroll{padding:48px 8px}
    .lightbox.full .lb-scroll img{flex-shrink:0}
    .pf-chip { padding: 8px 11px 8px 9px; }
  }`;
  document.head.appendChild(css);

  const chip = document.createElement('a');
  chip.className = 'pf-chip';
  chip.href = '../index.html';
  chip.title = 'Back to the portfolio cover';
  chip.innerHTML = '<svg viewBox="0 0 13 13" fill="currentColor" aria-hidden="true"><rect width="5" height="5"/><rect x="8" width="5" height="5"/><rect y="8" width="5" height="5"/><rect x="8" y="8" width="5" height="5"/></svg>'
    + `<span>Portfolio</span> <em>${P[i].no} / ${String(P.length).padStart(2, '0')}</em>`;
  const dock = document.createElement('div');
  dock.className = 'pf-dock';
  const slot = document.createElement('span');
  slot.className = 'lang-slot';
  dock.append(chip, slot);
  document.body.appendChild(dock);
  const compact=matchMedia('(max-width:760px)');
  const placeDock=()=>{
    const nav=document.querySelector('.topnav');
    if(compact.matches && nav){nav.after(dock);dock.style.marginTop=Math.ceil(nav.offsetHeight)+'px'}
    else {dock.style.removeProperty('margin-top');document.body.appendChild(dock)}
  };
  placeDock();compact.addEventListener('change',placeDock);const topbar=document.querySelector('.topnav');if(topbar && window.ResizeObserver)new ResizeObserver(()=>{if(compact.matches)dock.style.marginTop=Math.ceil(topbar.offsetHeight)+'px'}).observe(topbar);

  const link = (p, label, right) => {
    const a = document.createElement('a');
    if (right) a.className = 'r';
    if (p) {
      a.href = `../${p.dir}/index.html`;
      if(matchMedia('(hover:hover)').matches)a.addEventListener('mouseenter',()=>a.style.setProperty('--img', `url("../${p.dir}/images/${matchMedia('(max-width: 760px), (max-width: 980px) and (pointer: coarse)').matches?'mobile/':'desktop/'}hero.jpg")`),{once:true});
      a.innerHTML = `<span>${label}</span><b><i></i><span></span></b>`;
      a.querySelector('i').textContent = p.no;
      a.querySelector('b span').textContent = p.title;
    } else {
      a.href = '../index.html';
      a.innerHTML = `<span>${label}</span><b>Portfolio cover</b>`;
    }
    return a;
  };
  const band = document.createElement('nav');
  band.className = 'pf-next';
  band.setAttribute('aria-label', 'Portfolio');
  band.append(link(prev, prev ? '← Previous project' : '← Back to', false), link(next, next ? 'Next project →' : 'Back to →', true));
  const foot = document.querySelector('footer');
  if (foot) foot.after(band); else document.body.appendChild(band);
})();



