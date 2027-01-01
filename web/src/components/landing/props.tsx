import type { ReactNode } from 'react';
import type { Point } from '@/components/doodles/ink';
import { Bird as DoodleBird, Cloud as DoodleCloud } from '@/components/doodles/nature';
import {
  At,
  Box,
  C,
  Dot,
  Hatch,
  Heart,
  Move,
  Poly,
  Round,
  Shape,
  squiggle,
  Stroke,
  Tube,
  Written,
  type Pts,
} from './draw';
import { Actor, type Spot } from './stage';
import { left, Pen, Person, WRITE, type Arm, type Hat } from './people';

/*
 * Everything that isn't a person. Drawn with the bottom centre at (0, 0) unless noted, in
 * the same units as the people.
 */

// ------------------------------------------------------------------------ the products

export const Envelope = ({
  w = 34,
  f = C.blue,
  seal = C.pink,
}: {
  w?: number;
  f?: string;
  seal?: string;
}) => {
  const h = w * 0.68;
  return (
    <>
      <Box x={-w / 2} y={-h} w={w} h={h} f={f} pen={2.2} />
      <Stroke
        p={[
          [-w / 2 + 2, -2],
          [-w * 0.2, -h * 0.38],
        ]}
        w={1.4}
        o={0.45}
      />
      <Stroke
        p={[
          [w / 2 - 2, -2],
          [w * 0.2, -h * 0.38],
        ]}
        w={1.4}
        o={0.45}
      />
      <Stroke
        p={[
          [-w / 2 + 1, -h + 1],
          [-w * 0.2, -h * 0.62],
          [0, -h * 0.4],
          [w * 0.22, -h * 0.63],
          [w / 2 - 1, -h + 1],
        ]}
        w={2}
        a={0}
        z={0}
      />
      <Heart x={0} y={-h * 0.44} s={w / 58} f={seal} w={1.5} />
    </>
  );
};

/** A folded note, upright. */
export const Note = ({ c = C.pink }: { c?: string }) => (
  <>
    <Box x={-17} y={-44} w={34} h={44} f={C.paper} pen={2.3} />
    <Stroke
      p={[
        [-13, -42],
        [-13.4, -22],
        [-13, -2],
      ]}
      w={1.2}
      o={0.3}
    />
    <Heart x={0} y={-30} s={1.05} f={c} w={1.8} />
    <Stroke p={squiggle(-9, -15, 19, 3, 1.2)} w={1.9} c={C.blue} />
    <Stroke
      p={[
        [-9, -8],
        [5, -8.4],
      ]}
      w={1.6}
      o={0.45}
    />
  </>
);

export const Gift = ({
  w = 34,
  h = 28,
  f = C.yellow,
  r = C.pink,
  d = 0,
}: {
  w?: number;
  h?: number;
  f?: string;
  r?: string;
  d?: number;
}) => (
  <Move m="wiggle" d={d}>
    <Box x={-w / 2} y={-h} w={w} h={h} f={f} />
    <Hatch x={w / 2 - 8} y={-3} n={4} gy={-5} dx={5} dy={-4} />
    <Box x={-3.6} y={-h} w={7.2} h={h} f={r} pen={1.8} r={1} />
    <Box x={-w / 2 - 2} y={-h - 7} w={w + 4} h={8} f={f} pen={2.4} />
    <Box x={-3.8} y={-h - 7} w={7.6} h={8} f={r} pen={1.7} r={1} />
    <Shape
      p={[
        [0, -h - 7],
        [-5, -h - 14],
        [-11, -h - 16.5],
        [-14, -h - 11],
        [-9, -h - 7.5],
      ]}
      f={r}
      w={2}
    />
    <Shape
      p={[
        [0, -h - 7],
        [6, -h - 15],
        [11, -h - 15.5],
        [13, -h - 10.5],
        [8, -h - 7],
      ]}
      f={r}
      w={2}
    />
    <Stroke
      p={[
        [-2, -h - 9],
        [-7, -h - 12],
        [-10, -h - 12.4],
      ]}
      w={1.3}
      o={0.5}
    />
    <Stroke
      p={[
        [2, -h - 9],
        [7, -h - 12],
        [9.6, -h - 11.8],
      ]}
      w={1.3}
      o={0.5}
    />
    <Round x={0} y={-h - 8} r={2.8} f={r} w={1.8} />
  </Move>
);

