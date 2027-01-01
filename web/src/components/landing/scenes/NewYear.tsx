import { Parallax } from '@/components/doodles';
import { newYearFor } from '@/lib/landingOccasion';
import { At, C, Move, Stroke } from '../draw';
import { left, Person, UP } from '../people';
import { Burst, Bird, Cloud, Confetti, GrassTuft, Invitation, Tree } from '../props';
import { Actor, Stage } from '../stage';

const COLORS = [C.pink, C.yellow, C.blue, C.green];

/** The year on four garden stakes, in the headline's own lettering. */
const Year = ({ year }: { year: number }) => (
  <>
    {String(year)
      .split('')
      .map((digit, i) => (
        <Move key={i} m="sway" d={i * 1.7} t={6} x={-63 + i * 42} y={0}>
          <At x={-63 + i * 42} y={i % 2 ? 1 : -1} r={[-3, 2, -1.5, 3][i]}>
            <Stroke
              p={[
                [0, 0],
                [0.8, -14],
                [0, -28],
              ]}
              w={3}
              a={0}
              z={0}
            />
            <text
              y={-22}
              textAnchor="middle"
              className="font-display"
              fontSize={56}
              fill={COLORS[i]}
              stroke={C.ink}
              strokeWidth={5.4}
              strokeLinejoin="round"
              paintOrder="stroke"
            >
              {digit}
            </text>
          </At>
        </Move>
      ))}
  </>
);

const NewYear = () => (
  <Stage
    sky={
      <>
        <Parallax depth={0.5} className="absolute inset-0">
          <Cloud at={[24, 30, 0.8]} phone={[158, 8, 0.5]} d={6} />
          <Cloud at={[1238, 24, 0.9]} phone={[726, 20, 0.5]} d={21} />
        </Parallax>
        <Burst at={[128, 250, 1.75]} d={1.2} />
        <Burst at={[322, 452, 1.1]} phone={[420, 54, 0.75]} c={C.blue} d={3.4} />
        <Burst at={[1308, 246, 1.85]} c={C.green} d={5} />
        <Burst at={[1112, 462, 1.1]} phone={[596, 50, 0.75]} c={C.pink} c2={C.blue} d={2.3} />
        <Burst at={[-400, 0, 1]} phone={[560, 590, 1.15]} c={C.green} d={4.6} low />
      </>
    }
    back={
      <>
        <Actor at={[44, 654, 1.2]} phone={[184, 640, 1]}>
          <Tree v={2} />
        </Actor>
        <Actor at={[1396, 648, 1.3]} phone={[824, 690, 1]}>
          <Tree v={1} f={C.darkGreen} d={3} />
        </Actor>
      </>
    }
    middle={
      <>
        <Actor at={[228, 706, 2]} phone={[320, 702, 1.55]} box={[-70, -75, 140, 80]}>
          <At x={-38}>
            <Person
              shirt={C.blue}
              hair="brown"
              style="bob"
              face={1}
              hat="party"
              d={0.4}
              arms={[{ p: UP, m: 'wave' }]}
            />
          </At>
          <At x={0} y={1}>
            <Person
              shirt={C.yellow}
              skin={2}
              happy
              m="hop"
              hat="party"
              d={1.1}
              arms={[{ p: UP }, { p: left(UP) }]}
            />
          </At>
          <At x={38} y={-1}>
            <Person
              shirt={C.pink}
              skin={1}
              style="bun"
              face={-1}
              d={2.6}
              arms={[{ p: left(UP), m: 'wave', d: 2 }, { p: UP }]}
            />
          </At>
        </Actor>
        <Actor at={[1200, 704, 2]} phone={[700, 734, 1.5]}>
          <Invitation f={C.blue} flap="#1f5fd0" />
        </Actor>
        <Actor at={[1322, 708, 1.95]} phone={[790, 740, 1.45]}>
          <Person
            shirt={C.green}
            hair="ginger"
            face={-1}
            happy
            m="hop"
            hat="party"
            d={2.9}
            arms={[
              { p: left(UP), m: 'wave' },
              { p: UP, d: 1 },
            ]}
          />
        </Actor>
        {(
          [
            [54, 520, 0, 30],
            [434, 560, 1, -20],
            [1010, 570, 2, 40],
            [1396, 490, 3, -30],
            [500, 590, 3, 60],
            [930, 590, 1, 10],
            [392, 480, 2, 15],
            [1060, 500, 0, -50],
          ] as const
        ).map(([x, y, c, r], i) => (
          <Confetti
            key={x}
            at={[x, y, 1.8]}
            phone={i < 4 ? [200 + i * 190, 600 - (i % 2) * 30, 1.5] : undefined}
            c={c}
            r={r}
          />
        ))}
      </>
    }
    front={
      <>
        <Actor at={[706, 744, 1.55]} phone={[512, 748, 0.95]} box={[-95, -75, 190, 80]}>
          <Year year={newYearFor(new Date())} />
        </Actor>
        <Bird at={[876, 744, 0.86]} color={C.yellow} />
        <GrassTuft at={[470, 742, 1]} phone={[190, 746, 1]} />
        <GrassTuft at={[1010, 748, 1]} d={2} />
      </>
    }
  />
);

export default NewYear;
