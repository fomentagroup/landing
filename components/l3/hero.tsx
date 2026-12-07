'use client';

import { useTranslations } from 'next-intl';
import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { QrCard, ScanPhone, useScan } from './counter-scan';

/**
 * The /landing3 hero: one 6-second descent from the café's ceiling to its counter, scrubbed by
 * scroll. Plain browser code inside one effect: the video arrives as a Blob (hosts without Range
 * support still seek), the shown time eases toward the scroll target in a rAF loop that rests,
 * seeks never overlap, and every DOM write is delta-gated. Five media queries hand phones, portrait
 * tablets and reduced motion a composed still hero instead; they are re-checked live.
 */

/** Must match the media query list in landing3.css character for character. */
const GATES = [
  '(max-width: 720px)',
  '(orientation: portrait) and (max-width: 1024px)',
  '(orientation: portrait) and (pointer: coarse)',
  '(orientation: landscape) and (pointer: coarse) and (max-height: 560px)',
  '(prefers-reduced-motion: reduce)',
];
const VIDEO_URL = '/landing3/hero-scrub.mp4';
const VIDEO_BYTES = 5661831; // fallback when Content-Length is missing
const POSTER_URL = '/landing3/hero-poster.webp';
/** The resting frame, fetched only if the video fails, so the QR still lands on the counter. */
const ENDING_URL = '/landing3/hero-ending.webp';
/** Scroll progress at which the footage reaches its last (resting) frame and holds it. */
const REST_AT = 0.8;
/** Band 4 opens the counter: from here the QR can be tapped. */
const SETTLED_AT = 0.84;
const RING = 126;

type Band = {
  el: HTMLElement;
  a: number;
  b: number;
  ramp: number | null;
  first: boolean;
  last: boolean;
  op: number;
  k: number;
  hidden: boolean | null;
};

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));
const smoothstep = (p: number, e0: number, e1: number) => {
  const t = clamp((p - e0) / (e1 - e0), 0, 1);
  return t * t * (3 - 2 * t);
};
const easeOut = (t: number) => 1 - (1 - t) ** 3;

