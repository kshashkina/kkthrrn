/**
 * A conference pass on a lanyard. The ribbon is a verlet rope hanging from the top of the hero;
 * the card hangs from its clasp like a pendulum. Grab it and pull: the ribbon stretches like
 * elastic, then springs back when you let go and the pass swings.
 * prefers-reduced-motion: it just hangs still.
 */
type P = { x: number; y: number; px: number; py: number };

export function initBadge(stage: HTMLElement) {
  const card = stage.querySelector<HTMLElement>('.badge')!;
  const band = stage.querySelector<SVGPathElement>('.lan-band')!;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const N = 14;
  const CLIP = 46; // from the clasp's top (end of the ribbon) to the card's top edge
  const MAX_STRETCH = 2.3;
  const HIDDEN = 110; // the ribbon is tied this far above the menu line, out of sight

  let rope: P[] = [];
  let c: P = { x: 0, y: 0, px: 0, py: 0 };
  let seg = 0, cLen = 0, ax = 0, ay = 0, ropeLen = 0;
  let stretch = 1, sv = 0; // elastic ribbon: current stretch and its velocity
  let drag: { dx: number; dy: number; x: number; y: number } | null = null;

  const layout = () => {
    const narrow = stage.offsetWidth < 520 && innerWidth < 900;
    ax = stage.offsetWidth / 2;
    ay = stage.closest('.hero')!.getBoundingClientRect().top - stage.getBoundingClientRect().top - HIDDEN;
    ropeLen = (narrow ? 46 : 106) - ay;
    seg = ropeLen / N;
    cLen = CLIP + card.offsetHeight / 2;
    rope = Array.from({ length: N + 1 }, (_, i) => ({ x: ax, y: ay + i * seg, px: ax, py: ay + i * seg }));
    const end = rope[N];
    c = { x: end.x, y: end.y + cLen, px: end.x, py: end.y + cLen };
    stretch = 1; sv = 0;
  };

  const solve = (a: P, b: P, len: number, wa: number, wb: number) => {
    const dx = b.x - a.x, dy = b.y - a.y;
    const d = Math.hypot(dx, dy) || 0.0001;
    const diff = (d - len) / d;
    a.x += dx * diff * wa; a.y += dy * diff * wa;
    b.x -= dx * diff * wb; b.y -= dy * diff * wb;
  };

  const step = (dt: number) => {
    const g = 2200 * dt * dt;
    for (let i = 1; i <= N; i++) {
      const p = rope[i];
      const vx = (p.x - p.px) * 0.975, vy = (p.y - p.py) * 0.975;
      p.px = p.x; p.py = p.y;
      p.x += vx; p.y += vy + g;
    }
    if (drag) {
      c.px = c.x; c.py = c.y;
      let tx = drag.x - drag.dx, ty = drag.y - drag.dy;
      // The ribbon stretches up to its limit, never further.
      const d = Math.hypot(tx - ax, ty - ay), max = ropeLen * MAX_STRETCH + cLen;
      if (d > max) { tx = ax + ((tx - ax) * max) / d; ty = ay + ((ty - ay) * max) / d; }
      c.x = tx; c.y = ty;
      const want = Math.max(1, Math.min(MAX_STRETCH, (Math.hypot(tx - ax, ty - ay) - cLen) / ropeLen));
      sv = (want - stretch) / dt * 0.5;
      stretch += (want - stretch) * 0.5;
    } else {
      // Elastic snaps back with a little overshoot.
      sv += ((1 - stretch) * 260 - sv * 9) * dt;
      stretch = Math.max(0.94, stretch + sv * dt);
      const vx = (c.x - c.px) * 0.988, vy = (c.y - c.py) * 0.988;
      c.px = c.x; c.py = c.y;
      c.x += vx; c.y += vy + g;
    }
    const len = seg * stretch;
    for (let k = 0; k < 18; k++) {
      rope[0].x = ax; rope[0].y = ay;
      for (let i = 0; i < N; i++) solve(rope[i], rope[i + 1], len, i === 0 ? 0 : 0.5, i === 0 ? 1 : 0.5);
      // The card is heavier than the ribbon (and fixed while held).
      solve(rope[N], c, cLen, drag ? 1 : 0.78, drag ? 0 : 0.22);
    }
  };

  const draw = () => {
    const e = rope[N];
    const ang = Math.atan2(c.x - e.x, c.y - e.y);
    card.style.transformOrigin = `50% ${-CLIP}px`;
    card.style.transform = `translate(${e.x - card.offsetWidth / 2}px, ${e.y + CLIP}px) rotate(${-ang}rad)`;
    let d = `M${rope[0].x.toFixed(1)},${rope[0].y.toFixed(1)}`;
    for (let i = 1; i < N; i++) {
      const mx = (rope[i].x + rope[i + 1].x) / 2, my = (rope[i].y + rope[i + 1].y) / 2;
      d += ` Q${rope[i].x.toFixed(1)},${rope[i].y.toFixed(1)} ${mx.toFixed(1)},${my.toFixed(1)}`;
    }
    d += ` L${e.x.toFixed(1)},${e.y.toFixed(1)}`;
    band.setAttribute('d', d);
    // A stretched elastic gets thinner.
    stage.style.setProperty('--band', `${(18 / Math.pow(Math.max(1, stretch), 0.35)).toFixed(2)}px`);
  };

  layout();
  draw();
  if (reduce) {
    addEventListener('resize', () => { layout(); draw(); });
    return;
  }

  // Entrance: the pass swings in from the side.
  c.px = c.x - 18;

  card.addEventListener('pointerdown', (e) => {
    const r = stage.getBoundingClientRect();
    const x = e.clientX - r.left, y = e.clientY - r.top;
    drag = { dx: x - c.x, dy: y - c.y, x, y };
    card.setPointerCapture(e.pointerId);
    card.classList.add('is-dragging');
    e.preventDefault();
  });
  card.addEventListener('pointermove', (e) => {
    if (!drag) return;
    const r = stage.getBoundingClientRect();
    drag.x = e.clientX - r.left; drag.y = e.clientY - r.top;
  });
  const release = () => { drag = null; card.classList.remove('is-dragging'); };
  card.addEventListener('pointerup', release);
  card.addEventListener('pointercancel', release);

  let visible = true, raf = 0, last = performance.now(), acc = 0;
  const H = 1 / 120;
  const loop = (now: number) => {
    acc += Math.min(0.05, (now - last) / 1000);
    last = now;
    while (acc >= H) { step(H); acc -= H; }
    draw();
    raf = visible ? requestAnimationFrame(loop) : 0;
  };
  new IntersectionObserver(([e]) => {
    visible = e.isIntersecting;
    if (visible && !raf) { last = performance.now(); raf = requestAnimationFrame(loop); }
  }).observe(stage);

  let w = innerWidth;
  addEventListener('resize', () => { if (innerWidth !== w) { w = innerWidth; layout(); } });
}
