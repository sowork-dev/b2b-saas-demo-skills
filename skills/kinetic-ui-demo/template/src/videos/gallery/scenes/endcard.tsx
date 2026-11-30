import { makeScene2D } from '@motion-canvas/2d';
import { EndCard } from '../../../kit/motion/EndCard';
import { SectionCut } from '../../../kit/motion/SectionCut';

export default makeScene2D(function* (view) {
  view.add(new SectionCut({ start: 'white' }));
  const card = new EndCard();
  view.add(card);
  yield* card.play();
});