export function Landing3Hero() {
  const t = useTranslations('landing3.hero');
  const heroRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const posterRef = useRef<HTMLDivElement>(null);
  const posterEndRef = useRef<HTMLDivElement>(null);
  const ringRef = useRef<SVGCircleElement>(null);
  const [settled, setSettled] = useState(false);
  const scan = useScan();
  const resetScan = scan.reset;

  // Leaving the counter (scrolling back up) puts the phone away.
  useEffect(() => {
    if (!settled) resetScan();
  }, [settled, resetScan]);

  useEffect(() => {
    const hero = heroRef.current;
    const stage = stageRef.current;
    const video = videoRef.current;
    const poster = posterRef.current;
    const posterEnd = posterEndRef.current;
    const ring = ringRef.current;
    if (!hero || !stage || !video || !poster || !posterEnd || !ring) return;

    const bands: Band[] = [...stage.querySelectorAll<HTMLElement>('.l3-band')].map(
      (el, index, all) => ({
        el,
        a: Number(el.dataset.a),
        b: Number(el.dataset.b),
        ramp: el.dataset.ramp ? Number(el.dataset.ramp) : null,
        first: index === 0,
        last: index === all.length - 1,
        op: -1,
        k: -1,
        hidden: null,
      }),
    );

    let disposed = false;
    let scrubOn = false;
    let inited = false;
    let ready = false;
    let objectUrl: string | null = null;
    const controller = new AbortController();
    const timeouts: number[] = [];

    let target = 0;
    let shown = 0;
    let rafId: number | null = null;
    let lastTick = 0;
    let loadStart = 0;
    let loadK = 0;
    let heroOnScreen = true;
    let settledNow: boolean | null = null;
    let cueOn: boolean | null = null;
    let failed = false;
    let lateK = -1;

    // --- seeks: one in flight, coalesced to the newest target, never deadlocked ------------------
    let seekBusy = false;
    let pendingTime: number | null = null;
    function requestSeek(time: number) {
      if (!ready || !video!.duration) return;
      if (seekBusy) {
        pendingTime = time;
        return;
      }
      if (Math.abs(video!.currentTime - time) < 0.002) return;
      seekBusy = true;
      video!.currentTime = time;
    }
    function onSeeked() {
      seekBusy = false;
      if (pendingTime !== null) {
        const next = pendingTime;
        pendingTime = null;
        requestSeek(next);
      }
    }
    function onVideoError() {
      seekBusy = false;
      pendingTime = null;
      if (!ready) failVideo();
    }
    video.addEventListener('seeked', onSeeked);
    video.addEventListener('error', onVideoError);

    const videoTime = (p: number) => Math.min(1, p / REST_AT) * Math.max(0, video.duration - 0.04);

    function heroProgress() {
      const range = hero!.offsetHeight - window.innerHeight;
      if (range <= 0) return 0;
      return clamp(-hero!.getBoundingClientRect().top / range, 0, 1);
    }

    // --- captions: opacity and assembly (--k) per band, written only when they change ------------
    function updateCaptions(p: number) {
      for (const band of bands) {
        const { a, b } = band;
        const f = Math.min(0.02, (b - a) / 3);
        const op = band.first
          ? 1 - smoothstep(p, b - f, b)
          : band.last
            ? smoothstep(p, a, a + f)
            : smoothstep(p, a, a + f) * (1 - smoothstep(p, b - f, b));
        const ramp = band.ramp ?? Math.min(0.025, (b - a) * 0.35);
        let k = clamp((p - a) / ramp, 0, 1);
        if (band.first) k = Math.max(k, easeOut(loadK));
        if (Math.abs(op - band.op) > 0.004 || ((op === 0 || op === 1) && op !== band.op)) {
          band.el.style.opacity = op.toFixed(3);
          band.op = op;
        }
        if (Math.abs(k - band.k) > 0.008 || ((k === 0 || k === 1) && k !== band.k)) {
          band.el.style.setProperty('--k', k.toFixed(3));
          band.k = k;
          if (band.last) stage!.style.setProperty('--settle', k.toFixed(3));
        }
        const hidden = op < 0.01;
        if (hidden !== band.hidden) {
          band.el.style.visibility = hidden ? 'hidden' : 'visible';
          band.hidden = hidden;
        }
      }
      const isSettled = p >= SETTLED_AT;
      if (isSettled !== settledNow) {
        settledNow = isSettled;
        stage!.classList.toggle('is-settled', isSettled);
        setSettled(isSettled);
      }
      const cue = p < 0.02;
      if (cue !== cueOn) {
        cueOn = cue;
        stage!.classList.toggle('cue-off', !cue);
      }
      // Without the video, two stills carry the journey: the ceiling, then the counter.
      if (failed) {
        const late = smoothstep(p, 0.5, 0.58);
        if (Math.abs(late - lateK) > 0.01 || ((late === 0 || late === 1) && late !== lateK)) {
          lateK = late;
          stage!.style.setProperty('--late', late.toFixed(3));
        }
      }
    }

    // --- the drive: ease the shown progress toward the scroll target, then rest -------------------
    function tick(now: number) {
      const dt = Math.min(100, now - (lastTick || now));
      lastTick = now;
      shown += (target - shown) * (1 - Math.pow(1 - 0.16, dt / 16.667));
      const loading = loadK < 1;
      if (loading) loadK = Math.min(1, (now - loadStart) / 1100);
      const converged = Math.abs(target - shown) < 0.0005;
      if (converged) shown = target;
      requestSeek(videoTime(shown));
      updateCaptions(shown);
      if (converged && !loading) {
        rafId = null;
        lastTick = 0;
      } else {
        rafId = requestAnimationFrame(tick);
      }
    }
    function kick() {
      if (rafId === null && heroOnScreen && scrubOn) rafId = requestAnimationFrame(tick);
    }
    function onScroll() {
      target = heroProgress();
      kick();
    }

    const io = new IntersectionObserver(([entry]) => {
      heroOnScreen = entry?.isIntersecting ?? true;
      if (heroOnScreen) onScroll();
    });
    io.observe(hero);

    // --- loading: poster first, then the Blob streams in behind an honest ring -------------------
    function failVideo() {
      if (failed) return;
      failed = true;
      posterEnd!.style.backgroundImage = `url('${ENDING_URL}')`;
      stage!.classList.add('video-failed');
      lateK = -1;
      updateCaptions(shown);
    }
    let started = false;
    function startBlobFetch() {
      if (started || disposed) return;
      started = true;
      loadHeroBlob().catch(() => {
        if (!disposed) failVideo();
      });
    }
    async function loadHeroBlob() {
      let watchdog = window.setTimeout(() => controller.abort(), 20000);
      const response = await fetch(VIDEO_URL, {
        signal: controller.signal,
        priority: 'low',
      } as RequestInit);
      if (!response.ok || !response.body) throw new Error(`video HTTP ${response.status}`);
      const total = Number(response.headers.get('Content-Length')) || VIDEO_BYTES;
      const reader = response.body.getReader();
      const chunks: Uint8Array[] = [];
      let got = 0;
      let lastRing = 0;
      for (;;) {
        const { done, value } = await reader.read();
        if (done) break;
        window.clearTimeout(watchdog);
        watchdog = window.setTimeout(() => controller.abort(), 20000);
        chunks.push(value);
        got += value.length;
        const frac = Math.min(1, got / total);
        const now = performance.now();
        if (now - lastRing > 100 || frac === 1) {
          lastRing = now;
          ring!.style.strokeDashoffset = String(Math.round(RING * (1 - frac)));
        }
      }
      window.clearTimeout(watchdog);
      if (disposed) return;
      ring!.style.strokeDashoffset = '0';
      objectUrl = URL.createObjectURL(new Blob(chunks as BlobPart[], { type: 'video/mp4' }));
      video!.src = objectUrl;
      video!.load();
      video!.addEventListener(
        'canplay',
        () => {
          if (disposed) return;
          ready = true;
          video!.currentTime = videoTime(shown);
          stage!.classList.add('video-ready');
        },
        { once: true },
      );
    }

    function initHeroOnce() {
      if (inited) return;
      inited = true;
      poster!.style.backgroundImage = `url('${POSTER_URL}')`;
      const img = new Image();
      img.onload = startBlobFetch;
      img.onerror = startBlobFetch;
      img.src = POSTER_URL;
      timeouts.push(window.setTimeout(startBlobFetch, 4000)); // a hung poster never blocks the video
    }

    // --- the five gates, decided live ---------------------------------------------------------
    function enableScrub() {
      if (scrubOn) return;
      scrubOn = true;
      initHeroOnce();
      if (!loadStart) loadStart = performance.now();
      window.addEventListener('scroll', onScroll, { passive: true });
      window.addEventListener('resize', onScroll, { passive: true });
      for (const band of bands) {
        band.op = -1;
        band.k = -1;
        band.hidden = null;
      }
      settledNow = null; // force the settled class and state to be rewritten
      cueOn = null;
      target = heroProgress();
      shown = target;
      updateCaptions(shown);
      onScroll();
    }
    function disableScrub() {
      if (!scrubOn) return;
      scrubOn = false;
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      if (rafId !== null) {
        cancelAnimationFrame(rafId);
        rafId = null;
        lastTick = 0;
      }
    }
    const mqls = GATES.map((query) => window.matchMedia(query));
    function applyHeroMode() {
      if (mqls.some((mql) => mql.matches)) disableScrub();
      else enableScrub();
    }
    mqls.forEach((mql) => mql.addEventListener('change', applyHeroMode));
    applyHeroMode();

    return () => {
      disposed = true;
      disableScrub();
      mqls.forEach((mql) => mql.removeEventListener('change', applyHeroMode));
      io.disconnect();
      controller.abort();
      timeouts.forEach((id) => window.clearTimeout(id));
      video.removeEventListener('seeked', onSeeked);
      video.removeEventListener('error', onVideoError);
      if (objectUrl) {
        video.removeAttribute('src');
        video.load();
        URL.revokeObjectURL(objectUrl);
      }
    };
  }, []);

  return (
    <section ref={heroRef} className="l3-hero" aria-labelledby="l3-title">
      <div ref={stageRef} className="l3-stage">
        <div className="l3-frame">
          <div ref={posterRef} className="l3-poster" aria-hidden="true" />
          <div ref={posterEndRef} className="l3-poster l3-poster--end" aria-hidden="true" />
          <video
            ref={videoRef}
            className="l3-video"
            muted
            playsInline
            preload="none"
            aria-hidden="true"
            tabIndex={-1}
          />
          <QrCard scan={scan} armed={settled} />
        </div>
        <div className="l3-scrim" aria-hidden="true" />

        <div className="l3-band l3-band--1 l3-drift" data-a="0" data-b="0.22">
          <p className="l3-kicker">{t('kicker')}</p>
          <h1 id="l3-title" className="l3-band-title">
            <Split text={t('b1Title')} seed={11} />
          </h1>
          <p className="l3-band-body">{t('b1Body')}</p>
        </div>

        <div className="l3-band l3-band--2" data-a="0.28" data-b="0.5">
          <h2 className="l3-band-title l3-blur">
            <span className="l3-blur-soft" aria-hidden="true">
              {t('b2Title')}
            </span>
            <span className="l3-blur-sharp">{t('b2Title')}</span>
          </h2>
          <p className="l3-band-body">{t('b2Body')}</p>
        </div>

        <div className="l3-band l3-band--3 l3-depth" data-a="0.56" data-b="0.76">
          <h2 className="l3-band-title">
            <Split text={t('b3Title')} seed={23} />
          </h2>
          <p className="l3-band-body">{t('b3Body')}</p>
        </div>

        <div className="l3-band l3-band--4 l3-rise" data-a="0.82" data-b="1" data-ramp="0.05">
          <p className="l3-kicker">{t('b4Kicker')}</p>
          <h2 className="l3-band-title">
            <Split text={t('b4Title')} seed={37} />
          </h2>
          <p className="l3-band-body l3-ks">{t('b4Body')}</p>
          <div className="l3-band-cta l3-kb">
            <a href="#reservar" className="l3-btn">
              {t('cta')}
            </a>
            <a href="#como-funciona" className="l3-btn l3-btn--ghost">
              {t('secondary')}
            </a>
          </div>
        </div>

        <ScanPhone scan={scan} placement="stage" />

        <div className="l3-loader" aria-hidden="true">
          <svg className="l3-ring" viewBox="0 0 48 48">
            <circle className="l3-ring-track" cx="24" cy="24" r="20" />
            <circle
              ref={ringRef}
              className="l3-ring-fill"
              cx="24"
              cy="24"
              r="20"
              strokeDasharray={RING}
              strokeDashoffset={RING}
            />
          </svg>
          <span className="l3-cue">
            {t('cue')}
            <svg viewBox="0 0 16 16">
              <path d="M3 6l5 5 5-5" />
            </svg>
          </span>
        </div>
      </div>
    </section>
  );
}

