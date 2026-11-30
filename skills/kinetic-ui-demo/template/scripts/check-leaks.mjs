#!/usr/bin/env node
/**
 * Look for sensitive strings in the page-text files saved next to screenshots (*.txt). Case-insensitive.
 * 檢查截圖旁的頁面文字檔是否含有敏感字串（email、真實客戶名稱）。
 * node scripts/check-leaks.mjs <dir-or-file> --deny a,b,c
 */
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';

const [target, ...rest] = process.argv.slice(2);
const i = rest.indexOf('--deny');
const deny = (i >= 0 ? rest[i + 1] : '').split(',').map(s => s.trim().toLowerCase()).filter(Boolean);
if (!target || !deny.length) { console.error('usage: check-leaks.mjs <dir-or-file> --deny a,b'); process.exit(2); }

const files = statSync(target).isDirectory()
  ? readdirSync(target).filter(f => f.endsWith('.txt')).map(f => join(target, f)) : [target];
const hits = [];
for (const f of files) {
  const text = readFileSync(f, 'utf8').toLowerCase();
  for (const d of deny) if (text.includes(d)) hits.push(`${f}: contains "${d}"`);
}
if (hits.length) { console.log(hits.join('\n')); process.exit(1); }
console.error(`✓ ${files.length} file(s) clean`);
