import { Rect, RectProps, Video } from '@motion-canvas/2d';
import { all, easeInOutCubic, easeOutCubic, linear } from '@motion-canvas/core';
import { colors } from '../theme';

export interface ScreenClipProps extends RectProps {
  /** A recording from reference/recordings (16:9 WebM). */
  src: string;
}

/**
 * A screen recording of the real product in a white card. Push-ins move inside the card, so its frame stays put.
 * Call playClip() from the scene's own thread (not inside all()): Motion Canvas advances a video from the thread
 * that started it. 正式站錄影卡片；推近只在卡片內發生。playClip() 要在場景本身的執行緒呼叫。
 */
export class ScreenClip extends Rect {
  public readonly video: Video;

  constructor({ src, width = 1360, ...rest }: ScreenClipProps) {
    const w = Number(width), h = Math.round(w * 9 / 16);
    super({ width: w, height: h, radius: 16, clip: true, fill: colors.bg, stroke: colors.border, lineWidth: 2,
      shadowColor: 'rgba(0,0,0,0.14)', shadowBlur: 64, shadowOffset: [0, 24], opacity: 0, ...rest });
    this.video = new Video({ src, width: w, height: h });
    this.add(this.video);
  }

  /** Not start(): that name is Rect's own signal and would never play. 不能叫 start()。 */
  public playClip() { this.video.play(); }

  public *enter(dur = 0.4) {
    const y = this.y();
    this.y(y + 80);
    yield* all(this.opacity(1, dur * 0.7), this.y(y, dur, easeOutCubic));
  }

  /** Push in so the point (u, v) of the recording (0..1 from its top-left) sits in the middle at `zoom`. 推近。 */
  public *pushIn(u: number, v: number, zoom = 1.6, dur = 0.5) {
    const w = this.width(), h = this.height();
    const x = Math.min(w * (zoom - 1) / 2, Math.max(-w * (zoom - 1) / 2, -(u - 0.5) * w * zoom));
    const y = Math.min(h * (zoom - 1) / 2, Math.max(-h * (zoom - 1) / 2, -(v - 0.5) * h * zoom));
    yield* all(this.video.scale(zoom, dur, easeInOutCubic), this.video.position([x, y], dur, easeInOutCubic));
  }

  /** Slow horizontal pan at `zoom`, from u0 to u1. 緩慢橫移。 */
  public *pan(u0: number, u1: number, v = 0.5, zoom = 1.4, dur = 4) {
    yield* this.pushIn(u0, v, zoom, 0.01);
    const lim = this.width() * (zoom - 1) / 2;
    yield* this.video.x(Math.min(lim, Math.max(-lim, -(u1 - 0.5) * this.width() * zoom)), dur, linear);
  }

  public *reset(dur = 0.45) {
    yield* all(this.video.scale(1, dur, easeInOutCubic), this.video.position([0, 0], dur, easeInOutCubic));
  }
}
