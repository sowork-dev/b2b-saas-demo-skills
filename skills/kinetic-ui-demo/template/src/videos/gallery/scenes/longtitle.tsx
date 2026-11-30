import { makeScene2D } from '@motion-canvas/2d';
import { waitFor } from '@motion-canvas/core';
import { KineticText } from '../../../kit/motion/KineticText';
import { SectionCut } from '../../../kit/motion/SectionCut';

export default makeScene2D(function* (view) {
  view.add(new SectionCut({ start: 'white' }));
  const t = new KineticText({ text: '這是一段刻意寫得很長的標題用來確認四十個中文字也不會超出畫面的左右安全邊界而會自動換行喔' });
  view.add(t);
  yield* t.reveal(0.01);
  yield* waitFor(1.4);
});
