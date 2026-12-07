'use client';

import { useEffect } from 'react';

/**
 * Entrances for /landing2. Marks the page as scripted, then reveals every `[data-in]` element and
 * every `.l2-shutter` once as it enters the viewport. Without script nothing is ever hidden.
 */
export function Motion({ root }: { root: string }) {
  useEffect(() => {
    const page = document.querySelector<HTMLElement>(root);
    if (!page) return;
    const targets = page.querySelectorAll<HTMLElement>('[data-in], .l2-shutter');
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          entry.target.classList.add('is-in');
          observer.unobserve(entry.target);
        }
      },
      { rootMargin: '0px 0px -10% 0px' },
    );
    page.classList.add('js');
    targets.forEach((target) => observer.observe(target));
    return () => observer.disconnect();
  }, [root]);
  return null;
}
