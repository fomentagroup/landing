import type { CSSProperties } from 'react';
import { epitrochoid, epitrochoidLoops, ribbon, rosette } from '../lib/guilloche';

/** The Fomenta mark: a Stamp and the impression it leaves beside it. */
export function Mark({ className, label = 'Fomenta' }: { className?: string; label?: string }) {
  return (
    <span className={`inline-flex items-center gap-2 ${className ?? ''}`}>
      <svg viewBox="0 0 28 20" className="h-5 w-auto" aria-hidden="true">
        <circle cx="9" cy="10" r="8" fill="currentColor" />
        <circle cx="19" cy="10" r="7" fill="none" stroke="currentColor" strokeWidth="2" />
      </svg>
      <span className="text-[17px] font-semibold tracking-[-0.01em]">{label}</span>
    </span>
  );
}

/** A guilloché rosette, the security seal of the note and the shape of every Stamp. */
export function Rosette({
  size = 120,
  lobes = 12,
  lines = 9,
  className,
  strokeWidth = 0.6,
  core = true,
}: {
  size?: number;
  lobes?: number;
  lines?: number;
  className?: string;
  strokeWidth?: number;
  core?: boolean;
}) {
  const r = 50;
  const outer = rosette({ radius: r * 0.78, amplitude: r * 0.16, lobes, lines });
  const inner = rosette({
    radius: r * 0.42,
    amplitude: r * 0.1,
    lobes: Math.round(lobes / 2),
    lines: Math.max(4, lines - 3),
    twist: -1,
  });
  return (
    <svg
      viewBox="-50 -50 100 100"
      width={size}
      height={size}
      className={className}
      aria-hidden="true"
    >
      <g fill="none" stroke="currentColor" strokeWidth={strokeWidth}>
        {outer.map((d, i) => (
          <path key={`o${i}`} d={d} pathLength={1} />
        ))}
        {inner.map((d, i) => (
          <path key={`i${i}`} d={d} pathLength={1} />
        ))}
        <circle r={r * 0.97} strokeWidth={strokeWidth * 1.4} />
        <circle r={r * 0.92} strokeWidth={strokeWidth * 0.8} />
      </g>
      {core ? <circle className="stamp-core" r={r * 0.2} fill="currentColor" /> : null}
    </svg>
  );
}

/** The interlaced flower behind the denomination. */
export function Spirograph({ className, size = 320 }: { className?: string; size?: number }) {
  // Two passes of the same wheel, the second shallower and turned half a loop, so they weave evenly.
  const outer = epitrochoid({ R: 60, r: 21, d: 34 });
  const inner = epitrochoid({ R: 60, r: 21, d: 24 });
  const halfLoop = 180 / epitrochoidLoops(60, 21);
  return (
    <svg
      viewBox="-120 -120 240 240"
      width={size}
      height={size}
      className={className}
      aria-hidden="true"
    >
      <g fill="none" stroke="currentColor">
        <path d={outer} strokeWidth={0.45} />
        <path d={inner} strokeWidth={0.35} transform={`rotate(${halfLoop})`} />
      </g>
    </svg>
  );
}

/**
 * A braided band of sine waves. The track holds enough copies to cover the widest screen (2560px)
 * plus one, and drifts exactly one copy per loop, so the visible band never runs out of line.
 */
export function Ribbon({
  className,
  height = 22,
  lines = 7,
  drift = true,
}: {
  className?: string;
  height?: number;
  lines?: number;
  drift?: boolean;
}) {
  const width = 720; // a whole number of wave periods, so each copy meets the next without a seam
  const copies = Math.ceil(2560 / width) + 1;
  const track = width * copies;
  const paths = ribbon({ width, height, lines, period: 60 });
  const tile = (key: string, x: number) => (
    <g key={key} transform={`translate(${x} 0)`}>
      {paths.map((d, i) => (
        <path key={i} d={d} />
      ))}
    </g>
  );
  return (
    <div className={`overflow-hidden ${className ?? ''}`} aria-hidden="true" style={{ height }}>
      <svg
        viewBox={`0 0 ${track} ${height}`}
        height={height}
        width={track}
        preserveAspectRatio="none"
        className={drift ? 'ribbon-track block' : 'block'}
        style={{ width: `${track}px`, maxWidth: 'none', '--tile': `${width}px` } as CSSProperties}
      >
        <g fill="none" stroke="currentColor" strokeWidth={0.55}>
          {Array.from({ length: copies }, (_, i) => tile(`t${i}`, i * width))}
        </g>
      </svg>
    </div>
  );
}

/** A row of microprint, repeated to fill its line. */
export function Microline({ text, className }: { text: string; className?: string }) {
  return (
    <div className={`microtext ${className ?? ''}`} aria-hidden="true">
      {text.repeat(40)}
    </div>
  );
}

/** An engraved plate printed in the element's own colour (see `.engraving`). */
export function Engraving({
  plate,
  alt,
  ratio,
  className,
  style,
}: {
  plate: string;
  alt: string;
  ratio: string;
  className?: string;
  style?: CSSProperties;
}) {
  return (
    <div
      role="img"
      aria-label={alt}
      className={`engraving ${className ?? ''}`}
      style={{ '--plate': `url(${plate})`, aspectRatio: ratio, ...style } as CSSProperties}
    />
  );
}

/** The four corner ornaments of a note's frame. */
export function FrameCorners({ className }: { className?: string }) {
  const corner = (rotate: number, position: string) => (
    <svg
      key={position}
      viewBox="0 0 40 40"
      className={`absolute size-7 sm:size-9 ${position}`}
      style={{ transform: `rotate(${rotate}deg)` }}
      aria-hidden="true"
    >
      <g fill="none" stroke="currentColor" strokeWidth={0.9}>
        <path d="M2 38 V8 a6 6 0 0 1 6 -6 H38" />
        <path d="M7 38 V12 a5 5 0 0 1 5 -5 H38" strokeWidth={0.5} />
        <circle cx="12" cy="12" r="3.2" />
        <circle cx="12" cy="12" r="1" fill="currentColor" />
      </g>
    </svg>
  );
  return (
    <div className={`pointer-events-none absolute inset-0 ${className ?? ''}`}>
      {corner(0, 'left-1.5 top-1.5')}
      {corner(90, 'right-1.5 top-1.5')}
      {corner(270, 'bottom-1.5 left-1.5')}
      {corner(180, 'bottom-1.5 right-1.5')}
    </div>
  );
}
