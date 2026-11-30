import { Img, Layout, LayoutProps, Node, Rect, Txt } from '@motion-canvas/2d';
import { all, easeOutBack, easeOutCubic, useTime, waitFor } from '@motion-canvas/core';
import QRCode from 'qrcode';
import { brand } from '../../../brand.config';
import { colors, font, size } from '../theme';
import { Cursor } from './Cursor';
import { svgUrl } from './svg';

/** QR code as an SVG string (synchronous, so every render is identical). Quiet zone of 4 modules. */
export function qrSvg(text: string, quiet = 4) {
  const qr = QRCode.create(text, { errorCorrectionLevel: 'M' });
  const n = qr.modules.size, total = n + quiet * 2;
  let d = '';
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if (qr.modules.get(x, y)) d += `M${x + quiet} ${y + quiet}h1v1h-1z`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${total} ${total}" shape-rendering="crispEdges"><rect width="${total}" height="${total}" fill="#fff"/><path d="${d}" fill="#000"/></svg>`;
}

export const END_CARD_SECONDS = 13;
/** When the QR is fully on screen, and when it starts to leave (tests decode it in between). */
export const END_CARD_QR = [4.8, 9.6] as const;

/**
 * 13-second closing card, the same in every video: the logo with the line and a URL button that the cursor clicks →
 * the CTA, URL and QR side by side → the logo alone. Reads brand.end (cta, url, qr) and brand.logo.
 * 13 秒片尾：Logo＋一句話＋網址按鈕（游標點一下）→ 行動呼籲、網址與 QR 並排 → Logo。
 */
export class EndCard extends Node {
  private readonly logo: Img;
  private readonly line: Txt;
  private readonly button: Rect;
  private readonly cursor = new Cursor();
  private readonly offer: Layout;
  private readonly finalLogo: Img;

  /** `tagline`: the line under the logo (each audience's own last line); brand.end.cta when omitted. */
  constructor({ tagline, ...props }: LayoutProps & { tagline?: string } = {}) {
    super(props as any);
    const url = brand.end.url.replace(/^https?:\/\//, '');
    const t = (text: string, fontSize: number, fontWeight: number, fill: string, extra = {}) =>
      new Txt({ text, fontSize, fontWeight, fill, fontFamily: font.family, ...extra });
    this.logo = new Img({ src: svgUrl(brand.logo), height: 170, y: -90, opacity: 0 });
    this.line = t(tagline || brand.end.cta, size.body, font.semibold, colors.ink, { y: 40, opacity: 0 });
    this.button = new Rect({ layout: true, padding: [16, 40], radius: 4, fill: colors.accent, y: 130, opacity: 0, scale: 0.8 });
    this.button.add(t(url, 44, font.semibold, colors.bg));
    this.offer = new Layout({ layout: true, direction: 'row', gap: 96, alignItems: 'center', opacity: 0 });
    const words = new Layout({ layout: true, direction: 'column', gap: 24 });
    words.add(t(brand.end.cta, size.hero, font.semibold, colors.ink));
    words.add(t(url, size.body, font.medium, colors.accent));
    this.offer.add(words);
    const qr = new Rect({ fill: '#fff', radius: 8, layout: true, stroke: colors.border, lineWidth: 2 });
    qr.add(new Img({ src: svgUrl(qrSvg(brand.end.qr)), width: 360, height: 360, smoothing: false }));
    this.offer.add(qr);
    this.finalLogo = new Img({ src: svgUrl(brand.logo), height: 160, opacity: 0 });
    [this.logo, this.line, this.button, this.offer, this.finalLogo, this.cursor].forEach(n => this.add(n));
  }

  /** Fixed timeline: button clicked at 2.2 s, QR from 4.8 s to 9.6 s, logo until 13 s. */
  public *play() {
    const start = useTime();
    const until = (t: number) => waitFor(Math.max(0, start + t - useTime()));
    yield* all(this.logo.opacity(1, 0.6), this.logo.y(-70, 0.8, easeOutCubic));
    yield* all(this.line.opacity(1, 0.4), this.button.opacity(1, 0.4), this.button.scale(1, 0.5, easeOutBack));
    yield* until(1.6);
    yield* this.cursor.moveTo(60, 150, 0.6);
    yield* this.cursor.click();
    yield* all(this.button.scale(0.94, 0.08).to(1, 0.2), this.cursor.hide(0.3));
    yield* until(4.0);
    yield* all(this.logo.opacity(0, 0.3), this.line.opacity(0, 0.3), this.button.opacity(0, 0.3));
    yield* this.offer.opacity(1, 0.5);
    yield* until(END_CARD_QR[1]);
    yield* this.offer.opacity(0, 0.4);
    this.finalLogo.scale(0.9);
    yield* all(this.finalLogo.opacity(1, 0.6), this.finalLogo.scale(1, 0.6, easeOutCubic));
    yield* until(END_CARD_SECONDS);
  }
}
