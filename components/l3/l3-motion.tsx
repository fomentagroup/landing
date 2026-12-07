'use client';

import { useEffect } from 'react';

/**
 * Everything that moves below the /landing3 hero: entrances (`[data-in]` gets `.is-in` once),
 * the self-drawing line through the three steps (scroll-driven, reversible, delta-gated), the
 * background environment (live only once the hero has scrolled away) and the hidden-tab pause.
 * Reduced motion is honoured live: flipping it on pins every line and entrance to its end state.
 */
export function L3Motion() {
  useEffect(() => {
    const root = document.querySelector<HTMLElement>('.l3');
    if (!root) return;
    root.classList.add('js');

    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');

    // Entrances.
    const targets = root.querySelectorAll<HTMLElement>('[data-in]');
    const entrances = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          entry.target.classList.add('is-in');
          entrances.unobserve(entry.target);
        }
      },
      { rootMargin: '0px 0px -12% 0px' },
    );
    targets.forEach((target) => entrances.observe(target));

    // The line through the steps draws as the section crosses the viewport.
    const track = root.querySelector<HTMLElement>('[data-track]');
    const path = track?.querySelector<SVGPathElement>('path');
    let drawn = -1;
    let raf: number | null = null;
    let trackOn = false;
    function drawLine() {
      raf = null;
      if (!track || !path) return;
      let progress = 1;
      if (!reduce.matches) {
        const rect = track.getBoundingClientRect();
        const vh = window.innerHeight;
        progress = Math.min(1, Math.max(0, (vh * 0.92 - rect.top) / (vh * 0.62)));
      }
      if (
        Math.abs(progress - drawn) > 0.004 ||
        ((progress === 0 || progress === 1) && progress !== drawn)
      ) {
        drawn = progress;
        path.style.strokeDashoffset = (1 - progress).toFixed(4);
        track.style.setProperty('--drawn', progress.toFixed(3));
      }
    }
    function onScroll() {
      if (trackOn && raf === null) raf = requestAnimationFrame(drawLine);
    }
    const trackIo = new IntersectionObserver(([entry]) => {
      trackOn = entry?.isIntersecting ?? false;
      if (trackOn) onScroll();
    });
    if (track) trackIo.observe(track);
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });

    // The fixed environment only runs once the visitor is past the hero.
    const env = root.querySelector<HTMLElement>('.l3-env');
    const heroes = root.querySelectorAll<HTMLElement>('.l3-hero, .l3-static');
    const visible = new Set<Element>();
    const envIo = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting && entry.boundingClientRect.height > 0) visible.add(entry.target);
        else visible.delete(entry.target);
      }
      env?.classList.toggle('is-live', visible.size === 0);
    });
    heroes.forEach((hero) => envIo.observe(hero));

    // Each section's living element only runs while the section is on screen.
    const sections = root.querySelectorAll<HTMLElement>('.l3-section, .l3-close');
    const liveIo = new IntersectionObserver((entries) => {
      for (const entry of entries) entry.target.classList.toggle('is-live', entry.isIntersecting);
    });
    sections.forEach((section) => liveIo.observe(section));

    // One body-level switch pauses every loop on a hidden tab.
    function onVisibility() {
      root!.classList.toggle('l3-paused', document.hidden);
    }
    document.addEventListener('visibilitychange', onVisibility);

    function onReduce() {
      if (reduce.matches) targets.forEach((target) => target.classList.add('is-in'));
      drawn = -1;
      drawLine();
    }
    reduce.addEventListener('change', onReduce);
    if (reduce.matches) onReduce();

    return () => {
      entrances.disconnect();
      trackIo.disconnect();
      envIo.disconnect();
      liveIo.disconnect();
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      document.removeEventListener('visibilitychange', onVisibility);
      reduce.removeEventListener('change', onReduce);
      if (raf !== null) cancelAnimationFrame(raf);
    };
  }, []);
  return null;
}
