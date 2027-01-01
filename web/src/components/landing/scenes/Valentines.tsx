import type { CSSProperties } from 'react';
import { Parallax } from '@/components/doodles';
import { At, C, Hatch, Heart, Move, Poly, Shape, Stroke } from '../draw';
import { left, Person, REACH, UP } from '../people';
import { Bird, Cloud, Envelope, Note, Tree, Tulip } from '../props';
import { Actor, Stage, type HillColors } from '../stage';

const PINK_HILLS: HillColors = ['#ffe3f5', '#ffb3df', '#ff85cf'];

const LETTERS = [
  [-22, -74, C.pink, C.white],
  [-3, -63, C.white, C.red],
  [19, -77, C.yellow, C.red],
  [7, -88, C.blue, C.pink],
] as const;

/** A tree shaped like a heart, hung with letters. */
const LetterTree = () => (
  <>
    <Poly
      p={[
        [-5, -42],
        [5, -42],
        [8, 0],
        [-8, 0],
      ]}
      f={C.brown}
    />
    <Stroke
      p={[
        [-1.6, -32],
        [-0.4, -18],
        [-2.4, -5],
      ]}
      w={1.5}
      o={0.45}
    />
    <Stroke
      p={[
        [3, -26],
        [3.4, -14],
      ]}
      w={1.3}
      o={0.4}
    />
    <Move m="sway" d={1} x={0} y={-38}>
      <Shape
        p={[
          [0, -35],
          [-13, -43],
          [-26, -53],
          [-36, -65],
          [-40, -79],
          [-35, -92],
          [-23, -98],
          [-10, -95],
          [0, -84],
          [11, -96],
          [25, -97],
          [36, -90],
          [39, -77],
          [35, -63],
          [25, -52],
          [12, -42],
        ]}
        f={C.red}
        w={2.8}
      />
      <Hatch x={19} y={-50} n={6} gx={3.2} gy={-5.5} dx={5} dy={-6} />
      <Stroke
        p={[
          [-33, -76],
          [-31, -86],
          [-23, -92],
        ]}
        w={2.6}
        c={C.white}
        o={0.55}
      />
      {LETTERS.map(([x, y, f, seal], i) => (
        <Move key={x} m="swing" d={i * 1.3} t={4.4 + i * 0.4} x={x} y={y - 8}>
          <Stroke
            p={[
              [x, y - 8],
              [x + 0.6, y - 3],
              [x, y + 2],
            ]}
            w={1.5}
            a={0}
            z={0}
          />
          <At x={x} y={y + 11} r={i % 2 ? 5 : -4}>
            <At s={0.4}>
              <Envelope f={f} seal={seal} />
            </At>
          </At>
        </Move>
      ))}
    </Move>
  </>
);

/** Small hearts drifting up from the couple, one after another. */
const Hearts = () => (
  <>
    {[C.red, C.pink, C.white, C.red].map((f, i) => (
      <g key={i} style={{ '--ls-rest': `${-14 - i * 34}px` } as CSSProperties}>
        <Move m="rise" d={i * 2.75} x={-8 + i * 6} y={-58}>
          <Move m="drift" d={i * 1.9} t={2.6 + i * 0.3} x={-8 + i * 6} y={-58}>
            <Heart x={-8 + i * 6} y={-58} s={0.8 + (i % 2) * 0.35} f={f} w={1.8} />
          </Move>
        </Move>
      </g>
    ))}
  </>
);

const Valentines = () => (
  <Stage
    hills={PINK_HILLS}
    sky={
      <Parallax depth={0.5} className="absolute inset-0">
        <Cloud at={[24, 40, 0.9]} phone={[158, 12, 0.62]} d={6} />
        <Cloud at={[1214, 30, 1]} phone={[716, 30, 0.56]} d={21} />
      </Parallax>
    }
    back={
      <>
        <Actor at={[1388, 650, 1.35]} phone={[820, 690, 1.1]}>
          <Tree f="#ff9ad8" v={1} />
        </Actor>
        <Actor at={[420, 636, 0.9]}>
          <Tree f="#ff9ad8" v={2} d={3} />
        </Actor>
      </>
    }
    middle={
      <>
        <Actor at={[184, 708, 2.6]} phone={[280, 702, 2]} box={[-50, -105, 100, 110]}>
          <LetterTree />
        </Actor>
        <Actor at={[338, 708, 1.85]} phone={[398, 704, 1.45]}>
          <Person
            shirt={C.blue}
            skin={2}
            face={-1}
            d={1.2}
            arms={[{ p: left(UP), m: 'toss', t: 5 }]}
          />
        </Actor>
        <Actor at={[1196, 706, 2.1]} phone={[706, 738, 1.55]} box={[-60, -170, 120, 175]}>
          <Hearts />
          <At x={-31}>
            <Person shirt={C.blue} hair="brown" face={1} d={0.7} arms={[{ p: REACH }]} />
          </At>
          <At x={31}>
            <Person
              shirt={C.pink}
              skin={1}
              style="bun"
              face={-1}
              happy
              d={2.3}
              arms={[{ p: left(REACH), d: 2 }]}
            />
          </At>
          <Move m="bob" t={4.4}>
            <At y={-7} s={0.92}>
              <Note c={C.red} />
            </At>
          </Move>
        </Actor>
      </>
    }
    front={
      <>
        <Bird at={[688, 744, 0.9]} phone={[500, 750, 0.8]} color={C.pink} />
        <Bird at={[746, 745, 0.9]} phone={[554, 752, 0.8]} flip />
        <Actor at={[717, 690, 1.5]} phone={[527, 700, 1.3]}>
          <Move m="float">
            <Heart y={-6} s={1.1} f={C.red} />
          </Move>
        </Actor>
        {[508, 536, 561, 872, 898, 926].map((x, i) => (
          <Actor
            key={x}
            at={[x, 746, 1.7 + (i % 3) * 0.14]}
            phone={i % 2 ? undefined : [200 + i * 110, 750, 1.4]}
          >
            <Tulip f={[C.red, C.pink, C.white][i % 3]} h={16 + (i % 3) * 3} d={i * 0.8} />
          </Actor>
        ))}
      </>
    }
  />
);

export default Valentines;