export const WishList = () => (
  <Move m="nod" t={9}>
    <Poly
      p={[
        [-22, -62],
        [20, -65],
        [22, -2],
        [-20, 0],
      ]}
      f={C.paper}
    />
    <Stroke
      p={[
        [17.5, -61],
        [18.4, -32],
        [19, -6],
      ]}
      w={1.3}
      o={0.25}
    />
    <Box x={-9} y={-69} w={18} h={8} f={C.pink} pen={2} />
    {[-50, -37, -24, -12].map((y, i) => (
      <g key={y}>
        <Box x={-16} y={y - 4} w={8.4} h={8} f={C.white} pen={1.7} r={1.2} />
        {i < 3 && (
          <Written after={1.6 + i * 1.5} t={0.45}>
            <Stroke
              p={[
                [-15.4, y - 1],
                [-12, y + 3],
                [-5, y - 7.5],
              ]}
              w={2.9}
              c={C.green}
              a={0.1}
              z={0.4}
            />
          </Written>
        )}
        <Stroke
          p={[
            [-3, y + 0.4],
            [5, y - 0.5],
            [14 - (i % 2) * 4, y],
          ]}
          w={2}
          o={0.45}
        />
      </g>
    ))}
  </Move>
);

/** An invitation sliding out of its envelope. */
export const Invitation = ({ f = C.green, flap = C.darkGreen }: { f?: string; flap?: string }) => (
  <>
    <Poly
      p={[
        [-36, -42],
        [0, -62],
        [36, -42],
      ]}
      f={flap}
    />
    <Move m="bob" t={5.6}>
      <Poly
        p={[
          [-27, -76],
          [27, -77],
          [27, -12],
          [-27, -12],
        ]}
        f={C.paper}
      />
      <Stroke
        p={[
          [-23, -73],
          [-23.5, -50],
          [-23, -38],
        ]}
        w={1.3}
        o={0.25}
      />
      <Written after={0.9}>
        <Stroke p={squiggle(-16, -66, 32, 3, 1.9)} w={2.7} c={f} />
      </Written>
      <Box x={-18} y={-58} w={14} h={13} f={C.white} pen={1.9} r={1.6} />
      <Stroke
        p={[
          [-17.3, -54.2],
          [-11, -54.5],
          [-4.6, -54],
        ]}
        w={3.2}
        c={C.pink}
        a={0}
        z={0}
      />
      <Dot x={-11} y={-49} r={1.8} />
      <Stroke
        p={[
          [2, -54],
          [10, -54.8],
          [19, -54.2],
        ]}
        w={2}
        o={0.45}
      />
      <Stroke
        p={[
          [2, -48],
          [13, -48.4],
        ]}
        w={2}
        o={0.45}
      />
    </Move>
    <Poly
      p={[
        [-38, -42],
        [0, -18],
        [38, -42],
        [37, 0],
        [-37, 0],
      ]}
      f={f}
      w={2.8}
    />
    <Stroke
      p={[
        [-35, -2],
        [-20, -13],
        [-8, -22],
      ]}
      w={1.7}
      o={0.45}
    />
    <Stroke
      p={[
        [35, -2],
        [21, -13],
        [9, -22],
      ]}
      w={1.7}
      o={0.45}
    />
    <Hatch x={24} y={-4} n={4} gx={2.6} gy={-1} dx={4} dy={-7} />
    <Round x={0} y={-17} r={6.2} f={C.pink} w={2} />
    <Heart x={0} y={-17} s={0.5} f={C.white} w={1.2} />
  </>
);

const InkLines = () => (
  <>
    <Written after={0.5} t={0.8}>
      <Heart x={-24} y={-62} s={1.9} />
    </Written>
    <Written after={2.6}>
      <Stroke p={squiggle(10, -64, 28, 3, 1.7)} w={2.5} c={C.green} />
    </Written>
    <Written after={1.5}>
      <Stroke p={squiggle(-39, -41, 27, 3, 1.7)} w={2.5} c={C.blue} />
    </Written>
    <Written after={3.9}>
      <Stroke p={squiggle(10, -49, 20, 3, 1.5)} w={2.5} c={C.yellow} />
    </Written>
  </>
);

