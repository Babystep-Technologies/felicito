import { useEffect, useRef } from 'react';
import { Parallax } from '@/components/doodles';
import { inkStroke, type Point } from '@/components/doodles/ink';
import { At, Box, C, Dot, Hatch, Heart, Move, Poly, Round, Shape, Stroke } from '../draw';
import { left, Person, UP } from '../people';
import { Burst, Cloud, Gift } from '../props';
import { Actor, Stage } from '../stage';

const RedEnvelope = () => (
  <>
    <Box x={-8} y={-24} w={16} h={24} f={C.red} pen={2} />
    <Stroke
      p={[
        [-7, -18],
        [0, -14.4],
        [7, -18],
      ]}
      w={1.7}
      a={0}
      z={0}
    />
    <Round x={0} y={-11.4} r={3.2} f={C.yellow} w={1.4} />
  </>
);

/*
 * The dragon. Its back is one brush stroke, redrawn each frame with a wave travelling from
 * the head to the tail, so it really does ripple rather than rock. Spines, spots, head and
 * the dancers' poles all ride the same wave.
 */
const SPINE: Point[] = [
  [-566, -36],
  [-534, -74],
  [-500, -96],
  [-462, -90],
  [-416, -68],
  [-366, -66],
  [-316, -84],
  [-262, -98],
  [-206, -84],
  [-150, -60],
  [-92, -44],
  [-30, -38],
  [34, -40],
  [98, -46],
  [162, -54],
  [220, -70],
  [274, -92],
  [330, -100],
  [388, -92],
  [430, -84],
];
const RIDERS = [
  { x: -470, shirt: C.pink, skin: 0, style: 'bun', happy: false },
  { x: -318, shirt: C.yellow, skin: 2, style: 'short', happy: true },
  { x: -152, shirt: C.blue, skin: 1, style: 'bob', happy: false },
  { x: 214, shirt: C.green, skin: 0, style: 'short', happy: true },
  { x: 352, shirt: C.pink, skin: 2, style: 'bun', happy: false },
] as const;

const wave = (x: number, t: number) => {
  // Calm at the head, livelier toward the tail.
  const swing = 5 + 5 * Math.min(1, Math.max(0, (430 - x) / 700));
  return swing * Math.sin(t * 1.7 + x * 0.0125) + 1.6 * Math.sin(t * 0.9 + x * 0.005);
};
const spineAt = (x: number, t: number): number => {
  const i = Math.max(
    1,
    SPINE.findIndex(p => p[0] >= x)
  );
  const [a, b] = [SPINE[i - 1], SPINE[i]];
  return a[1] + ((b[1] - a[1]) * (x - a[0])) / (b[0] - a[0]) + wave(x, t);
};
const bodyPath = (t: number, width: number, drop = 0) =>
  inkStroke(
    SPINE.map(([x, y]) => [x, y + wave(x, t) + drop] as const),
    { width, taperStart: 0.2, taperEnd: 0, pressure: 0.1, seed: 4, detail: 6 }
  );

const SPOTS = Array.from({ length: 21 }, (_, i) => -486 + i * 44);

