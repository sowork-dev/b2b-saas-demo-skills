import { makeScene2D } from '@motion-canvas/2d';
import { waitFor } from '@motion-canvas/core';
import { KineticText } from '../../../kit/motion/KineticText';
import { SectionCut } from '../../../kit/motion/SectionCut';

// Latin text as the very first thing on screen: words must be measured with the brand font (no overlap).
export default makeScene2D(function* (view) {
  view.add(new SectionCut({ start: 'white' }));
  const t = new KineticText({ text: 'Month-end takes weeks' });
  view.add(t);
  yield* t.reveal(0.02);
  yield* waitFor(1.8);
});
