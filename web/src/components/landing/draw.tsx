import type { ReactNode } from 'react';
import {
  inkStroke,
  overlapLoop,
  seeded,
  smoothClosedPath,
  wobblyCircle,
  type Point,
} from '@/components/doodles/ink';
import { heartPoints } from '@/components/doodles/parts';
import { INK } from '@/components/doodles/shared';

/*
 * The pen and paint for the landing scenes. Same brush-pen hand as the other doodles, with
 * the small accidents of something drawn and colored by hand: edges bow a little, the
 * paint never quite meets the line, and shade is laid in with a few quick hatch strokes.
 *
 * Every wobble is seeded from the shape's own points, so a drawing never changes between
 * renders.
 */

export const C = {
  ink: INK,
  pink: 'var(--color-brand-pink)',
  yellow: 'var(--color-brand-yellow)',
  blue: 'var(--color-brand-blue)',
  green: 'var(--color-brand-green)',
  darkGreen: '#17a35a',
  stem: '#128a48',
  red: '#e8433f',
  orange: '#ff8a3d',
  brown: '#a86b43',
  paper: '#fffdf7',
  cream: '#fff0c2',
  blush: '#ffb3d9',
  lilac: '#c084fc',
  white: '#ffffff',
  /** Lines drawn straight onto the sky: ink by day, cream by night. */
  sky: 'var(--ls-line)',
  /** Window panes: pale by day, lit by night. */
  window: 'var(--ls-window)',
} as const;

export type Pts = readonly Point[];

const seedOf = (points: Pts) => {
  let h = 2166136261;
  for (const [x, y] of points) {
    h = Math.imul(h ^ Math.round(x * 10), 16777619);
    h = Math.imul(h ^ Math.round(y * 10), 16777619);
  }
  return h >>> 0;
};

interface PaintProps {
  p: Pts;
  f: string;
  /** Line width. */
  w?: number;
}

/** A painted shape with an inked outline, the paint sitting slightly off the line. */
export const Shape = ({ p, f, w = 2.6 }: PaintProps) => {
  const seed = seedOf(p);
  const rand = seeded(seed);
  const slip = 0.35 + rand() * 0.45;
  const paint = p.map(
    ([x, y]) => [x + slip + (rand() - 0.5) * 0.5, y + slip * 0.7 + (rand() - 0.5) * 0.5] as const
  );
  return (
    <>
      <path d={smoothClosedPath(paint)} fill={f} />
      <path
        d={inkStroke(overlapLoop(p, 2), {
          width: w,
          taperStart: 0.03,
          taperEnd: 0.06,
          pressure: 0.24,
          seed,
          detail: 6,
        })}
        fill={INK}
      />
    </>
  );
};

/** A polygon drawn freehand: soft corners, and sides that bow instead of running true. */
function freehand(points: Pts, r: number): Point[] {
  const rand = seeded(seedOf(points));
  const n = points.length;
  return points.flatMap((a, i) => {
    const b = points[(i + 1) % n];
    const dx = b[0] - a[0];
    const dy = b[1] - a[1];
    const len = Math.hypot(dx, dy) || 1;
    const inset = Math.min(r, len / 3);
    const steps = Math.max(1, Math.round((len - 2 * inset) / 13));
    const bow = (rand() - 0.5) * Math.min(1.6, len * 0.03);
    return Array.from({ length: steps + 1 }, (_, k) => {
      const t = (inset + ((len - 2 * inset) * k) / steps) / len;
      const off = bow * Math.sin(t * Math.PI) + (k > 0 && k < steps ? (rand() - 0.5) * 0.7 : 0);
      return [a[0] + dx * t - (dy / len) * off, a[1] + dy * t + (dx / len) * off] as const;
    });
  });
}

export const Poly = ({ p, f, w, r = 2.2 }: PaintProps & { r?: number }) => (
  <Shape p={freehand(p, r)} f={f} w={w} />
);

interface BoxProps {
  x: number;
  y: number;
  w: number;
  h: number;
  f: string;
  /** Line width. */
  pen?: number;
  r?: number;
}
export const Box = ({ x, y, w, h, f, pen, r = 2 }: BoxProps) => (
  <Poly
    p={[
      [x, y + 0.3],
      [x + w, y - 0.3],
      [x + w - 0.4, y + h],
      [x + 0.5, y + h - 0.4],
    ]}
    f={f}
    w={pen}
    r={r}
  />
);

export const Round = ({
  x,
  y,
  r,
  f,
  w = 2.3,
}: {
  x: number;
  y: number;
  r: number;
  f: string;
  w?: number;
}) => (
  <Shape
    p={wobblyCircle(x, y, r, {
      count: Math.max(8, Math.min(14, Math.round(r))),
      wobble: r * 0.045,
      seed: Math.round(Math.abs(x * 7 + y * 13 + r * 31)) + 1,
    })}
    f={f}
    w={w}
  />
);

