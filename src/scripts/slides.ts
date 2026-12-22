/**
 * Previews of sites that work in steps (Halfmoon): one real screenshot per step, paged sideways.
 * They turn by themselves while on screen, wait under the mouse or keyboard focus, and can be turned with the
 * arrows, the step names, a swipe or the arrow keys. The browser and the phone of one work move together.
 */
const STAY = 3200;
const LONGER = 8000; // after the visitor turned a page

export function initSlides() {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const groups = new Map<Element, HTMLElement[]>();
  document.querySelectorAll<HTMLElement>('[data-slides]').forEach((el) => {
    const root = el.closest('.wp, .work-card-media, .case-shots') ?? el;
    groups.set(root, [...(groups.get(root) ?? []), el]);
  });

  groups.forEach((shots, root) => {
    const tracks = shots.map((s) => s.querySelector<HTMLElement>('.shot-track')!);
    const names = shots.flatMap((s) => [...s.querySelectorAll<HTMLElement>('[data-to]')]);
    const count = tracks[0].children.length;
    let at = 0, next = 0, visible = false, held = false;

    const show = (i: number, stay = STAY) => {
      at = (i + count) % count;
      next = performance.now() + stay;
      tracks.forEach((t) => { t.style.transform = `translateX(${-100 * at}%)`; });
      names.forEach((n) => {
        const on = Number(n.dataset.to) === at;
        n.classList.toggle('is-on', on);
        if (n instanceof HTMLButtonElement) n.setAttribute('aria-pressed', String(on));
      });
    };
    show(0);

    shots.forEach((shot) => {
      shot.addEventListener('mouseenter', () => { held = true; });
      shot.addEventListener('mouseleave', () => { held = false; next = Math.max(next, performance.now() + 1500); });
      shot.addEventListener('focusin', (e) => { held = (e.target as HTMLElement).matches(':focus-visible'); });
      shot.addEventListener('focusout', () => { held = false; });
      shot.addEventListener('dragstart', (e) => e.preventDefault());
      shot.addEventListener('keydown', (e) => {
        if (e.key === 'ArrowRight') show(at + 1, LONGER);
        else if (e.key === 'ArrowLeft') show(at - 1, LONGER);
        else return;
        e.preventDefault();
      });

      // Swipe or mouse drag
      let x0: number | null = null, swiped = false;
      const view = shot.querySelector<HTMLElement>('.slides')!;
      view.addEventListener('pointerdown', (e) => { x0 = e.button === 0 ? e.clientX : null; swiped = false; });
      window.addEventListener('pointerup', (e) => {
        if (x0 === null) return;
        const dx = e.clientX - x0;
        x0 = null;
        if (Math.abs(dx) < 36) return;
        swiped = true;
        const to = at + (dx < 0 ? 1 : -1);
        if (to >= 0 && to < count) show(to, LONGER);
      });
      view.addEventListener('pointercancel', () => { x0 = null; });

      // The preview can sit inside a link to the case: turning a page must not open it
      shot.addEventListener('click', (e) => {
        const b = (e.target as HTMLElement).closest<HTMLElement>('[data-go], [data-to]');
        if (b) show(b.dataset.to ? Number(b.dataset.to) : at + Number(b.dataset.go), LONGER);
        if (b || swiped || (e.target as HTMLElement).closest('.shot-steps')) { e.preventDefault(); e.stopPropagation(); }
        swiped = false;
      });
    });

    new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      if (visible) tracks.forEach((t) => t.querySelectorAll('img').forEach((im) => { im.loading = 'eager'; }));
      next = Math.max(next, performance.now() + 1500);
    }, { threshold: 0.3 }).observe(root);

    if (reduce) return;
    const pane = root.closest('.wp');
    setInterval(() => {
      if (pane && !pane.classList.contains('is-on')) { if (at) show(0); next = performance.now() + STAY; return; }
      if (visible && !held && !document.hidden && performance.now() > next) show(at + 1);
    }, 200);
  });
}
