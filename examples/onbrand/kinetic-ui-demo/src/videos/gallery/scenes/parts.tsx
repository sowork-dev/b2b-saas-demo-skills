import { makeScene2D, Rect, Txt } from '@motion-canvas/2d';
import { waitFor } from '@motion-canvas/core';
import { AiProcessing } from '../../../kit/motion/AiProcessing';
import { Cursor } from '../../../kit/motion/Cursor';
import { Panel3D } from '../../../kit/motion/Panel3D';
import { SectionCut } from '../../../kit/motion/SectionCut';
import { colors, font } from '../../../kit/theme';

// 17–21 s: panel enters, cursor clicks, then the AI interlude.
export default makeScene2D(function* (view) {
  view.add(new SectionCut({ start: 'white' }));
  const panel = new Panel3D({ width: 1200, height: 700 });
  panel.add(new Rect({ width: 1200, height: 80, y: -310, fill: colors.subtle }));
  panel.add(new Txt({ text: 'Dashboard', fontFamily: font.family, fontSize: 48, fill: colors.ink }));
  const cursor = new Cursor();
  view.add(panel);
  view.add(cursor);
  yield* panel.enter(0.6);
  yield* cursor.moveTo(200, 100, 0.4);
  yield* cursor.click();
  yield* waitFor(0.4);
  yield* panel.exit(0.3);
  yield* cursor.hide();
  const ai = new AiProcessing({ status: 'Working…', steps: ['Reading data…', 'Building plan…', 'Checking…'] });
  view.add(ai);
  yield* ai.play(2);
});
