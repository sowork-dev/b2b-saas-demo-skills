import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';
import { ROOT } from './helpers.mjs';

const SKIP = new Set(['node_modules', 'output', 'neutral.test.mjs']);
function* files(dir) {
  for (const name of readdirSync(dir)) {
    if (SKIP.has(name)) continue;
    const p = join(dir, name);
    if (statSync(p).isDirectory()) yield* files(p); else yield p;
  }
}

test('模板不含任何產品名稱', () => {
  const hits = [];
  for (const f of files(ROOT)) {
    if (/onbrand|sowork|山嵐/i.test(readFileSync(f, 'utf8'))) hits.push(relative(ROOT, f));
  }
  assert.deepEqual(hits, []);
});