const Dragon = () => {
  const ref = useRef<SVGGElement>(null);

  useEffect(() => {
    const root = ref.current;
    if (!root || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const [outline, skin, belly] = root.querySelectorAll<SVGPathElement>('[data-body]');
    const riding = [...root.querySelectorAll<SVGGElement>('[data-x]')].map(el => ({
      el,
      x: Number(el.dataset.x),
      lift: Number(el.dataset.lift ?? 1),
    }));
    let frame = 0;
    const draw = (ms: number) => {
      frame = requestAnimationFrame(draw);
      if (root.closest('.ls-paused')) return;
      const t = ms / 1000;
      outline.setAttribute('d', bodyPath(t, 31));
      skin.setAttribute('d', bodyPath(t, 25.5));
      belly.setAttribute('d', bodyPath(t, 6, 7));
      for (const { el, x, lift } of riding)
        el.setAttribute('transform', `translate(0 ${(wave(x, t) * lift).toFixed(2)})`);
    };
    frame = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(frame);
  }, []);

  return (
    <g ref={ref}>
      {RIDERS.map(({ x, shirt, skin, style, happy }, i) => (
        <g key={x}>
          <g data-x={x}>
            <Stroke
              p={[
                [x + 19, -8],
                [x + 19.6, -32],
                [x + 19, spineAt(x + 19, 0) + 4],
              ]}
              w={5}
              a={0}
              z={0}
            />
            <Stroke
              p={[
                [x + 19, -9],
                [x + 19.6, -32],
                [x + 19, spineAt(x + 19, 0) + 4],
              ]}
              w={2.2}
              c={C.brown}
              a={0}
              z={0}
            />
          </g>
          <g data-x={x} data-lift="0.35">
            <At x={x} y={33 + (i % 2) * 5} s={1.4}>
              <Person
                shirt={shirt}
                skin={skin}
                style={style}
                happy={happy}
                face={1}
                d={i * 1.3}
                arms={[{ p: UP }]}
              />
            </At>
          </g>
        </g>
      ))}
      <path data-body d={bodyPath(0, 31)} fill={C.ink} />
      <path data-body d={bodyPath(0, 25.5)} fill={C.red} />
      <path data-body d={bodyPath(0, 6, 7)} fill={C.orange} opacity={0.75} />
      {SPOTS.map((x, i) => {
        const y = spineAt(x, 0) - wave(x, 0);
        return (
          <g key={x} data-x={x}>
            <Poly
              p={[
                [x - 5.4, y - 11.5],
                [x + 5.4, y - 11.8],
                [x - 1.6, y - 22 - (i % 2) * 2],
              ]}
              f={i % 2 ? C.orange : C.yellow}
              w={2}
              r={1}
            />
            <Round x={x} y={y - 1} r={3.9} f={C.yellow} w={1.5} />
            <Stroke
              p={[
                [x + 11, y - 5],
                [x + 15, y - 1],
                [x + 11.6, y + 3.4],
              ]}
              w={1.6}
              o={0.5}
            />
          </g>
        );
      })}
      <g data-x={430}>
        <At x={452} y={-88} s={1.12}>
          <Move m="tip" t={5} x={-16} y={0}>
            {[-12, -3, 6].map((y, i) => (
              <Move key={y} m="ripple" d={i * 0.5} t={2.2} x={-18} y={y}>
                <Shape
                  p={[
                    [-16, y - 1],
                    [-25, y - 7],
                    [-37, y - 6],
                    [-31, y],
                    [-35, y + 5],
                    [-25, y + 5],
                    [-16, y + 7],
                  ]}
                  f={i % 2 ? C.green : C.yellow}
                  w={2}
                />
              </Move>
            ))}
            <Tube2 />
            <Shape
              p={[
                [-22, -13],
                [-13, -24],
                [4, -27],
                [18, -19],
                [27, -13],
                [36, -11],
                [39, -3],
                [33, 3],
                [20, 5],
                [-4, 14],
                [-18, 12],
              ]}
              f={C.red}
              w={2.7}
            />
            <Move m="nod" t={2.4} x={-6} y={8}>
              <Shape
                p={[
                  [-8, 8],
                  [6, 7],
                  [22, 8],
                  [31, 11],
                  [27, 18],
                  [12, 20],
                  [-6, 18],
                ]}
                f={C.red}
                w={2.4}
              />
              <Stroke
                p={[
                  [0, 11],
                  [14, 11],
                  [26, 13],
                ]}
                w={2}
                c={C.orange}
              />
            </Move>
            {[8, 15, 22, 29].map(x => (
              <Poly
                key={x}
                p={[
                  [x, 4.5],
                  [x + 5, 4],
                  [x + 2.4, 10],
                ]}
                f={C.white}
                w={1.3}
                r={0.6}
              />
            ))}
            <Hatch x={-13} y={9} n={4} gx={3.4} gy={-0.4} dx={3} dy={-6} />
            <Round x={4} y={-12} r={7} f={C.white} />
            <Move m="blink" d={1} x={6} y={-11}>
              <Dot x={6} y={-11} r={3.3} />
              <Dot x={7.2} y={-12.4} r={1} f={C.white} />
            </Move>
            <Stroke
              p={[
                [-5, -20],
                [4, -24],
                [13, -19],
              ]}
              w={4.4}
              c={C.yellow}
            />
            <Dot x={33} y={-6.4} r={1.8} />
            <Dot x={-9} y={0} r={3.4} f={C.pink} o={0.5} />
            <Move m="ripple" d={0.4} x={34} y={-2}>
              <Stroke
                p={[
                  [34, -2],
                  [44, -10],
                  [53, -5],
                  [60, -10],
                ]}
                w={2.6}
              />
            </Move>
            <Move m="ripple" d={1.2} x={34} y={2}>
              <Stroke
                p={[
                  [33, 2],
                  [43, 2],
                  [50, 8],
                  [57, 5],
                ]}
                w={2.6}
              />
            </Move>
          </Move>
        </At>
      </g>
    </g>
  );
};

/** Antlers. */
const Tube2 = () => (
  <>
    {(
      [
        [
          [-6, -23],
          [-12, -34],
          [-9, -45],
        ],
        [
          [-11, -32],
          [-19, -38],
        ],
        [
          [9, -24],
          [11, -36],
          [20, -44],
        ],
        [
          [11, -34],
          [5, -42],
        ],
      ] as Point[][]
    ).map((p, i) => (
      <g key={i}>
        <Stroke p={p} w={6} a={0} z={0.1} />
        <Stroke p={p} w={2.8} c={C.yellow} a={0} z={0.1} />
      </g>
    ))}
  </>
);

const LunarNewYear = () => (
  <Stage
    sky={
      <>
        <Parallax depth={0.5} className="absolute inset-0">
          <Cloud at={[24, 30, 0.85]} phone={[158, 8, 0.5]} d={6} />
          <Cloud at={[1224, 24, 0.95]} phone={[726, 20, 0.5]} d={21} />
        </Parallax>
        <Burst at={[122, 260, 1.4]} c={C.red} d={1} />
        <Burst at={[-400, 0, 1]} phone={[520, 52, 0.75]} c={C.red} d={2} />
        <Burst at={[1318, 250, 1.5]} c={C.yellow} c2={C.red} d={4} />
      </>
    }
    front={
      <>
        <Actor at={[48, 748, 1.3]}>
          <Gift f={C.red} r={C.yellow} />
        </Actor>
        <Actor at={[700, 748, 1.35]} phone={[500, 752, 1.2]}>
          {[
            [-10, -7],
            [10, -7],
            [0, -20],
          ].map(([x, y], i) => (
            <Round key={i} x={x} y={y} r={8.8} f={C.orange} />
          ))}
          <Shape
            p={[
              [0, -29],
              [6, -35],
              [12, -32],
              [6, -27.6],
            ]}
            f={C.green}
            w={1.7}
          />
          <Heart x={26} y={-4} s={0.6} f={C.red} w={1.4} />
        </Actor>
      </>
    }
    middle={
      <>
        {/* On phones the dragon's head leads the way in from the left. */}
        <Actor at={[664, 674, 1.16]} phone={[402, 672, 0.82]} box={[-580, -160, 1120, 215]}>
          <Dragon />
        </Actor>
        <Actor at={[1340, 712, 1.85]} phone={[806, 742, 1.15]}>
          <Person
            shirt={C.blue}
            hair="ginger"
            style="bob"
            face={-1}
            happy
            m="hop"
            d={1}
            arms={[
              {
                p: left(UP),
                m: 'wave',
                hold: (
                  <At x={-14} y={-38} s={0.85} r={-8}>
                    <RedEnvelope />
                  </At>
                ),
              },
              { p: UP },
            ]}
          />
        </Actor>
      </>
    }
  />
);

export default LunarNewYear;
