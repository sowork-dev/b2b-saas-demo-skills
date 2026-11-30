#!/usr/bin/env node
/**
 * Headless render: starts Vite, opens the Motion Canvas editor in Chromium, presses RENDER,
 * waits for the MP4 and moves it to output/<out>.mp4.
 * 無頭輸出：啟動 Vite、用 Chromium 開編輯器、按 RENDER，等 MP4 寫完。
 *
 * Usage: node scripts/render.mjs <video> [--out name] [--query k=v&k2=v2]
 */
import { spawn } from 'node:child_process';
import { existsSync, statSync, renameSync, rmSync, mkdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';
import net from 'node:net';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const require = createRequire(import.meta.url);
const { chromium } = require('playwright');

const [video, ...rest] = process.argv.slice(2);
if (!video) { console.error('usage: render.mjs <video> [--out name] [--query k=v]'); process.exit(2); }
const opt = (k) => { const i = rest.indexOf(k); return i >= 0 ? rest[i + 1] : undefined; };
const out = opt('--out') ?? video;
const query = opt('--query') ?? '';
if (!existsSync(join(ROOT, 'src/videos', video, 'project.ts'))) { console.error(`no project src/videos/${video}/project.ts`); process.exit(2); }

const freePort = () => new Promise(r => { const s = net.createServer(); s.listen(0, () => { const p = s.address().port; s.close(() => r(p)); }); });
const sleep = (ms) => new Promise(r => setTimeout(r, ms));

const port = await freePort();
const vite = spawn(join(ROOT, 'node_modules/.bin/vite'), ['--port', String(port), '--strictPort'], { cwd: ROOT, stdio: ['ignore', 'pipe', 'inherit'] });
let browser;
try {
  for (let i = 0; ; i++) {
    try { if ((await fetch(`http://localhost:${port}/`)).ok) break; } catch {}
    if (i > 60) throw new Error('vite did not start');
    await sleep(500);
  }
  // Motion Canvas names the file after the project file (project.ts → project.mp4), so renders run one at a time.
  const produced = join(ROOT, 'output', 'project.mp4');
  rmSync(produced, { force: true });

  browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1600, height: 1000 } });
  // The editor checks npm for updates; that request may fail offline and is harmless.
  const errors = [];
  page.on('pageerror', e => { if (e.message !== 'Failed to fetch') { console.error('[page error]', e.message); errors.push(e.message); } });
  // Scene errors (e.g. an animation overrunning the storyboard) only reach the editor's console.
  const consoleErrors = [];
  page.on('console', m => { if (m.type() === 'error' && !/Failed to load resource|Failed to fetch/.test(m.text())) consoleErrors.push(m.text().split('\n')[0]); });
  const url = `http://localhost:${port}/src/videos/${video}/project${query ? `?${query}` : ''}`;
  await page.goto(url);
  const button = page.getByRole('button', { name: 'Render', exact: true });
  await button.waitFor({ timeout: 60_000 });
  // Clicking before the preview has finished its first pass throws inside the editor; let it settle.
  await page.waitForLoadState('networkidle').catch(() => {});
  await sleep(2000);
  await button.click();

  // Done when the file exists, has stopped growing, and the button says RENDER again.
  let last = -1;
  for (let i = 0; ; i++) {
    await sleep(1000);
    const size = existsSync(produced) ? statSync(produced).size : -1;
    const idle = await button.isVisible().catch(() => false);
    if (errors.length) throw new Error(`render failed: ${errors[0]}`);
    if (size < 0 && i >= 60) throw new Error(`render did not start${consoleErrors.length ? `: ${consoleErrors.slice(0, 3).join(' | ')}` : ''}`);
    if (size > 0 && size === last && idle) break;
    last = size;
    if (i > 1800) throw new Error('render timed out');
  }
  mkdirSync(join(ROOT, 'output'), { recursive: true });
  renameSync(produced, join(ROOT, 'output', `${out}.mp4`));
  console.log(`rendered output/${out}.mp4`);
} finally {
  await browser?.close();
  vite.kill();
}
