import { test } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdirSync, readFileSync, rmSync } from 'node:fs';
import { join } from 'node:path';
import { PNG } from 'pngjs';
import { ROOT } from './helpers.mjs';

// sheet.mjs on a generated 6-second video: red for 3 s, then blue.
test('sheet.mjs：每隔幾秒一格，依時間排列', () => {
  const dir = join(ROOT, 'output/test-sheet');
  rmSync(dir, { recursive: true, force: true }); mkdirSync(dir, { recursive: true });
  const video = join(dir, 'take.mp4');
  execFileSync('ffmpeg', ['-v', 'error', '-y', '-f', 'lavfi', '-i', 'color=c=red:s=1280x720:d=3', '-f', 'lavfi', '-i', 'color=c=blue:s=1280x720:d=3',
    '-filter_complex', '[0][1]concat=n=2:v=1', '-pix_fmt', 'yuv420p', video]);
  execFileSync('node', [join(ROOT, 'scripts/sheet.mjs'), video, '--every', '1.5', '--cols', '2'], { timeout: 120_000 });
  const png = PNG.sync.read(readFileSync(join(dir, 'take-sheet.png')));
  assert.equal(png.width, 2 * 480 + 3 * 12);
  // Four frames (0, 1.5, 3, 4.5 s) in two rows: red on the first row, blue on the second.
  const at = (x, y) => { const k = (y * png.width + x) * 4; return [png.data[k], png.data[k + 1], png.data[k + 2]]; };
  const top = 60 + 135, bottom = top + 270 + 12;
  for (const x of [12 + 400, 24 + 480 + 400]) {
    const [r1, , b1] = at(x, top), [r2, , b2] = at(x, bottom);
    assert.ok(r1 > 200 && b1 < 60, `top row at x=${x} is red`);
    assert.ok(b2 > 200 && r2 < 60, `bottom row at x=${x} is blue`);
  }
});
