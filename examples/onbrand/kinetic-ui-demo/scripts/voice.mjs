#!/usr/bin/env node
/**
 * Voice-over and final speed: voices each storyboard line (旁白／字幕 column), places it at its shot's start, then
 * speeds the rendered video and the voice up together and muxes them.
 * 配音與成品加速：替分鏡表每一句旁白配音，放在該鏡開頭，再把影片與配音一起加速、合成。
 *
 *   node scripts/voice.mjs <video> [--engine openai|edge|files] [--voice <name>] [--rate 1.2]
 *   node scripts/voice.mjs <video> --sample [--engine …] [--voice …]   → output/voice/samples/, no render needed
 *   → output/<video>-final.mp4 (needs output/<video>.mp4 from render.mjs)
 *
 * Engines / 配音來源 (brand.voice.engine, or --engine):
 *   openai  OpenAI TTS (gpt-4o-mini-tts): best reading, follows brand.voice.instructions; cents per video.
 *           Key: OPENAI_API_KEY, or a network secret your environment injects for api.openai.com.
 *   edge    Microsoft Edge's online read-aloud voices: free, no key (e.g. zh-TW-HsiaoChenNeural, en-US-AvaNeural).
 *           An unofficial service: it may change or stop, and the user should check its terms for commercial use.
 *   files   The user's own recordings: voice/<video>/01.m4a, 02.wav… (shot number, two digits; wav, mp3, m4a, aac,
 *           ogg, webm or flac). 自己錄：每句一個檔，檔名是鏡號。
 * Default: openai when OPENAI_API_KEY is set, otherwise edge.
 *
 * Write each 旁白 line for its shot's length AFTER the speed-up (seconds ÷ rate); a line that would overrun is sped up
 * to fit and reported. Uses curl (honours HTTPS_PROXY) for OpenAI.
 */
import { execFileSync } from 'node:child_process';
import { mkdirSync, writeFileSync, existsSync, renameSync, rmSync, copyFileSync } from 'node:fs';
import { join } from 'node:path';
import { readStoryboard, totalSeconds } from './storyboard.mjs';
import { brand, ROOT } from './brand.mjs';
const [video, ...rest] = process.argv.slice(2);
const opt = (k, d) => { const i = rest.indexOf(k); return i >= 0 ? rest[i + 1] : d; };
const ENGINES = ['openai', 'edge', 'files'];
const engine = opt('--engine', brand.voice?.engine ?? (process.env.OPENAI_API_KEY ? 'openai' : 'edge'));
const DEFAULT_VOICE = { openai: brand.voice?.name ?? 'shimmer', edge: brand.voice?.edge ?? 'zh-TW-HsiaoChenNeural', files: 'own' };
const voice = opt('--voice', DEFAULT_VOICE[engine]), rate = Number(opt('--rate', '1')), sample = rest.includes('--sample');
if (!video || !ENGINES.includes(engine)) {
  console.error('usage: voice.mjs <video> [--engine openai|edge|files] [--voice <name>] [--rate 1.2] [--sample]'); process.exit(2);
}
const src = join(ROOT, 'output', `${video}.mp4`);
if (!sample && !existsSync(src)) { console.error(`render first: node scripts/render.mjs ${video}`); process.exit(2); }

