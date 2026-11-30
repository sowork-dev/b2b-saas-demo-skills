import { Rect, RectProps } from '@motion-canvas/2d';
import { easeInOutCubic } from '@motion-canvas/core';
import { colors, canvas } from '../theme';

export type CutColor = 'white' | 'black' | 'accent';
export const cutFill = (c: CutColor) => (c === 'white' ? colors.bg : c === 'black' ? colors.dark : colors.accent);

/**
 * Full-screen background that switches colour with a wipe. Put it first in the scene.
 * 全螢幕底色，用滑入的方式切換白／黑／品牌色。放在場景最底層。
 */
export class SectionCut extends Rect {
  constructor({ start = 'white', ...rest }: RectProps & { start?: CutColor } = {}) {
    super({ width: canvas.w, height: canvas.h, fill: cutFill(start), ...rest });
  }

  public *to(color: CutColor, dur = 0.5) {
    const wipe = new Rect({ width: 0, height: canvas.h, x: -canvas.w / 2, offset: [-1, 0], fill: cutFill(color) });
    this.add(wipe);
    yield* wipe.width(canvas.w, dur, easeInOutCubic);
    this.fill(cutFill(color));
    wipe.remove();
  }
}
