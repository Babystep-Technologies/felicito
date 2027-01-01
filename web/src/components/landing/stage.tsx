import { useEffect, useRef, type CSSProperties, type ReactNode } from 'react';
import { inkStroke, smoothClosedPath, type Point } from '@/components/doodles/ink';
import { INK } from '@/components/doodles/shared';
import './landing.css';

/*
 * The stage the landing scenes play on: three hills with room for actors between them, and
 * the sky above. See landing.css for how stage units map to the screen.
 */

export type Spot = readonly [x: number, y: number, scale: number];

interface ActorProps {
  /** Where its feet stand on the 1440 x 760 stage, and how big it is. */
  at: Spot;
  /** Its place in the phone crop (x from 150 to 843). Left out, it is not shown there. */
  phone?: Spot;
  /** The drawing's own bounds, [left, top, width, height], with feet at (0, 0). */
  box?: readonly [number, number, number, number];
  /** Hangs in the sky: `y` is then measured from the top of the hero. */
  sky?: boolean;
  /** The children are an HTML element rather than SVG shapes. */
  html?: boolean;
  children: ReactNode;
}

/** One drawing on the stage, as its own layer. */
export const Actor = ({
  at,
  phone,
  box = [-60, -100, 120, 110],
  sky,
  html,
  children,
}: ActorProps) => {
  const [vx, vy, vw, vh] = box;
  const [mx, my, ms] = phone ?? [0, 0, 1];
  const style = {
    '--x': at[0],
    '--y': at[1],
    '--s': at[2],
    '--mx': mx,
    '--my': my,
    '--ms': ms,
    '--vx': vx,
    '--vy': vy,
    '--vw': vw,
    '--vh': vh,
    '--mshow': phone ? 'block' : 'none',
  } as CSSProperties;
  return (
    <div className={sky ? 'ls-actor ls-sky' : 'ls-actor'} style={style}>
      {html ? <div>{children}</div> : <svg viewBox={box.join(' ')}>{children}</svg>}
    </div>
  );
};

// The ridge line of each hill, back to front, on a 1440 x 200 strip.
const RIDGES: Point[][] = [
  [
    [-20, 112],
    [70, 84],
    [190, 62],
    [320, 54],
    [450, 62],
    [590, 90],
    [730, 116],
    [870, 117],
    [1010, 98],
    [1130, 80],
    [1250, 79],
    [1360, 84],
    [1460, 68],
  ],
  [
    [-20, 151],
    [110, 116],
    [250, 98],
    [390, 97],
    [540, 112],
    [690, 131],
    [820, 137],
    [960, 127],
    [1100, 112],
    [1240, 108],
    [1360, 118],
    [1460, 130],
  ],
  [
    [-20, 186],
    [150, 167],
    [320, 158],
    [500, 160],
    [700, 171],
    [880, 180],
    [1040, 176],
    [1200, 167],
    [1340, 168],
    [1460, 174],
  ],
];
const HILLS = RIDGES.map((ridge, i) => ({
  // The corners sit far outside the strip, so the curve closing the shape stays off screen.
  fill: smoothClosedPath([
    [-260, ridge[0][1]],
    [-120, ridge[0][1]],
    ...ridge,
    [1560, ridge[ridge.length - 1][1]],
    [1700, ridge[ridge.length - 1][1]],
    [1700, 260],
    [-260, 260],
  ]),
  line: inkStroke(ridge, {
    width: 4.2,
    taperStart: 0,
    taperEnd: 0,
    pressure: 0.34,
    seed: 31 + i,
    detail: 10,
  }),
}));

export type HillColors = readonly [back: string, middle: string, front: string];
const GREEN_HILLS: HillColors = [
  'var(--color-brand-green-soft)',
  '#8fdcae',
  'var(--color-brand-green)',
];

// Short brush flicks along the slopes, where a painter would suggest grass or snow.
const FLICKS: Record<number, Point[]> = {
  0: [
    [96, 92],
    [356, 70],
    [560, 104],
    [1048, 110],
    [1216, 92],
  ],
  1: [
    [60, 142],
    [214, 118],
    [470, 122],
    [640, 142],
    [800, 152],
    [1020, 138],
    [1180, 124],
    [1330, 134],
  ],
  2: [
    [110, 186],
    [260, 177],
    [420, 176],
    [610, 184],
    [970, 192],
    [1130, 186],
    [1290, 182],
    [1400, 186],
  ],
};
const flick = ([x, y]: Point, i: number) => {
  const w = 20 + (i % 3) * 9;
  return inkStroke(
    [
      [x, y],
      [x + w * 0.5, y - 2.6],
      [x + w, y - 1],
    ],
    { width: 3, taperStart: 0.4, taperEnd: 0.6, seed: i + 3, detail: 5 }
  );
};

const Hill = ({ i, color }: { i: 0 | 1 | 2; color: string }) => (
  <svg className="ls-hill" viewBox="0 0 1440 200" preserveAspectRatio="none">
    <path d={HILLS[i].fill} fill={color} />
    <path d={HILLS[i].line} fill={INK} />
    {FLICKS[i].map((p, k) => (
      <path key={k} d={flick(p, k + i * 4)} fill={INK} opacity={0.2} />
    ))}
  </svg>
);

export interface SceneProps {
  hills?: HillColors;
  sky?: ReactNode;
  back?: ReactNode;
  middle?: ReactNode;
  front?: ReactNode;
  /** In front of every hill, still behind the headline: snow. */
  weather?: ReactNode;
}

export const Stage = ({ hills = GREEN_HILLS, sky, back, middle, front, weather }: SceneProps) => {
  const ref = useRef<HTMLDivElement>(null);
  // Rest the animation once the hero is scrolled away.
  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;
    const observer = new IntersectionObserver(([entry]) =>
      el.classList.toggle('ls-paused', !entry.isIntersecting)
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <div ref={ref} aria-hidden="true" className="ls-stage">
      <div className="ls-layer">
        {sky}
        <Hill i={0} color={hills[0]} />
        {back}
        <Hill i={1} color={hills[1]} />
        {middle}
        <Hill i={2} color={hills[2]} />
        {front}
      </div>
      {weather}
    </div>
  );
};
