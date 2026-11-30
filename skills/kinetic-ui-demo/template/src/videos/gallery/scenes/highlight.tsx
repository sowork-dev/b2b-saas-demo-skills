import { makeScene2D } from '@motion-canvas/2d';
import { waitFor } from '@motion-canvas/core';
import { KineticText } from '../../../kit/motion/KineticText';
import { SectionCut } from '../../../kit/motion/SectionCut';

export default makeScene2D(function* (view) {
  view.add(new SectionCut({ start: 'white' }));
  const t = new KineticText({ text: '一般的文字 一般的文字 重點', highlight: ['重點'] });
  view.add(t);
  yield* t.reveal(0.05);
  yield* waitFor(1.5);
});
