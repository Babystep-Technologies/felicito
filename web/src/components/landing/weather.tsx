import type { CSSProperties } from 'react';
import { smoothClosedPath, wobblyCircle, seeded } from '@/components/doodles/ink';

/*
 * Things drifting down the whole hero. Two depths: small, slow and faint ones far away,
 * larger and quicker ones near. Each flake is an element the browser can move by itself,
 * without repainting anything.
 */

const FLAKES = [1, 2, 3].map(seed =>
  smoothClosedPath(wobblyCircle(8, 8, 5.4, { count: 8, wobble: 0.6, seed }))
);
const COUNT = 36;

/** Snow, falling at two distances. */
export const Snowfall = () => {
  const rand = seeded(68);
  return (
    <div className="absolute inset-0">
      {Array.from({ length: COUNT }, (_, i) => {
        const near = i % 3 === 0;
        const size = near ? 13 + rand() * 5 : 7 + rand() * 4;
        const time = near ? 15 + rand() * 5 : 23 + rand() * 9;
        const style = {
          left: `${((i + rand()) / COUNT) * 100}%`,
          width: size,
          opacity: near ? 1 : 0.75,
          '--ls-rest': `${(i * 37) % 97}cqh`,
          animationDuration: `${time}s`,
          animationDelay: `${-rand() * time}s`,
        } as CSSProperties;
        return (
          // On phones every other one is enough.
          <div
            key={i}
            className={`ls-fall absolute top-0 ${i % 2 ? 'hidden sm:block' : ''}`}
            style={style}
          >
            <svg
              viewBox="0 0 16 16"
              className="block w-full overflow-visible"
              style={{ animationDelay: `${-rand() * 4}s` }}
            >
              <path
                d={FLAKES[i % FLAKES.length]}
                fill="#ffffff"
                stroke="#1d1b2f"
                strokeWidth={1}
                strokeOpacity={0.35}
              />
            </svg>
          </div>
        );
      })}
    </div>
  );
};
