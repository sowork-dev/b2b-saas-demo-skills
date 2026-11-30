import { makeScene2D, Rect } from '@motion-canvas/2d';
import { useTime, waitFor } from '@motion-canvas/core';
import { counter, floatingCards, logoReveal, pills, todoRing } from '../../../kit/motion/graphics';
import { SectionCut } from '../../../kit/motion/SectionCut';
import { svgUrl } from '../../../kit/motion/svg';
import { colors } from '../../../kit/theme';

const dot = svgUrl(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 10 10"><circle cx="5" cy="5" r="5" fill="${colors.ink}"/></svg>`);

// 21–25 s floating cards, 25–27.5 s to-do ring, 27.5–30 s counter, 30–32 s logo reveal, 32–33.5 s pills on the accent colour.
export default makeScene2D(function* (view) {
  view.add(new SectionCut({ start: 'white' }));
  const t0 = useTime();
  const until = (t: number) => waitFor(Math.max(0, t0 + t - useTime()));
  const cards = floatingCards(view, [
    { title: 'Alpha', subtitle: 'Channel A', line: 'First sample post.', icon: dot, x: -560, y: -60, rotation: -6 },
    { title: 'Beta', subtitle: 'Channel B', line: 'Second sample post.', icon: dot, x: 0, y: 120, rotation: 3 },
    { title: 'Gamma', line: 'Third sample post.', x: 560, y: -40, rotation: 5 },
  ], [{ icon: dot, x: -820, y: -300 }, { icon: dot, x: 820, y: 300 }]);
  yield* cards.play();
  yield* until(4);
  cards.nodes.forEach(n => n.remove());

  const ring = todoRing(view, 'You', ['Task one', 'Task two', 'Task three', 'Task four']);
  yield* ring.play();
  yield* until(6.5);
  ring.nodes.forEach(n => n.remove());

  const count = counter(view, { title: 'This week', rows: ['Mon', 'Tue', 'Wed'], label: 'Overtime', unit: 'hours', value: 20 });
  yield* count.play(1.8);
  yield* until(9);
  count.nodes.forEach(n => n.remove());

  const reveal = logoReveal(view, 'Sample tagline');
  yield* reveal.play();
  yield* until(11);
  reveal.nodes.forEach(n => n.remove());

  view.add(new Rect({ width: 1920, height: 1080, fill: colors.accent }));
  const tags = pills(view, ['One', 'Two', 'Three'], 0);
  yield* tags.play();
  yield* until(12.5);
});
