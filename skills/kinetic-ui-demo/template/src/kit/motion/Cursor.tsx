import { Img, ImgProps } from '@motion-canvas/2d';
import { all, easeInOutCubic, easeOutBack } from '@motion-canvas/core';
import hand from '@phosphor-icons/core/assets/fill/hand-pointing-fill.svg?raw';
import { colors } from '../theme';
import { svgUrl, tint } from './svg';

/** Big pointing-hand cursor that glides and clicks. 會移動、會點擊的大手指游標。 */
export class Cursor extends Img {
  constructor(props: Partial<ImgProps> = {}) {
    super({
      src: svgUrl(tint(hand, colors.accent)), width: 180, height: 180, offset: [-0.35, -0.9],
      shadowColor: 'rgba(0,0,0,0.25)', shadowBlur: 20, shadowOffset: [6, 10], opacity: 0, ...props,
    });
  }

  public *moveTo(x: number, y: number, dur = 0.6) {
    if (this.opacity() === 0) { this.position([x + 160, y + 160]); yield* all(this.opacity(1, 0.2), this.position([x, y], dur, easeInOutCubic)); return; }
    yield* this.position([x, y], dur, easeInOutCubic);
  }

  public *click() {
    yield* this.scale(0.82, 0.08);
    yield* this.scale(1, 0.22, easeOutBack);
  }

  public *hide(dur = 0.2) { yield* this.opacity(0, dur); }
}
