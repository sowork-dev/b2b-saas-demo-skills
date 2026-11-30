import { Node, Rect, Txt } from '@motion-canvas/2d';
import { waitFor } from '@motion-canvas/core';
import { colors, font } from '../theme';

/**
 * One subtitle line, bottom centre, above everything. A long line is split at 。; a trailing comma (the line
 * continues into the next shot) is dropped. 一句字幕：放在下方最上層；長句在句號處分段，句尾逗號不顯示。
 */
export function* caption(view: Node, line: string, seconds: number, y = 486) {
  const parts = line.split(/(?<=[。！？])/).map(p => p.trim().replace(/[，、,]$/, '')).filter(Boolean);
  const total = parts.reduce((n, p) => n + p.length, 0);
  for (const part of parts) {
    const box = new Rect({ layout: true, padding: [12, 28], radius: 8, fill: 'rgba(23,23,23,0.86)', y, zIndex: 100, opacity: 0 });
    box.add(new Txt({ text: part, fontSize: 38, fontWeight: font.medium, fill: colors.bg, fontFamily: font.family }));
    view.add(box);
    yield* box.opacity(1, 0.12);
    yield* waitFor(Math.max(0, seconds * part.length / total - 0.24));
    yield* box.opacity(0, 0.12);
    box.remove();
  }
}
