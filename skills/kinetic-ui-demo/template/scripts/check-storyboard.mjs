#!/usr/bin/env node
/**
 * Validate a storyboard. 驗證分鏡表。
 * node scripts/check-storyboard.mjs <file.md> [--url URL] [--forbid a,b] [--screens dir] [--skip-screens]
 * --url defaults to brand.end.url from brand.config.ts; --screens defaults to reference/screens.
 */
import { readFileSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { readStoryboard, checkStoryboard, totalSeconds, parseMeta } from './storyboard.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const [file, ...rest] = process.argv.slice(2);
if (!file) { console.error('usage: check-storyboard.mjs <file.md> [--url URL] [--forbid a,b] [--screens dir] [--skip-screens]'); process.exit(2); }
const opt = (k) => { const i = rest.indexOf(k); return i >= 0 ? rest[i + 1] : undefined; };

let url = opt('--url');
if (!url && existsSync(join(ROOT, 'brand.config.ts'))) url = /url:\s*'([^']+)'/.exec(readFileSync(join(ROOT, 'brand.config.ts'), 'utf8'))?.[1];

const shots = readStoryboard(file);
const { steps } = parseMeta(readFileSync(file, 'utf8'));
const errors = checkStoryboard(shots, {
  url, forbid: (opt('--forbid') ?? '').split(',').filter(Boolean),
  screensDir: opt('--screens') ?? join(ROOT, 'reference/screens'), skipScreens: rest.includes('--skip-screens'), steps,
});
if (errors.length) { console.log(`✗ ${file}\n` + errors.map(e => `  - ${e}`).join('\n')); process.exit(1); }
console.error(`✓ ${file}: ${shots.length} shots, ${totalSeconds(shots)}s`);
