import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';
import { execFileSync } from 'node:child_process';
import { ROOT } from './helpers.mjs';
import { brand } from './brand.mjs';

const TEMPLATE = join(ROOT, '../../../skills/kinetic-ui-demo/template');
const FORBID = '暢遊,個人方案,團隊方案,旗艦,NT$,US$,$';
const VIDEOS = ['freelancer', 'agency', 'inhouse'];

function* files(dir) {
  for (const n of readdirSync(dir)) { const p = join(dir, n); if (statSync(p).isDirectory()) yield* files(p); else yield p; }
}

// The kit and the scripts are shared: fix them in the template, then copy them here.
for (const dir of ['src/kit', 'scripts']) test(`${dir} 與模板逐位元相同`, () => {
  const a = [...files(join(TEMPLATE, dir))].map(f => relative(TEMPLATE, f)).sort();
  const b = [...files(join(ROOT, dir))].map(f => relative(ROOT, f)).sort();
  assert.deepEqual(b, a);
  for (const f of a) assert.ok(readFileSync(join(TEMPLATE, f)).equals(readFileSync(join(ROOT, f))), f);
});

test('片尾設定：正式站網址與 LINE 官方帳號', () => {
  assert.equal(brand.end.url, 'https://onbrand.sowork.ai');
  assert.equal(brand.end.qr, 'https://line.me/R/ti/p/@qzk4484e');
  assert.equal(brand.colors.accent, '#f37e4a');
});

for (const v of VIDEOS) {
  test(`分鏡表 ${v} 通過檢查`, () => {
    const args = [join(ROOT, 'scripts/check-storyboard.mjs'), join(ROOT, 'storyboards', `${v}.md`), '--forbid', FORBID];
    try { execFileSync('node', args, { stdio: 'pipe' }); }
    catch (e) { assert.fail(String(e.stdout)); }
  });
}
