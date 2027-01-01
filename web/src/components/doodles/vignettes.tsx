import { smoothClosedPath, wobblyCircle, type Point } from './ink';
import {
  PINK,
  BLUE,
  GREEN,
  YELLOW,
  PAPER,
  SKIN,
  HAIR,
  shape,
  line,
  softRect,
  cornered,
  heartPoints,
  twinkle,
  ground,
  Ink,
  Fill,
  Frame,
  makePerson,
  PersonFigure,
  pen,
} from './parts';
import { INK, type DoodleProps } from './shared';

/*
 * One small scene per product, for the marketing tiles, the create picker and empty
 * states. Drawn in the same brush-pen hand as the nature doodles (see ./ink): flat fills,
 * tapered ink outlines, shapes placed by hand and a little uneven, but always smooth.
 *
 *   group card  — friends gathered round one card, each signing it in their own color
 *   1-on-1 card — a note flying from one person straight to another
 *   invitation  — an invitation pulled from its envelope under party bunting
 *   registry    — a wish list, ticked off as gifts are claimed, beside a wrapped gift
 *
 * All paths are computed once at module load.
 */

// ---------------------------------------------------------------------- Group card

const GROUP = (() => {
  // The card stands open like a book: two panels meeting at the fold, their outer
  // edges a touch lower, so it reads as a folded greeting card seen from the front.
  const leftPanel = shape(
    cornered(
      [
        [45, 47],
        [80, 42.5],
        [80, 113],
        [45.6, 110],
      ],
      3
    ),
    2.8,
    3
  );
  const rightPanel = shape(
    cornered(
      [
        [80, 42.5],
        [115, 46.5],
        [114.4, 110.4],
        [80, 113],
      ],
      3
    ),
    2.8,
    4
  );
  const scribble = (from: number, to: number, y: number, seed: number) =>
    line(
      Array.from({ length: Math.round((to - from) / 5) + 1 }, (_, k) => {
        const x = from + k * 5;
        return [x, y + (k % 2 ? -2.6 : 0.4)] as const;
      }),
      2.2,
      seed,
      0.1,
      0.3
    );
  return {
    ground: ground(124, 1),
    leftPanel,
    rightPanel,
    // A soft shadow down the inside of the left panel, by the fold.
    shade: smoothClosedPath(
      cornered([
        [74, 44],
        [79.6, 43],
        [79.6, 112.6],
        [74, 112],
      ])
    ),
    heart: shape(heartPoints(62, 57, 0.85), 2, 6),
    // Everyone's message, each in their own pen, across both panels.
    scribbles: [
      { color: BLUE, d: scribble(52, 72, 71, 7) },
      { color: PINK, d: scribble(52, 67, 84, 9) },
      { color: GREEN, d: scribble(87, 108, 58, 8) },
      { color: '#e0a100', d: scribble(87, 102, 72, 10) },
      { color: BLUE, d: scribble(89, 104, 99, 11) },
    ],
    left: makePerson({
      x: 28,
      base: 124,
      shirt: BLUE,
      skin: SKIN[0],
      hair: HAIR.brown,
      hairStyle: 'bob',
      face: 1,
      seed: 40,
      arms: [
        [
          [33, 106],
          [42, 99],
          [52, 92],
        ],
      ],
    }),
    leftPen: pen(52, 92, 60, 92, 41),
    right: makePerson({
      x: 133,
      base: 124,
      shirt: GREEN,
      skin: SKIN[2],
      hair: HAIR.ink,
      hairStyle: 'short',
      face: -1,
      seed: 50,
      arms: [
        [
          [128, 106],
          [118, 100],
          [109, 96],
        ],
      ],
    }),
    rightPen: pen(109, 96, 100, 101, 51),
    // A third friend peeking over the top of the card, waiting for a turn.
    peek: makePerson({
      x: 96,
      base: 58,
      scale: 0.82,
      shirt: YELLOW,
      skin: SKIN[1],
      hair: HAIR.ginger,
      hairStyle: 'bun',
      mouth: 'open',
      seed: 60,
    }),
    peekHands: [
      shape(wobblyCircle(88, 43.5, 2.6, { count: 8, wobble: 0.15, seed: 61 }), 1.8, 61),
      shape(wobblyCircle(104, 45.4, 2.6, { count: 8, wobble: 0.15, seed: 62 }), 1.8, 62),
    ],
    hearts: [shape(heartPoints(28, 30, 0.75), 1.8, 70), shape(heartPoints(140, 46, 0.6), 1.8, 71)],
    twinkles: [twinkle(44, 18, 4.5, 72), twinkle(124, 22, 4, 74)],
  };
})();

