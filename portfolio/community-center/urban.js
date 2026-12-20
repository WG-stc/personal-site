
(() => {
  const root = document.querySelector('.urban');
  if (!root) return;
  const mapEl = root.querySelector('.u-map');
  const tabs = [...root.querySelectorAll('[data-map]')];
  const panels = [...root.querySelectorAll('[data-panel]')];
  const cache = {};
  const load = (key) => new Promise((ok, fail) => {
    const done = () => (window.URBAN_SVG || {})[key];
    if (done()) return ok(done());
    const s = document.createElement('script');
    s.src = `images/urban/${key}.js`;
    s.onload = () => (done() ? ok(done()) : fail());
    s.onerror = fail;
    document.head.appendChild(s);
  });

  async function show(key) {
    tabs.forEach((t) => {
      const on = t.dataset.map === key;
      t.classList.toggle('on', on);
      t.setAttribute('aria-selected', on);
    });
    panels.forEach((p) => { p.hidden = p.dataset.panel !== key; });
    mapEl.classList.add('loading');
    try {
      cache[key] = cache[key] || await load(key);
      mapEl.innerHTML = cache[key];
    } catch (e) {
      mapEl.innerHTML = `<img src="images/urban/${key}.svg" alt="" style="display:block;width:100%;height:100%">`;
    }
    mapEl.dataset.map = key;
    mapEl.classList.remove('loading');
  }

  tabs.forEach((t) => t.addEventListener('click', () => show(t.dataset.map)));
  const io = new IntersectionObserver((es) => {
    if (es.some((e) => e.isIntersecting)) { io.disconnect(); show(tabs[0].dataset.map); }
  }, { rootMargin: '400px' });
  io.observe(root);
})();
