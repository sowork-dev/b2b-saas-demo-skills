#!/usr/bin/env node
/**
 * Contact sheet: one frame every few seconds of a video, each labelled with its time, on one image. Use it to choose
 * cut points in a take (cuts.json) and to check a finished video at a glance.
 * 縮圖總表：每隔幾秒抽一格、標上時間，排成一張圖。用來挑剪輯點（cuts.json），也用來一眼檢查成品。
 *
 *   node scripts/sheet.mjs <video.webm|mp4> [--every 3] [--from 0] [--to end] [--cols 4] [--out file.png]
 *   → <video>-sheet.png next to the video (or --out)
 *
 * For a take, --every 0.5 around the action finds the exact second to cut; for a final video, --every 3.
 */
import { execFileSync } from 'node:child_process';
import { mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { basename, dirname, join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { createRequire } from 'node:module';

const [input, ...rest] = process.argv.slice(2);
const opt = (k, d) => { const i = rest.indexOf(k); return i >= 0 ? rest[i + 1] : d; };
if (!input) { console.error('usage: sheet.mjs <video> [--every 3] [--from 0] [--to end] [--cols 4] [--out file.png]'); process.exit(2); }
const src = resolve(input);
const duration = Number(execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', src]));
const every = Number(opt('--every', '3')), from = Number(opt('--from', '0')), to = Math.min(duration, Number(opt('--to', duration)));
const cols = Number(opt('--cols', '4'));
const out = resolve(opt('--out', join(dirname(src), `${basename(src).replace(/\.[^.]+$/, '')}-sheet.png`)));
if (!(every > 0) || !(to > from)) { console.error('nothing to sample: check --every, --from, --to'); process.exit(2); }

const times = [];
for (let t = from; t < to - 0.05; t += every) times.push(Math.round(t * 100) / 100);
if (times.length > 120) { console.error(`${times.length} frames: use a larger --every or a shorter --from/--to (max 120)`); process.exit(2); }

const tmp = join(dirname(out), `.sheet-${process.pid}`);
mkdirSync(tmp, { recursive: true });
try {
  const frames = times.map((t, i) => {
    const f = join(tmp, `${String(i).padStart(3, '0')}.jpg`);
    execFileSync('ffmpeg', ['-v', 'error', '-y', '-ss', String(t), '-i', src, '-frames:v', '1', '-vf', 'scale=480:-2', '-q:v', '3', f]);
    return f;
  });
  const label = (t) => `${Math.floor(t / 60)}:${(t % 60).toFixed(t % 1 ? 1 : 0).padStart(t % 1 ? 4 : 2, '0')}`;
  const W = cols * 480 + (cols + 1) * 12;
  const html = `<!doctype html><meta charset="utf-8"><style>
    body{margin:0;background:#111;font:600 22px/1 system-ui,sans-serif;color:#fff;width:${W}px}
    h1{margin:0;padding:14px 12px 2px;font-size:20px;font-weight:500;color:#aaa}
    .g{display:grid;grid-template-columns:repeat(${cols},480px);gap:12px;padding:12px}
    figure{margin:0;position:relative} img{width:480px;display:block}
    figcaption{position:absolute;left:8px;top:8px;background:rgba(0,0,0,.75);padding:5px 8px;border-radius:4px}
  </style><h1>${basename(src)} · ${duration.toFixed(1)} s · every ${every} s</h1><div class="g">${
    frames.map((f, i) => `<figure><img src="${pathToFileURL(f).href}"><figcaption>${label(times[i])}</figcaption></figure>`).join('')}</div>`;
  const page = join(tmp, 'sheet.html');
  writeFileSync(page, html);
  const { chromium } = createRequire(import.meta.url)('playwright');
  const browser = await chromium.launch();
  try {
    const p = await browser.newPage({ viewport: { width: W, height: 600 } });
    await p.goto(pathToFileURL(page).href, { waitUntil: 'load' });
    await p.screenshot({ path: out, fullPage: true });
  } finally { await browser.close(); }
  console.log(`✓ ${out} (${times.length} frames)`);
} finally { rmSync(tmp, { recursive: true, force: true }); }