/** Group card: friends gathered round one card, each adding a message in their own color. */
export const GroupCardVignette: React.FC<DoodleProps> = props => (
  <Frame {...props}>
    {/* The peeking friend sits behind the card; only head and fingertips show. */}
    <g clipPath="url(#group-peek)">
      <defs>
        <clipPath id="group-peek">
          <rect x="70" y="4" width="50" height="40" />
        </clipPath>
      </defs>
      <PersonFigure p={GROUP.peek} />
    </g>
    <Fill s={GROUP.rightPanel} fill={PAPER} />
    <Fill s={GROUP.leftPanel} fill={PAPER} />
    <path d={GROUP.shade} fill={INK} opacity={0.05} />
    <Fill s={GROUP.heart} fill={PINK} />
    {GROUP.scribbles.map(({ color, d }, i) => (
      <Ink key={i} d={d} color={color} />
    ))}
    {GROUP.peekHands.map((s, i) => (
      <Fill key={i} s={s} fill={SKIN[1]} />
    ))}
    <PersonFigure p={GROUP.left} />
    <Ink d={GROUP.leftPen} />
    <PersonFigure p={GROUP.right} />
    <Ink d={GROUP.rightPen} />
    {GROUP.hearts.map((s, i) => (
      <Fill key={i} s={s} fill={PINK} />
    ))}
    {GROUP.twinkles.flat().map((d, i) => (
      <Ink key={i} d={d} opacity={0.7} />
    ))}
    <Ink d={GROUP.ground} />
  </Frame>
);

// ---------------------------------------------------------------------- 1-on-1 card

const ONE = (() => {
  const plane: Point[] = cornered(
    [
      [90, 58],
      [116, 64],
      [96, 76],
      [97, 67],
    ],
    1.4
  );
  return {
    ground: ground(124, 2),
    sender: makePerson({
      x: 30,
      base: 124,
      shirt: BLUE,
      skin: SKIN[1],
      hair: HAIR.ink,
      hairStyle: 'bun',
      face: 1,
      seed: 80,
      arms: [
        [
          [35, 105],
          [42, 96],
          [46, 86],
        ],
      ],
    }),
    receiver: makePerson({
      x: 132,
      base: 124,
      shirt: PINK,
      skin: SKIN[0],
      hair: HAIR.ginger,
      hairStyle: 'bob',
      face: -1,
      mouth: 'open',
      seed: 90,
      arms: [
        [
          [126, 106],
          [119, 98],
          [116, 88],
        ],
        [
          [138, 106],
          [145, 98],
          [148, 88],
        ],
      ],
    }),
    // The note's flight: up from the sender's hand, one happy loop, then on to the other.
    trail: 'M48 82C50 60 58 44 70 40C82 36 88 48 82 54C76 60 66 50 72 42C78 34 88 44 90 58',
    plane: shape(plane, 2.3, 91),
    underWing: smoothClosedPath(
      cornered(
        [
          [114, 64.6],
          [97.6, 67.4],
          [94.6, 71.4],
        ],
        1
      )
    ),
    planeFold: line(
      [
        [116, 64],
        [97, 67],
        [93, 72],
      ],
      1.8,
      92,
      0.1,
      0.2
    ),
    heart: shape(heartPoints(80, 22, 0.95), 2, 93),
    twinkles: [twinkle(138, 60, 4, 94), twinkle(18, 64, 3.5, 96)],
  };
})();

