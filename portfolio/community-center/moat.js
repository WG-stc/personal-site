
(() => {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const moat = document.querySelector('.moat');
  const items = document.querySelectorAll('[data-reveal]');
  if (reduce || !('IntersectionObserver' in window)) {
    moat.classList.add('drawn'); items.forEach((el) => el.classList.add('in')); return;
  }
  const io = new IntersectionObserver((entries) => {
    for (const en of entries) {
      if (!en.isIntersecting) continue;
      en.target.classList.add(en.target === moat ? 'drawn' : 'in');
      io.unobserve(en.target);
    }
  }, { rootMargin: '0px 0px -12% 0px', threshold: 0.05 });
  io.observe(moat);
  items.forEach((el) => io.observe(el));
})();
