// Load brand.config.ts from plain Node scripts (strip the TS-only type export). 在 Node 腳本讀 brand.config.ts。
import { readFileSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
export const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');

// .env (git-ignored) holds passwords and API keys; a variable already set in the shell wins. 讀取 .env。
const envFile = join(ROOT, '.env');
if (existsSync(envFile)) {
  for (const line of readFileSync(envFile, 'utf8').split('\n')) {
    const m = /^\s*([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.*?)\s*$/.exec(line);
    if (m && !line.trim().startsWith('#') && m[2] !== '' && process.env[m[1]] === undefined) process.env[m[1]] = m[2].replace(/^(['"])(.*)\1$/, '$2');
  }
}
const src = readFileSync(join(ROOT, 'brand.config.ts'), 'utf8').replace(/export type[^;]+;/g, '');
export const { brand } = await import(`data:text/javascript,${encodeURIComponent(src)}`);