/** The composed still hero: phones, portrait tablets, short landscape phones, reduced motion. */
export function Landing3Static() {
  const t = useTranslations('landing3.hero');
  const scan = useScan();
  return (
    <section className="l3-static" aria-labelledby="l3-static-title">
      <div className="l3-static-copy">
        <p className="l3-kicker">{t('kicker')}</p>
        <h1 id="l3-static-title" className="l3-static-title">
          {t('b1Title')}
        </h1>
        <p className="l3-static-body">{t('staticBody')}</p>
      </div>
      <div className="l3-static-frame">
        <div className="l3-static-inner">
          <img
            src="/landing3/hero-ending-1200.webp"
            alt=""
            loading="lazy"
            decoding="async"
            width={1200}
            height={667}
          />
          <QrCard scan={scan} armed />
        </div>
      </div>
      <ScanPhone scan={scan} placement="static" />
      <div className="l3-static-cta">
        <a href="#reservar" className="l3-btn">
          {t('cta')}
        </a>
      </div>
    </section>
  );
}

/** Splits a headline into word spans with seeded thresholds, identical on server and client. */
function Split({ text, seed }: { text: string; seed: number }) {
  let s = seed >>> 0;
  const rnd = () => (s = (s * 1664525 + 1013904223) >>> 0) / 4294967296;
  const words = text.split(' ');
  return (
    <>
      <span className="l3-sr">{text}</span>
      <span className="l3-split" aria-hidden="true">
        {words.map((word, index) => {
          const th = (index / Math.max(1, words.length)) * 0.5 + rnd() * 0.06;
          return (
            <span key={index}>
              <span className="w" style={{ '--th': th.toFixed(3) } as CSSProperties}>
                {word}
              </span>
              {index < words.length - 1 ? ' ' : null}
            </span>
          );
        })}
      </span>
    </>
  );
}
