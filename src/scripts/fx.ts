import type Lenis from 'lenis';

/** Small designer touches. Everything here is decoration: the site works the same without it. */
export function initFx(lenis: Lenis | null) {
  const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
  const motion = !matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Kyiv clock status: am I likely to answer right now?
  const status = document.querySelector<HTMLElement>('[data-clock-status]');
  const setStatus = () => {
    if (!status) return;
    const h = Number(new Intl.DateTimeFormat('en-GB', { hour: 'numeric', hourCycle: 'h23', timeZone: 'Europe/Kyiv' }).format(new Date()));
    const awake = h >= 8 && h < 24;
    status.textContent = awake ? 'awake' : 'asleep';
    status.classList.toggle('is-asleep', !awake);
    status.title = awake ? 'Probably at my desk' : 'Asleep in Kyiv — I reply in the morning';
  };
  setStatus(); setInterval(setStatus, 60_000);

  if (!motion) return;

  // Marquees speed up and lean with your scroll
  const tracks = [...document.querySelectorAll<HTMLElement>('.mq-in')];
  const anims = tracks.flatMap((t) => t.getAnimations());
  let skew = 0;
  lenis?.on('scroll', (e: { velocity: number }) => {
    const v = e.velocity;
    anims.forEach((a) => { a.playbackRate = 1 + Math.min(Math.abs(v) / 6, 5); });
    skew = Math.max(-10, Math.min(10, v * 0.35));
  });
  const settle = () => {
    skew *= 0.9;
    tracks.forEach((t) => { t.parentElement!.style.transform = `skewX(${(-skew).toFixed(2)}deg)`; });
    anims.forEach((a) => { a.playbackRate += (1 - a.playbackRate) * 0.06; });
    requestAnimationFrame(settle);
  };
  requestAnimationFrame(settle);

  // Footer wordmark: letters hop when you touch them, and wave once when the footer arrives
  const letters = [...document.querySelectorAll<HTMLElement>('.giant .gl')];
  const hop = (el: HTMLElement) => {
    el.classList.add('hop');
    setTimeout(() => el.classList.remove('hop'), 520);
  };
  letters.forEach((l) => l.addEventListener('mouseenter', () => hop(l)));
  const giant = document.querySelector('.giant');
  if (giant) {
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      letters.forEach((l, i) => setTimeout(() => hop(l), i * 70));
      io.disconnect();
    }, { threshold: 0.6 });
    io.observe(giant);
  }

  if (!fine) return;

  // Hero headline: letters get bolder near the cursor (variable font weight)
  const title = document.querySelector<HTMLElement>('[data-weight]');
  if (title) {
    const chars = [...title.querySelectorAll<HTMLElement>('.ch')];
    let raf = 0;
    const apply = (x: number, y: number) => {
      for (const c of chars) {
        const r = c.getBoundingClientRect();
        const d = Math.hypot(x - (r.left + r.width / 2), y - (r.top + r.height / 2));
        const k = Math.max(0, 1 - d / 280);
        c.style.setProperty('--wg', String(Math.round(500 + 200 * k * k)));
      }
    };
    title.closest('header')?.addEventListener('mousemove', (e) => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => apply(e.clientX, e.clientY));
    });
    title.closest('header')?.addEventListener('mouseleave', () => {
      cancelAnimationFrame(raf);
      chars.forEach((c) => c.style.removeProperty('--wg'));
    });
  }

  // Cursor: a tomato dot that grows over things you can click, and says what they do
  const cur = document.createElement('div');
  cur.className = 'cursor';
  cur.setAttribute('aria-hidden', 'true');
  cur.innerHTML = '<span></span>';
  document.body.append(cur);
  const label = cur.querySelector('span')!;
  let x = -100, y = -100, cx = x, cy = y;
  addEventListener('mousemove', (e) => { x = e.clientX; y = e.clientY; cur.classList.add('is-on'); }, { passive: true });
  document.addEventListener('mouseleave', () => cur.classList.remove('is-on'));
  addEventListener('mouseover', (e) => {
    const t = e.target as Element;
    const scroll = t.closest('.scroller, .scrub');
    const tagged = t.closest<HTMLElement>('[data-cursor]');
    const text = t.closest('input, textarea');
    const link = t.closest('a, button, summary, label, [tabindex]');
    const text2 = scroll ? (scroll.classList.contains('scrub') ? 'Rewind ↕' : 'Scroll ↕') : tagged?.dataset.cursor ?? '';
    label.textContent = text2;
    cur.classList.toggle('is-label', !!text2);
    cur.classList.toggle('is-text', !text2 && !!text);
    cur.classList.toggle('is-link', !text2 && !text && !!link);
  });
  const follow = () => {
    cx += (x - cx) * 0.22;
    cy += (y - cy) * 0.22;
    cur.style.transform = `translate3d(${cx}px, ${cy}px, 0)`;
    requestAnimationFrame(follow);
  };
  requestAnimationFrame(follow);
}