/** A group card standing open like a book. */
export const BigCard = ({ children = <InkLines /> }: { children?: ReactNode }) => (
  <>
    <Poly
      p={[
        [-48, -82],
        [0, -88],
        [0, 0],
        [-47, -5],
      ]}
      f={C.paper}
      w={2.8}
      r={3}
    />
    <Poly
      p={[
        [0, -88],
        [48, -82],
        [47, -5],
        [0, 0],
      ]}
      f={C.paper}
      w={2.8}
      r={3}
    />
    <Hatch x={-7} y={-10} n={9} gy={-8} dx={5} dy={-5} o={0.16} />
    <Stroke
      p={[
        [44, -78],
        [44.6, -40],
        [43.6, -9],
      ]}
      w={1.3}
      o={0.22}
    />
    {children}
  </>
);

const writing = (side: 1 | -1, c: string, d: number): Arm => {
  const p: Pts = side === 1 ? WRITE : left(WRITE);
  const [x, y] = p[2];
  return {
    p,
    m: 'write',
    d,
    t: 4.4 + d * 0.3,
    hold: (
      <At x={x + 4 * side} y={y + 1} flip={side === -1}>
        <Pen x={0} y={0} c={c} />
      </At>
    ),
  };
};

/** Friends either side of a big card, adding their lines. */
export const Signers = ({
  page,
  hats = [],
  shirts = [C.blue, C.green],
  small,
}: {
  page?: ReactNode;
  hats?: readonly (Hat | undefined)[];
  shirts?: readonly string[];
  small?: boolean;
}) => (
  <>
    <BigCard>{page}</BigCard>
    <Written after={5.2} t={1.6}>
      <Stroke p={squiggle(-34, -26, 20, 3, 1.5)} w={2.5} c={C.pink} />
    </Written>
    <Written after={6.4} t={1.6}>
      <Stroke p={squiggle(15, -29, 22, 3, 1.5)} w={2.5} c={C.blue} />
    </Written>
    <At x={-61} y={3} s={small ? 0.84 : 1}>
      <Person
        shirt={shirts[0]}
        hair="brown"
        style="bob"
        face={1}
        d={0.3}
        hat={hats[0]}
        arms={[writing(1, C.pink, 0.2)]}
      />
    </At>
    <At x={61} y={3} s={small ? 0.8 : 1}>
      <Person
        shirt={shirts[1]}
        skin={2}
        face={-1}
        d={1.9}
        hat={hats[1]}
        arms={[writing(-1, C.blue, 1.7)]}
      />
    </At>
  </>
);

// ------------------------------------------------------------------------- the outdoors

// Three crowns, so no two neighbouring trees share a silhouette.
const CROWNS: Pts[] = [
  [
    [-26, -38],
    [-33, -51],
    [-26, -65],
    [-15, -71],
    [-5, -84],
    [11, -83],
    [20, -71],
    [32, -61],
    [30, -45],
    [20, -36],
    [4, -32],
    [-12, -33],
  ],
  [
    [-20, -36],
    [-28, -46],
    [-27, -60],
    [-19, -73],
    [-7, -88],
    [5, -91],
    [17, -80],
    [24, -66],
    [28, -52],
    [21, -39],
    [8, -33],
    [-8, -32],
  ],
  [
    [-29, -40],
    [-35, -52],
    [-28, -63],
    [-18, -66],
    [-10, -77],
    [3, -79],
    [14, -72],
    [24, -73],
    [34, -62],
    [33, -48],
    [25, -38],
    [8, -33],
    [-14, -34],
  ],
];
export const Tree = ({
  f = C.green,
  v = 0,
  d = 0,
  fruit,
}: {
  f?: string;
  v?: 0 | 1 | 2;
  d?: number;
  fruit?: ReactNode;
}) => (
  <>
    <Poly
      p={[
        [-4.5, -38],
        [5, -38],
        [7.5, 0],
        [-7, 0],
      ]}
      f={C.brown}
    />
    <Stroke
      p={[
        [-1.5, -30],
        [-0.5, -18],
        [-2, -6],
      ]}
      w={1.5}
      o={0.45}
    />
    <Stroke
      p={[
        [2.6, -24],
        [3, -14],
      ]}
      w={1.3}
      o={0.4}
    />
    <Move m="sway" d={d} x={0} y={-34}>
      <Shape p={CROWNS[v]} f={f} w={2.8} />
      <Hatch x={10} y={-41} n={5} gx={4} gy={-4.5} dx={5} dy={-6} o={0.25} />
      <Move m="sway" d={d + 1.1} t={6} x={-8} y={-50}>
        <Stroke
          p={[
            [-20, -51],
            [-16, -57],
            [-10, -58],
            [-6, -54],
          ]}
          w={2}
          o={0.42}
        />
        <Stroke
          p={[
            [-7, -69],
            [-2, -74],
            [5, -73],
          ]}
          w={2}
          o={0.42}
        />
        <Stroke
          p={[
            [6, -57],
            [11, -62],
            [18, -60],
          ]}
          w={2}
          o={0.42}
        />
      </Move>
      {fruit}
    </Move>
  </>
);

