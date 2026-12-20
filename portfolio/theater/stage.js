
(() => {
  const body = document.body;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  const heroImg = document.querySelector('.hero-img img');
  let opened = false;
  const open = () => {
    if (opened) return; opened = true;
    requestAnimationFrame(() => body.classList.add('open'));
    setTimeout(() => body.classList.add('lit'), reduce ? 0 : 1600);
  };
  if (heroImg.complete) setTimeout(open, 250); else { heroImg.addEventListener('load', () => setTimeout(open, 150)); setTimeout(open, 1200); }

  const hero = document.querySelector('.hero');
  const spot = hero.querySelector('.spot');
  hero.addEventListener('pointermove', (e) => {
    const r = hero.getBoundingClientRect();
    spot.style.setProperty('--mx', `${e.clientX - r.left}px`);
    spot.style.setProperty('--my', `${e.clientY - r.top}px`);
  });

  const items = document.querySelectorAll('[data-reveal]');
  if (reduce || !('IntersectionObserver' in window)) { items.forEach((el) => el.classList.add('in')); return; }
  const io = new IntersectionObserver((entries) => {
    for (const en of entries) if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); }
  }, { rootMargin: '0px 0px -12% 0px', threshold: 0.05 });
  items.forEach((el) => io.observe(el));
})();
