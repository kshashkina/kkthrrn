/**
 * Words that pop out of an element and fly away, like confetti made of type.
 * Pieces are fixed-position on <body>, so they survive the form being replaced.
 */
const KINDS = ['', 'is-lime', 'is-ink', 'is-plain'];

export function burst(from: Element | null, words: string[], { count = 14, spread = 1, duration = 2200, stagger = 45 } = {}) {
  if (!from || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const r = from.getBoundingClientRect();
  const x0 = r.left + r.width / 2, y0 = r.top + r.height / 2;
  const reach = Math.min(innerWidth, 900) * 0.32 * spread;

  for (let i = 0; i < count; i++) {
    const el = document.createElement('span');
    el.className = `burst ${KINDS[i % KINDS.length]}`;
    el.textContent = words[i % words.length];
    el.setAttribute('aria-hidden', 'true');
    el.style.left = `${x0}px`;
    el.style.top = `${y0}px`;
    document.body.appendChild(el);

    // Mostly upwards, fanned out evenly with a little randomness.
    const a = -Math.PI / 2 + (i / (count - 1) - 0.5) * Math.PI * 1.5 + (Math.random() - 0.5) * 0.35;
    const d = reach * (0.55 + Math.random() * 0.6);
    // Keep every word on screen, even when the burst starts near an edge (phones).
    const pad = 60;
    const dx = Math.max(pad - x0, Math.min(innerWidth - pad - x0, Math.cos(a) * d)) / 1.05;
    const dy = Math.max(pad - y0, Math.sin(a) * d);
    const rot = (Math.random() - 0.5) * 50;
    const s = 0.85 + Math.random() * 0.5;
    const t = duration * (0.85 + Math.random() * 0.3);

    el.animate([
      { transform: 'translate(-50%, -50%) scale(.2) rotate(0deg)', opacity: 0 },
      { transform: `translate(calc(-50% + ${dx * 0.8}px), calc(-50% + ${dy * 0.8}px)) scale(${s}) rotate(${rot * 0.6}deg)`, opacity: 1, offset: 0.3, easing: 'ease-out' },
      { transform: `translate(calc(-50% + ${dx}px), calc(-50% + ${dy + 20}px)) scale(${s}) rotate(${rot}deg)`, opacity: 1, offset: 0.72, easing: 'ease-in' },
      { transform: `translate(calc(-50% + ${dx * 1.05}px), calc(-50% + ${dy + 90}px)) scale(${s * 0.8}) rotate(${rot * 1.2}deg)`, opacity: 0 },
    ], { duration: t, delay: i * stagger, easing: 'cubic-bezier(.2,.9,.3,1)', fill: 'both' }).finished.then(() => el.remove(), () => el.remove());
  }
}

export const THANKS = ['thank you!', '♥', 'yay', '✦', 'thanks!', '♥', 'merci', '✦'];
export const HELLO = ['hello!', 'thank you', '♥', 'дякую', '✦', 'gracias', 'merci', 'hi!', '♥', 'danke', '✦', 'obrigada'];
