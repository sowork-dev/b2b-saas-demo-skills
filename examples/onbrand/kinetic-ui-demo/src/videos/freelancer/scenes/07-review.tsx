import { makeScene2D } from '@motion-canvas/2d';
import { all, waitFor } from '@motion-canvas/core';
import { enter, finish, headline, ready, stage } from '../../../kit/beats';
import { ScreenClip } from '../../../kit/layout/ScreenClip';
import send from '../../../../reference/recordings/13-sendreview.webm';
import client from '../../../../reference/recordings/14-client.webm';
import { shots } from '../shots';

const CARD = { width: 1360, y: 50 };

// Shots 13–14 (step 5, client review): create the approval link; the client opens it, logged out, and approves.
export default makeScene2D(function* (view) {
  const st = stage(view, shots, 13, 14);

  yield* enter(st, 13);
  const t13 = headline(st, 13, -440);
  const c13 = new ScreenClip({ src: send, ...CARD });
  st.view.add(c13);
  yield* ready(c13);
  c13.playClip();
  yield* all(t13.reveal(0.03), c13.enter(0.35));
  yield* waitFor(0.9);
  yield* c13.pushIn(0.5, 0.42, 1.7, 0.5);    // the dialog: posts, title, 建立連結
  yield* waitFor(2.6);
  yield* c13.pushIn(0.5, 0.25, 2.0, 0.5);    // the new link at the top
  yield* finish(st, 13, [t13, c13]);

  const t14 = headline(st, 14, -440);
  const c14 = new ScreenClip({ src: client, ...CARD });
  st.view.add(c14);
  yield* ready(c14);
  c14.playClip();
  yield* all(t14.reveal(0.03), c14.enter(0.35), c14.pushIn(0.5, 0.12, 2.1, 0.5));   // name and email
  yield* waitFor(1.6);
  yield* c14.pushIn(0.42, 0.55, 2.0, 0.5);   // the post and its 核准 button
  yield* waitFor(2.4);
  yield* c14.pushIn(0.55, 0.62, 1.9, 0.5);   // 已核准 on the post
  yield* finish(st, 14, [t14, c14]);
});