export const Pine = ({
  snow,
  d = 0,
  children,
}: {
  snow?: boolean;
  d?: number;
  children?: ReactNode;
}) => (
  <>
    <Box x={-5} y={-15} w={10} h={15} f={C.brown} />
    <Stroke
      p={[
        [-1, -12],
        [-1.6, -4],
      ]}
      w={1.4}
      o={0.45}
    />
    <Move m="sway" d={d} t={9} x={0} y={-12}>
      {(
        [
          [34, -12, -48],
          [27.5, -35, -68],
          [19, -58, -93],
        ] as const
      ).map(([w, y0, y1], i) => (
        <g key={y0}>
          <Shape
            p={[
              [-w, y0 + 0.5],
              [-w * 0.66, y0 - 9],
              [-w * 0.3, (y0 + y1) / 2],
              [0, y1],
              [w * 0.32, (y0 + y1) / 2 + 1],
              [w * 0.68, y0 - 8],
              [w, y0],
              [w * 0.62, y0 + 2.6],
              [w * 0.3, y0 - 0.6],
              [0, y0 + 3],
              [-w * 0.34, y0 - 0.4],
              [-w * 0.66, y0 + 3],
            ]}
            f={i % 2 ? C.darkGreen : C.green}
            w={2.7}
          />
          <Hatch x={w * 0.3} y={y0 - 4} n={3} gx={w * 0.17} gy={0.6} dx={-3.6} dy={-7} />
          {snow && (
            <Shape
              p={[
                [0, y1 + 0.5],
                [w * 0.3, (y0 + y1) / 2],
                [w * 0.38, (y0 + y1) / 2 + 5],
                [w * 0.16, (y0 + y1) / 2 + 2],
                [0, (y0 + y1) / 2 + 7],
                [-w * 0.18, (y0 + y1) / 2 + 2],
                [-w * 0.37, (y0 + y1) / 2 + 5],
                [-w * 0.29, (y0 + y1) / 2],
              ]}
              f={C.white}
              w={2}
            />
          )}
        </g>
      ))}
      {children}
    </Move>
  </>
);

export const GrassTuft = ({ at, phone, d = 0 }: { at: Spot; phone?: Spot; d?: number }) => (
  <Actor at={at} phone={phone} box={[-20, -26, 40, 28]}>
    {(
      [
        [-6, [-8, -9], [-14, -15]],
        [-1, [0, -11], [3, -21]],
        [3, [5, -9], [6, -15]],
        [6, [10, -7], [17, -11]],
      ] as const
    ).map(([x, a, b], i) => (
      <Move key={x} m="sway" d={d + i * 0.35} t={5} x={x} y={0}>
        <Stroke p={[[x, 0], a, b]} w={3.8} a={0} z={0.85} />
      </Move>
    ))}
  </Actor>
);

const PETALS: Pts = [
  [0, 1],
  [-6, -3],
  [-6.8, -12],
  [-3.2, -8.4],
  [0, -13.4],
  [3.4, -8.2],
  [6.6, -12.4],
  [6, -3],
];
export const Tulip = ({ f = C.pink, h = 18, d = 0 }: { f?: string; h?: number; d?: number }) => (
  <Move m="sway" d={d} t={5.6}>
    <Stroke
      p={[
        [0, 0],
        [1.4, -h * 0.5],
        [0, -h],
      ]}
      w={3}
      c={C.stem}
      a={0}
      z={0}
    />
    <Shape
      p={[
        [0.6, -2],
        [6, -6],
        [9.4, -14],
        [4, -10],
      ]}
      f={C.green}
      w={1.6}
    />
    <Move m="nod" d={d + 0.6} t={4.2} x={0} y={-h}>
      <g transform={`translate(0 ${-h})`}>
        <Shape p={PETALS} f={f} w={2} />
        <Stroke
          p={[
            [-1.8, -2],
            [-2.2, -6],
          ]}
          w={1.2}
          o={0.4}
        />
        <Stroke
          p={[
            [2, -2],
            [2.3, -5.4],
          ]}
          w={1.2}
          o={0.4}
        />
      </g>
    </Move>
  </Move>
);

