/**
 * Motion graphics for the shots without a recording: the pain lines and the bridge. Content comes in as arguments,
 * so every product uses the same moves with its own words. No people anywhere.
 * 沒有錄影的鏡頭用的動態圖像（痛點、轉場）。內容由參數傳入，每個產品用同一套動作、換上自己的文字。不出現真人。
 *
 *   const posts = floatingCards(st.view, [{ title: 'Brand A', subtitle: 'Facebook', line: '…', x: -560, y: -60 }, …]);
 *   yield* all(headline(st, 1).reveal(), posts.play());
 *   yield* finish(st, 1, [t1, ...posts.nodes]);
 *
 * Each returns `{ nodes, play() }`: add happens at once, `play()` animates, `nodes` go to finish() to fade out.
 * The closing card is EndCard (motion/EndCard.tsx), used by endBeat().
 */
import { Circle, Img, Layout, Node, Rect, Txt, TxtProps } from '@motion-canvas/2d';
import { all, easeInOutCubic, easeOutBack, easeOutCubic, linear, sequence, useTime } from '@motion-canvas/core';
import { brand } from '../../../brand.config';
import { colors, font } from '../theme';
import { svgUrl } from './svg';

/** Shadow for floating cards, doubled for 1920×1080 video. */
export const floatShadow = { shadowColor: 'rgba(0,0,0,0.10)', shadowBlur: 24, shadowOffset: [0, 8] as [number, number] };
const grey = '#737373';
const txt = (text: string, fontSize = 28, fontWeight: number = font.regular, fill: string = colors.ink, extra: TxtProps = {}) =>
  new Txt({ text, fontSize, fontWeight, fill, fontFamily: font.family, ...extra });
const card = (w: number) => new Rect({ layout: true, direction: 'column', gap: 10, width: w, padding: 20, radius: 8, fill: colors.bg,
  stroke: colors.border, lineWidth: 2, ...floatShadow });

/** Rounded square with the first character of a name: a stand-in avatar for a fictional brand (never a face). */
export function avatar(name: string, size = 44) {
  const r = new Rect({ width: size, height: size, radius: 10, fill: colors.ink, layout: true, justifyContent: 'center', alignItems: 'center' });
  r.add(txt(name.slice(0, 1), Math.max(28, Math.round(size * 0.5)), font.semibold, colors.bg));
  return r;
}

export interface FloatingCard {
  title: string;
  /** Second line under the title, e.g. the channel. */
  subtitle?: string;
  /** Body text of the card. */
  line: string;
  /** Image src (e.g. svgUrl(icon)) shown at the card's top right. */
  icon?: string;
  x: number;
  y: number;
  rotation?: number;
}

/**
 * Cards drift in from the edges and keep floating; optional icon bubbles float around them.
 * "5 clients, 4 channels": one card per client post, one bubble per channel. 卡片從四周浮入並持續漂浮。
 */
export function floatingCards(view: Node, cards: FloatingCard[], bubbles: { icon: string; x: number; y: number }[] = []) {
  const nodes = cards.map(({ title, subtitle, line, icon, x, y, rotation = 0 }) => {
    const c = card(330);
    const head = new Layout({ layout: true, direction: 'row', gap: 12, alignItems: 'center' });
    head.add(avatar(title));
    const who = new Layout({ layout: true, direction: 'column', grow: 1 });
    who.add(txt(title, 28, font.semibold));
    if (subtitle) who.add(txt(subtitle, 28, font.regular, grey));
    head.add(who);
    if (icon) head.add(new Img({ src: icon, width: 36, height: 36 }));
    c.add(head);
    c.add(txt(line, 28, font.regular, colors.ink, { textWrap: true, width: 290, lineHeight: 40 }));
    c.position([x * 1.6, y * 1.6]).rotation(rotation).opacity(0).scale(0.9);
    view.add(c);
    return { c, x, y };
  });
  const dots = bubbles.map(({ icon, x, y }) => {
    const b = new Circle({ size: 96, fill: colors.bg, stroke: colors.border, lineWidth: 2, position: [x, y], opacity: 0, scale: 0.5,
      ...floatShadow, layout: true, justifyContent: 'center', alignItems: 'center' });
    b.add(new Img({ src: icon, width: 48, height: 48 }));
    view.add(b);
    return b;
  });
  return {
    nodes: [...nodes.map(n => n.c), ...dots] as Node[],
    *play() {
      yield* all(
        sequence(0.08, ...nodes.map(({ c, x, y }) => all(c.opacity(1, 0.35), c.position([x, y], 0.6, easeOutCubic), c.scale(1, 0.6, easeOutCubic)))),
        sequence(0.06, ...dots.map(b => all(b.opacity(1, 0.3), b.scale(1, 0.4, easeOutBack)))),
      );
      yield* all(...nodes.map(({ c }, i) => c.y(c.y() + (i % 2 ? 14 : -14), 2.5, easeInOutCubic)),
        ...dots.map((b, i) => b.y(b.y() + (i % 2 ? -18 : 18), 2.5, easeInOutCubic)));
    },
  };
}

