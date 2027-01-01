import { Parallax } from '@/components/doodles';
import { At, C, Move } from '../draw';
import { left, Person, REACH, UP } from '../people';
import { Bird, Butterfly, Cloud, Daisy, Note, Tree, Tulip } from '../props';
import { Actor, Stage } from '../stage';

const TULIPS = [C.pink, C.red, C.yellow, C.lilac];

/** One flower of the field. Delays follow x, so a breeze crosses the meadow. */
const Flower = ({ i, n, phone }: { i: number; n: number; phone?: boolean }) => {
  const x = phone ? 168 + i * (668 / n) : 22 + i * (1400 / n);
  const y = 750 - ((i * 37) % 11) - (phone ? 0 : 3);
  const s = (phone ? 1.25 : 1.55) + ((i * 29) % 7) * 0.06;
  const d = 30 - i * 0.28;
  return (
    <Actor
      at={phone ? [-400, 0, 1] : [x, y, s]}
      phone={phone ? [x, y, s] : undefined}
      box={[-14, -40, 28, 42]}
    >
      {i % 3 === 1 ? (
        <Daisy h={12 + ((i * 13) % 6)} d={d} />
      ) : (
        <Tulip f={TULIPS[i % 4]} h={15 + ((i * 17) % 8)} d={d} />
      )}
    </Actor>
  );
};

const Bouquet = () => (
  <>
    <At x={-5} r={-16}>
      <Tulip f={C.red} h={17} />
    </At>
    <At x={6} r={17}>
      <Tulip f={C.pink} h={17} d={2} />
    </At>
    <At>
      <Tulip f={C.yellow} h={22} d={1} />
    </At>
  </>
);

const MothersDay = () => (
  <Stage
    sky={
      <>
        <Parallax depth={0.5} className="absolute inset-0">
          <Cloud at={[24, 40, 0.9]} phone={[158, 12, 0.62]} d={6} />
          <Cloud at={[1214, 30, 1]} phone={[716, 30, 0.56]} d={21} />
        </Parallax>
        <Butterfly at={[110, 440, 1.5]} f={C.blue} />
        <Butterfly at={[396, 548, 1.4]} phone={[460, 600, 1.2]} f={C.pink} d={5} />
        <Butterfly at={[1044, 560, 1.45]} f={C.yellow} d={9} />
      </>
    }
    back={
      <>
        <Actor at={[62, 654, 1.5]} phone={[196, 638, 1.2]}>
          <Tree f={C.blush} v={0} />
        </Actor>
        <Actor at={[1384, 650, 1.55]} phone={[816, 690, 1.2]}>
          <Tree f={C.blush} v={1} d={2} />
        </Actor>
        <Actor at={[990, 672, 0.9]}>
          <Tree v={2} d={4} />
        </Actor>
      </>
    }
    middle={
      <>
        <Actor at={[252, 704, 2.2]} phone={[330, 700, 1.75]}>
          <At x={-23}>
            <Person
              shirt={C.pink}
              skin={1}
              hair="brown"
              style="bun"
              face={1}
              happy
              d={0.5}
              arms={[{ p: REACH }]}
            />
          </At>
          <At x={25} s={0.72}>
            <Person
              shirt={C.blue}
              hair="brown"
              skin={1}
              face={-1}
              d={1.9}
              arms={[{ p: left(REACH), d: 0.5 }]}
            />
          </At>
          <Move m="bob" t={4.2}>
            <At x={3} y={-7} s={0.66}>
              <Note c={C.red} />
            </At>
          </Move>
        </Actor>
        <Actor at={[1186, 704, 2.2]} phone={[690, 736, 1.7]}>
          <At x={-25}>
            <Person shirt={C.green} skin={2} style="bob" face={1} d={2.7} arms={[{ p: REACH }]} />
          </At>
          <At x={34} s={0.7}>
            <Person
              shirt={C.yellow}
              skin={2}
              style="bun"
              face={-1}
              happy
              m="hop"
              d={1.1}
              arms={[{ p: UP, m: 'wave' }, { p: left(REACH) }]}
            />
          </At>
          <At x={4} y={-13} s={0.72}>
            <Bouquet />
          </At>
        </Actor>
        <Bird at={[716, 692, 0.95]} phone={[520, 678, 0.85]} />
      </>
    }
    front={
      <>
        {Array.from({ length: 36 }, (_, i) => (
          <Flower key={i} i={i} n={36} />
        ))}
        {Array.from({ length: 16 }, (_, i) => (
          <Flower key={`p${i}`} i={i} n={16} phone />
        ))}
      </>
    }
  />
);

export default MothersDay;
