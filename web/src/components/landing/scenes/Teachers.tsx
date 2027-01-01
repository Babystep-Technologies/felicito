import { Parallax } from '@/components/doodles';
import {
  At,
  Box,
  C,
  Dot,
  Hatch,
  Heart,
  Move,
  Poly,
  Shape,
  squiggle,
  Stroke,
  Written,
} from '../draw';
import { left, Person, REACH, UP } from '../people';
import { Apple, Bird, Books, Cloud, GrassTuft, Signers, Tree } from '../props';
import { Actor, Stage } from '../stage';

const Pane = ({ x, y, w = 11, h = 14 }: { x: number; y: number; w?: number; h?: number }) => (
  <>
    <Box x={x} y={y} w={w} h={h} f={C.window} pen={2} />
    <Stroke
      p={[
        [x + w / 2, y],
        [x + w / 2 + 0.3, y + h],
      ]}
      w={1.4}
      a={0}
      z={0}
    />
    <Stroke
      p={[
        [x, y + h / 2],
        [x + w, y + h / 2 - 0.3],
      ]}
      w={1.4}
      a={0}
      z={0}
    />
  </>
);

const Schoolhouse = () => (
  <>
    <Box x={-56} y={-40} w={112} h={40} f={C.red} />
    {/* A few bricks, the way you'd suggest them rather than draw them all. */}
    {[
      [-52, -34],
      [-44, -9],
      [-24, -36],
      [22, -8],
      [48, -32],
      [40, -7],
      [-34, -5],
    ].map(([x, y]) => (
      <Stroke
        key={x}
        p={[
          [x, y],
          [x + 5, y - 0.4],
        ]}
        w={1.5}
        o={0.35}
      />
    ))}
    <Poly
      p={[
        [-62, -38],
        [-41, -58],
        [41, -58],
        [62, -38],
      ]}
      f={C.blue}
      r={3}
    />
    <Hatch x={-46} y={-42} n={6} gx={5} gy={0} dx={3} dy={-7} o={0.24} />
    <Hatch x={20} y={-42} n={6} gx={5.4} gy={0} dx={-2} dy={-7} o={0.24} />
    <Box x={-15} y={-76} w={30} h={76} f={C.red} />
    <Poly
      p={[
        [-20, -74],
        [0, -95],
        [20, -74],
      ]}
      f={C.blue}
      r={3}
    />
    <Shape
      p={[
        [-7, -53],
        [-7, -63],
        [-4, -69],
        [0, -71],
        [4, -69],
        [7, -63],
        [7, -53],
        [0, -52.6],
      ]}
      f="#7d2c2a"
      w={2}
    />
    <Move m="swing" t={3} x={0} y={-68}>
      <Shape
        p={[
          [-4.6, -57],
          [-3.4, -64.6],
          [0, -67.4],
          [3.4, -64.6],
          [4.6, -57],
          [0, -56.4],
        ]}
        f={C.yellow}
        w={1.7}
      />
      <Dot x={0} y={-55.2} r={1.4} />
    </Move>
    <Box x={-8} y={-28} w={16} h={28} f={C.brown} pen={2.2} />
    <Stroke
      p={[
        [0, -26],
        [0.4, -14],
        [0, -2],
      ]}
      w={1.5}
      o={0.6}
    />
    <Dot x={3.4} y={-13} r={1.3} f={C.yellow} />
    {[-48, -31, 20, 37].map(x => (
      <Pane key={x} x={x} y={-28} />
    ))}
    <Stroke
      p={[
        [0, -95],
        [0.5, -104],
        [0, -114],
      ]}
      w={2.4}
      a={0}
      z={0}
    />
    <Move m="ripple" x={0} y={-108}>
      <Shape
        p={[
          [0, -114],
          [7, -113],
          [13, -115],
          [20, -113],
          [19, -107],
          [20, -102],
          [13, -104],
          [7, -102],
          [0, -103],
        ]}
        f={C.yellow}
        w={2}
      />
    </Move>
  </>
);

const Page = () => (
  <>
    <Written after={0.5} t={0.9}>
      <At x={-24} y={-48} s={1.12}>
        <Apple />
      </At>
    </Written>
    <Written after={1.6}>
      <Stroke p={squiggle(-39, -36, 28, 3, 1.7)} w={2.5} c={C.blue} />
    </Written>
    <Written after={2.7}>
      <Stroke p={squiggle(10, -66, 28, 3, 1.7)} w={2.5} c={C.green} />
    </Written>
    <Written after={3.9}>
      <Stroke p={squiggle(10, -52, 21, 3, 1.5)} w={2.5} c={C.yellow} />
    </Written>
    <Written after={4.8}>
      <Heart x={27} y={-41} s={1.1} />
    </Written>
  </>
);

const Teachers = () => (
  <Stage
    sky={
      <Parallax depth={0.5} className="absolute inset-0">
        <Cloud at={[24, 40, 0.9]} phone={[158, 12, 0.62]} d={6} />
        <Cloud at={[1214, 30, 1]} phone={[716, 30, 0.56]} d={21} />
      </Parallax>
    }
    back={
      <>
        <Actor at={[48, 656, 1.35]}>
          <Tree v={1} />
        </Actor>
        <Actor at={[1394, 648, 1.4]} phone={[824, 690, 1]}>
          <Tree v={2} f={C.darkGreen} d={3} />
        </Actor>
        <Actor at={[428, 638, 0.95]} phone={[460, 642, 0.9]}>
          <Tree d={1.5} />
        </Actor>
      </>
    }
    middle={
      <>
        <Actor at={[234, 704, 2.15]} phone={[290, 702, 1.6]} box={[-70, -120, 140, 125]}>
          <Schoolhouse />
        </Actor>
        <Actor at={[1184, 706, 2]} phone={[700, 738, 1.45]} box={[-85, -95, 170, 105]}>
          <Signers small page={<Page />} shirts={[C.yellow, C.pink]} />
        </Actor>
      </>
    }
    front={
      <>
        <Actor at={[664, 742, 1.7]} phone={[500, 748, 1.35]} box={[-50, -60, 100, 65]}>
          <At x={-27}>
            <Person
              shirt={C.green}
              skin={1}
              hair="brown"
              style="bun"
              face={1}
              happy
              d={0.9}
              arms={[{ p: REACH }]}
            />
          </At>
          <At x={22} s={0.78}>
            <Person
              shirt={C.blue}
              face={-1}
              d={2.4}
              arms={[
                {
                  p: left(REACH),
                  d: 0.9,
                  hold: (
                    <At x={-22} y={-15} s={0.66}>
                      <Apple />
                    </At>
                  ),
                },
              ]}
            />
          </At>
        </Actor>
        <Actor at={[866, 746, 1.45]}>
          <Books />
          <Move m="wiggle" d={3} x={0} y={-33}>
            <At y={-33} s={0.8}>
              <Apple />
            </At>
          </Move>
        </Actor>
        <Actor at={[554, 742, 1.4]}>
          <Person
            shirt={C.yellow}
            hair="ginger"
            style="bob"
            face={1}
            happy
            m="hop"
            d={1.8}
            arms={[{ p: UP, m: 'wave' }, { p: left(UP) }]}
          />
        </Actor>
        <Bird at={[960, 746, 0.86]} />
        <GrassTuft at={[452, 740, 1]} phone={[196, 746, 1]} />
        <GrassTuft at={[1060, 750, 1]} d={2} />
      </>
    }
  />
);

export default Teachers;
