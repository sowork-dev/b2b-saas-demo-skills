import { execFileSync } from 'node:child_process';
import { readFileSync, mkdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { PNG } from 'pngjs';

export const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');

/** 輸出一支影片，回傳 MP4 路徑。 */
export function render(video, { query = '', out = video } = {}) {
  const args = [join(ROOT, 'scripts/render.mjs'), video, '--out', out];
  if (query) args.push('--query', query);
  // Videos with screen recordings render slowly (the editor seeks every clip frame by frame): allow 30 min.
  execFileSync('node', args, { cwd: ROOT, stdio: 'inherit', timeout: 1_800_000 });
  return join(ROOT, 'output', `${out}.mp4`);
}

export function probe(mp4) {
  const json = execFileSync('ffprobe', ['-v', 'error', '-select_streams', 'v:0',
    '-show_entries', 'stream=width,height,r_frame_rate:format=duration', '-of', 'json', mp4]);
  const p = JSON.parse(json);
  return { ...p.streams[0], duration: Number(p.format.duration) };
}

/** 抽出某一秒的畫面，回傳 pngjs 物件。 */
export function frameAt(mp4, sec) {
  const dir = join(ROOT, 'output', 'frames');
  mkdirSync(dir, { recursive: true });
  const png = join(dir, `${Date.now()}-${sec}.png`);
  execFileSync('node', [join(ROOT, 'scripts/frame.mjs'), mp4, String(sec), png]);
  return PNG.sync.read(readFileSync(png));
}

/** 兩張同尺寸畫面在矩形範圍內的不同像素比例。 */
export function diffRatio(a, b, { x = 0, y = 0, w = a.width, h = a.height } = {}) {
  let diff = 0;
  for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) {
    const k = (j * a.width + i) * 4;
    if (Math.abs(a.data[k] - b.data[k]) + Math.abs(a.data[k + 1] - b.data[k + 1]) + Math.abs(a.data[k + 2] - b.data[k + 2]) > 60) diff++;
  }
  return diff / (w * h);
}

/** Decode a QR code from a pngjs frame; returns the text or null. */
export async function decodeQr(png) {
  const { default: jsQR } = await import('jsqr');
  const r = jsQR(new Uint8ClampedArray(png.data), png.width, png.height);
  return r ? r.data : null;
}

/** Re-encode an MP4 at a YouTube-like bitrate (8 Mbps) and return the new path. */
export function reencode(mp4, kbps = 8000) {
  const out = mp4.replace(/\.mp4$/, `-${kbps}k.mp4`);
  execFileSync('ffmpeg', ['-v', 'error', '-y', '-i', mp4, '-c:v', 'libx264', '-b:v', `${kbps}k`, '-maxrate', `${kbps}k`, '-bufsize', `${kbps * 2}k`, out]);
  return out;
}

/** Bounding box of pixels whose colour is within `tol` of hex. */
export function bboxOf(png, hex, tol = 24) {
  const [r, g, b] = [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16));
  let minX = Infinity, maxX = -1, minY = Infinity, maxY = -1, n = 0;
  for (let y = 0; y < png.height; y++) for (let x = 0; x < png.width; x++) {
    const k = (y * png.width + x) * 4;
    if (Math.abs(png.data[k] - r) + Math.abs(png.data[k + 1] - g) + Math.abs(png.data[k + 2] - b) <= tol) {
      n++; if (x < minX) minX = x; if (x > maxX) maxX = x; if (y < minY) minY = y; if (y > maxY) maxY = y;
    }
  }
  return { n, minX, maxX, minY, maxY };
}