/** A circle with one word (e.g. "You") ringed by to-do cards that keep popping up (up to 7). 中央圓與待辦卡。 */
export function todoRing(view: Node, centreWord: string, tasks: string[]) {
  const centre = new Circle({ size: 260, fill: colors.accentBg, stroke: colors.accent, lineWidth: 6, y: 60, scale: 0, layout: true, justifyContent: 'center', alignItems: 'center' });
  centre.add(txt(centreWord, centreWord.length <= 2 ? 96 : 56, font.semibold));
  view.add(centre);
  const spots = [[-560, -120], [560, -120], [-620, 160], [620, 160], [0, 330], [-300, -250], [300, -250]];
  const cards = tasks.map((t, i) => {
    const [x, y] = spots[i % spots.length];
    const c = new Rect({ layout: true, padding: [14, 22], radius: 8, fill: colors.bg, stroke: colors.border, lineWidth: 2, position: [x, y + 60], scale: 0, ...floatShadow });
    c.add(txt(t, 30, font.medium));
    view.add(c);
    return c;
  });
  return {
    nodes: [centre, ...cards] as Node[],
    *play() {
      yield* centre.scale(1, 0.35, easeOutBack);
      yield* sequence(0.2, ...cards.map(c => c.scale(1, 0.3, easeOutBack)));
      yield* centre.scale(0.92, 0.3).to(1, 0.3);
    },
  };
}

export interface CounterProps {
  /** Card title, e.g. "This week". */
  title: string;
  /** One bar per row, e.g. the weekdays. */
  rows: string[];
  /** Words before and after the number: "Overtime" 20 "hours". */
  label: string;
  unit: string;
  value: number;
}

/** A card of growing bars whose total climbs to `value` — overtime, hours lost, tickets waiting. 數字一路往上跳。 */
export function counter(view: Node, { title, rows, label, unit, value }: CounterProps) {
  const c = card(760);
  c.y(80).opacity(0);
  c.add(txt(title, 36, font.semibold));
  const bars = rows.map(r => {
    const row = new Layout({ layout: true, direction: 'row', gap: 16, alignItems: 'center' });
    row.add(txt(r, 28, font.regular, grey, { width: 110 }));
    const track = new Rect({ width: 520, height: 24, radius: 12, fill: colors.subtle, layout: true });
    const bar = new Rect({ width: 150, height: 24, radius: 12, fill: colors.ink });
    track.add(bar); row.add(track); c.add(row);
    return bar;
  });
  const total = new Layout({ layout: true, direction: 'row', gap: 16, alignItems: 'end', marginTop: 10 });
  total.add(txt(label, 36, font.semibold));
  const num = txt('0', 72, font.semibold, colors.accent);
  total.add(num);
  total.add(txt(unit, 36, font.semibold));
  c.add(total);
  view.add(c);
  return {
    nodes: [c] as Node[],
    *play(dur = 1.8) {
      yield* c.opacity(1, 0.3);
      const t0 = useTime();
      yield* all(
        ...bars.map((b, i) => b.width(Math.min(520, 360 + i * 40), dur, easeInOutCubic)),
        (function* (): Generator<void> {
          while (useTime() - t0 < dur) { num.text(String(Math.round(value * Math.min(1, (useTime() - t0) / dur)))); yield; }
          num.text(String(value));
        })(),
      );
    },
  };
}

/** Accent circles slide in from the edges, the logo grows, the tagline types under it. Logo 登場。 */
export function logoReveal(view: Node, tagline: string) {
  // On the edges, clear of the canvas corners (the corners show the shot's background colour).
  const circles = [new Circle({ size: 420, fill: colors.accent, position: [-1300, -60] }), new Circle({ size: 360, fill: colors.accent, position: [1300, 250] }),
    new Circle({ size: 220, fill: colors.accentBorder, position: [700, -800] })];
  circles.forEach(c => view.add(c));
  const logo = new Img({ src: svgUrl(brand.logo), height: 190, y: -40, opacity: 0, scale: 0.8 });
  const line = txt('', 48, font.medium, colors.ink, { y: 150 });
  view.add(logo); view.add(line);
  return {
    nodes: [...circles, logo, line] as Node[],
    *play() {
      yield* all(circles[0].position([-1000, -60], 0.8, easeOutCubic), circles[1].position([1010, 250], 0.8, easeOutCubic),
        circles[2].position([700, -560], 0.9, easeOutCubic), logo.opacity(1, 0.6), logo.scale(1, 0.8, easeOutBack));
      yield* line.text(tagline, tagline.length * 0.05, linear);
    },
  };
}

/** White outlined labels that pop in one by one, for an accent-colour shot (e.g. the steps over a recording). 功能標籤。 */
export function pills(view: Node, labels: string[], y = -440) {
  const row = new Layout({ layout: true, direction: 'row', gap: 24, y });
  const items = labels.map(l => {
    const p = new Rect({ layout: true, padding: [12, 28], radius: 4, fill: 'rgba(255,255,255,0.18)', stroke: colors.bg, lineWidth: 2, scale: 0, opacity: 0 });
    p.add(txt(l, 36, font.semibold, colors.bg));
    row.add(p);
    return p;
  });
  view.add(row);
  return { nodes: [row] as Node[], *play() { yield* sequence(0.2, ...items.map(p => all(p.opacity(1, 0.15), p.scale(1, 0.3, easeOutBack)))); } };
}