const LEAD = 0.12, TAIL = 0.15;
const shots = readStoryboard(join(ROOT, 'storyboards', `${video}.md`));
const dir = join(ROOT, 'output', 'voice', video);
mkdirSync(dir, { recursive: true });
const ff = (...a) => execFileSync('ffmpeg', ['-v', 'error', '-y', ...a]);
const dur = (f) => Number(execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', f]));
const nn = (s) => String(s.n).padStart(2, '0');

// Each engine writes one line's audio to `out` (any format ffmpeg reads).
async function openai(text, out) {
  const KEY = process.env.OPENAI_API_KEY ?? 'proxy-injected';
  const body = JSON.stringify({ model: brand.voice?.model ?? 'gpt-4o-mini-tts', voice, input: text, instructions: brand.voice?.instructions ?? '', response_format: 'wav' });
  writeFileSync(join(dir, 'req.json'), body);
  // The key goes in a header file readable only by you, never on the command line (other processes can see that).
  const hdr = join(dir, '.auth');
  writeFileSync(hdr, `Authorization: Bearer ${KEY}\nContent-Type: application/json\n`, { mode: 0o600 });
  try {
    execFileSync('curl', ['-sS', '--fail-with-body', '-o', out, 'https://api.openai.com/v1/audio/speech', '-H', `@${hdr}`, '--data', `@${join(dir, 'req.json')}`]);
  } finally { rmSync(hdr, { force: true }); }
}
let edgeTTS;
async function edge(text, out) {
  edgeTTS ??= new (await import('node-edge-tts')).EdgeTTS({ voice, lang: voice.split('-').slice(0, 2).join('-'), outputFormat: 'audio-24khz-96kbitrate-mono-mp3', timeout: 30000 });
  for (let i = 1; ; i++) {
    try { return await edgeTTS.ttsPromise(text, out); }
    catch (e) { if (i === 3) throw new Error(`Edge TTS failed (${e?.message ?? e}); try again later or use --engine openai / files`); }
  }
}
const OWN = ['wav', 'mp3', 'm4a', 'aac', 'ogg', 'webm', 'flac'];
const ownFile = (s) => OWN.map(x => join(ROOT, 'voice', video, `${nn(s)}.${x}`)).find(existsSync);
async function files(text, out, s) { copyFileSync(ownFile(s), out); }
const synth = { openai, edge, files }[engine];

const lines = shots.filter(s => s.vo);
if (engine === 'files') {
  const missing = lines.filter(s => !ownFile(s));
  if (missing.length) {
    console.error(`missing recordings in voice/${video}/ (one file per line, named by shot number):`);
    for (const s of missing) console.error(`  ${nn(s)}.m4a  「${s.vo}」`);
    process.exit(2);
  }
}

const trim = (raw, wav) => ff('-i', raw, '-af', 'silenceremove=start_periods=1:start_threshold=-45dB,areverse,silenceremove=start_periods=1:start_threshold=-45dB,areverse', '-ar', '48000', wav);

if (sample) {
  // A short sample of this voice, from the first two lines, for the user to compare voices before the full run.
  const sdir = join(ROOT, 'output', 'voice', 'samples'), parts = [];
  mkdirSync(sdir, { recursive: true });
  for (const s of lines.slice(0, 2)) {
    const raw = join(dir, `sample-${nn(s)}-raw`), wav = join(dir, `sample-${nn(s)}.wav`);
    await synth(s.vo, raw, s); trim(raw, wav); parts.push(wav);
  }
  const out = join(sdir, `${engine}-${voice}.wav`);
  ff(...parts.flatMap(f => ['-i', f]), '-filter_complex', `${parts.map((_, i) => `[${i}:a]`).join('')}concat=n=${parts.length}:v=0:a=1[out]`, '-map', '[out]', out);
  console.log(`✓ ${out}`);
  process.exit(0);
}

const placed = [];
for (const s of lines) {
  const raw = join(dir, `${nn(s)}-raw`), wav = join(dir, `${nn(s)}.wav`);
  await synth(s.vo, raw, s);
  trim(raw, wav);
  // The line must end inside its shot once the video is sped up; speed the line up only if it would not.
  const start = s.start / rate, room = s.seconds / rate - LEAD - TAIL, d = dur(wav);
  if (d > room) { ff('-i', wav, '-af', `atempo=${(d / room).toFixed(3)}`, `${wav}.tmp.wav`); renameSync(`${wav}.tmp.wav`, wav); }
  console.log(`${String(s.n).padStart(2)} ${d.toFixed(2)}s / ${room.toFixed(2)}s${d > room ? `  ×${(d / room).toFixed(2)}` : ''}  ${s.vo}`);
  placed.push([wav, start + LEAD]);
}

const total = totalSeconds(shots) / rate;
const mix = join(dir, 'voice.wav');
const inputs = placed.flatMap(([f]) => ['-i', f]);
const filters = placed.map(([, t], i) => `[${i}:a]aresample=48000,adelay=${Math.round(t * 1000)}:all=1[a${i}]`);
filters.push(`${placed.map((_, i) => `[a${i}]`).join('')}amix=inputs=${placed.length}:normalize=0,apad=whole_dur=${total},atrim=0:${total},loudnorm=I=-14:TP=-1.5:LRA=9[out]`);
ff(...inputs, '-filter_complex', filters.join(';'), '-map', '[out]', '-ar', '48000', '-ac', '2', mix);

const out = join(ROOT, 'output', `${video}-final.mp4`);
ff('-i', src, '-i', mix, '-filter_complex', `[0:v]setpts=PTS/${rate},fps=60[v]`, '-map', '[v]', '-map', '1:a',
  '-c:v', 'libx264', '-crf', '18', '-preset', 'medium', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '192k', '-shortest', '-movflags', '+faststart', out);
console.log(`✓ ${out} (${dur(out).toFixed(1)} s, ${engine} ${voice}, ×${rate})`);
