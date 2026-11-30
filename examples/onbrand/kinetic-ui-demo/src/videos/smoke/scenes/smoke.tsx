import { makeScene2D, Txt } from '@motion-canvas/2d';
import { waitFor } from '@motion-canvas/core';
import { colors, font, size } from '../../../kit/theme';

export default makeScene2D(function* (view) {
  view.fill(colors.dark);
  view.add(<Txt text="品牌一致" fill={colors.bg} fontFamily={font.family} fontWeight={font.semibold} fontSize={size.hero * 1.6} />);
  yield* waitFor(2);
});
