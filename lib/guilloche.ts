/**
 * Guilloché line-work, computed rather than drawn: the same curves a geometric lathe cuts into a
 * banknote plate. Every function is pure, so the paths render on the server and match on the client.
 */

const round = (value: number) => Math.round(value * 100) / 100;

function toPath(points: Array<[number, number]>, close = true) {
  const [first, ...rest] = points;
  if (!first) return '';
  return `M${round(first[0])} ${round(first[1])}${rest.map(([x, y]) => `L${round(x)} ${round(y)}`).join('')}${close ? 'Z' : ''}`;
}

/**
 * A rosette: `lines` closed curves r(θ) = radius + amplitude·sin(lobes·θ + phase), each phase
 * shifted so the waves weave. `inner` adds a second, counter-phased ring for the woven core.
 */
export function rosette({
  radius,
  amplitude,
  lobes,
  lines,
  cx = 0,
  cy = 0,
  steps = 360,
  twist = 1,
}: {
  radius: number;
  amplitude: number;
  lobes: number;
  lines: number;
  cx?: number;
  cy?: number;
  steps?: number;
  twist?: number;
}): string[] {
  return Array.from({ length: lines }, (_, line) => {
    const phase = (line / lines) * Math.PI * 2 * twist;
    const points: Array<[number, number]> = [];
    for (let step = 0; step < steps; step += 1) {
      const theta = (step / steps) * Math.PI * 2;
      const r = radius + amplitude * Math.sin(lobes * theta + phase);
      points.push([cx + r * Math.cos(theta), cy + r * Math.sin(theta)]);
    }
    return toPath(points);
  });
}

/**
 * An epitrochoid (a spirograph): the classic interlaced flower at the centre of a note.
 * R and r are whole numbers. The curve closes after r/gcd(R, r) turns and draws (R+r)/gcd loops;
 * sampling scales with the loop count so every loop stays smooth instead of faceting.
 */
export function epitrochoid({
  R,
  r,
  d,
  cx = 0,
  cy = 0,
  samplesPerLoop = 72,
}: {
  R: number;
  r: number;
  d: number;
  cx?: number;
  cy?: number;
  samplesPerLoop?: number;
}): string {
  const divisor = gcd(Math.round(R), Math.round(r));
  const turns = Math.round(r) / divisor;
  const steps = epitrochoidLoops(R, r) * samplesPerLoop;
  const points: Array<[number, number]> = [];
  for (let step = 0; step < steps; step += 1) {
    const t = (step / steps) * Math.PI * 2 * turns;
    points.push([
      cx + (R + r) * Math.cos(t) - d * Math.cos(((R + r) / r) * t),
      cy + (R + r) * Math.sin(t) - d * Math.sin(((R + r) / r) * t),
    ]);
  }
  return toPath(points);
}

/**
 * A horizontal ribbon: `lines` sine waves across `width`, phase-shifted so they braid, the band
 * that runs along a note's edge. Built for one `period` and tiled by the caller for motion.
 */
export function ribbon({
  width,
  height,
  lines,
  period,
  steps = 240,
}: {
  width: number;
  height: number;
  lines: number;
  period: number;
  steps?: number;
}): string[] {
  const middle = height / 2;
  const amplitude = height / 2 - 1;
  return Array.from({ length: lines }, (_, line) => {
    const phase = (line / lines) * Math.PI * 2;
    const points: Array<[number, number]> = [];
    for (let step = 0; step <= steps; step += 1) {
      const x = (step / steps) * width;
      const y =
        middle +
        amplitude *
          Math.sin((x / period) * Math.PI * 2 + phase) *
          Math.cos((x / (period * 3)) * Math.PI * 2 + phase / 2);
      points.push([x, y]);
    }
    return toPath(points, false);
  });
}

/** The fine wave field of security paper, one tile wide. */
export function paperField({
  width,
  height,
  gap,
  amplitude,
}: {
  width: number;
  height: number;
  gap: number;
  amplitude: number;
}) {
  const rows = Math.ceil(height / gap);
  return Array.from({ length: rows }, (_, row) => {
    const y0 = row * gap;
    const points: Array<[number, number]> = [];
    for (let step = 0; step <= 60; step += 1) {
      const x = (step / 60) * width;
      points.push([x, y0 + amplitude * Math.sin((x / width) * Math.PI * 2 + row * 0.35)]);
    }
    return toPath(points, false);
  });
}

/** How many loops an epitrochoid draws, so a second pass can sit exactly between them. */
export function epitrochoidLoops(R: number, r: number) {
  return (Math.round(R) + Math.round(r)) / gcd(Math.round(R), Math.round(r));
}

function gcd(a: number, b: number): number {
  return b === 0 ? a : gcd(b, a % b);
}
