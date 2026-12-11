/**
 * Live previews of real sites.
 * - Screenshots (.scroller) scroll by themselves while on screen; hovering pauses them and the visitor
 *   can drag the site up and down with the mouse. Auto-scroll resumes a moment after they leave.
 * - Recordings (.scrub) play while on screen; dragging scrubs them back and forth.
 * A rail on the right shows the position and can be dragged. On case pages ([data-wheel]) the wheel scrolls
 * the preview too, and hands over to the page at its top and bottom; touch always scrolls the page.
 */
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

type S = { el: HTMLElement; pos: number; dir: 1 | -1; wait: number; held: boolean; idleUntil: number; visible: boolean };
const items: S[] = [];

function isShown(el: HTMLElement) {
  return el.offsetParent !== null && getComputedStyle(el.closest('.wp') ?? el).visibility !== 'hidden';
}

/** Mouse/pen drag: calls move(dy, startValue) while the button is held. Touch is left to the page. */
function drag(el: HTMLElement, move: (dy: number, start: number) => void, read: () => number) {
  let y0 = 0, start = 0, on = false;
  el.addEventListener('pointerdown', (e) => {
    if (e.pointerType === 'touch' || e.button !== 0) return;
    on = true; y0 = e.clientY; start = read();
    el.setPointerCapture(e.pointerId); el.classList.add('is-drag'); e.preventDefault();
  });
  el.addEventListener('pointermove', (e) => { if (on) move(e.clientY - y0, start); });
  const end = () => { on = false; el.classList.remove('is-drag'); };
  el.addEventListener('pointerup', end);
  el.addEventListener('pointercancel', end);
}

export function initShots() {
  const io = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      const s = items.find((x) => x.el === e.target);
      if (s) s.visible = e.isIntersecting;
      const v = (e.target as HTMLElement).querySelector('video');
      if (v) {
        if (e.isIntersecting && !reduce && isShown(v)) v.play().catch(() => {});
        else v.pause();
      }
    });
  }, { threshold: 0.1 });

  document.querySelectorAll<HTMLElement>('.scroller').forEach((el) => {
    const s: S = { el, pos: 0, dir: 1, wait: performance.now() + 1200, held: false, idleUntil: 0, visible: false };
    items.push(s);
    io.observe(el);
    const hold = () => { s.held = true; };
    const release = () => { s.held = false; s.pos = el.scrollTop; s.idleUntil = performance.now() + 1500; };
    el.addEventListener('mouseenter', hold);
    el.addEventListener('mouseleave', release);
    el.addEventListener('focusin', hold);
    el.addEventListener('focusout', release);
    drag(el, (dy, start) => { el.scrollTop = start - dy * 2.5; s.pos = el.scrollTop; }, () => el.scrollTop);
    const rail = el.parentElement?.querySelector<HTMLElement>('.rail');
    const thumb = rail?.querySelector('i');
    const paint = () => {
      if (!thumb) return;
      const h = el.scrollHeight, c = el.clientHeight;
      if (h <= c + 1) { rail!.style.display = 'none'; return; }
      rail!.style.display = '';
      thumb.style.height = `${(c / h) * 100}%`;
      thumb.style.top = `${(el.scrollTop / h) * 100}%`;
    };
    el.addEventListener('scroll', paint, { passive: true });
    el.querySelector('img')?.addEventListener('load', paint);
    new ResizeObserver(paint).observe(el);
    if (rail) {
      // drag the rail (or click it) like a scroll bar: position maps to the whole page
      const to = (y: number) => {
        const r = rail.getBoundingClientRect();
        const f = Math.min(1, Math.max(0, (y - r.top) / r.height));
        el.scrollTop = f * el.scrollHeight - el.clientHeight / 2; s.pos = el.scrollTop;
      };
      let on = false;
      rail.addEventListener('pointerdown', (e) => { if (e.button !== 0) return; on = true; s.held = true; rail.setPointerCapture(e.pointerId); rail.classList.add('is-drag'); to(e.clientY); e.preventDefault(); e.stopPropagation(); });
      rail.addEventListener('pointermove', (e) => { if (on) to(e.clientY); });
      const end = () => { if (!on) return; on = false; rail.classList.remove('is-drag'); release(); };
      rail.addEventListener('pointerup', end);
      rail.addEventListener('pointercancel', end);
    }
    if (el.hasAttribute('data-wheel')) {
      el.addEventListener('wheel', (e) => {
        if (e.ctrlKey) return;
        const max = el.scrollHeight - el.clientHeight;
        const dy = e.deltaMode === 1 ? e.deltaY * 32 : e.deltaY;
        if ((dy > 0 && el.scrollTop >= max - 1) || (dy < 0 && el.scrollTop <= 0)) return; // let the page scroll
        e.preventDefault(); e.stopPropagation();
        const k = Math.max(1.5, el.scrollHeight / el.clientHeight / 3);
        el.scrollTop += dy * k; s.pos = el.scrollTop; s.held = true;
      }, { passive: false });
    }
  });

  document.querySelectorAll<HTMLElement>('.scrub').forEach((box) => {
    io.observe(box);
    const v = box.querySelector('video');
    if (!v) return;
    let resume = 0;
    drag(box, (dy, start) => {
      if (!v.duration) return;
      v.pause();
      clearTimeout(resume);
      v.currentTime = Math.min(v.duration - 0.05, Math.max(0, start - dy * 0.02));
    }, () => v.currentTime);
    box.addEventListener('mouseleave', () => {
      clearTimeout(resume);
      if (!reduce) resume = window.setTimeout(() => v.play().catch(() => {}), 1200);
    });
  });

  if (reduce) return;
  let last = performance.now();
  const loop = (now: number) => {
    const dt = Math.min(64, now - last) / 1000;
    last = now;
    for (const s of items) {
      if (!s.visible || s.held || now < s.idleUntil || now < s.wait) continue;
      const el = s.el;
      const max = el.scrollHeight - el.clientHeight;
      if (max <= 0) continue;
      // Calm reading speed down, a quicker glide back up.
      const speed = el.clientHeight * (s.dir === 1 ? 0.12 : 0.6);
      s.pos += s.dir * speed * dt;
      if (s.pos >= max) { s.pos = max; s.dir = -1; s.wait = now + 1800; }
      if (s.pos <= 0) { s.pos = 0; s.dir = 1; s.wait = now + 2200; }
      el.scrollTop = s.pos;
    }
    requestAnimationFrame(loop);
  };
  requestAnimationFrame(loop);
}

/** Restart a recording that becomes visible without scrolling (e.g. the hovered work on the home page). */
export function playIn(container: Element, on: boolean) {
  const v = container.querySelector('video');
  if (!v) return;
  if (on && !reduce) v.play().catch(() => {});
  else v.pause();
}
