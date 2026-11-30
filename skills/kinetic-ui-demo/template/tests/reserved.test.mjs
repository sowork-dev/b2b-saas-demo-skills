import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { ROOT } from './helpers.mjs';
test('元件不覆寫 Motion Canvas 節點的內部方法（draw、render…）', () => {
  // 2026-11-30：ScreenClip 的 start() 蓋掉 Rect（Curve）的 start 訊號，影片從沒開始播放。
  // 2026-11-28：PerfChart 的 *draw() 蓋掉了 Node.draw()，整張圖表消失卻沒有任何錯誤。
  const RESERVED = ['draw', 'render', 'drawChildren', 'drawOverlay', 'drawShape', 'applyStyle', 'update', 'dispose', 'add', 'remove', 'clone', 'children', 'start', 'end'];
  const bad = [];
  for (const dir of ['src/ui', 'src/kit/motion']) {
    if (!existsSync(join(ROOT, dir))) continue;
    for (const f of readdirSync(join(ROOT, dir)).filter(f => f.endsWith('.tsx'))) {
      for (const m of readFileSync(join(ROOT, dir, f), 'utf8').matchAll(/^\s+(?:public\s+|protected\s+|private\s+)?\*?\s*([a-zA-Z]+)\s*\(/gm)) {
        if (RESERVED.includes(m[1])) bad.push(`${dir}/${f}: ${m[1]}()`);
      }
    }
  }
  assert.deepEqual(bad, []);
});
