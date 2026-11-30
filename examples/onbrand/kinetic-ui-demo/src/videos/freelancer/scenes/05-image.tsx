import { makeScene2D } from '@motion-canvas/2d';
import { all, waitFor } from '@motion-canvas/core';
import { enter, finish, headline, ready, stage } from '../../../kit/beats';
import { ScreenClip } from '../../../kit/layout/ScreenClip';
import image from '../../../../reference/recordings/10-image.webm';
import { shots } from '../shots';

// Shot 10: AI image in the real editor — push to the style chips, then onto the picture as it appears.
export default makeScene2D(function* (view) {
  const st = stage(view, shots, 10);
  yield* enter(st, 10);
  const t = headline(st, 10, -440);
  const c = new ScreenClip({ src: image, width: 1360, y: 50 });
  st.view.add(c);
  yield* ready(c);
  c.playClip();
  yield* all(t.reveal(0.03), c.enter(0.35));
  yield* waitFor(0.5);
  yield* c.pushIn(0.62, 0.42, 1.5, 0.5);    // style chips and 生成
  yield* waitFor(1.9);
  yield* c.pushIn(0.36, 0.42, 1.55, 0.6);   // the picture, appearing ≈3.5 s into the clip
  yield* finish(st, 10, [t, c]);
});
