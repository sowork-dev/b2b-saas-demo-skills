import '@fontsource/noto-sans-tc/400.css';
import '@fontsource/noto-sans-tc/500.css';
import '@fontsource/noto-sans-tc/600.css';
import { brand } from '../../brand.config';

/** Test hook: ?font=monospace swaps the font so tests can prove the brand font is really used. */
const override = typeof location !== 'undefined' ? new URLSearchParams(location.search).get('font') : null;

export const colors = brand.colors;
export const font = {
  family: override ?? brand.font.family,
  regular: 400,
  medium: 500,
  semibold: 600,
} as const;
export const size = { hero: 120, title: 72, body: 40, min: 28 } as const;
export const fps = 60;
export const canvas = { w: 1920, h: 1080 } as const;

/** Wait until the brand font is loaded so the first frame never renders with a fallback. */
export async function fontsReady() {
  if (typeof document === 'undefined') return;
  // Web fonts are split by unicode-range: load the CJK *and* Latin subsets, or Latin text is measured
  // with a fallback font and the words overlap once the real font arrives.
  const sample = '品牌一致 Aa Zz 0123456789 -–—.,:;!?$%&@';
  await Promise.all([400, 500, 600].map(w => document.fonts.load(`${w} 40px "${font.family}"`, sample)));
}
