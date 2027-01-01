import { inkStroke, overlapLoop, seeded, smoothClosedPath, wobblyCircle, type Point } from './ink';
import { INK, type DoodleProps } from './shared';

/*
 * The shared vocabulary of the hand-drawn scenes: shapes, strokes and little people. Used
 * by the product vignettes and by the landing page scenes (see ../landing).
 */

export const PINK = 'var(--color-brand-pink)';
export const BLUE = 'var(--color-brand-blue)';
export const GREEN = 'var(--color-brand-green)';
export const YELLOW = 'var(--color-brand-yellow)';
export const PAPER = '#fffdf7';
export const SKIN = ['#ffd9bd', '#eab08a', '#b97c58'] as const;
export const HAIR = { ink: INK, brown: '#6b4430', ginger: '#c8702e' } as const;

// ------------------------------------------------------------------------------ helpers

/** A filled shape with a hand-inked outline that overlaps a little where it closes. */
export const shape = (points: readonly Point[], width = 2.6, seed = 1) => ({
  body: smoothClosedPath(points),
  outline: inkStroke(overlapLoop(points, 2), {
    width,
    taperStart: 0.04,
    taperEnd: 0.06,
    seed,
  }),
});
export type Shape = ReturnType<typeof shape>;

/** An open brush stroke. */
export const line = (
  points: readonly Point[],
  width = 2.4,
  seed = 1,
  taperStart = 0.15,
  taperEnd = 0.3
) => inkStroke(points, { width, taperStart, taperEnd, seed });

/** A rectangle with soft corners and slightly uneven sides, as if drawn freehand. */
export function softRect(
  x: number,
  y: number,
  w: number,
  h: number,
  { r = 5, jitter = 0.7, seed = 1 } = {}
): Point[] {
  const rand = seeded(seed);
  const j = () => (rand() - 0.5) * 2 * jitter;
  return [
    [x + r, y + j()],
    [x + w / 2 + j(), y + j()],
    [x + w - r, y + j()],
    [x + w + j(), y + r],
    [x + w + j(), y + h / 2 + j()],
    [x + w + j(), y + h - r],
    [x + w - r, y + h + j()],
    [x + w / 2 + j(), y + h + j()],
    [x + r, y + h + j()],
    [x + j(), y + h - r],
    [x + j(), y + h / 2 + j()],
    [x + j(), y + r],
  ];
}

/**
 * A polygon with slightly softened corners: each corner gets two points close beside it,
 * so the smooth curve turns crisply there instead of ballooning into a blob.
 */
export function cornered(points: readonly Point[], r = 2.2): Point[] {
  const n = points.length;
  return points.flatMap((p, i) => {
    const toward = (q: Point): Point => {
      const dx = q[0] - p[0];
      const dy = q[1] - p[1];
      const len = Math.hypot(dx, dy) || 1;
      const k = Math.min(r, len / 3) / len;
      return [p[0] + dx * k, p[1] + dy * k];
    };
    return [toward(points[(i - 1 + n) % n]), toward(points[(i + 1) % n])];
  });
}

/** A soft, round heart centred on (cx, cy). */
export const heartPoints = (cx: number, cy: number, s = 1): Point[] =>
  (
    [
      [0, -2.6],
      [-2.6, -5.4],
      [-6, -5],
      [-7.2, -1.6],
      [-5.2, 2.4],
      [0, 6.6],
      [5.2, 2.4],
      [7.2, -1.6],
      [6, -5],
      [2.6, -5.4],
    ] as Point[]
  ).map(([x, y]) => [cx + x * s, cy + y * s] as const);

/** A four-point twinkle, drawn as two crossing tapered strokes. */
export const twinkle = (cx: number, cy: number, r = 5, seed = 1) => [
  line(
    [
      [cx, cy - r],
      [cx, cy + r],
    ],
    2,
    seed,
    0.45,
    0.45
  ),
  line(
    [
      [cx - r * 0.8, cy],
      [cx + r * 0.8, cy],
    ],
    2,
    seed + 1,
    0.45,
    0.45
  ),
];

/** The ground everything stands on: one long, gently uneven brush line. */
export const ground = (y: number, seed: number, from = 8, to = 152) =>
  line(
    [
      [from, y + 0.6],
      [from + (to - from) * 0.3, y - 0.5],
      [from + (to - from) * 0.65, y + 0.5],
      [to, y - 0.3],
    ],
    2.6,
    seed,
    0.08,
    0.12
  );

export const Ink: React.FC<{ d: string; opacity?: number; color?: string }> = ({
  d,
  opacity,
  color = INK,
}) => <path d={d} fill={color} opacity={opacity} />;

export const Fill: React.FC<{ s: Shape; fill: string }> = ({ s, fill }) => (
  <>
    <path d={s.body} fill={fill} />
    <Ink d={s.outline} />
  </>
);

export const Frame: React.FC<DoodleProps & { children: React.ReactNode }> = ({
  className,
  children,
  ...props
}) => (
  <svg viewBox="0 0 160 140" aria-hidden="true" className={className} {...props}>
    {children}
  </svg>
);

// ------------------------------------------------------------------------------ people

/*
 * A little person: a soft bell-shaped body, a round head, a few strands of character in
 * the hair, dot eyes and rosy cheeks. Arms are drawn separately so each scene can pose
 * them. Coordinates are absolute; `base` is where their feet meet the ground.
 */
export type HairStyle = 'bob' | 'short' | 'bun';
export interface PersonSpec {
  x: number;
  base: number;
  scale?: number;
  shirt: string;
  skin: string;
  hair: string;
  hairStyle: HairStyle;
  /** Turns the face a little toward a side (-1 left, 1 right). */
  face?: number;
  /** Arms as absolute points from the shoulder out to the hand. */
  arms?: Point[][];
  mouth?: 'smile' | 'open';
  seed: number;
}

