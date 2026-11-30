import { test } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdirSync, readFileSync, rmSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { PNG } from 'pngjs';
import { ROOT } from './helpers.mjs';
import { build, chapters, stamp } from '../scripts/youtube.mjs';
import { parseMeta, parseStoryboard } from '../scripts/storyboard.mjs';

const FIX = join(ROOT, 'tests/fixtures/youtube');
const md = readFileSync(join(FIX, 'demo.md'), 'utf8');
const shots = parseStoryboard(md), meta = parseMeta(md);
const cfg = JSON.parse(readFileSync(join(FIX, 'demo.json'), 'utf8'));

test('章節：依分鏡表的步驟、照加速後的秒數，從 0:00 開始，每段至少 10 秒', () => {
  const ch = chapters(shots, meta.steps, { rate: 1.2, intro: 'The problem', end: 'Start free' });
  // 13 s of pain + bridge, then Plan 13, Write 12, Image 7 + Schedule 9 (each under 10 s once sped up, so merged), end 13.
  assert.deepEqual(ch.map(c => [stamp(c.t), c.title]), [
    ['0:00', 'The problem'], ['0:10', 'Plan'], ['0:21', 'Write'], ['0:31', 'Image · Schedule'], ['0:45', 'Start free'],
  ]);
});

test('說明：開頭文字、連結、章節、主題標籤', () => {
  const { description, errors } = build(cfg, shots, meta);
  assert.deepEqual(errors, []);
  assert.match(description, /^One person/);
  assert.match(description, /▶ Start free：https:\/\/example\.com/);
  assert.match(description, /\n0:00 The problem\n0:10 Plan\n/);
  assert.match(description, /#socialmedia #contentmarketing #scheduling$/);
});

test('檢查：標題超過 100 字、出現 < >、禁用字都會擋下', () => {
  const { errors } = build({ ...cfg, title: 'x'.repeat(101), intro: 'a <b> c' }, shots, meta, { forbid: ['scheduling'] });
  assert.equal(errors.length, 3, errors.join('\n'));
});

test('縮圖：1280×720、小於 2 MB，影片畫面在右側', () => {
  const out = join(ROOT, 'output/test-youtube');
  rmSync(out, { recursive: true, force: true }); mkdirSync(out, { recursive: true });
  // A stand-in for a video frame: solid red, easy to find in the thumbnail.
  execFileSync('ffmpeg', ['-v', 'error', '-y', '-f', 'lavfi', '-i', 'color=c=red:s=1920x1080', '-frames:v', '1', join(out, 'frame.png')]);
  execFileSync('node', [join(ROOT, 'scripts/youtube.mjs'), 'demo', '--json', join(FIX, 'demo.json'), '--storyboard', join(FIX, 'demo.md'), '--out', out], { timeout: 120_000 });
  const file = join(out, 'demo-thumbnail.png');
  assert.ok(statSync(file).size < 2 * 1024 * 1024);
  const png = PNG.sync.read(readFileSync(file));
  assert.deepEqual([png.width, png.height], [1280, 720]);
  const red = (x, y) => { const k = (y * 1280 + x) * 4; return png.data[k] > 200 && png.data[k + 1] < 60 && png.data[k + 2] < 60; };
  assert.ok(red(1000, 320) && !red(300, 320), 'the frame sits on the right, the text on the left');
  const doc = readFileSync(join(out, 'demo.md'), 'utf8');
  assert.match(doc, /## Description[\s\S]*0:31 Image · Schedule/);
  assert.match(doc, /!\[thumbnail\]\(demo-thumbnail\.png\)/);
});
