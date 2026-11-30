import { makeScene2D } from '@motion-canvas/2d';
import { all } from '@motion-canvas/core';
import { enter, finish, stage } from '../../../kit/beats';
import { logoReveal } from '../../../kit/motion/graphics';
import { shots } from '../shots';

// Shot 4 (bridge): corner circles slide in, the logo grows, the tagline types under it; the five steps light up in turn.
export default makeScene2D(function* (view) {
  const st = stage(view, shots, 4);
  yield* enter(st, 4);
  const reveal = logoReveal(st.view, st.shot(4).text);
  yield* all(reveal.play(), st.chrome.sweep(0.3));
  yield* finish(st, 4, reveal.nodes);
});
