#!/usr/bin/env node
/**
 * Cut takes into one clip per storyboard shot: keep the moments that matter, speed up the rest, drop the waits.
 * 把錄影剪成每一鏡一段：保留重點、加速其餘、剪掉等待。
 *
 *   node scripts/cut.mjs [names…] [--cuts reference/recordings/cuts.json] [--takes output/takes] [--out reference/recordings]
 *
 * cuts.json maps each clip to a take and its segments [from, to, speed] in seconds of the take:
 *   { "06-switch": { "take": "switch", "segments": [[1.0, 5.0, 1.6], [5.0, 8.6, 2.2]] } }
 * Writes <out>/<clip>.webm and copies the take's page text to <out>/<clip>.txt for check-leaks.mjs.
 * Pick the segments from a contact sheet of the take and its .marks.json.
 */
import { execFileSync } from 'node:child_process';
import { readFileSync, copyFileSync, existsSync, mkdirSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { ROOT } from './brand.mjs';

const args = process.argv.slice(2);
const opt = (k, d) => { const i = args.indexOf(k); return i >= 0 ? args[i + 1] : d; };
const named = args.filter((a, i) => !a.startsWith('--') && !(i > 0 && args[i - 1].startsWith('--')));
const cutsFile = resolve(opt('--cuts', join(ROOT, 'reference/recordings/cuts.json')));
const takes = resolve(opt('--takes', join(ROOT, 'output/takes')));
const out = resolve(opt('--out', join(ROOT, 'reference/recordings')));
const cuts = JSON.parse(readFileSync(cutsFile, 'utf8'));
mkdirSync(out, { recursive: true });

for (const [clip, { take, segments }] of Object.entries(cuts)) {
  if (named.length && !named.includes(clip)) continue;
  const src = join(takes, `${take}.webm`);
  if (!existsSync(src)) { console.error(`${clip}: take ${take} not found in ${takes}`); process.exitCode = 1; continue; }
  const parts = segments.map(([a, b, sp], i) => `[0:v]trim=${a}:${b},setpts=(PTS-STARTPTS)/${sp}[s${i}]`);
  const filter = `${parts.join(';')};${segments.map((_, i) => `[s${i}]`).join('')}concat=n=${segments.length}:v=1:a=0,fps=30,format=yuv420p[o]`;
  const dst = join(out, `${clip}.webm`);
  execFileSync('ffmpeg', ['-v', 'error', '-y', '-i', src, '-filter_complex', filter, '-map', '[o]',
    '-c:v', 'libvpx-vp9', '-crf', '32', '-b:v', '0', '-row-mt', '1', '-deadline', 'good', '-cpu-used', '4', '-an', dst]);
  if (existsSync(join(takes, `${take}.txt`))) copyFileSync(join(takes, `${take}.txt`), join(out, `${clip}.txt`));
  const d = Number(execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', dst]));
  const want = segments.reduce((s, [a, b, sp]) => s + (b - a) / sp, 0);
  console.log(`${clip}: ${d.toFixed(2)} s (planned ${want.toFixed(2)} s) ← ${take}`);
}
