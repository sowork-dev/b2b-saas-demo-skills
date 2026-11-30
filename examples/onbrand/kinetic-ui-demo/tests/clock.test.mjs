import { test, before } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { ROOT, render, probe, frameAt } from './helpers.mjs';
import { readStoryboard, totalSeconds } from '../scripts/storyboard.mjs';
import { brand } from './brand.mjs';

// src/videos/clock reads tests/fixtures/storyboards/clock.md in the browser and times each shot from it.
const shots = readStoryboard(join(ROOT, 'tests/fixtures/storyboards/clock.md'));
const HEX = { black: brand.colors.dark, white: brand.colors.bg, accent: brand.colors.accent };
let mp4;
before(() => { mp4 = render('clock'); });

test('storyboard-parse.mjs 不依賴 Node 模組（場景在瀏覽器裡讀分鏡表）', () => {
  const src = readFileSync(join(ROOT, 'scripts/storyboard-parse.mjs'), 'utf8');
  assert.doesNotMatch(src, /from ['"]node:|require\(/);
});

test('影片長度等於分鏡表總秒數', () => {
  assert.ok(Math.abs(probe(mp4).duration - totalSeconds(shots)) < 0.1, `duration ${probe(mp4).duration}`);
});

test('每一鏡中點的底色和分鏡表一致', () => {
  for (const s of shots) {
    const png = frameAt(mp4, s.start + s.seconds / 2);
    const k = (10 * png.width + 10) * 4;
    const [r, g, b] = [1, 3, 5].map(i => parseInt(HEX[s.bg].slice(i, i + 2), 16));
    const d = Math.abs(png.data[k] - r) + Math.abs(png.data[k + 1] - g) + Math.abs(png.data[k + 2] - b);
    assert.ok(d < 30, `shot ${s.n}: expected ${s.bg}`);
  }
});