/** 1-on-1 card: a single note flying from one person straight to another. */
export const OneOnOneVignette: React.FC<DoodleProps> = props => (
  <Frame {...props}>
    <path
      d={ONE.trail}
      fill="none"
      stroke={INK}
      strokeWidth={2}
      strokeLinecap="round"
      strokeDasharray="0.5 6"
      opacity={0.55}
    />
    <Fill s={ONE.heart} fill={BLUE} />
    <PersonFigure p={ONE.sender} />
    <PersonFigure p={ONE.receiver} />
    {/* Nosing down toward the person it's for. */}
    <g transform="translate(2 6) rotate(26 100 66) scale(1.2) translate(-16.7 -11)">
      <Fill s={ONE.plane} fill={PAPER} />
      <path d={ONE.underWing} fill="#dfe7f7" />
      <Ink d={ONE.planeFold} />
    </g>
    {ONE.twinkles.flat().map((d, i) => (
      <Ink key={i} d={d} opacity={0.7} />
    ))}
    <Ink d={ONE.ground} />
  </Frame>
);

// ---------------------------------------------------------------------- Invitation

const INVITE = (() => {
  // Bunting: a sagging string with little pennants hanging from it.
  const stringAt = (x: number) => 18 + 12 * Math.sin(((x - 6) / 148) * Math.PI);
  const flagColors = [PINK, YELLOW, BLUE, GREEN, PINK, YELLOW, BLUE];
  const flags = flagColors.map((color, i) => {
    const x = 16 + i * 21;
    const y0 = stringAt(x);
    const y1 = stringAt(x + 12);
    return {
      color,
      s: shape(
        cornered(
          [
            [x, y0 + 0.5],
            [x + 12, y1 + 0.5],
            [x + 6.4 + (i % 2 ? 0.6 : -0.6), (y0 + y1) / 2 + 13],
          ],
          1.6
        ),
        2,
        100 + i
      ),
    };
  });
  return {
    ground: ground(126, 3),
    string: line(
      Array.from({ length: 9 }, (_, i) => {
        const x = 6 + i * 18.5;
        return [x, stringAt(x)] as const;
      }),
      2,
      99,
      0.05,
      0.05
    ),
    flags,
    // The envelope's back and its open flap, folded up behind the card.
    back: shape(softRect(32, 76, 96, 48, { r: 4, seed: 110 }), 2.6, 110),
    flap: shape(
      cornered([
        [33, 78],
        [80, 50],
        [127, 78],
      ]),
      2.6,
      111
    ),
    card: shape(softRect(44, 44, 72, 62, { r: 4, seed: 112 }), 2.6, 112),
    // On the card: a headline flourish, a date, and a couple of lines of detail.
    headline: line(
      [
        [58, 56],
        [64, 53],
        [70, 57],
        [76, 53],
        [82, 57],
        [88, 53],
        [94, 56],
        [102, 54],
      ],
      2.4,
      113,
      0.1,
      0.2
    ),
    date: shape(softRect(57, 63, 16, 15, { r: 2.5, jitter: 0.4, seed: 114 }), 2, 114),
    dateTop: line(
      [
        [57.5, 67.5],
        [72.5, 67.5],
      ],
      1.8,
      115,
      0,
      0
    ),
    details: [
      line(
        [
          [79, 67],
          [104, 66],
        ],
        2,
        116,
        0.1,
        0.3
      ),
      line(
        [
          [79, 74],
          [97, 74.5],
        ],
        2,
        117,
        0.1,
        0.3
      ),
    ],
    // The front pocket of the envelope, with its folded seams and a wax seal.
    pocket: shape(
      cornered(
        [
          [32, 82],
          [80, 106],
          [128, 82],
          [128.4, 123.6],
          [31.6, 124],
        ],
        3
      ),
      2.6,
      118
    ),
    seal: shape(wobblyCircle(80, 104, 7, { count: 10, wobble: 0.5, seed: 119 }), 2.2, 119),
    sealHeart: shape(heartPoints(80, 104, 0.48), 1.2, 120),
    confetti: [
      {
        d: line(
          [
            [20, 60],
            [23, 55],
          ],
          2.6,
          121,
          0,
          0
        ),
        color: PINK,
      },
      {
        d: line(
          [
            [140, 56],
            [146, 59],
          ],
          2.6,
          122,
          0,
          0
        ),
        color: BLUE,
      },
      {
        d: line(
          [
            [18, 96],
            [24, 98],
          ],
          2.6,
          123,
          0,
          0
        ),
        color: YELLOW,
      },
      {
        d: line(
          [
            [142, 98],
            [139, 104],
          ],
          2.6,
          124,
          0,
          0
        ),
        color: GREEN,
      },
    ],
    twinkles: [twinkle(138, 76, 4, 125), twinkle(22, 78, 3.5, 127)],
  };
})();

