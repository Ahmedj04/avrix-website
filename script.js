// Navigation & Mobile Menu
const nav = document.getElementById('nav');
const menu = document.getElementById('menu');
const links = document.getElementById('links');
const topBtn = document.getElementById('top');

menu.addEventListener('click', () => {
  const isOpen = links.classList.toggle('open');
  menu.setAttribute('aria-expanded', isOpen);
});

links.querySelectorAll('a').forEach((link) => {
  link.addEventListener('click', () => {
    links.classList.remove('open');
    menu.setAttribute('aria-expanded', 'false');
  });
});

const privacyContents = document.getElementById('privacy-contents-details');
if (privacyContents) {
  const smallScreen = matchMedia('(max-width: 760px)');
  const updateContents = () => {
    privacyContents.open = !smallScreen.matches;
  };

  updateContents();
  smallScreen.addEventListener('change', updateContents);
}

// Scroll Effects
const onScroll = () => {
  nav.classList.toggle('scrolled', window.scrollY > 10);
  topBtn?.classList.toggle('show', window.scrollY > 600);
};

window.addEventListener('scroll', onScroll, { passive: true });
onScroll();

topBtn?.addEventListener('click', () => {
  window.scrollTo({ top: 0, behavior: 'smooth' });
});

// Reveal Animations on Scroll
const revealObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('in');
        revealObserver.unobserve(entry.target);
      }
    });
  },
  { threshold: 0.12 }
);

document.querySelectorAll('.reveal').forEach((el) => {
  revealObserver.observe(el);
});

// Active Section Highlighting
const navLinks = new Map([...links.querySelectorAll('a[href^="#"]:not(.btn)')]
  .map(link => [link.hash.slice(1), link]));

if (navLinks.size) {
  const sections = new Map([...document.querySelectorAll('main section[id]')]
    .map(section => [section.id, section]));
  let activeLink;
  let scrollFrame = 0;
  let scrollSettleTimer = 0;
  let followingDestination = false;

  const positionIndicator = () => {
    if (!activeLink) {
      links.style.removeProperty('--indicator-width');
      return;
    }
    const linkBounds = activeLink.getBoundingClientRect();
    const navBounds = links.getBoundingClientRect();
    links.style.setProperty('--indicator-offset', `${linkBounds.left - navBounds.left}px`);
    links.style.setProperty('--indicator-width', `${linkBounds.width}px`);
  };

  const highlight = (link) => {
    if (link === activeLink) return;
    activeLink?.removeAttribute('aria-current');
    link?.setAttribute('aria-current', 'location');
    activeLink = link;
    positionIndicator();
  };

  const highlightFromScroll = () => {
    const activationLine = nav.offsetHeight + Math.min(window.innerHeight * .18, 96);
    let current;
    for (const [id, section] of sections) {
      if (section.getBoundingClientRect().top > activationLine) break;
      current = navLinks.get(id);
    }
    highlight(current);
  };

  const resumeScrollTracking = () => {
    followingDestination = false;
    window.clearTimeout(scrollSettleTimer);
  };

  const holdWhileScrolling = () => {
    window.clearTimeout(scrollSettleTimer);
    scrollSettleTimer = window.setTimeout(() => {
      resumeScrollTracking();
      highlightFromScroll();
    }, 150);
  };

  const selectDestination = (hash) => {
    const id = hash.slice(1);
    if (!sections.has(id)) return false;

    cancelAnimationFrame(scrollFrame);
    window.clearTimeout(scrollSettleTimer);
    scrollFrame = 0;
    followingDestination = true;
    highlight(navLinks.get(id));
    return true;
  };

  const highlightFromHash = () => {
    if (!selectDestination(window.location.hash)) {
      resumeScrollTracking();
      highlightFromScroll();
    }
  };

  document.addEventListener('click', (event) => {
    if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    const link = event.target.closest('a[href^="#"]');
    if (link) selectDestination(link.hash);
  });

  window.addEventListener('scroll', () => {
    if (followingDestination) {
      holdWhileScrolling();
    } else if (!scrollFrame) {
      scrollFrame = requestAnimationFrame(() => {
        scrollFrame = 0;
        highlightFromScroll();
      });
    }
  }, { passive: true });

  ['wheel', 'touchmove', 'pointerdown', 'keydown'].forEach(type => {
    window.addEventListener(type, resumeScrollTracking, { passive: true });
  });

  window.addEventListener('hashchange', highlightFromHash);
  new ResizeObserver(() => {
    if (!followingDestination) highlightFromScroll();
    positionIndicator();
  }).observe(links);
  highlightFromHash();
}