export const Daisy = ({ f = C.white, h = 14, d = 0 }: { f?: string; h?: number; d?: number }) => (
  <Move m="sway" d={d} t={5.2}>
    <Stroke
      p={[
        [0, 0],
        [-1.2, -h * 0.5],
        [0, -h],
      ]}
      w={2.6}
      c={C.stem}
      a={0}
      z={0}
    />
    {[0, 1, 2, 3, 4].map(i => {
      const a = i * 1.2566 - 1.5 + (i % 2) * 0.1;
      return (
        <Round key={i} x={4.7 * Math.cos(a)} y={-h - 4 + 4.7 * Math.sin(a)} r={3.5} f={f} w={1.5} />
      );
    })}
    <Round x={0} y={-h - 4} r={2.8} f={C.yellow} w={1.4} />
  </Move>
);

export const Bird = ({
  at,
  phone,
  color,
  flip,
}: {
  at: Spot;
  phone?: Spot;
  color?: string;
  flip?: boolean;
}) => (
  <Actor at={at} phone={phone} box={[-28, -46, 56, 48]} html>
    <div style={{ transform: flip ? 'scaleX(-1)' : undefined }}>
      <div className="ls-peck origin-bottom" style={{ animationDelay: `${-(at[0] % 7)}s` }}>
        <DoodleBird color={color} className="w-full" />
      </div>
    </div>
  </Actor>
);

export const Cloud = ({ at, phone, d = 0 }: { at: Spot; phone?: Spot; d?: number }) => (
  <Actor at={at} phone={phone} box={[0, 0, 200, 110]} sky>
    <Move m="cloud" d={d} t={34 + (d % 9)}>
      <DoodleCloud width={200} height={110} />
    </Move>
  </Actor>
);

export const Butterfly = ({
  at,
  phone,
  f,
  d = 0,
}: {
  at: Spot;
  phone?: Spot;
  f: string;
  d?: number;
}) => (
  <Actor at={at} phone={phone} box={[-50, -40, 100, 70]}>
    <Move m="wander-x" d={d}>
      <Move m="wander-y" d={d * 1.3}>
        <At r={12}>
          {[1, -1].map(side => (
            <At key={side} flip={side === -1}>
              <Move m="flap" d={d} t={0.8 + (d % 0.3)}>
                <Shape
                  p={[
                    [0.6, 0],
                    [6, -10],
                    [13, -10.6],
                    [13.6, -3],
                    [6, 0.6],
                  ]}
                  f={f}
                  w={1.9}
                />
                <Shape
                  p={[
                    [0.6, 0.6],
                    [7, 1.4],
                    [9, 6],
                    [4.6, 8.4],
                  ]}
                  f={f}
                  w={1.7}
                />
                <Dot x={9.4} y={-6.4} r={1.6} f={C.white} o={0.8} />
              </Move>
            </At>
          ))}
          <Stroke
            p={[
              [0, -6],
              [0.4, 0],
              [0, 8],
            ]}
            w={3}
            a={0.3}
            z={0.4}
          />
          <Stroke
            p={[
              [0, -5.6],
              [-2.4, -11],
            ]}
            w={1.3}
            a={0}
            z={0.5}
          />
          <Stroke
            p={[
              [0, -5.6],
              [3, -10.6],
            ]}
            w={1.3}
            a={0}
            z={0.5}
          />
        </At>
      </Move>
    </Move>
  </Actor>
);

// --------------------------------------------------------------------------- the party

const sag = (a: Point, b: Point, drop: number, t: number): Point => [
  a[0] + (b[0] - a[0]) * t,
  a[1] + (b[1] - a[1]) * t + 4 * drop * t * (1 - t),
];
export const Rope = ({ a, b, drop }: { a: Point; b: Point; drop: number }) => (
  <Stroke
    p={[0, 0.17, 0.34, 0.5, 0.67, 0.84, 1].map(t => sag(a, b, drop, t))}
    w={2.5}
    c={C.sky}
    a={0.02}
    z={0.02}
  />
);