/** Invitation: an invitation pulled from its envelope, under a string of party bunting. */
export const InvitationVignette: React.FC<DoodleProps> = props => (
  <Frame {...props}>
    <Ink d={INVITE.string} />
    {INVITE.flags.map(({ color, s }, i) => (
      <Fill key={i} s={s} fill={color} />
    ))}
    <Fill s={INVITE.back} fill={GREEN} />
    <Fill s={INVITE.flap} fill="#17a35a" />
    <Fill s={INVITE.card} fill={PAPER} />
    <Ink d={INVITE.headline} color={GREEN} />
    <Fill s={INVITE.date} fill="#ffffff" />
    <path d="M57.5 64.5H72.5V67.5H57.5Z" fill={PINK} />
    <Ink d={INVITE.dateTop} />
    <circle cx="65" cy="72.5" r="2" fill={INK} />
    {INVITE.details.map((d, i) => (
      <Ink key={i} d={d} opacity={0.45} />
    ))}
    <Fill s={INVITE.pocket} fill={GREEN} />
    <Fill s={INVITE.seal} fill={PINK} />
    <Fill s={INVITE.sealHeart} fill="#ffffff" />
    {INVITE.confetti.map(({ d, color }, i) => (
      <Ink key={i} d={d} color={color} />
    ))}
    {INVITE.twinkles.flat().map((d, i) => (
      <Ink key={i} d={d} opacity={0.7} />
    ))}
    <Ink d={INVITE.ground} />
  </Frame>
);

// ---------------------------------------------------------------------- Registry