// Hero Background Flow Animation (Contour lines)
const flowCanvas = document.querySelector('.hero-flow');
if (flowCanvas) {
  initHeroFlow(flowCanvas);
}

function initHeroFlow(canvas) {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const palette = getComputedStyle(document.documentElement);
  const ink = palette.getPropertyValue('--ink').trim();
  const accent = palette.getPropertyValue('--accent').trim();

  let width = 0;
  let height = 0;
  let frame = 0;
  let visible = true;
  let phase = 0;
  let lastTime = 0;

  function draw() {
    ctx.clearRect(0, 0, width, height);
    const mobile = width < 700;

    for (let line = 0; line < 38; line++) {
      const spread = (line - 18.5) / 18.5;
      ctx.beginPath();

      for (let step = 0; step <= 120; step++) {
        const u = step / 120;
        const x = width * (0.18 + u * 0.95);
        const swell = Math.sin(u * Math.PI);
        const curve =
          Math.sin(u * Math.PI * 2 + phase) * 0.11 +
          Math.cos(u * Math.PI * 3 - phase * 0.6) * 0.035;
        const y = height * ((mobile ? 0.72 : 0.51) + curve + spread * (0.035 + swell * 0.24));

        if (step === 0) {
          ctx.moveTo(x, y);
        } else {
          ctx.lineTo(x, y);
        }
      }

      ctx.strokeStyle = line === 13 || line === 24 ? accent : ink;
      ctx.globalAlpha = line === 13 || line === 24 ? 0.5 : 0.12;
      ctx.lineWidth = line === 13 || line === 24 ? 1.5 : 1;
      ctx.stroke();
    }

    ctx.globalAlpha = 1;
  }

  function tick(time) {
    if (lastTime) {
      phase += Math.min(time - lastTime, 50) * 0.00012;
    }
    lastTime = time;
    draw();
    frame = requestAnimationFrame(tick);
  }

  function update() {
    cancelAnimationFrame(frame);
    lastTime = 0;
    draw();
    if (visible && !document.hidden && !motion.matches) {
      frame = requestAnimationFrame(tick);
    }
  }

  new ResizeObserver(() => {
    width = canvas.clientWidth;
    height = canvas.clientHeight;
    const ratio = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(width * ratio);
    canvas.height = Math.round(height * ratio);
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    update();
  }).observe(canvas);

  new IntersectionObserver((entries) => {
    visible = entries.some((entry) => entry.isIntersecting);
    update();
  }).observe(canvas);

  motion.addEventListener('change', update);
  document.addEventListener('visibilitychange', update);
}

// Contact Form Submission
const form = document.getElementById('form');

if (form) {
  const status = document.getElementById('status');
  const submitBtn = form.querySelector('button[type="submit"]');

  form.addEventListener('submit', async (e) => {
    e.preventDefault();

    submitBtn.disabled = true;
    submitBtn.textContent = 'Sending...';
    status.textContent = '';

    try {
      const response = await fetch('https://formsubmit.co/ajax/3465037bae2578ae31d0b450c8b4ab8d ', {
        method: 'POST',
        body: new FormData(form),
        headers: { Accept: 'application/json' }
      });

      const data = await response.json();

      if (!response.ok || (data.success !== true && data.success !== 'true')) {
        throw new Error();
      }

      status.className = 'status ok';
      status.textContent = 'Thank you! Your enquiry has been sent. We will get back to you shortly.';
      form.reset();
    } catch {
      status.className = 'status bad';
      status.textContent = 'Unable to send your enquiry. Please try again.';
    } finally {
      submitBtn.disabled = false;
      submitBtn.textContent = 'Send Enquiry';
    }
  });
}