const PARTY = [C.pink, C.yellow, C.blue, C.green];
export const Bunting = ({ a, b, drop, n }: { a: Point; b: Point; drop: number; n: number }) => (
  <>
    {Array.from({ length: n }, (_, i) => {
      const [x, y] = sag(a, b, drop, (i + 0.7) / (n + 0.4));
      const lean = i % 3 === 0 ? 1.4 : i % 3 === 1 ? -0.8 : 0.2;
      return (
        <Move key={i} m="swing" d={i * 0.42} t={4.6} x={x} y={y}>
          <Poly
            p={[
              [x - 6.2, y],
              [x + 6, y + 0.3],
              [x + lean, y + 13 + (i % 2)],
            ]}
            f={PARTY[i % 4]}
            w={2}
            r={1}
          />
          <Stroke
            p={[
              [x - 1.6, y + 3],
              [x - 0.6, y + 7],
            ]}
            w={1.2}
            o={0.35}
          />
        </Move>
      );
    })}
    <Rope a={a} b={b} drop={drop} />
  </>
);

export const Confetti = ({
  at,
  phone,
  c = 0,
  r = 0,
}: {
  at: Spot;
  phone?: Spot;
  c?: number;
  r?: number;
}) => (
  <Actor at={at} phone={phone} box={[-10, -10, 20, 20]}>
    <Move m="float" d={at[0] % 6} t={5 + (at[1] % 3)}>
      <At r={r}>
        <Box x={-5.5} y={-2.6} w={11} h={5.2} f={PARTY[c % 4]} pen={1.6} r={1} />
      </At>
    </Move>
  </Actor>
);

export const Burst = ({
  at,
  phone,
  c = C.pink,
  c2 = C.yellow,
  d = 0,
  low,
}: {
  at: Spot;
  phone?: Spot;
  c?: string;
  c2?: string;
  d?: number;
  /** Goes off just above the hills, rather than high in the sky. */
  low?: boolean;
}) => (
  <Actor at={at} phone={phone} box={[-60, -60, 120, 120]} sky={!low}>
    {/* The inner ring opens a beat after the outer one. */}
    {[0, 1].map(ring => (
      <Move key={ring} m="burst" d={d - ring * 0.18}>
        {Array.from({ length: ring ? 8 : 13 }, (_, i, all = ring ? 8 : 13) => {
          const a = (i * 2 * Math.PI) / all + 0.12 + (i % 3) * 0.05;
          const q = ring ? 25 : 45 + (i % 3) * 5;
          const at2 = (k: number, bend = 0): Point => [
            q * k * Math.cos(a + bend),
            q * k * Math.sin(a + bend) + k * k * 2,
          ];
          return (
            <g key={i}>
              <Stroke
                p={[at2(0.34), at2(0.6, 0.03), at2(0.86)]}
                w={4.6}
                c={(i + ring) % 2 ? c2 : c}
                a={0.55}
                z={0.2}
              />
              <Dot
                x={at2(1.02)[0]}
                y={at2(1.02)[1]}
                r={2.6 + (i % 2)}
                f={(i + ring) % 2 ? c2 : c}
              />
            </g>
          );
        })}
      </Move>
    ))}
  </Actor>
);

export const Bulb = ({ x, y, f, d }: { x: number; y: number; f: string; d: number }) => (
  <>
    <Move m="shine" d={d} t={2.8 + (d % 1.5)}>
      <circle cx={x} cy={y} r={8} fill={f} className="ls-glow" />
    </Move>
    <Round x={x} y={y} r={3.8} f={f} w={1.7} />
    <Move m="shine" d={d} t={2.8 + (d % 1.5)}>
      <Dot x={x - 1.1} y={y - 1.2} r={1.25} f={C.white} />
    </Move>
  </>
);