export const HAIR_SHAPES: Record<HairStyle, Point[]> = {
  bob: [
    [-10.8, -26],
    [-11.4, -34],
    [-7.8, -41.6],
    [0, -43.8],
    [7.8, -41.6],
    [11.4, -34],
    [10.8, -26],
    [8, -27.5],
    [7.4, -34.5],
    [2, -36.4],
    [-4.5, -35.4],
    [-8, -28],
  ],
  short: [
    [-9.8, -30],
    [-9.8, -36.5],
    [-5.4, -42],
    [1, -43.4],
    [7, -41.4],
    [10.2, -36],
    [9.8, -30.5],
    [7.6, -34.6],
    [2.5, -36.2],
    [-3, -35.6],
    [-7.4, -33],
  ],
  bun: [
    [-10, -29.5],
    [-10, -36.5],
    [-5.6, -42],
    [0.6, -43.4],
    [6.6, -41.8],
    [10.2, -36.4],
    [10, -29.5],
    [7.2, -34.8],
    [1, -36.6],
    [-6, -35],
  ],
};

export const BODY: Point[] = [
  [-12, 0],
  [-11.2, -9.5],
  [-8.4, -18.5],
  [-3.4, -22.6],
  [3.4, -22.6],
  [8.4, -18.5],
  [11.2, -9.5],
  [12, 0],
  [4, 1],
  [-4, 1],
];

export function makePerson(spec: PersonSpec) {
  const { x, base, scale: s = 1, face = 0, seed } = spec;
  const at = ([px, py]: Point): Point => [x + px * s, base + py * s];
  const head = wobblyCircle(x + face * 0.6 * s, base - 32 * s, 9.6 * s, {
    count: 12,
    wobble: 0.35 * s,
    seed: seed + 1,
  });
  const fx = x + face * 1.8 * s;
  const fy = base - 31 * s;
  return {
    spec,
    body: shape(BODY.map(at), 2.6 * s, seed),
    head: shape(head, 2.4 * s, seed + 2),
    hair: shape(
      HAIR_SHAPES[spec.hairStyle].map(([px, py]) => at([px + face * 0.6, py])),
      2.4 * s,
      seed + 3
    ),
    bun:
      spec.hairStyle === 'bun'
        ? shape(wobblyCircle(x, base - 45 * s, 4.6 * s, { count: 8, wobble: 0.2, seed }))
        : null,
    eyes: [
      [fx - 3.5 * s, fy],
      [fx + 3.5 * s, fy],
    ] as Point[],
    cheeks: [
      [fx - 6.2 * s, fy + 3.6 * s],
      [fx + 6.2 * s, fy + 3.6 * s],
    ] as Point[],
    mouth:
      spec.mouth === 'open'
        ? shape(
            wobblyCircle(fx, fy + 5.2 * s, 1.7 * s, { count: 7, wobble: 0.15, seed }),
            1.2 * s,
            seed
          )
        : line(
            [
              [fx - 2.2 * s, fy + 4.4 * s],
              [fx, fy + 5.6 * s],
              [fx + 2.2 * s, fy + 4.4 * s],
            ],
            1.5 * s,
            seed,
            0.2,
            0.2
          ),
    arms: (spec.arms ?? []).map((points, i) => ({
      points,
      outline: line(points, 7.6 * s, seed + 10 + i, 0, 0),
      sleeve: line(points, 3.8 * s, seed + 20 + i, 0, 0),
      hand: shape(
        wobblyCircle(points[points.length - 1][0], points[points.length - 1][1], 3 * s, {
          count: 8,
          wobble: 0.15,
          seed: seed + i,
        }),
        1.8 * s,
        seed + 30 + i
      ),
    })),
  };
}
export type Person = ReturnType<typeof makePerson>;

export const PersonFigure: React.FC<{ p: Person; children?: React.ReactNode }> = ({
  p,
  children,
}) => {
  const { spec } = p;
  const s = spec.scale ?? 1;
  return (
    <g>
      <Fill s={p.body} fill={spec.shirt} />
      {p.bun && <Fill s={p.bun} fill={spec.hair} />}
      <Fill s={p.head} fill={spec.skin} />
      <Fill s={p.hair} fill={spec.hair} />
      {p.cheeks.map(([cx, cy], i) => (
        <ellipse key={i} cx={cx} cy={cy} rx={2.2 * s} ry={1.4 * s} fill={PINK} opacity={0.5} />
      ))}
      {p.eyes.map(([cx, cy], i) => (
        <ellipse key={i} cx={cx} cy={cy} rx={1.25 * s} ry={1.6 * s} fill={INK} />
      ))}
      {spec.mouth === 'open' ? (
        <Fill s={p.mouth as Shape} fill="#c2415f" />
      ) : (
        <Ink d={p.mouth as string} />
      )}
      {children}
      {p.arms.map((arm, i) => (
        <g key={i}>
          <Ink d={arm.outline} />
          <Ink d={arm.sleeve} color={spec.shirt} />
          <Fill s={arm.hand} fill={spec.skin} />
        </g>
      ))}
    </g>
  );
};

/** A pen held in a hand, tip toward (tx, ty). */
export const pen = (hx: number, hy: number, tx: number, ty: number, seed: number) =>
  line(
    [
      [hx + (hx - tx) * 0.35, hy + (hy - ty) * 0.35],
      [tx, ty],
    ],
    2.6,
    seed,
    0,
    0.5
  );
