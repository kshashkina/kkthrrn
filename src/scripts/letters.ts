import type Lenis from 'lenis';

/**
 * Footer wordmark with real physics: click or grab a letter and they all drop.
 * Drag them, throw them. "Put them back" restores the wordmark.
 * Only on mouse/trackpad screens; elsewhere the letters just hop.
 */
export function initLetters(lenis: Lenis | null) {
  const footer = document.querySelector<HTMLElement>('.footer');
  const giant = footer?.querySelector<HTMLElement>('.giant');
  if (!footer || !giant) return;
  const letters = [...giant.querySelectorAll<HTMLElement>('.gl')];

  const reset = document.createElement('button');
  reset.type = 'button';
  reset.className = 'letters-reset';
  reset.textContent = 'Put them back ↺';
  reset.hidden = true;
  footer.append(reset);

  let stop: (() => void) | null = null;
  giant.dataset.cursor = 'Drop me';

  const start = async (grab: PointerEvent) => {
    if (stop) return;
    const M = (await import('matter-js')).default;
    const fr = footer.getBoundingClientRect();
    const boxes = letters.map((l) => {
      const r = l.getBoundingClientRect();
      // Glyph boxes: trim the line-height air so letters stack on their real shapes.
      return { l, x: r.left - fr.left + r.width / 2, y: r.top - fr.top + r.height / 2, w: r.width * 0.92, h: r.height * 0.78 };
    });
    const extra = Math.round(innerHeight * 0.35);
    const H = fr.height + extra, W = fr.width;

    footer.classList.add('physics');
    footer.style.height = `${H}px`;
    giant.style.height = `${giant.offsetHeight}px`;
    boxes.forEach(({ l, w, h }) => {
      l.style.width = `${w / 0.92}px`;
      l.style.height = `${h / 0.78}px`;
    });

    const engine = M.Engine.create({ gravity: { x: 0, y: 1.1 } });
    const t = 400;
    M.Composite.add(engine.world, [
      M.Bodies.rectangle(W / 2, H + t / 2, W * 3, t, { isStatic: true }),
      M.Bodies.rectangle(-t / 2, H / 2, t, H * 4, { isStatic: true }),
      M.Bodies.rectangle(W + t / 2, H / 2, t, H * 4, { isStatic: true }),
      M.Bodies.rectangle(W / 2, -t / 2, W * 3, t, { isStatic: true }),
    ]);
    const bodies = boxes.map((b, i) => M.Bodies.rectangle(b.x, b.y, b.w, b.h, {
      restitution: 0.35, friction: 0.4, frictionAir: 0.012, chamfer: { radius: Math.min(b.w, b.h) * 0.08 },
      angle: 0, angularVelocity: (i % 2 ? 1 : -1) * 0.01,
    }));
    M.Composite.add(engine.world, bodies);

    const mouse = M.Mouse.create(footer);
    // Matter listens to the wheel to zoom; we want the page to keep scrolling.
    const anyMouse = mouse as unknown as { mousewheel: EventListener };
    ['mousewheel', 'DOMMouseScroll', 'wheel'].forEach((ev) => footer.removeEventListener(ev, anyMouse.mousewheel));
    const drag = M.MouseConstraint.create(engine, { mouse, constraint: { stiffness: 0.25, damping: 0.1, render: { visible: false } } });
    M.Composite.add(engine.world, drag);

    // Nudge: the letter you clicked jumps first.
    const hit = boxes.findIndex((b) => b.l.contains(grab.target as Node));
    if (hit >= 0) M.Body.setVelocity(bodies[hit], { x: (Math.random() - 0.5) * 6, y: -14 });

    let raf = 0, last = performance.now();
    const loop = (now: number) => {
      M.Engine.update(engine, Math.min(32, now - last));
      last = now;
      bodies.forEach((b, i) => {
        const { l } = boxes[i];
        const w = l.offsetWidth, h = l.offsetHeight;
        l.style.transform = `translate(${b.position.x - w / 2}px, ${b.position.y - h / 2}px) rotate(${b.angle}rad)`;
      });
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    reset.hidden = false;
    giant.dataset.cursor = 'Throw ↗';
    lenis?.resize();
    lenis ? lenis.scrollTo('bottom', { duration: 1.2 }) : scrollTo({ top: document.body.scrollHeight, behavior: 'smooth' });

    stop = () => {
      cancelAnimationFrame(raf);
      M.Mouse.clearSourceEvents(mouse);
      M.Engine.clear(engine);
      footer.classList.remove('physics');
      footer.style.height = '';
      giant.style.height = '';
      letters.forEach((l) => { l.style.cssText = ''; });
      reset.hidden = true;
      giant.dataset.cursor = 'Drop me';
      stop = null;
      lenis?.resize();
      dispatchEvent(new Event('letters:reset'));
    };
  };

  giant.addEventListener('pointerdown', (e) => {
    if (e.pointerType !== 'mouse' || stop) return;
    e.preventDefault();
    start(e);
  });
  reset.addEventListener('click', () => stop?.());
  let wPrev = innerWidth;
  addEventListener('resize', () => { if (innerWidth !== wPrev) { wPrev = innerWidth; stop?.(); } });
}
