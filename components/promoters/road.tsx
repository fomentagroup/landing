'use client';

import { useEffect, useRef, type ReactNode } from 'react';

/**
 * The road that joins the three steps. Its lane dashes advance with the scroll through `--drawn`
 * (0 to 1). Without script, and with reduced motion, the stylesheet's default shows it complete.
 */
export function Road({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const road = ref.current;
    if (!road) return;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
    let raf: number | null = null;
    let visible = false;
    let drawn = -1;

    function draw() {
      raf = null;
      let next = 1;
      if (!reduce.matches) {
        const rect = road!.getBoundingClientRect();
        // The lane's tip follows a line at 70% of the screen, whether the road is tall or wide.
        const travel = Math.max(rect.height, window.innerHeight * 0.5);
        next = Math.min(1, Math.max(0, (window.innerHeight * 0.7 - rect.top) / travel));
      }
      if (Math.abs(next - drawn) < 0.002 && next !== 0 && next !== 1) return;
      if (next === drawn) return;
      drawn = next;
      road!.style.setProperty('--drawn', next.toFixed(3));
    }
    function queue() {
      if (visible && raf === null) raf = requestAnimationFrame(draw);
    }
    const io = new IntersectionObserver(([entry]) => {
      visible = entry?.isIntersecting ?? false;
      queue();
    });
    io.observe(road);
    draw();
    window.addEventListener('scroll', queue, { passive: true });
    window.addEventListener('resize', queue, { passive: true });
    reduce.addEventListener('change', draw);
    return () => {
      io.disconnect();
      window.removeEventListener('scroll', queue);
      window.removeEventListener('resize', queue);
      reduce.removeEventListener('change', draw);
      if (raf !== null) cancelAnimationFrame(raf);
    };
  }, []);
  return (
    <div ref={ref} className="pr-road">
      <span className="pr-road-lane" aria-hidden="true" />
      {children}
    </div>
  );
}
