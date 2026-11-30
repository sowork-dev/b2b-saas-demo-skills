/**
 * Storyboard helpers for Node (check-storyboard.mjs, tests): the pure rules plus file access.
 * 給 Node 用的分鏡表工具：解析規則加上讀檔。場景請用 src/kit/storyboard.ts。
 */
import { readFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { parseStoryboard, parseMeta, totalSeconds, checkStoryboard as check } from './storyboard-parse.mjs';

export { parseStoryboard, parseMeta, totalSeconds };

export function checkStoryboard(shots, { screensDir, ...opts } = {}) {
  return check(shots, { ...opts, exists: (f) => existsSync(join(screensDir ?? '.', f)) });
}

export const readStoryboard = (path) => parseStoryboard(readFileSync(path, 'utf8'));
