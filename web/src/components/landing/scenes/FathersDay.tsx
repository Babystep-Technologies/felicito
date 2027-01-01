import { Parallax } from '@/components/doodles';
import type { Point } from '@/components/doodles/ink';
import { At, C, Heart, Move, Poly, squiggle, Star, Stroke, Written } from '../draw';
import { left, Person, UP } from '../people';
import { Bird, Cloud, Envelope, Gift, GrassTuft, Signers, Tree } from '../props';
import { Actor, Stage } from '../stage';

// The string, from Dad's hand up to the kite.
const HAND: Point = [-14, -36];
const STRING: Point[] = [HAND, [-22, -70], [-33, -102], [-46, -131], [-60, -157], [-74, -181]];

/** Dad flying a kite with letters for a tail. Everything turns about his hand. */
const KiteFlying = () => (
  <>
    <Move m="kite" x={HAND[0]} y={HAND[1]}>
      <Stroke p={STRING} w={1.8} c={C.sky} a={0} z={0} />
      {(
        [
          [-29, -92, C.yellow],
          [-40, -119, C.green],
          [-52, -143, C.pink],
        ] as const
      ).map(([x, y, f], i) => (
        <Move key={x} m="swing" d={i * 0.9} t={3.6 + i * 0.5} x={x} y={y}>
          <At x={x} y={y + 8} r={i % 2 ? 12 : -10}>
            <At s={0.44}>
              <Envelope f={f} seal={C.white} />
            </At>
          </At>
        </Move>
      ))}
      <Move m="nod" t={4} x={-70} y={-166}>
        <At x={-75} y={-184} r={17}>
          <Poly
            p={[
              [0, -24],
              [17, 0],
              [0, 27],
              [-17, 0],
            ]}
            f={C.blue}
          />
          <Poly
            p={[
              [0, -24],
              [17, 0],
              [0, 0],
            ]}
            f={C.yellow}
            w={2}
            r={1}
          />
          <Poly
            p={[
              [0, 27],
              [-17, 0],
              [0, 0],
            ]}
            f={C.yellow}
            w={2}
            r={1}
          />
          <Move m="ripple" x={0} y={27}>
            <Stroke
              p={[
                [0, 27],
                [5, 34],
                [-2, 41],
                [4, 49],
              ]}
              w={2}
              c={C.sky}
            />
          </Move>
        </At>
      </Move>
    </Move>
    <Person
      shirt={C.green}
      skin={2}
      face={-1}
      d={0.8}
      arms={[{ p: left(UP), m: 'hold', t: 9, d: 0 }]}
    />
    <At x={36} s={0.72}>
      <Person
        shirt={C.yellow}
        skin={2}
        face={-1}
        happy
        m="hop"
        d={1.6}
        arms={[{ p: UP, m: 'wave' }, { p: left(UP) }]}
      />
    </At>
  </>
);

const Page = () => (
  <>
    <Written after={0.5} t={0.8}>
      <Star x={-24} y={-62} r={12} />
    </Written>
    <Written after={1.5}>
      <Stroke p={squiggle(-39, -41, 28, 3, 1.7)} w={2.5} c={C.blue} />
    </Written>
    <Written after={2.6} t={0.8}>
      <Heart x={24} y={-64} s={1.7} f={C.blue} />
    </Written>
    <Written after={3.6}>
      <Stroke p={squiggle(10, -45, 27, 3, 1.7)} w={2.5} c={C.green} />
    </Written>
  </>
);

const FathersDay = () => (
  <Stage
    sky={
      <Parallax depth={0.5} className="absolute inset-0">
        <Cloud at={[236, 24, 0.7]} phone={[158, 12, 0.5]} d={6} />
        <Cloud at={[1214, 30, 1]} phone={[716, 30, 0.56]} d={21} />
      </Parallax>
    }
    back={
      <>
        <Actor at={[52, 656, 1.25]} phone={[190, 640, 1.1]}>
          <Tree v={2} />
        </Actor>
        <Actor at={[1386, 650, 1.5]} phone={[824, 690, 1.1]}>
          <Tree v={1} f={C.darkGreen} d={2} />
        </Actor>
        <Actor at={[456, 644, 0.85]}>
          <Tree d={4} />
        </Actor>
      </>
    }
    middle={
      <>
        <Actor at={[266, 706, 1.95]} phone={[372, 702, 1.15]} box={[-110, -220, 180, 225]}>
          <KiteFlying />
        </Actor>
        <Actor at={[1184, 706, 2]} phone={[690, 738, 1.45]} box={[-85, -95, 170, 105]}>
          <Signers small page={<Page />} shirts={[C.pink, C.blue]} />
        </Actor>
      </>
    }
    front={
      <>
        <Actor at={[694, 745, 1.55]} phone={[520, 750, 1.2]}>
          <Gift f={C.blue} r={C.yellow} w={40} d={2} />
        </Actor>
        <Bird at={[792, 745, 0.86]} phone={[590, 752, 0.75]} />
        <GrassTuft at={[520, 740, 1]} phone={[196, 746, 1]} />
        <GrassTuft at={[920, 750, 1]} d={2} />
        <GrassTuft at={[1396, 746, 1.1]} d={3} />
      </>
    }
  />
);

export default FathersDay;
