import { makeScene2D } from '@motion-canvas/2d';
import { all, waitFor } from '@motion-canvas/core';
import { enter, finish, headline, ready, stage } from '../../../kit/beats';
import { ScreenClip } from '../../../kit/layout/ScreenClip';
import write from '../../../../reference/recordings/08-write.webm';
import results from '../../../../reference/recordings/09-results.webm';
import { shots } from '../shots';

const CARD = { width: 1360, y: 50 };

// Shots 8–9: type one request in the real task dialog; four channel results arrive.
export default makeScene2D(function* (view) {
  const st = stage(view, shots, 8, 9);

  yield* enter(st, 8);
  const t8 = headline(st, 8, -440);
  const c8 = new ScreenClip({ src: write, ...CARD });
  st.view.add(c8);
  yield* ready(c8);
  c8.playClip();
  yield* all(t8.reveal(0.03), c8.enter(0.35));
  yield* waitFor(0.8);
  yield* c8.pushIn(0.5, 0.25, 1.75, 0.5);   // into the input line as the request is typed
  yield* finish(st, 8, [t8, c8]);

  const t9 = headline(st, 9, -440);
  const c9 = new ScreenClip({ src: results, ...CARD });
  st.view.add(c9);
  yield* ready(c9);
  c9.playClip();
  yield* all(t9.reveal(0.03), c9.enter(0.3), c9.pushIn(0.5, 0.45, 1.5, 0.5));
  yield* waitFor(1.6);
  yield* c9.pushIn(0.5, 0.7, 1.5, 0.6);     // down the list as the last results arrive
  yield* finish(st, 9, [t9, c9]);
});
