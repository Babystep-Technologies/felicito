import type { CSSProperties } from 'react';
import { Parallax } from '@/components/doodles';
import { At, C, Move, type Pts } from '../draw';
import { left, Person, UP } from '../people';
import {
  Bird,
  Bunting,
  Cloud,
  Confetti,
  Envelope,
  Gift,
  GrassTuft,
  Invitation,
  Signers,
  Tree,
  WishList,
} from '../props';
import { Actor, Stage } from '../stage';

// An arm held well out to the side, clear of the face, to throw and catch with.
const OUT: Pts = [
  [5, -18],
  [13, -23],
  [22, -33],
];

/** Two friends tossing a 1-on-1 card back and forth. */
const Tossing = () => (
  <>
    <At x={-46}>
      <Person
        shirt={C.pink}
        skin={1}
        style="bun"
        face={1}
        d={0.6}
        arms={[{ p: OUT, m: 'toss', d: 0, t: 6 }]}
      />
    </At>
    <At x={62}>
      <Person
        shirt={C.blue}
        hair="ginger"
        face={-1}
        happy
        d={2.2}
        arms={[
          { p: left(OUT), m: 'catch', d: 3, t: 6 },
          { p: UP, d: 1 },
        ]}
      />
    </At>
    <g style={{ '--toss': '54px' } as CSSProperties}>
      <Move m="across">
        <Move m="over">
          <At x={-19} y={-35}>
            <Move m="tumble" x={0} y={-8}>
              <At s={0.74}>
                <Envelope />
              </At>
            </Move>
          </At>
        </Move>
      </Move>
    </g>
  </>
);

/** The everyday scene: one hillside, and friends using all four products on it. */
const Gathering = () => (
  <Stage
    sky={
      <Parallax depth={0.5} className="absolute inset-0">
        <Cloud at={[24, 40, 0.9]} phone={[158, 12, 0.62]} d={6} />
        <Cloud at={[1214, 30, 1]} phone={[716, 30, 0.56]} d={21} />
        <Cloud at={[62, 300, 0.5]} d={14} />
      </Parallax>
    }
    back={
      <>
        <Actor at={[86, 650, 1.5]} phone={[196, 636, 1.2]}>
          <Tree />
        </Actor>
        <Actor at={[1376, 648, 1.6]} phone={[806, 690, 1.2]}>
          <Tree v={1} f={C.darkGreen} d={2} />
        </Actor>
        <Actor at={[1306, 644, 0.8]}>
          <Tree v={2} d={4} />
        </Actor>
      </>
    }
    middle={
      <>
        <Actor at={[262, 704, 2]} phone={[316, 700, 1.55]} box={[-85, -95, 170, 105]}>
          <Signers />
        </Actor>
        <Actor at={[1150, 700, 2]} phone={[704, 732, 1.45]} box={[-75, -125, 200, 135]}>
          <Bunting a={[-66, -98]} b={[112, -116]} drop={13} n={9} />
          <Invitation />
        </Actor>
        <Actor at={[1290, 706, 1.8]} phone={[794, 738, 1.35]}>
          <Person
            shirt={C.yellow}
            skin={1}
            hair="ginger"
            style="bun"
            face={-1}
            happy
            m="hop"
            d={1.4}
            arms={[
              { p: UP, m: 'wave' },
              { p: left(UP), m: 'wave', d: 0.5 },
            ]}
          />
        </Actor>
        <Confetti at={[1092, 436, 1.8]} phone={[620, 600, 1.5]} c={2} r={40} />
        <Confetti at={[1404, 420, 1.8]} c={3} r={-30} />
        <Confetti at={[1000, 624, 1.7]} c={1} r={-20} />
        <Confetti at={[422, 546, 1.8]} c={1} r={-20} />
        <Confetti at={[38, 470, 1.8]} r={30} />
      </>
    }
    front={
      <>
        <Actor at={[566, 738, 1.65]} phone={[524, 744, 1.3]} box={[-75, -110, 155, 115]}>
          <Tossing />
        </Actor>
        <Actor at={[806, 742, 1.55]}>
          <WishList />
        </Actor>
        <Actor at={[868, 745, 1.6]}>
          <Gift d={2} />
        </Actor>
        <Bird at={[956, 742, 0.86]} phone={[424, 750, 0.8]} />
        <GrassTuft at={[432, 738, 1]} phone={[196, 744, 1]} />
        <GrassTuft at={[1030, 748, 1]} phone={[616, 752, 0.9]} d={2} />
        <GrassTuft at={[1398, 744, 1.1]} d={3.4} />
        <GrassTuft at={[92, 746, 1.1]} d={1.2} />
      </>
    }
  />
);

export default Gathering;
