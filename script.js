const nav = document.getElementById('nav'), menu = document.getElementById('menu'), links = document.getElementById('links'), topBtn = document.getElementById('top');
menu.addEventListener('click', () => { const o = links.classList.toggle('open'); menu.setAttribute('aria-expanded', o) });
links.querySelectorAll('a').forEach(a => a.addEventListener('click', () => { links.classList.remove('open'); menu.setAttribute('aria-expanded', false) }));
const onScroll = () => { nav.classList.toggle('scrolled', scrollY > 10); topBtn.classList.toggle('show', scrollY > 600) };
addEventListener('scroll', onScroll, { passive: true }); onScroll();
topBtn.addEventListener('click', () => scrollTo({ top: 0, behavior: 'smooth' }));
const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target) } }), { threshold: .12 });
document.querySelectorAll('.reveal').forEach(el => io.observe(el));
const navLinks = [...links.querySelectorAll('a:not(.btn)')];
const so = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) navLinks.forEach(a => a.classList.toggle('active', a.getAttribute('href') === '#' + e.target.id)) }), { rootMargin: '-45% 0px -50% 0px' });
document.querySelectorAll('main section[id]').forEach(s => so.observe(s));
// A gently moving ribbon of contour lines, drawn without external assets.
const flowCanvas = document.querySelector('.hero-flow');
if (flowCanvas) initHeroFlow(flowCanvas);
function initHeroFlow(canvas) {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const motion = matchMedia('(prefers-reduced-motion:reduce)');
  const palette = getComputedStyle(document.documentElement);
  const ink = palette.getPropertyValue('--ink').trim();
  const accent = palette.getPropertyValue('--accent').trim();
  let width = 0, height = 0, frame = 0, visible = true, phase = 0, lastTime = 0;
  function draw() {
    ctx.clearRect(0, 0, width, height);
    const mobile = width < 700;
    for (let line = 0; line < 38; line++) {
      const spread = (line - 18.5) / 18.5;
      ctx.beginPath();
      for (let step = 0; step <= 120; step++) {
        const u = step / 120;
        const x = width * (.18 + u * .95);
        const swell = Math.sin(u * Math.PI);
        const curve = Math.sin(u * Math.PI * 2 + phase) * .11 + Math.cos(u * Math.PI * 3 - phase * .6) * .035;
        const y = height * ((mobile ? .72 : .51) + curve + spread * (.035 + swell * .24));
        if (step === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
      }
      ctx.strokeStyle = line === 13 || line === 24 ? accent : ink;
      ctx.globalAlpha = line === 13 || line === 24 ? .5 : .12;
      ctx.lineWidth = line === 13 || line === 24 ? 1.5 : 1;
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
  }
  function tick(time) {
    if (lastTime) phase += Math.min(time - lastTime, 50) * .00012;
    lastTime = time; draw(); frame = requestAnimationFrame(tick);
  }
  function update() {
    cancelAnimationFrame(frame); lastTime = 0;
    draw();
    if (visible && !document.hidden && !motion.matches) frame = requestAnimationFrame(tick);
  }
  new ResizeObserver(() => {
    width = canvas.clientWidth; height = canvas.clientHeight;
    const ratio = Math.min(devicePixelRatio || 1, 2);
    canvas.width = Math.round(width * ratio); canvas.height = Math.round(height * ratio);
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0); update();
  }).observe(canvas);
  new IntersectionObserver(entries => { visible = entries.some(entry => entry.isIntersecting); update() }).observe(canvas);
  motion.addEventListener('change', update);
  document.addEventListener('visibilitychange', update);
}


const form = document.getElementById('form');
const status = document.getElementById('status');
const submitBtn = form.querySelector('button[type="submit"]');

form.addEventListener('submit', async (e) => {
  e.preventDefault();

  submitBtn.disabled = true;
  submitBtn.textContent = 'Sending...';
  status.textContent = '';

  try {
    const response = await fetch('https://formsubmit.co/ajax/3465037bae2578ae31d0b450c8b4ab8d', {
      method: 'POST',
      body: new FormData(form),
      headers: { Accept: 'application/json' }
    });

    const data = await response.json();

    if (!response.ok || data.success !== true && data.success !== 'true') {
      throw new Error();
    }

    status.className = 'status';
    status.textContent = 'Thank you! Your enquiry has been sent.';
    form.reset();

  } catch {
    status.className = 'status bad';
    status.textContent = 'Unable to send your enquiry. Please try again.';
  } finally {
    submitBtn.disabled = false;
    submitBtn.textContent = 'Send Enquiry';
  }
});