interface StrokeProps {
  p: Pts;
  w?: number;
  c?: string;
  o?: number;
  /** Fractions of the line over which it swells in and thins out. */
  a?: number;
  z?: number;
}
/** One brush stroke. */
export const Stroke = ({ p, w = 2.2, c = INK, o, a = 0.12, z = 0.25 }: StrokeProps) => (
  <path
    d={inkStroke(p, {
      width: w,
      taperStart: a,
      taperEnd: z,
      pressure: 0.26,
      seed: seedOf(p),
      detail: 7,
    })}
    fill={c}
    opacity={o}
  />
);

/** A thick painted line with ink either side: sleeves, scarves, logs. */
export const Tube = ({ p, w, f }: { p: Pts; w: number; f: string }) => (
  <>
    <Stroke p={p} w={w + 4.6} a={0} z={0} />
    <Stroke p={p} w={w} c={f} a={0} z={0} />
  </>
);

export const Heart = ({
  x = 0,
  y = 0,
  s = 1,
  f = C.pink,
  w = 2,
}: {
  x?: number;
  y?: number;
  s?: number;
  f?: string;
  w?: number;
}) => <Shape p={heartPoints(x, y, s)} f={f} w={w} />;

export const Star = ({
  x = 0,
  y = 0,
  r,
  f = C.yellow,
}: {
  x?: number;
  y?: number;
  r: number;
  f?: string;
}) => (
  <Poly
    p={Array.from({ length: 10 }, (_, i) => {
      const a = -Math.PI / 2 + (i * Math.PI) / 5 + 0.06;
      const q = i % 2 ? r * 0.48 : r * (1 + (i % 4 ? 0.06 : -0.04));
      return [x + q * Math.cos(a), y + q * Math.sin(a)] as const;
    })}
    f={f}
    w={2}
    r={1}
  />
);

export const Dot = ({
  x,
  y,
  r,
  f = INK,
  o,
}: {
  x: number;
  y: number;
  r: number;
  f?: string;
  o?: number;
}) => <circle cx={x} cy={y} r={r} fill={f} opacity={o} />;

/** Quick parallel pencil strokes that shade a side. `dx`/`dy` is the stroke, `gap` the step. */
export const Hatch = ({
  x,
  y,
  n,
  dx = 5,
  dy = -6,
  gx = 0,
  gy = 5,
  o = 0.28,
  c,
  w = 1.5,
}: {
  x: number;
  y: number;
  n: number;
  dx?: number;
  dy?: number;
  gx?: number;
  gy?: number;
  o?: number;
  c?: string;
  w?: number;
}) => {
  const rand = seeded(
    seedOf([
      [x, y],
      [dx, n],
    ])
  );
  return (
    <g opacity={o}>
      {Array.from({ length: n }, (_, i) => {
        const k = 0.7 + rand() * 0.5;
        const sx = x + gx * i + (rand() - 0.5) * 1.4;
        const sy = y + gy * i + (rand() - 0.5) * 1.2;
        return (
          <Stroke
            key={i}
            p={[
              [sx, sy],
              [sx + dx * k * 0.5 + 0.4, sy + dy * k * 0.5],
              [sx + dx * k, sy + dy * k],
            ]}
            w={w}
            c={c}
          />
        );
      })}
    </g>
  );
};

/** A handwriting squiggle. */
export const squiggle = (x: number, y: number, w: number, waves = 4, a = 2): Point[] => {
  const rand = seeded(
    seedOf([
      [x, y],
      [w, waves],
    ])
  );
  return Array.from({ length: waves * 2 + 1 }, (_, i) => [
    x + (w * i) / (waves * 2),
    y + (i % 2 ? -a : a) * (0.7 + rand() * 0.55),
  ]);
};

// ------------------------------------------------------------------------------ motion

/** Places a drawing. Static: animation belongs to `Move`, which owns its own element. */
export const At = ({
  x = 0,
  y = 0,
  s = 1,
  r = 0,
  flip,
  children,
}: {
  x?: number;
  y?: number;
  s?: number;
  r?: number;
  flip?: boolean;
  children: ReactNode;
}) => (
  <g transform={`translate(${x} ${y}) rotate(${r}) scale(${flip ? -s : s} ${s})`}>{children}</g>
);

export interface MoveProps {
  /** A motion from landing.css, without its `ls-` prefix. */
  m: string;
  /** Seconds into the loop to begin, so neighbours never move in step. */
  d?: number;
  /** Seconds per loop. */
  t?: number;
  /** The joint it turns about, in the drawing's own coordinates. */
  x?: number;
  y?: number;
  children: ReactNode;
}
/** Animates a part of a drawing about a joint. */
export const Move = ({ m, d = 0, t, x = 0, y = 0, children }: MoveProps) => (
  <g transform={`translate(${x} ${y})`}>
    <g
      className={`ls-${m}`}
      style={{ animationDelay: `${-d}s`, ...(t ? { animationDuration: `${t}s` } : {}) }}
    >
      <g transform={`translate(${-x} ${-y})`}>{children}</g>
    </g>
  </g>
);

/** Something written while you watch: revealed once, left to right, after `after` seconds. */
export const Written = ({
  after,
  t = 1.1,
  children,
}: {
  after: number;
  t?: number;
  children: ReactNode;
}) => (
  <g className="ls-written" style={{ animationDelay: `${after}s`, animationDuration: `${t}s` }}>
    {children}
  </g>
);
