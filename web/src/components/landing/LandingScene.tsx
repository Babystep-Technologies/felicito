import { lazy, Suspense, useEffect, useState } from 'react';
import { landingSceneFor, type LandingSceneId } from '@/lib/landingOccasion';
import { Stage } from './stage';

// Each scene is its own chunk, so a visitor only ever downloads the one that's showing.
const SCENES: Record<LandingSceneId, React.LazyExoticComponent<React.FC>> = {
  default: lazy(() => import('./scenes/Gathering')),
  christmas: lazy(() => import('./scenes/Christmas')),
  'new-year': lazy(() => import('./scenes/NewYear')),
  'lunar-new-year': lazy(() => import('./scenes/LunarNewYear')),
  valentines: lazy(() => import('./scenes/Valentines')),
  teachers: lazy(() => import('./scenes/Teachers')),
  'mothers-day': lazy(() => import('./scenes/MothersDay')),
  'fathers-day': lazy(() => import('./scenes/FathersDay')),
};

/** While developing, `/?scene=christmas` shows any scene on any day. */
function currentScene(): LandingSceneId {
  if (import.meta.env.DEV) {
    const asked = new URLSearchParams(window.location.search).get('scene');
    if (asked && asked in SCENES) return asked as LandingSceneId;
  }
  return landingSceneFor(new Date());
}

/**
 * The drawing behind the landing page headline. Everyday hills most of the year, and an
 * occasion's own scene in the week leading up to it (see lib/landingOccasion).
 */
const LandingScene: React.FC = () => {
  const [id, setId] = useState(currentScene);

  // A tab left open past midnight moves on with the calendar.
  useEffect(() => {
    const timer = window.setInterval(() => setId(currentScene()), 5 * 60 * 1000);
    return () => window.clearInterval(timer);
  }, []);

  const Scene = SCENES[id];
  return (
    <Suspense fallback={<Stage />}>
      <Scene />
    </Suspense>
  );
};

export default LandingScene;
