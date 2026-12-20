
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
lbImg.addEventListener('click', (e) => {
  e.stopPropagation();
  lb.classList.toggle('full');
});
function closeLb() {
  lb.hidden = true;
  document.body.style.overflow = '';
}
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
