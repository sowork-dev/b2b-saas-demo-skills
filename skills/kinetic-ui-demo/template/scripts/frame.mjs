#!/usr/bin/env node
/** Grab one frame: node scripts/frame.mjs <mp4> <seconds> <out.png>  抽出某一秒的畫面。 */
import { execFileSync } from 'node:child_process';
const [mp4, sec, png] = process.argv.slice(2);
if (!png) { console.error('usage: frame.mjs <mp4> <seconds> <out.png>'); process.exit(2); }
execFileSync('ffmpeg', ['-v', 'error', '-y', '-ss', String(sec), '-i', mp4, '-frames:v', '1', png]);
