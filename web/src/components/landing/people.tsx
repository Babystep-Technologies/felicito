import type { ReactNode } from 'react';
import type { Point } from '@/components/doodles/ink';
import { BODY, HAIR, HAIR_SHAPES, SKIN, type HairStyle } from '@/components/doodles/parts';
import { wobblyCircle } from '@/components/doodles/ink';
import { C, Hatch, Move, Poly, Round, Shape, Stroke, Tube, type Pts } from './draw';

/*
 * The same little people as the product drawings, jointed so they can act: they breathe,
 * blink out of step with each other, tip their heads, and move their arms from the
 * shoulder. Feet stand at (0, 0) and a grown-up is about 45 units tall.
 */

export type Hat = 'santa' | 'beanie' | 'party';

export interface Arm {
  p: Pts;
  /** How the arm moves: `wave`, `write`, `toss`, `hold`, ... (see landing.css). */
  m?: string;
  d?: number;
  t?: number;
  /** Something carried in the hand, drawn in the person's coordinates. */
  hold?: ReactNode;
}

interface PersonProps {
  shirt: string;
  skin?: 0 | 1 | 2;
  hair?: keyof typeof HAIR | 'grey';
  style?: HairStyle;
  face?: -1 | 0 | 1;
  arms?: Arm[];
  happy?: boolean;
  hat?: Hat;
  /** Seconds of offset, so a crowd never moves as one. */
  d?: number;
  /** A whole-body motion: `hop` for the overjoyed. */
  m?: string;
}

const HAIR_COLORS = { ...HAIR, grey: '#b9b7c6' };

const Head = ({
  skin,
  hair,
  style,
  face,
  happy,
  hat,
  d,
}: Required<Pick<PersonProps, 'skin' | 'hair' | 'style' | 'face' | 'd'>> &
  Pick<PersonProps, 'happy' | 'hat'>) => {
  const color = HAIR_COLORS[hair];
  const shift = ([x, y]: Point): Point => [x + face * 0.6, y];
  const fx = face * 1.8;
  const fy = -31;
  return (
    <>
      {style === 'bun' && <Round x={face * -1} y={-45} r={4.6} f={color} />}
      <Shape
        p={wobblyCircle(face * 0.6, -32, 9.6, {
          count: 12,
          wobble: 0.4,
          seed: 5 + Math.round(d * 10),
        })}
        f={SKIN[skin]}
        w={2.4}
      />
      <Shape p={HAIR_SHAPES[style].map(shift)} f={color} w={2.4} />
      {/* A couple of loose strands. */}
      <Stroke
        p={[
          [-3 + face, -42.5],
          [-1 + face, -39],
          [-2.5 + face, -36.8],
        ]}
        w={1.3}
        c="#ffffff"
        o={0.3}
      />
      <ellipse cx={fx - 6.2} cy={fy + 3.6} rx={2.3} ry={1.5} fill={C.pink} opacity={0.5} />
      <ellipse cx={fx + 6.2} cy={fy + 3.6} rx={2.3} ry={1.5} fill={C.pink} opacity={0.5} />
      <Move m="blink" d={d * 1.7} t={4.6 + (d % 2)} x={fx} y={fy}>
        <ellipse cx={fx - 3.5} cy={fy} rx={1.25} ry={1.65} fill={C.ink} />
        <ellipse cx={fx + 3.5} cy={fy + 0.15} rx={1.2} ry={1.6} fill={C.ink} />
      </Move>
      {happy ? (
        <Shape
          p={[
            [fx - 2.4, fy + 3.9],
            [fx, fy + 3.5],
            [fx + 2.4, fy + 3.9],
            [fx + 1.5, fy + 6.6],
            [fx - 1.3, fy + 6.7],
          ]}
          f="#c2415f"
          w={1.2}
        />
      ) : (
        <Stroke
          p={[
            [fx - 2.4, fy + 4.3],
            [fx, fy + 5.7],
            [fx + 2.4, fy + 4.3],
          ]}
          w={1.5}
          a={0.2}
          z={0.2}
        />
      )}
      {hat && <HatOn hat={hat} x={face * 0.6} d={d} />}
    </>
  );
};

