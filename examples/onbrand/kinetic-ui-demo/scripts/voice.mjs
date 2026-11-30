#!/usr/bin/env node
/**
 * Voice-over and final speed: synthesizes each storyboard line (旁白／字幕 column) with OpenAI TTS, places
 * it at its shot's start, then speeds the rendered video and the voice up together and muxes them.
 * 配音與成品加速：用 OpenAI 語音合成分鏡表每一句旁白，放在該鏡開頭，再把影片與配音一起加速、合成。
 *
 *   node scripts/voice.mjs <video> [--voice shimmer] [--rate 1.2]
 *   → output/<video>-final.mp4 (needs output/<video>.mp4 from render.mjs)
 *
 * Voice and reading instructions come from brand.voice in brand.config.ts. Write each 旁白 line for its shot's
 * length AFTER the speed-up (seconds ÷ rate); a line that would overrun is sped up to fit and reported.
 * The key: OPENAI_API_KEY, or a network secret your environment injects for api.openai.com (then the
 * placeholder below is replaced on the way out). Uses curl, which honours HTTPS_PROXY.
 */
import { execFileSync } from 'node:child_process';
import { mkdirSync, writeFileSync, existsSync, renameSync, rmSync } from 'node:fs';
import { join } from 'node:path';
import { readStoryboard, totalSeconds } from './storyboard.mjs';
import { brand, ROOT } from './brand.mjs';
const [video, ...rest] = process.argv.slice(2);
const opt = (k, d) => { const i = rest.indexOf(k); return i >= 0 ? rest[i + 1] : d; };
const voice = opt('--voice', brand.voice?.name ?? 'shimmer'), rate = Number(opt('--rate', '1'));
if (!video) { console.error('usage: voice.mjs <video> [--voice shimmer] [--rate 1.2]'); process.exit(2); }
const src = join(ROOT, 'output', `${video}.mp4`);
if (!existsSync(src)) { console.error(`render first: node scripts/render.mjs ${video}`); process.exit(2); }

const INSTRUCTIONS = brand.voice?.instructions ?? '';
const KEY = process.env.OPENAI_API_KEY ?? 'proxy-injected';
const LEAD = 0.12, TAIL = 0.15;
const shots = readStoryboard(join(ROOT, 'storyboards', `${video}.md`));
const dir = join(ROOT, 'output', 'voice', video);
mkdirSync(dir, { recursive: true });
const ff = (...a) => execFileSync('ffmpeg', ['-v', 'error', '-y', ...a]);
const dur = (f) => Number(execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', f]));

const placed = [];
for (const s of shots) {
  if (!s.vo) continue;
  const raw = join(dir, `${String(s.n).padStart(2, '0')}-raw.wav`), wav = join(dir, `${String(s.n).padStart(2, '0')}.wav`);
  const body = JSON.stringify({ model: brand.voice?.model ?? 'gpt-4o-mini-tts', voice, input: s.vo, instructions: INSTRUCTIONS, response_format: 'wav' });
  writeFileSync(join(dir, 'req.json'), body);
  // The key goes in a header file readable only by you, never on the command line (other processes can see that).
  const hdr = join(dir, '.auth');
  writeFileSync(hdr, `Authorization: Bearer ${KEY}\nContent-Type: application/json\n`, { mode: 0o600 });
  try {
    execFileSync('curl', ['-sS', '--fail-with-body', '-o', raw, 'https://api.openai.com/v1/audio/speech',
      '-H', `@${hdr}`, '--data', `@${join(dir, 'req.json')}`]);
  } finally { rmSync(hdr, { force: true }); }
  ff('-i', raw, '-af', 'silenceremove=start_periods=1:start_threshold=-45dB,areverse,silenceremove=start_periods=1:start_threshold=-45dB,areverse', wav);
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
console.log(`✓ ${out} (${dur(out).toFixed(1)} s, voice ${voice}, ×${rate})`);
