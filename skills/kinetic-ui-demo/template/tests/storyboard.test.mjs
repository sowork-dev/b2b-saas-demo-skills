import { test } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { join } from 'node:path';
import { ROOT } from './helpers.mjs';

const FIX = join(ROOT, 'tests/fixtures');
function check(name, extra = []) {
  try {
    execFileSync('node', [join(ROOT, 'scripts/check-storyboard.mjs'), join(FIX, 'storyboards', `${name}.md`),
      '--screens', join(FIX, 'screens'), '--url', 'https://example.com', '--forbid', 'NT$,US$', ...extra], { stdio: 'pipe' });
    return { ok: true, out: '' };
  } catch (e) { return { ok: false, out: String(e.stdout) + String(e.stderr) }; }
}

test('合格的分鏡表通過', () => assert.deepEqual(check('ok'), { ok: true, out: '' }));
test('總長超過 90 秒被擋', () => { const r = check('too-long'); assert.equal(r.ok, false); assert.match(r.out, /total/i); });
test('段落順序錯誤被擋', () => { const r = check('bad-order'); assert.equal(r.ok, false); assert.match(r.out, /order/i); });
test('痛點少於 10 秒被擋', () => { const r = check('pain-short'); assert.equal(r.ok, false); assert.match(r.out, /pain/i); });
test('收尾少於 11 秒被擋', () => { const r = check('end-short'); assert.equal(r.ok, false); assert.match(r.out, /end/i); });
test('參考截圖不存在被擋', () => { const r = check('missing-screen'); assert.equal(r.ok, false); assert.match(r.out, /missing\.png/); });
test('出現禁用字串被擋', () => { const r = check('forbidden'); assert.equal(r.ok, false); assert.match(r.out, /NT\$/); });
test('收尾沒有網址被擋', () => { const r = check('no-url'); assert.equal(r.ok, false); assert.match(r.out, /url/i); });
test('--skip-screens 略過截圖檢查', () => assert.equal(check('missing-screen', ['--skip-screens']).ok, true));

function leaks(file) {
  try { execFileSync('node', [join(ROOT, 'scripts/check-leaks.mjs'), join(FIX, 'leaks', file), '--deny', 'SOMEONE@example.org,Secret Corp'], { stdio: 'pipe' }); return { ok: true, out: '' }; }
  catch (e) { return { ok: false, out: String(e.stdout) }; }
}
test('check-leaks：乾淨的文字通過', () => assert.equal(leaks('clean.txt').ok, true));
test('check-leaks：找到敏感字串（不分大小寫）就失敗並列出檔名', () => { const r = leaks('dirty.txt'); assert.equal(r.ok, false); assert.match(r.out, /dirty\.txt/); });
