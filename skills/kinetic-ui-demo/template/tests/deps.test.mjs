import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync, statSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { ROOT } from './helpers.mjs';

function* files(dir) {
  if (!existsSync(dir)) return;
  for (const n of readdirSync(dir)) { const p = join(dir, n); if (statSync(p).isDirectory()) yield* files(p); else if (/\.tsx?$/.test(n)) yield p; }
}

test('scene 用到的 npm 套件都列在 vite optimizeDeps.include（否則第二支影片輸出時 Vite 會重載、編輯器壞掉）', () => {
  // 2026-11-29：clock 先輸出、gallery 後輸出時，gallery 才用到的 qrcode 讓 Vite 中途重新打包，Render 按鈕永遠不出現。
  const config = readFileSync(join(ROOT, 'vite.config.ts'), 'utf8');
  const include = [...(/include:\s*\[([^\]]*)\]/.exec(config)?.[1] ?? '').matchAll(/'([^']+)'/g)].map(m => m[1]);
  const missing = new Set();
  for (const f of [...files(join(ROOT, 'src/kit')), ...files(join(ROOT, 'src/ui'))]) {
    for (const m of readFileSync(f, 'utf8').matchAll(/from\s+'([^'.][^']*)'/g)) {
      const spec = m[1];
      if (spec.includes('?') || spec.endsWith('.css') || spec.startsWith('@motion-canvas/')) continue;   // raw assets, CSS, editor-bundled
      const pkg = spec.startsWith('@') ? spec.split('/').slice(0, 2).join('/') : spec.split('/')[0];
      if (!include.includes(pkg)) missing.add(pkg);
    }
  }
  assert.deepEqual([...missing], []);
  // A scene written in JSX needs the JSX runtime; it is only discovered when that scene loads.
  assert.ok(include.includes('@motion-canvas/2d/lib/jsx-dev-runtime'), 'JSX runtime not pre-bundled');
});
