import { makeScene2D } from '@motion-canvas/2d';
import { SectionCut } from '../../../kit/motion/SectionCut';
import { loadShots, shotClock } from '../../../kit/storyboard';
import md from '../../../../tests/fixtures/storyboards/clock.md?raw';

const shots = loadShots(md);

export default makeScene2D(function* (view) {
  const bg = new SectionCut({ start: shots[0].bg });
  view.add(bg);
  const clock = shotClock(shots, shots[0].n);
  for (const s of shots) {
    if (s.n !== shots[0].n) yield* bg.to(s.bg, 0.2);
    yield* clock.end(s.n);
  }
});
