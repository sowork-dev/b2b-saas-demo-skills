import { test, before } from 'node:test';
import assert from 'node:assert/strict';
import { render, frameAt } from './helpers.mjs';
import { brand } from './brand.mjs';

// src/videos/frame: 4 one-second shots — pain, feature 1, feature 2, end — with steps 「Write｜Review」.
let mp4;
before(() => { mp4 = render('frame'); });

const rgb = (hex) => [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16));
function near(png, x, y, hex, tol = 50) {
  const k = (Math.round(y * png.height / 1080) * png.width + Math.round(x * png.width / 1920)) * 4, [r, g, b] = rgb(hex);
  return Math.abs(png.data[k] - r) + Math.abs(png.data[k + 1] - g) + Math.abs(png.data[k + 2] - b) <= tol;
}
// Progress dots sit 36 px into the 124 px bottom bar; two steps span ±750 px around the centre.
const DOT_Y = 1080 - 124 + 36, DOT1 = 960 - 750, DOT2 = 960 + 750;

test('進度條：痛點時都還沒亮', () => {
  const png = frameAt(mp4, 0.5);
  assert.ok(!near(png, DOT1 - 14, DOT_Y, brand.colors.accent) && !near(png, DOT1 - 14, DOT_Y, brand.colors.ink));
});

test('進度條：功能 1 亮第 1 步，功能 2 時第 1 步打勾、第 2 步亮', () => {
  assert.ok(near(frameAt(mp4, 1.6), DOT1 - 14, DOT_Y, brand.colors.accent), 'step 1 lit');   // left of the digit
  const png = frameAt(mp4, 2.6);
  assert.ok(near(png, DOT2 - 14, DOT_Y, brand.colors.accent), 'step 2 lit');
  assert.ok(near(png, DOT1 - 14, DOT_Y, brand.colors.ink), 'step 1 ticked');
});

test('片尾時全部步驟打勾（黑底）', () => {
  const png = frameAt(mp4, 3.7);
  assert.ok(near(png, DOT1 - 14, DOT_Y, brand.colors.ink) && near(png, DOT2 - 14, DOT_Y, brand.colors.ink));
});

test('舞台底色跟著分鏡表（第 3 鏡是品牌色）', () => {
  assert.ok(near(frameAt(mp4, 2.6), 400, 300, brand.colors.accent));
  assert.ok(near(frameAt(mp4, 1.6), 400, 300, brand.colors.bg));
});

test('字幕：該鏡的旁白顯示在舞台下方', () => {
  // The subtitle box (86 % ink over the white stage, ≈ #383838) sits at content y 486, scaled into the stage.
  const png = frameAt(mp4, 1.5), scale = (1080 - 104 - 124) / 1080, y = 540 + (104 - 124) / 2 + 486 * scale;
  let dark = 0;
  for (let x = 860; x < 1060; x += 4) if (near(png, x, y - 12, '#383838', 45)) dark++;
  assert.ok(dark > 10, `dark px ${dark}`);
});
