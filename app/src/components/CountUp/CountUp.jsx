import { useEffect, useRef } from 'react';

// Animation 4 : un chiffre qui défile jusqu'à sa valeur quand il entre à l'écran.
// Garde le texte autour du nombre (« −80% », « ~10 min », « +10 ») et son séparateur décimal.
// Sans animation (prefers-reduced-motion) ou sans nombre : affiche la valeur telle quelle.
const NUMBER = /(\d+(?:[.,]\d+)?)/;

export default function CountUp({ value, duration = 1100 }) {
  const ref = useRef(null);
  const text = String(value);

  useEffect(() => {
    const el = ref.current;
    const match = text.match(NUMBER);
    if (!el || !match) return undefined;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined;
    const raw = match[1];
    const sep = raw.includes(',') ? ',' : '.';
    const decimals = raw.includes(sep) ? raw.split(sep)[1].length : 0;
    const target = parseFloat(raw.replace(',', '.'));
    const before = text.slice(0, match.index);
    const after = text.slice(match.index + raw.length);
    const format = n => before + n.toFixed(decimals).replace('.', sep) + after;
    let frame = 0;
    let started = false;
    el.textContent = format(0);
    const run = () => {
      const t0 = performance.now();
      const tick = now => {
        const p = Math.min(1, (now - t0) / duration);
        const eased = 1 - Math.pow(1 - p, 3);
        el.textContent = format(target * eased);
        if (p < 1) frame = requestAnimationFrame(tick);
      };
      frame = requestAnimationFrame(tick);
    };
    const io = new IntersectionObserver(entries => {
      if (!started && entries.some(e => e.isIntersecting)) {
        started = true;
        run();
        io.disconnect();
      }
    }, { threshold: 0.4 });
    io.observe(el);
    return () => { io.disconnect(); cancelAnimationFrame(frame); el.textContent = text; };
  }, [text, duration]);

  return <span ref={ref} className="d-countup">{text}</span>;
}
