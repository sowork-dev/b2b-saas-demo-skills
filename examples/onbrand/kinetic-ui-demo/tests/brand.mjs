// Load brand.config.ts from plain Node tests (strip the TS-only type export).
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { ROOT } from './helpers.mjs';
const src = readFileSync(join(ROOT, 'brand.config.ts'), 'utf8').replace(/export type[^;]+;/g, '');
export const { brand } = await import(`data:text/javascript,${encodeURIComponent(src)}`);
