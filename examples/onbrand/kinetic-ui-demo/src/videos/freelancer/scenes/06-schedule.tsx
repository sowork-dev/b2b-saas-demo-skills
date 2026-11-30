import { makeScene2D } from '@motion-canvas/2d';
import { all, waitFor } from '@motion-canvas/core';
import { enter, finish, headline, ready, stage } from '../../../kit/beats';
import { ScreenClip } from '../../../kit/layout/ScreenClip';
import schedule from '../../../../reference/recordings/11-schedule.webm';
import week from '../../../../reference/recordings/12-week.webm';
import { shots } from '../shots';

const CARD = { width: 1360, y: 50 };

// Shots 11–12: push in on the date and 確認排程 as it is clicked; then the full week pans by on the brand colour.
export default makeScene2D(function* (view) {
  const st = stage(view, shots, 11, 12);

  yield* enter(st, 11);
  const t11 = headline(st, 11, -440);
  const c11 = new ScreenClip({ src: schedule, ...CARD });
  st.view.add(c11);
  yield* ready(c11);
  c11.playClip();
  yield* all(t11.reveal(0.03), c11.enter(0.35), c11.pushIn(0.55, 0.5, 1.8, 0.5));
  yield* waitFor(2.1);
  yield* c11.reset(0.45);                   // the post lands on Thursday
  yield* finish(st, 11, [t11, c11]);

  yield* enter(st, 12);
  const t12 = headline(st, 12, -440);
  const c12 = new ScreenClip({ src: week, ...CARD });
  st.view.add(c12);
  yield* ready(c12);
  c12.playClip();
  yield* all(t12.reveal(0.03), c12.enter(0.35), c12.pan(0.25, 0.8, 0.45, 1.35, st.shot(12).seconds - 1.0));
  yield* finish(st, 12, [t12, c12]);
});
