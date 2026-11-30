import { test, before } from 'node:test';
import assert from 'node:assert/strict';
import { render, frameAt, decodeQr, reencode, bboxOf, probe } from './helpers.mjs';
import { brand } from './brand.mjs';

// gallery 時間軸：0–13 秒 EndCard；13–15 秒 40 字長標題（黑字白底）；15–17 秒 highlight 測試（白底）。
let mp4;
before(() => { mp4 = render('gallery'); });

test('EndCard 的 QR 可以解碼成 brand.end.qr', async () => {
  assert.equal(await decodeQr(frameAt(mp4, 8)), brand.end.qr);
});

test('EndCard 的 QR 在 8 Mbps 重新壓縮後仍可解碼', async () => {
  assert.equal(await decodeQr(frameAt(reencode(mp4), 8)), brand.end.qr);
});

test('KineticText 40 字長標題不超出左右 120px 安全邊界', () => {
  const box = bboxOf(frameAt(mp4, 14.5), brand.colors.ink, 60);
  assert.ok(box.n > 0, 'title not drawn');
  assert.ok(box.minX >= 120 && box.maxX <= 1800, `x ${box.minX}..${box.maxX}`);
});

test('品牌色只出現在 highlight 的字上', () => {
  const f = frameAt(mp4, 16.5);
  const text = bboxOf(f, brand.colors.ink, 60);
  const accent = bboxOf(f, brand.colors.accent, 40);
  assert.ok(accent.n > 0, 'highlight not drawn in accent');
  // 測試句把 highlight 放在句尾，所以品牌色必須全部落在整句的右側。
  assert.ok(accent.minX > text.minX + 0.6 * (text.maxX - text.minX), `accent from ${accent.minX}, text ${text.minX}..${text.maxX}`);
});

/** Widths of the empty column runs inside the text box (gaps between glyph groups). */
function gaps(f) {
  const box = bboxOf(f, brand.colors.ink, 60);
  const out = []; let run = 0;
  for (let x = box.minX; x <= box.maxX; x++) {
    let empty = true;
    for (let y = box.minY; y <= box.maxY && empty; y++) {
      const k = (y * f.width + x) * 4;
      if (f.data[k] + f.data[k + 1] + f.data[k + 2] < 600) empty = false;
    }
    if (empty) run++; else { if (run) out.push(run); run = 0; }
  }
  return out;
}

function widestGap(f) {
  const box = bboxOf(f, brand.colors.ink, 60);
  let run = 0, best = 0;
  for (let x = box.minX; x <= box.maxX; x++) {
    let empty = true;
    for (let y = box.minY; y <= box.maxY && empty; y++) {
      const k = (y * f.width + x) * 4;
      if (f.data[k] + f.data[k + 1] + f.data[k + 2] < 600) empty = false;
    }
    run = empty ? run + 1 : 0; best = Math.max(best, run);
  }
  return best;
}

test('影片一開頭的英文單字也以品牌字體量寬，不會互相重疊', () => {
  // fontcheck 影片第一個畫面就是 "Month-end takes weeks"；字體量錯時字會疊在一起，空隙消失。
  const wide = gaps(frameAt(render('fontcheck'), 1.5)).filter(g => g >= 14);
  assert.equal(wide.length, 2, `word gaps ${JSON.stringify(wide)}`);
});

test('KineticText 保留詞與詞之間的空格', () => {
  const f = frameAt(mp4, 16.5);
  const box = bboxOf(f, brand.colors.ink, 60);
  // 找出文字範圍內最長的一段「整欄都是背景」的空白；有空格時要明顯寬於字距。
  let run = 0, best = 0;
  for (let x = box.minX; x <= box.maxX; x++) {
    let empty = true;
    for (let y = box.minY; y <= box.maxY && empty; y++) {
      const k = (y * f.width + x) * 4;
      if (f.data[k] + f.data[k + 1] + f.data[k + 2] < 600) empty = false;
    }
    run = empty ? run + 1 : 0; best = Math.max(best, run);
  }
  assert.ok(best >= 14, `widest gap ${best}px`);
});

test('Panel3D、Cursor、AiProcessing 都有畫出來（17–21 秒）', () => {
  const panel = frameAt(mp4, 18.5);
  assert.ok(bboxOf(panel, brand.colors.accent, 40).n > 2000, 'panel border / cursor in accent');
  const ai = frameAt(mp4, 20.3);
  assert.ok(bboxOf(ai, brand.colors.ink, 60).n > 500, 'AI status text');
});

test('EndCard 開頭：Logo 下方的網址按鈕是品牌色（1.5 秒）', () => {
  // The button is centred 130 px below the middle; count accent pixels in that band only (a logo may use the accent too).
  const f = frameAt(mp4, 1.5), [r, g, b] = [1, 3, 5].map(i => parseInt(brand.colors.accent.slice(i, i + 2), 16));
  let n = 0;
  for (let y = 620; y < 720; y++) for (let x = 660; x < 1260; x++) {
    const k = (y * f.width + x) * 4;
    if (Math.abs(f.data[k] - r) + Math.abs(f.data[k + 1] - g) + Math.abs(f.data[k + 2] - b) <= 40) n++;
  }
  assert.ok(n > 5000, `button not drawn (${n} px)`);
});

// The graphics scene is the last 12.5 s: cards 0–4, ring 4–6.5, counter 6.5–9, logo 9–11, pills 11–12.5.
const G = (t) => probe(mp4).duration - 12.5 + t;

test('動態圖像：浮動卡片散在畫面左右', () => {
  const box = bboxOf(frameAt(mp4, G(3)), brand.colors.ink, 60);
  assert.ok(box.n > 2000, 'cards not drawn');
  assert.ok(box.minX < 500 && box.maxX > 1400, `x ${box.minX}..${box.maxX}`);
});

test('動態圖像：中央圓用品牌色描邊', () => {
  const box = bboxOf(frameAt(mp4, G(6)), brand.colors.accent, 40);
  assert.ok(box.n > 2000, 'ring not drawn');
  assert.ok(Math.abs((box.minX + box.maxX) / 2 - 960) < 40, `centre x ${(box.minX + box.maxX) / 2}`);
});

test('動態圖像：數字跳到終值並以品牌色顯示', () => {
  const box = bboxOf(frameAt(mp4, G(8.9)), brand.colors.accent, 40);
  assert.ok(box.n > 300, 'counter number not drawn in accent');
});

test('動態圖像：Logo 登場時左右的品牌色圓形滑進畫面', () => {
  const box = bboxOf(frameAt(mp4, G(10.8)), brand.colors.accent, 40);
  assert.ok(box.minX < 200 && box.maxX > 1720, `circles x ${box.minX}..${box.maxX}`);
});

test('動態圖像：品牌色底上的白色標籤', () => {
  const f = frameAt(mp4, G(12.2));
  const white = bboxOf(f, '#ffffff', 30);
  assert.ok(white.n > 2000, 'pills not drawn');
  assert.ok(white.minY > 440 && white.maxY < 640, `pills y ${white.minY}..${white.maxY}`);
});
