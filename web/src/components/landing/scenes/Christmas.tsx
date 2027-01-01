import { Parallax } from '@/components/doodles';
import { C, Move, Star } from '../draw';
import { Bird, Bulb, Cloud, Gift, Pine, Signers, Snowman } from '../props';
import { Actor, Stage, type HillColors } from '../stage';
import { Snowfall } from '../weather';

const SNOW: HillColors = ['#ffffff', '#eef3ff', '#dfe8fb'];

const BAUBLES = [
  [-20, -17, C.red],
  [1, -19, C.yellow],
  [20, -16, C.blue],
  [-12, -40, C.yellow],
  [11, -41, C.pink],
  [-5, -62, C.red],
  [7, -65, C.blue],
] as const;

const Christmas = () => (
  <Stage
    hills={SNOW}
    sky={
      <Parallax depth={0.5} className="absolute inset-0">
        <Cloud at={[24, 40, 0.9]} phone={[158, 12, 0.62]} d={6} />
        <Cloud at={[1214, 30, 1]} phone={[716, 30, 0.56]} d={21} />
      </Parallax>
    }
    back={
      <>
        <Actor at={[56, 652, 1.35]} phone={[184, 640, 1]}>
          <Pine snow d={1} />
        </Actor>
        <Actor at={[404, 634, 1]} phone={[470, 640, 0.9]}>
          <Pine snow d={3} />
        </Actor>
        <Actor at={[1024, 668, 1]} phone={[640, 672, 0.9]}>
          <Pine snow d={2} />
        </Actor>
        <Actor at={[1390, 650, 1.5]} phone={[822, 690, 1.1]}>
          <Pine snow d={4.4} />
        </Actor>
      </>
    }
    middle={
      <>
        <Actor at={[222, 706, 2.25]} phone={[300, 700, 1.9]} box={[-60, -115, 120, 125]}>
          <Pine snow>
            {BAUBLES.map(([x, y, f], i) => (
              <Bulb key={f + x} x={x} y={y} f={f} d={i * 0.7} />
            ))}
            <Move m="nod" d={1} t={5} x={0} y={-92}>
              <Star x={0} y={-98} r={10} />
            </Move>
          </Pine>
        </Actor>
        <Actor at={[336, 712, 1.75]} phone={[396, 712, 1.4]}>
          <Gift f={C.red} r={C.green} d={1} />
        </Actor>
        <Actor at={[124, 716, 1.6]} phone={[212, 714, 1.2]}>
          <Gift f={C.blue} r={C.yellow} d={4} />
        </Actor>
        <Actor at={[1212, 708, 1.95]} phone={[694, 738, 1.4]} box={[-85, -95, 170, 105]}>
          <Signers hats={['beanie', 'santa']} shirts={[C.red, C.green]} />
        </Actor>
      </>
    }
    front={
      <>
        <Actor at={[640, 742, 1.55]} phone={[500, 746, 1.25]}>
          <Snowman />
        </Actor>
        <Bird at={[742, 742, 0.86]} phone={[566, 750, 0.75]} color={C.red} />
        <Actor at={[862, 746, 1.4]}>
          <Gift f={C.green} r={C.red} d={2.6} />
        </Actor>
      </>
    }
    weather={<Snowfall />}
  />
);

export default Christmas;
