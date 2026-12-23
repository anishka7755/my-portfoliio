(() => {
  const root = document.documentElement;
  root.classList.add('js');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const hasGsap = window.gsap && window.ScrollTrigger;

  // Dark and light mode. The choice is remembered on this device.
  const toggle = document.getElementById('theme');
  const paint = theme => {
    root.dataset.theme = theme;
    toggle.setAttribute('aria-checked', String(theme === 'light'));
    document.querySelector('meta[name="theme-color"]').content = theme === 'light' ? '#fbf2ec' : '#160c08';
  };
  paint(root.dataset.theme);
  toggle.hidden = false;
  toggle.addEventListener('click', () => {
    const next = root.dataset.theme === 'light' ? 'dark' : 'light';
    try { localStorage.setItem('theme', next); } catch {}
    if (reduce || !document.startViewTransition) return paint(next);
    const b = toggle.getBoundingClientRect(), x = b.left + b.width / 2, y = b.top + b.height / 2;
    const far = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
    document.startViewTransition(() => paint(next)).ready.then(() => {
      root.animate({ clipPath: [`circle(0 at ${x}px ${y}px)`, `circle(${far}px at ${x}px ${y}px)`] },
        { duration: 480, easing: 'cubic-bezier(0.22, 1, 0.36, 1)', pseudoElement: '::view-transition-new(root)' });
    }).catch(() => {});
  });

  // Full-stack resume link: replace the URL below whenever it changes. Drive sharing must be "Anyone with the link".
  const RESUME = 'https://drive.google.com/file/d/1oAu-7RjVb96b62iq0exuKXIZAXwtwv7p/view?usp=drive_link';
  if (!RESUME.startsWith('PASTE')) document.querySelectorAll('[data-resume]').forEach(a => { a.href = RESUME; a.target = '_blank'; a.rel = 'noopener'; });

  // Live previews: scale the 1280px iframe to fit its frame; tilt toward the pointer.
  const shots = [...document.querySelectorAll('.shot')];
  const fit = () => shots.forEach(el => el.style.setProperty('--s', el.clientWidth / 1280));
  fit(); addEventListener('resize', fit); addEventListener('load', fit);
  if (!reduce) shots.forEach(el => {
    el.addEventListener('pointermove', e => {
      const r = el.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
      el.style.transform = `perspective(900px) rotateY(${x * 8}deg) rotateX(${-y * 8}deg)`;
    });
    el.addEventListener('pointerleave', () => { el.style.transform = ''; });
  });

  // Headline: split into words (the same idea as React Bits' SplitText), reveal with GSAP.
  const h1 = document.getElementById('headline');
  h1.innerHTML = h1.textContent.split(' ').map(w => `<span class="w"><span>${w}</span></span>`).join(' ');
  if (hasGsap && !reduce) {
    gsap.registerPlugin(ScrollTrigger);
    gsap.from('#headline .w > span', { yPercent: 110, duration: 0.9, ease: 'power4.out', stagger: 0.07, delay: 0.1 });
    gsap.set('[data-r]', { opacity: 0, y: 28 });
    ScrollTrigger.batch('[data-r]', {
      start: 'top 90%', once: true,
      onEnter: b => gsap.to(b, { opacity: 1, y: 0, duration: 0.8, ease: 'power3.out', stagger: 0.08, overwrite: true })
    });
  }

  // Stage: chips orbit the stack; the rig eases toward the pointer.
  const stage = document.querySelector('.stage');
  const rig = stage.querySelector('.rig');
  const chips = [...stage.querySelectorAll('.chip')];
  let t = 0, speed = 0.006, goal = 0.006, rx = 0, ry = 0, trx = 0, try_ = 0;
  const place = () => {
    const R = Math.min(stage.clientWidth * (innerWidth > 860 ? 0.38 : 0.4), 330);
    chips.forEach((c, i) => {
      const a = t + i * 2 * Math.PI / chips.length, z = (Math.sin(a) + 1) / 2;
      c.style.transform = `translate(-50%,-50%) translate(${Math.cos(a) * R}px,${Math.sin(a) * R * 0.3}px) scale(${0.75 + 0.35 * z})`;
      c.style.opacity = 0.4 + 0.6 * z;
      c.style.zIndex = z > 0.5 ? 2 : 0;
    });
  };
  const frame = () => {
    speed += (goal - speed) * 0.05; t += speed;
    rx += (trx - rx) * 0.08; ry += (try_ - ry) * 0.08;
    if (!document.querySelector('.avatar3d')) rig.style.transform = `rotateX(${rx}deg) rotateY(${ry}deg)`; else rig.style.transform = '';
    place();
    requestAnimationFrame(frame);
  };
  place();
  if (!reduce) {
    document.querySelector('.hero').addEventListener('pointermove', e => {
      const r = stage.getBoundingClientRect();
      const lim = v => Math.max(-0.5, Math.min(0.5, v));
      try_ = lim((e.clientX - r.left) / r.width - 0.5) * 24;
      trx = -lim((e.clientY - r.top) / r.height - 0.5) * 16;
      goal = 0.014;
    });
    document.querySelector('.hero').addEventListener('pointerleave', () => { trx = try_ = 0; goal = 0.006; });
    requestAnimationFrame(frame);
  }
})();
