import { Circle, Layout, LayoutProps, Txt } from '@motion-canvas/2d';
import { all, linear, loop, sequence, spawn } from '@motion-canvas/core';
import { colors, font, size } from '../theme';

export interface AiProcessingProps extends LayoutProps {
  status: string;
  steps: string[];
}

/** "AI is working" interlude: spinner, status line and scrolling step list. AI 處理中的過場。 */
export class AiProcessing extends Layout {
  private readonly spinner: Circle;
  private readonly stepTxt: Txt[];

  constructor({ status, steps, ...rest }: AiProcessingProps) {
    super({ layout: true, direction: 'row', alignItems: 'center', gap: 48, opacity: 0, ...rest });
    this.spinner = new Circle({ size: 96, lineWidth: 10, stroke: colors.ink, startAngle: 0, endAngle: 270 });
    this.add(this.spinner);
    this.add(new Txt({ text: status, fontFamily: font.family, fontWeight: font.medium, fontSize: size.body, fill: colors.ink }));
    const list = new Layout({ layout: true, direction: 'column', gap: 12 });
    this.stepTxt = steps.map(s => new Txt({ text: s, fontFamily: font.family, fontWeight: font.regular, fontSize: size.min + 4, fill: colors.accent, opacity: 0 }));
    this.stepTxt.forEach(t => list.add(t));
    this.add(list);
  }

  public *play(dur = 3) {
    const sp = this.spinner;
    spawn(loop(() => sp.rotation(sp.rotation() + 360, 1, linear)));
    yield* this.opacity(1, 0.3);
    const per = Math.max(0.2, (dur - 0.6) / Math.max(1, this.stepTxt.length));
    yield* sequence(per, ...this.stepTxt.map(t => t.opacity(1, 0.25)));
    yield* all(this.opacity(0, 0.3));
  }
}
