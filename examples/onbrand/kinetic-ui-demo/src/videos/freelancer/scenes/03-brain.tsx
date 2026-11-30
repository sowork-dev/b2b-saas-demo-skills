import { makeScene2D } from '@motion-canvas/2d';
import { all, waitFor } from '@motion-canvas/core';
import { enter, finish, headline, ready, stage } from '../../../kit/beats';
import { pills } from '../../../kit/motion/graphics';
import { ScreenClip } from '../../../kit/layout/ScreenClip';
import home from '../../../../reference/recordings/05-home.webm';
import sw from '../../../../reference/recordings/06-switch.webm';
import pos from '../../../../reference/recordings/07-positioning.webm';
import { shots } from '../shots';

const CARD = { width: 1360, y: 50 };

// Shots 5–7: the real home on the brand colour with feature pills, then the brand switch and the positioning cards.
export default makeScene2D(function* (view) {
  const st = stage(view, shots, 5, 7);

  // 5: home recording on the brand colour; three feature pills pop in above it while it pushes in.
  yield* enter(st, 5);
  const c5 = new ScreenClip({ src: home, ...CARD });
  st.view.add(c5);
  yield* ready(c5);
  const tags = pills(st.view, st.shot(5).text.split('｜'), -440);
  c5.playClip();
  yield* all(c5.enter(0.4), tags.play(), c5.pushIn(0.6, 0.4, 1.18, 2.5));
  yield* finish(st, 5, [c5, ...tags.nodes]);

  // 6: push in on the brand menu as it opens, then back out to see the new client's week.
  yield* enter(st, 6);
  const t6 = headline(st, 6, -440);
  const c6 = new ScreenClip({ src: sw, ...CARD });
  st.view.add(c6);
  yield* ready(c6);
  c6.playClip();
  yield* all(t6.reveal(0.03), c6.enter(0.35), c6.pushIn(0.85, 0.2, 1.7, 0.5));
  yield* waitFor(1.1);
  yield* c6.reset(0.4);
  yield* waitFor(0.6);
  yield* c6.pushIn(0.6, 0.35, 1.25, 0.5);
  yield* finish(st, 6, [t6, c6]);

  // 7: positioning cards; push toward 品牌個性與語氣, then into the card that opens.
  const t7 = headline(st, 7, -440);
  const c7 = new ScreenClip({ src: pos, ...CARD });
  st.view.add(c7);
  yield* ready(c7);
  c7.playClip();
  yield* all(t7.reveal(0.03), c7.enter(0.35), c7.pushIn(0.75, 0.62, 1.45, 0.6));
  yield* waitFor(1.6);
  yield* c7.pushIn(0.42, 0.5, 1.3, 0.6);
  yield* finish(st, 7, [t7, c7]);
});