const HatOn = ({ hat, x, d }: { hat: Hat; x: number; d: number }) => (
  <g transform={`translate(${x} 0)`}>
    {hat === 'santa' && (
      <>
        <Move m="nod" d={d} x={2} y={-44}>
          <Shape
            p={[
              [-9, -38],
              [-7, -48],
              [0, -55],
              [9, -55],
              [14, -47],
              [8, -49],
              [9, -38],
            ]}
            f={C.red}
            w={2.2}
          />
          <Hatch x={-4} y={-43} n={3} gx={3} gy={-1.6} dx={2} dy={-4} />
          <Round x={14.5} y={-46} r={2.9} f={C.white} w={1.8} />
        </Move>
        <Shape
          p={[
            [-11, -40],
            [-4, -42.4],
            [4, -42.2],
            [11, -40],
            [11, -36],
            [0, -38],
            [-11, -36],
          ]}
          f={C.white}
          w={2}
        />
      </>
    )}
    {hat === 'beanie' && (
      <>
        <Shape
          p={[
            [-10, -37],
            [-9, -45],
            [0, -49],
            [9, -45],
            [10, -37],
            [0, -39],
          ]}
          f={C.blue}
          w={2.2}
        />
        {[-5, 0, 5].map(i => (
          <Stroke
            key={i}
            p={[
              [i, -40],
              [i * 0.9, -47],
            ]}
            w={1.4}
            o={0.35}
          />
        ))}
        <Move m="nod" d={d} x={0} y={-48}>
          <Round x={0} y={-50.5} r={3} f={C.white} w={1.7} />
        </Move>
      </>
    )}
    {hat === 'party' && (
      <Move m="nod" d={d} x={0} y={-41}>
        <Poly
          p={[
            [-6.5, -41],
            [6.5, -41],
            [1, -58],
          ]}
          f={C.yellow}
          w={2.2}
        />
        <Stroke
          p={[
            [-4.5, -45],
            [0, -44.2],
            [5, -45.2],
          ]}
          w={2}
          c={C.pink}
        />
        <Stroke
          p={[
            [-2.4, -50.5],
            [0.5, -50],
            [3.2, -50.8],
          ]}
          w={2}
          c={C.blue}
        />
        <Round x={1} y={-58.5} r={2.7} f={C.pink} w={1.6} />
      </Move>
    )}
  </g>
);

export const Person = ({
  shirt,
  skin = 0,
  hair = 'ink',
  style = 'short',
  face = 0,
  arms = [],
  happy,
  hat,
  d = 0,
  m = 'breathe',
}: PersonProps) => (
  <Move m={m} d={d * 1.3} t={m === 'breathe' ? 3.6 + (d % 1.4) : undefined}>
    <Shape p={BODY} f={shirt} />
    <Hatch x={face > 0 ? -9 : 5} y={-3} n={3} gx={face > 0 ? 0.6 : -0.6} gy={-4.2} dx={4} dy={-3} />
    <Stroke
      p={[
        [-4.5, -19.6],
        [0, -18],
        [4.5, -19.6],
      ]}
      w={1.4}
      o={0.4}
    />
    <Move m="tip" d={d * 2.1} t={6 + (d % 3)} x={0} y={-23}>
      <Head {...{ skin, hair, style, face, happy, hat, d }} />
    </Move>
    {arms.map((arm, i) => {
      const [sx, sy] = arm.p[0];
      const [hx, hy] = arm.p[arm.p.length - 1];
      return (
        <Move key={i} m={arm.m ?? 'hold'} d={arm.d ?? d + i * 0.4} t={arm.t} x={sx} y={sy}>
          {arm.hold}
          <Tube p={arm.p} w={3.8} f={shirt} />
          <Round x={hx} y={hy} r={3} f={SKIN[skin]} w={1.8} />
        </Move>
      );
    })}
  </Move>
);

// Arm poses, from the shoulder out to the hand. Mirror one with `left`.
export const UP: Pts = [
  [5, -18],
  [11, -25],
  [14, -36],
];
export const REACH: Pts = [
  [5, -17],
  [12, -16],
  [18, -19],
];
export const WRITE: Pts = [
  [5, -18],
  [14, -25],
  [24, -31],
];
export const left = (p: Pts): Pts => p.map(([x, y]) => [-x, y] as const);

/** A pen in a writing hand, its tip at the paper. */
export const Pen = ({ x, y, c }: { x: number; y: number; c: string }) => (
  <>
    <Stroke
      p={[
        [x - 5, y - 7],
        [x + 4, y + 4],
      ]}
      w={4.2}
      a={0}
      z={0.25}
    />
    <Stroke
      p={[
        [x - 4.6, y - 6.4],
        [x + 1, y + 0.6],
      ]}
      w={2}
      c={c}
      a={0}
      z={0}
    />
  </>
);
