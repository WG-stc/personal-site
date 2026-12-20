
(() => {
  const KEY = 'portfolio-lang';
  const dicts = (window.I18N_ZH_LIST = window.I18N_ZH_LIST || []);
  const T = { html: new Map(), attr: new Map(), re: [] };
  const norm = (s) => s.replace(/\s+/g, ' ').trim();
  const load = () => {
    for (const d of dicts.splice(0)) {
      for (const [k, v] of Object.entries(d.html || {})) T.html.set(norm(k), v);
      for (const [k, v] of Object.entries(d.attr || {})) T.attr.set(norm(k), v);
      for (const [r, v] of d.re || []) T.re.push([new RegExp(`^${r}$`), v]);
    }
  };
  const ATTRS = ['alt', 'title', 'aria-label', 'placeholder', 'data-tip'];
  const SKIP = new Set(['SCRIPT', 'STYLE', 'style', 'NOSCRIPT', 'SVG', 'svg', 'CANVAS', 'IFRAME', 'TEXTAREA']);
  const skip = (el) => (SKIP.has(el.tagName) && !el.hasAttribute?.('data-i18n')) || el.closest?.('[data-i18n-skip]');
  const done = new Map(); // 元素 → { en, zh }
  const attrDone = new Map(); // 元素 → { 属性: en }
  const textDone = new Map(); // 文字节点 → { en, zh }（里面有输入框等控件的元素，只换文字、不重建子元素）
  const RISKY = 'input,select,button,textarea,canvas,iframe,[id]';
  let lang = (()=>{try{return localStorage.getItem(KEY)}catch{return 'zh'}})() === 'zh' ? 'zh' : 'en';

  const lookup = (en) => {
    if (T.html.has(en)) return T.html.get(en);
    for (const [r, v] of T.re) if (r.test(en)) return en.replace(r, v);
    return null;
  };
  const esc = (t) => t.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/ /g, '&nbsp;');
  const lookupText = (t) => lookup(norm(t)) ?? lookup(norm(esc(t)));
  const hasOwnText = (el) => [...el.childNodes].some((n) => n.nodeType === 3 && n.nodeValue.trim());

  function tr(el) {
    if (skip(el)) return;
    for (const a of ATTRS) {
      const v = el.getAttribute?.(a);
      if (!v) continue;
      const rec = attrDone.get(el) || {};
      const en = rec[a] && v === rec[a].zh ? rec[a].en : v;
      const zh = T.attr.get(norm(en)) ?? lookup(norm(en));
      if (zh != null && zh !== v) { rec[a] = { en, zh }; attrDone.set(el, rec); el.setAttribute(a, zh); }
    }
    const whole = hasOwnText(el) && !el.querySelector(RISKY) ? lookup(norm(el.innerHTML)) : null;
    if (hasOwnText(el) && whole == null) {
      for (const n of el.childNodes) {
        if (n.nodeType !== 3 || !n.nodeValue.trim()) continue;
        const rec = textDone.get(n);
        if (rec && n.nodeValue === rec.zh) continue;
        const z = lookupText(n.nodeValue);
        if (z == null) continue;
        const zh = n.nodeValue.replace(/\S[\s\S]*\S|\S/, z);
        textDone.set(n, { en: n.nodeValue, zh });
        n.nodeValue = zh;
      }
    } else if (hasOwnText(el)) {
      done.set(el, { en: el.innerHTML, zh: whole });
      el.innerHTML = whole;
      return;
    }
    for (const c of el.children) tr(c);
  }
  function untr() {
    for (const [el, r] of done) if (el.isConnected && norm(el.innerHTML) === norm(r.zh)) el.innerHTML = r.en;
    for (const [el, rec] of attrDone) for (const [a, r] of Object.entries(rec)) if (el.getAttribute(a) === r.zh) el.setAttribute(a, r.en);
    for (const [n, r] of textDone) if (n.nodeValue === r.zh) n.nodeValue = r.en;
    done.clear(); attrDone.clear(); textDone.clear();
  }

  let title0 = null;
  function apply() {
    load();
    document.documentElement.lang = lang === 'zh' ? 'zh-CN' : 'en';
    document.documentElement.classList.toggle('zh', lang === 'zh');
    if (title0 == null) title0 = document.title;
    if (lang === 'zh') {
      tr(document.body);
      const t = lookup(norm(title0));
      if (t) document.title = t;
    } else {
      untr();
      document.title = title0;
    }
    for (const b of document.querySelectorAll('.lang-toggle')) b.dataset.lang = lang;
    dispatchEvent(new CustomEvent('langchange', { detail: lang }));
  }
  const mo = new MutationObserver((list) => {
    if (lang !== 'zh') return;
    load();
    const seen = new Set();
    for (const m of list) {
      let el = m.type === 'characterData' ? m.target.parentElement : m.target;
      if (m.type === 'childList') for (const n of m.addedNodes) if (n.nodeType === 1) seen.add(n);
      if (el && el.nodeType === 1) seen.add(el);
    }
    mo.disconnect();
    for (const el of seen) if (el.isConnected) tr(el);
    observe();
  });
  const observe = () => mo.observe(document.body, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ATTRS });

  window.setLang = (l) => { lang = l; try{localStorage.setItem(KEY,l)}catch{} apply(); };
  window.getLang = () => lang;
  addEventListener('storage', (e) => { if (e.key === KEY) { lang = e.newValue === 'zh' ? 'zh' : 'en'; apply(); } });
  function button() {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'lang-toggle';
    b.setAttribute('data-i18n-skip', '');
    b.innerHTML = '<span data-l="en">EN</span><span data-l="zh">中文</span>';
    b.title = 'English / 中文';
    b.addEventListener('click', () => window.setLang(lang === 'zh' ? 'en' : 'zh'));
    return b;
  }
  const css = document.createElement('style');
  css.textContent = `
  .lang-toggle { display: inline-flex; align-items: center; gap: 0; padding: 0; border: 1px solid currentColor; background: transparent; color: inherit; cursor: pointer;
    font: 500 11px/1 "Helvetica Neue", "Segoe UI", Arial, "Microsoft YaHei", sans-serif; letter-spacing: .08em; }
  .lang-toggle span { padding: 6px 9px; opacity: .55; }
  .lang-toggle[data-lang="en"] span[data-l="en"], .lang-toggle[data-lang="zh"] span[data-l="zh"] { opacity: 1; background: var(--lt-fg, #fff); color: var(--lt-bg, #0b0b0b); }
  .lang-float { position: fixed; left: 16px; bottom: 16px; z-index: 45; background: #0b0b0b; color: #fff; --lt-bg: #0b0b0b; --lt-fg: #fff; box-shadow: 0 4px 16px rgba(0,0,0,.18); }
  /* 中文：正文行距稍大，取消大写字母间距 */
  html.zh body { line-break: strict; }
  html.zh :is(p, li, dd, figcaption) { letter-spacing: 0; }`;
  document.head.appendChild(css);

  function init() {
    const embedded = window.self !== window.top;
    const slots = document.querySelectorAll('.lang-slot');
    if (slots.length) slots.forEach((s) => s.appendChild(button()));
    else if (!embedded) { const b = button(); b.classList.add('lang-float'); document.body.appendChild(b); }
    apply();
    observe();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
  window.__i18nMissing = () => {
    load();
    const html = new Set(), attr = new Set();
    const walk = (el) => {
      if (skip(el)) return;
      for (const a of ATTRS) { const v = el.getAttribute?.(a); if (v && /[A-Za-z]/.test(v) && !T.attr.has(norm(v)) && lookup(norm(v)) == null && ![...attrDone.get(el) ? Object.values(attrDone.get(el)).map((r) => r.zh) : []].includes(v)) attr.add(norm(v)); }
      if (hasOwnText(el)) {
        const k = norm(el.innerHTML);
        const rec = done.get(el);
        if (rec && k === norm(rec.zh)) return;
        if (!el.querySelector(RISKY) && lookup(k) != null) return;
        for (const n of el.childNodes) {
          if (n.nodeType !== 3 || !/[A-Za-z]/.test(n.nodeValue)) continue;
          const t = textDone.get(n);
          if (t && n.nodeValue === t.zh) continue;
          if (lookupText(n.nodeValue) == null) html.add(norm(el.querySelector(RISKY) ? n.nodeValue : k));
        }
      }
      for (const c of el.children) walk(c);
    };
    walk(document.body);
    if (lookup(norm(title0 ?? document.title)) == null) html.add(norm(title0 ?? document.title));
    return { html: [...html], attr: [...attr] };
  };
})();