export const Snowman = () => (
  <>
    <Move m="wave" d={1.2} t={6} x={15} y={-24}>
      <Stroke
        p={[
          [14, -23],
          [22, -29],
          [30, -37],
        ]}
        w={2.8}
        a={0}
      />
      <Stroke
        p={[
          [24, -31],
          [30, -30],
        ]}
        w={1.9}
        a={0}
      />
    </Move>
    <Stroke
      p={[
        [-14, -23],
        [-22, -27],
        [-29, -33],
      ]}
      w={2.8}
      a={0}
    />
    <Stroke
      p={[
        [-23, -28],
        [-25, -35],
      ]}
      w={1.9}
      a={0}
    />
    <Round x={0} y={-16} r={18} f={C.white} />
    <Hatch x={9} y={-4} n={4} gx={1.6} gy={-5} dx={4} dy={-5} o={0.2} />
    <Dot x={0} y={-22} r={1.8} />
    <Dot x={0.6} y={-13} r={1.7} />
    <Move m="tip" d={2} t={6.5} x={0} y={-32}>
      <Round x={0} y={-43} r={13} f={C.white} />
      <Move m="blink" d={1.4}>
        <g transform="translate(0 -46)">
          <Dot x={-4.4} y={0} r={1.8} />
          <Dot x={5} y={0.2} r={1.75} />
        </g>
      </Move>
      <Poly
        p={[
          [0, -43.6],
          [12, -40.4],
          [0.4, -38.8],
        ]}
        f={C.orange}
        w={1.7}
        r={1}
      />
      {[-5, -2, 1.6, 5].map((x, i) => (
        <Dot key={x} x={x} y={-35.4 + (i === 1 || i === 2 ? 1 : 0)} r={0.95} />
      ))}
      <Shape
        p={[
          [-9, -56],
          [-8.4, -69.6],
          [0, -70.6],
          [9, -69.4],
          [9.4, -56],
        ]}
        f="#3a3658"
        w={2.3}
      />
      <Tube
        p={[
          [-8, -58.4],
          [0, -57.8],
          [8.4, -58.6],
        ]}
        w={1.6}
        f={C.red}
      />
      <Stroke
        p={[
          [-15, -55.4],
          [0, -54.6],
          [15, -55.8],
        ]}
        w={4.4}
        a={0.05}
        z={0.05}
      />
    </Move>
    <Tube
      p={[
        [-10, -32],
        [0, -28.8],
        [10, -32],
      ]}
      w={4}
      f={C.red}
    />
    <Move m="swing" d={0.5} t={3.4} x={7} y={-30}>
      <Tube
        p={[
          [7, -29],
          [9.4, -23],
          [9, -17],
        ]}
        w={4}
        f={C.red}
      />
      <Stroke
        p={[
          [7.4, -18],
          [11, -18.4],
        ]}
        w={1.4}
        c={C.white}
      />
    </Move>
  </>
);

export const Apple = () => (
  <>
    <Shape
      p={[
        [0, -19],
        [-7, -22],
        [-13, -16],
        [-11, -6],
        [-5, 0],
        [0, -1.5],
        [5, 0],
        [11, -6],
        [13, -16],
        [7, -22],
      ]}
      f={C.red}
    />
    <Stroke
      p={[
        [0, -19],
        [1.6, -23],
        [1, -27],
      ]}
      w={2.4}
      a={0}
      z={0.1}
    />
    <Shape
      p={[
        [1.4, -24],
        [7, -30],
        [13, -28],
        [6.6, -23],
      ]}
      f={C.green}
      w={1.7}
    />
    <Stroke
      p={[
        [-8.6, -11],
        [-8.4, -15],
        [-5.8, -18],
      ]}
      w={2.3}
      c={C.white}
      o={0.8}
    />
    <Hatch x={4} y={-3.6} n={3} gx={2} gy={-3} dx={3.4} dy={-3.6} />
  </>
);

export const Books = () => (
  <>
    {(
      [
        [0, 44, C.pink],
        [3, 38, C.blue],
        [-2, 42, C.yellow],
      ] as const
    ).map(([x, w, f], i) => (
      <g key={f}>
        <Box x={x - w / 2} y={-11 * (i + 1)} w={w} h={11} f={f} />
        <Box x={x + w / 2 - 8} y={-11 * (i + 1) + 2.4} w={8} h={6.4} f={C.paper} pen={1.6} r={1} />
        <Stroke
          p={[
            [x - w / 2 + 5, -11 * i - 2.6],
            [x - w / 2 + 5.4, -11 * i - 8.6],
          ]}
          w={1.8}
          o={0.5}
        />
      </g>
    ))}
  </>
);
