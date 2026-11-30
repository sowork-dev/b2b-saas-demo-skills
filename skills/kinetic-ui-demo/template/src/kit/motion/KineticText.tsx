import { Layout, LayoutProps, Txt } from '@motion-canvas/2d';
import { all, easeOutCubic, sequence } from '@motion-canvas/core';
import { colors, font, size as sizes, canvas } from '../theme';

export interface KineticTextProps extends LayoutProps {
  text: string;
  /** Phrases drawn in the accent colour. 用品牌色強調的字。 */
  highlight?: string[];
  size?: number;
  color?: string;
}

/** Split into reveal units: one per CJK character, one per Latin word. */
export function tokenize(text: string, highlight: string[] = []) {
  const accent = new Array(text.length).fill(false);
  for (const h of highlight) {
    let i = text.indexOf(h);
    while (h && i >= 0) { accent.fill(true, i, i + h.length); i = text.indexOf(h, i + h.length); }
  }
  const tokens: { text: string; accent: boolean }[] = [];
  const re = /[A-Za-z0-9$%.,'’!?&+\-/:@]+\s*|\s+|./gu;
  for (const m of text.matchAll(re)) {
    const t = m[0];
    if (!t.trim()) { if (tokens.length) tokens[tokens.length - 1].text += t; continue; }
    tokens.push({ text: t, accent: accent[m.index!] });
  }
  return tokens;
}

/** Big headline that appears unit by unit, with highlighted words in the accent colour. */
export class KineticText extends Layout {
  private readonly parts: Txt[] = [];

  constructor({ text, highlight = [], size = sizes.title, color = colors.ink, ...rest }: KineticTextProps) {
    super({ layout: true, wrap: 'wrap', justifyContent: 'center', alignItems: 'baseline', width: canvas.w - 240, ...rest });
    for (const t of tokenize(text, highlight)) {
      // Flex layout trims trailing spaces inside Txt, so a space becomes a right margin instead.
      const spaced = /\s$/.test(t.text);
      const txt = new Txt({
        text: t.text.trimEnd(), fontFamily: font.family, fontWeight: font.semibold, fontSize: size,
        fill: t.accent ? colors.accent : color, opacity: 0, y: 0, marginRight: spaced ? size * 0.3 : 0,
      });
      this.parts.push(txt);
      this.add(txt);
    }
  }

  public *reveal(perWord = 0.12) {
    yield* sequence(perWord, ...this.parts.map(p => all(p.opacity(1, 0.35, easeOutCubic))));
  }

  public *hide(dur = 0.3) {
    yield* all(...this.parts.map(p => p.opacity(0, dur)));
  }
}
