import { Rect, RectProps } from '@motion-canvas/2d';
import { all, easeInOutCubic, easeOutCubic, Vector2 } from '@motion-canvas/core';
import { colors } from '../theme';

export interface Panel3DProps extends RectProps {
  /** Lean of the panel in degrees (negative leans left). 面板傾斜角度。 */
  tilt?: number;
}

/**
 * A UI panel floating at an angle, faked with skew + rotation (Motion Canvas is 2D).
 * 斜放的介面面板：用 skew 與旋轉模擬 3D。
 */
export class Panel3D extends Rect {
  private readonly tiltDeg: number;

  constructor({ tilt = -12, ...rest }: Panel3DProps) {
    super({
      fill: colors.bg, radius: 16, stroke: colors.accent, lineWidth: 4, clip: true,
      shadowColor: 'rgba(0,0,0,0.18)', shadowBlur: 60, shadowOffset: [0, 30],
      opacity: 0, ...rest,
    });
    this.tiltDeg = tilt;
  }

  public *enter(dur = 0.8) {
    const t = this.tiltDeg;
    this.rotation(t * 0.35).skew([t * 0.6, 0]).scale(0.85).y(this.y() + 160);
    yield* all(this.opacity(1, dur * 0.6), this.y(this.y() - 160, dur, easeOutCubic), this.scale(1, dur, easeOutCubic));
  }

  /** Bring a point of the panel (in panel coordinates) to the centre and zoom in, flattening the tilt. */
  public *focus(x: number, y: number, zoom = 1.6, dur = 1) {
    yield* all(
      this.scale(zoom, dur, easeInOutCubic),
      this.position(new Vector2(-x * zoom, -y * zoom), dur, easeInOutCubic),
      this.rotation(0, dur, easeInOutCubic),
      this.skew([0, 0], dur, easeInOutCubic),
    );
  }

  public *exit(dur = 0.5) {
    yield* all(this.opacity(0, dur), this.scale(this.scale().x * 0.9, dur));
  }
}
