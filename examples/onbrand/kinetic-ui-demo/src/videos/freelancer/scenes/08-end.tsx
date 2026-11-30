import { makeScene2D } from '@motion-canvas/2d';
import { enter, stage } from '../../../kit/beats';
import { EndCard } from '../../../kit/motion/EndCard';
import { shots } from '../shots';

// Shot 15: logo + 免費開始 + URL button (clicked) → QR next to the URL → logo. The kit's closing card, with
// brand.end.cta under the logo (the subtitle already says this video's last line).
export default makeScene2D(function* (view) {
  const st = stage(view, shots, 15);
  yield* enter(st, 15);
  const end = new EndCard();
  st.view.add(end);
  yield* end.play();
  yield* st.clock.end(15);
});
