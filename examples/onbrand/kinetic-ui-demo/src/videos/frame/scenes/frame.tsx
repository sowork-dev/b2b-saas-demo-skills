import { makeScene2D } from '@motion-canvas/2d';
import { enter, stage } from '../../../kit/beats';
import { loadShots } from '../../../kit/storyboard';
import md from '../../../../tests/fixtures/storyboards/frame.md?raw';

const shots = loadShots(md);

export default makeScene2D(function* (view) {
  const st = stage(view, shots, 1, 4);
  for (const s of shots) { yield* enter(st, s.n); yield* st.clock.end(s.n); }
});
