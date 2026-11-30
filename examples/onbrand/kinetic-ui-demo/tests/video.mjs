// Shared checks for the three audience videos (Tasks 7–9). 三支族群影片共用的檢查。
import { test, before } from 'node:test';
import assert from 'node:assert/strict';
import { join } from 'node:path';
import { ROOT, render, probe, frameAt, decodeQr, reencode } from './helpers.mjs';
import { readStoryboard, totalSeconds } from '../scripts/storyboard.mjs';
import { brand } from './brand.mjs';

const HEX = { black: brand.colors.dark, white: brand.colors.bg, accent: brand.colors.accent };
const rgb = (hex) => [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16));

/** Colour distance of the pixel at (x, y) from hex. */
function off(png, x, y, hex) {
  const k = (y * png.width + x) * 4, [r, g, b] = rgb(hex);
  return Math.abs(png.data[k] - r) + Math.abs(png.data[k + 1] - g) + Math.abs(png.data[k + 2] - b);
}

export function videoTests(name) {
  const shots = readStoryboard(join(ROOT, 'storyboards', `${name}.md`));
  const total = totalSeconds(shots);
  let mp4;
  before(() => { mp4 = render(name); });

  test(`${name}：長度等於分鏡表總秒數 ±0.5 秒（${total} 秒）`, () => {
    const d = probe(mp4).duration;
    assert.ok(Math.abs(d - total) <= 0.5, `duration ${d}`);
  });

  test(`${name}：每一鏡中點，舞台四角的底色和分鏡表一致`, () => {
    const wrong = [];
    for (const s of shots) {
      // Sample just inside the stage's corners (the frame around it is the same in every shot).
      const png = frameAt(mp4, s.start + s.seconds / 2), k = png.width / 1920, m = 14;
      const L = Math.round((32 + m) * k), R = Math.round((1920 - 32 - m) * k), T = Math.round((104 + m) * k), B = Math.round((1080 - 124 - m) * k);
      const corners = [[L, T], [R, T], [L, B], [R, B]];
      if (corners.some(([x, y]) => off(png, x, y, HEX[s.bg]) > 40)) wrong.push(`shot ${s.n} (${s.bg})`);
    }
    assert.deepEqual(wrong, []);
  });

  test(`${name}：最後 13 秒內 QR 可以解碼，8 Mbps 重新壓縮後也可以`, async () => {
    // EndCard shows the QR from 4.8 s to 9.6 s of its 13 s (END_CARD_QR).
    const at = total - 13 + 6;
    assert.equal(await decodeQr(frameAt(mp4, at)), brand.end.qr);
    assert.equal(await decodeQr(frameAt(reencode(mp4), at)), brand.end.qr);
  });
}
