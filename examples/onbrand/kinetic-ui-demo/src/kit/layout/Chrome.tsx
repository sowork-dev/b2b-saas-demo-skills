import { Circle, Img, Line, Node, Rect, Txt, View2D } from '@motion-canvas/2d';
import { all, easeInOutCubic, easeOutBack, sequence, ThreadGenerator } from '@motion-canvas/core';
import check from '@phosphor-icons/core/assets/bold/check-bold.svg?raw';
import { brand } from '../../../brand.config';
import { colors, font } from '../theme';
import { svgUrl, tint } from '../motion/svg';

/** Frame sizes (px of the 1920×1080 canvas): top bar, bottom bar (progress), side margin. */
export const FRAME = { top: 104, bottom: 124, side: 32 };
const W = 1920 - FRAME.side * 2, H = 1080 - FRAME.top - FRAME.bottom;
/** The stage: centre y and the scale that fits 1920×1080 content into it. */
export const STAGE = { y: (FRAME.top - FRAME.bottom) / 2, scale: H / 1080, w: W, h: H };
const muted = '#a3a3a3', secondary = '#525252';
const txt = (text: string, fontSize: number, weight: number, fill: string, extra = {}) =>
  new Txt({ text, fontSize, fontWeight: weight, fill, fontFamily: font.family, ...extra });

/** active: the 1-based step lit now (0 = none); done: how many steps are ticked. */
export type StepState = { active: number; done: number };

/**
 * The fixed frame every shot sits in, the same in every scene so cuts between scenes are seamless:
 * light-grey surround, logo top-left, the video's label top-right (e.g. 「產品簡介｜接案行銷人篇」), a bordered stage
 * in the middle, a step chip in the stage's corner, and a progress bar of the product steps along the bottom.
 * 固定版面：淺灰外框、左上 Logo、右上影片標示、中間舞台、舞台角落的步驟標籤、底部步驟進度條。
 */
export class Chrome {
  /** Add content here: a 1920×1080 coordinate space, scaled into the stage. 內容加在這裡。 */
  public readonly content: Node;
  private readonly nodes: { circle: Circle; num: Txt; tick: Img; label: Txt }[] = [];
  private readonly fill: Line;
  private readonly xs: number[];
  private readonly y: number;
  private readonly chip: Rect;
  private readonly chipText: Txt;

  /** `background` (usually a SectionCut) fills the stage behind the content. */
  constructor(view: View2D, private readonly label: string, private readonly steps: string[], background: Node) {
    view.add(new Rect({ width: 1920, height: 1080, fill: colors.subtle }));
    const stage = new Rect({ width: W, height: H, y: STAGE.y, radius: 16, clip: true });
    stage.add(background);
    this.content = new Node({ scale: STAGE.scale });
    stage.add(this.content);
    view.add(stage);
    view.add(new Rect({ width: W, height: H, y: STAGE.y, radius: 16, stroke: colors.border, lineWidth: 2 }));

    view.add(new Img({ src: svgUrl(brand.logo), height: 74, x: -960 + FRAME.side, y: -540 + FRAME.top / 2, offset: [-1, 0] }));
    view.add(txt(label, 30, font.medium, secondary, { x: 960 - FRAME.side, y: -540 + FRAME.top / 2, offset: [1, 0] }));

    this.chip = new Rect({ layout: true, padding: [8, 18], radius: 4, fill: colors.ink, opacity: 0,
      x: -W / 2 + 24, y: STAGE.y - H / 2 + 24, offset: [-1, -1] });
    this.chipText = txt('', 28, font.medium, colors.bg);
    this.chip.add(this.chipText);
    view.add(this.chip);

    this.y = 540 - FRAME.bottom + 36;
    const span = 1500;
    this.xs = steps.map((_, i) => -span / 2 + (span * i) / Math.max(1, steps.length - 1));
    if (steps.length) {
      view.add(new Line({ points: [[this.xs[0], this.y], [this.xs[this.xs.length - 1], this.y]], stroke: colors.border, lineWidth: 4 }));
    }
    this.fill = new Line({ points: [[this.xs[0] ?? 0, this.y], [this.xs[0] ?? 0, this.y]], stroke: colors.ink, lineWidth: 4 });
    view.add(this.fill);
    steps.forEach((s, i) => {
      const g = new Node({ x: this.xs[i], y: this.y });
      const circle = new Circle({ size: 44, fill: colors.subtle, stroke: colors.border, lineWidth: 3 });
      const num = txt(String(i + 1), 28, font.semibold, muted);
      const tick = new Img({ src: svgUrl(tint(check, colors.bg)), width: 28, height: 28, opacity: 0 });
      const lab = txt(s, 28, font.medium, muted, { y: 46 });
      g.add(circle); g.add(num); g.add(tick); g.add(lab);
      view.add(g);
      this.nodes.push({ circle, num, tick, label: lab });
    });
  }

  /** The state a storyboard shot implies: pain/bridge none, feature N lights step N, end ticks all. */
  public static stateFor(segment: string, feature: number, total: number): StepState {
    if (segment === 'feature') return { active: feature, done: feature - 1 };
    if (segment === 'end') return { active: 0, done: total };
    return { active: 0, done: 0 };
  }

  /** Move to a state; dur 0 sets it at once (a scene starting mid-video). 切換進度。 */
  public *set({ active, done }: StepState, dur = 0.35): ThreadGenerator {
    if (!this.steps.length) return;
    const reach = active ? active - 1 : done ? done - 1 : -1;
    const toX = reach < 0 ? this.xs[0] : this.xs[reach];
    const anims: ThreadGenerator[] = [];
    const set = (sig: any, v: unknown) => { if (dur === 0) sig(v); else anims.push(sig(v, dur, easeInOutCubic)); };
    set(this.fill.points, [[this.xs[0], this.y], [toX, this.y]]);
    this.nodes.forEach((n, i) => {
      const st = i + 1 === active ? 'active' : i < done ? 'done' : 'todo';
      set(n.circle.fill, st === 'active' ? colors.accent : st === 'done' ? colors.ink : colors.subtle);
      set(n.circle.stroke, st === 'todo' ? colors.border : st === 'active' ? colors.accent : colors.ink);
      set(n.num.opacity, st === 'done' ? 0 : 1);
      set(n.num.fill, st === 'todo' ? muted : colors.bg);
      set(n.tick.opacity, st === 'done' ? 1 : 0);
      set(n.label.fill, st === 'todo' ? muted : colors.ink);
    });
    if (active) {
      this.chipText.text(`${brand.stepWord ?? 'Step'} ${active}／${this.steps.length}　${this.steps[active - 1]}`);
      set(this.chip.opacity, 1);
    } else set(this.chip.opacity, 0);
    if (dur > 0) {
      const lit = active ? this.nodes[active - 1].circle : null;
      yield* all(...anims, lit ? lit.scale(1.25, dur / 2).to(1, dur / 2, easeOutBack) : null);
    }
  }

  /** Light every step once, left to right (the bridge shot: "here is what you'll see"). 步驟依序亮一下。 */
  public *sweep(stagger = 0.3) {
    yield* sequence(stagger, ...this.nodes.map(n => all(
      n.circle.stroke(colors.accent, 0.15).to(colors.border, 0.4),
      n.label.fill(colors.ink, 0.15).to(muted, 0.4),
      n.circle.scale(1.25, 0.15).to(1, 0.3),
    )));
  }
}