const REGISTRY = (() => {
  const rows = [52, 68, 84, 100];
  return {
    ground: ground(124, 4),
    list: shape(softRect(24, 22, 62, 96, { r: 4, seed: 130 }), 2.6, 130),
    // A strip of washi tape holding the list up.
    tape: shape(softRect(43, 16, 24, 10, { r: 1.5, jitter: 0.4, seed: 131 }), 1.6, 131),
    title: line(
      [
        [34, 36],
        [40, 33],
        [46, 37],
        [52, 33],
        [58, 36],
      ],
      2.4,
      132,
      0.1,
      0.2
    ),
    titleHeart: shape(heartPoints(68, 34.5, 0.6), 1.6, 133),
    rows: rows.map((y, i) => ({
      box: shape(softRect(32, y - 5, 10, 10, { r: 2, jitter: 0.35, seed: 140 + i }), 1.8, 140 + i),
      text: line(
        [
          [47, y + 0.4],
          [62 + (i % 2) * 8, y - 0.4],
          [72 - (i % 3) * 4, y + 0.2],
        ],
        2,
        150 + i,
        0.1,
        0.35
      ),
      // The first two are already claimed.
      tick:
        i < 2
          ? line(
              [
                [32.5, y - 1],
                [36.5, y + 3.5],
                [45, y - 8],
              ],
              2.6,
              160 + i,
              0.1,
              0.3
            )
          : null,
    })),
    box: shape(softRect(86, 82, 50, 42, { r: 3, seed: 170 }), 2.6, 170),
    lid: shape(softRect(82, 72, 58, 14, { r: 3, seed: 171 }), 2.6, 171),
    bow: [
      shape(
        [
          [111, 72],
          [100, 58],
          [94, 62],
          [96, 70],
        ],
        2.2,
        172
      ),
      shape(
        [
          [111, 72],
          [122, 58],
          [128, 62],
          [126, 70],
        ],
        2.2,
        173
      ),
    ],
    knot: shape(wobblyCircle(111, 72, 3.6, { count: 8, wobble: 0.2, seed: 174 }), 1.8, 174),
    // A gift tag with a heart, tied on with a little string.
    tagString: line(
      [
        [131, 84],
        [139, 88],
        [143, 97.5],
      ],
      1.6,
      175,
      0,
      0.1
    ),
    tag: shape(
      cornered(
        [
          [143, 93],
          [149, 99],
          [149, 115],
          [137, 115],
          [137, 99],
        ],
        1.8
      ),
      1.8,
      176
    ),
    tagHeart: shape(heartPoints(143, 107.5, 0.5), 1.1, 177),
    twinkles: [twinkle(102, 30, 4.5, 178), twinkle(146, 46, 3.5, 180)],
  };
})();

/** Registry: a wish list ticked off as friends claim gifts, beside a wrapped present. */
export const RegistryVignette: React.FC<DoodleProps> = props => (
  <Frame {...props}>
    <g transform="rotate(-4 55 70)">
      <Fill s={REGISTRY.list} fill={PAPER} />
      <Fill s={REGISTRY.tape} fill={PINK} />
      <Ink d={REGISTRY.title} color="#d99a00" />
      <Fill s={REGISTRY.titleHeart} fill={PINK} />
      {REGISTRY.rows.map((row, i) => (
        <g key={i}>
          <Fill s={row.box} fill="#ffffff" />
          <Ink d={row.text} opacity={row.tick ? 0.3 : 0.55} />
          {row.tick && <Ink d={row.tick} color={GREEN} />}
        </g>
      ))}
    </g>
    <Fill s={REGISTRY.box} fill={YELLOW} />
    <path d="M106 85H116V123.4H106Z" fill={PINK} />
    <Ink
      d={line(
        [
          [106, 85],
          [106, 123],
        ],
        1.6,
        181,
        0,
        0
      )}
    />
    <Ink
      d={line(
        [
          [116, 85],
          [116, 123],
        ],
        1.6,
        182,
        0,
        0
      )}
    />
    <Fill s={REGISTRY.lid} fill={YELLOW} />
    <path d="M105 72.6H117V85.4H105Z" fill={PINK} />
    <Ink
      d={line(
        [
          [105, 73],
          [105, 85],
        ],
        1.6,
        183,
        0,
        0
      )}
    />
    <Ink
      d={line(
        [
          [117, 73],
          [117, 85],
        ],
        1.6,
        184,
        0,
        0
      )}
    />
    {REGISTRY.bow.map((s, i) => (
      <Fill key={i} s={s} fill={PINK} />
    ))}
    <Fill s={REGISTRY.knot} fill={PINK} />
    <Ink d={REGISTRY.tagString} />
    <Fill s={REGISTRY.tag} fill={PAPER} />
    <circle cx="143" cy="98.6" r="1.5" fill={INK} />
    <Fill s={REGISTRY.tagHeart} fill={PINK} />
    {REGISTRY.twinkles.flat().map((d, i) => (
      <Ink key={i} d={d} opacity={0.7} />
    ))}
    <Ink d={REGISTRY.ground} />
  </Frame>
);
