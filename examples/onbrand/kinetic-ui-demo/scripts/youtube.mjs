#!/usr/bin/env node
/**
 * YouTube package: title, description with chapters, tags and a 1280×720 thumbnail, ready to paste into YouTube Studio.
 * YouTube 上架素材：標題、含章節的說明、標籤、1280×720 縮圖，直接貼進 YouTube 工作室。
 *
 *   node scripts/youtube.mjs <video> [--forbid "a,b"]
 *   reads  youtube/<video>.json, storyboards/<video>.md, output/<video>-final.mp4 (for the thumbnail frame)
 *   writes youtube/<video>.md and youtube/<video>-thumbnail.png (or .jpg if the PNG would pass 2 MB)
 *
 * youtube/<video>.json:
 *   {
 *     "title": "…",                         ≤ 100 characters, no < or >
 *     "intro": "First lines of the description…",
 *     "rate": 1.2,                           the speed-up voice.mjs used (chapters are timed on the final video)
 *     "chapters": { "intro": "…", "end": "…" }, names for the pain+bridge and the closing chapters (steps are named
 *                                            by the storyboard's 步驟 line)
 *     "links": [{ "label": "…", "url": "…" }],   default: brand.end.cta → brand.end.url, and brand.end.qr if different
 *     "tags": ["…"],                         ≤ 500 characters in all; the first three also go in as #hashtags
 *     "thumbnail": { "text": "Two lines\nof text", "highlight": ["words in accent"], "at": 21.5 }
 *                                            at = second of the final video to show; or "image": "path.png"
 *   }
 *
 * Chapters follow the storyboard: the pain and bridge shots, one chapter per step of the progress bar, the closing card.
 * YouTube shows chapters only if the first is at 0:00, there are at least 3 and each lasts 10 s or more, so a shorter
 * one is merged with its neighbour ("Image · Schedule").
 */
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { createRequire } from 'node:module';
import { parseMeta, parseStoryboard, totalSeconds } from './storyboard.mjs';
import { brand, ROOT } from './brand.mjs';

const MIN_CHAPTER = 10, MAX_BYTES = 2 * 1024 * 1024;

/** Chapters [{ t, title }] in seconds of the final video. */
export function chapters(shots, steps, { rate = 1, intro = 'Intro', end = 'Get started' } = {}) {
  const raw = [];
  for (const s of shots) {
    const title = s.segment === 'feature' ? (steps[s.feature - 1] ?? `${s.feature}`) : s.segment === 'end' ? end : intro;
    if (raw.at(-1)?.title === title) raw.at(-1).len += s.seconds / rate;
    else raw.push({ t: s.start / rate, len: s.seconds / rate, title });
  }
  // Merge any chapter under 10 s into the next one (the last one into the one before).
  for (let i = 0; i < raw.length && raw.length > 1;) {
    if (raw[i].len >= MIN_CHAPTER) { i++; continue; }
    const j = i < raw.length - 1 ? i + 1 : i - 1, [a, b] = j > i ? [raw[i], raw[j]] : [raw[j], raw[i]];
    raw.splice(Math.min(i, j), 2, { t: a.t, len: a.len + b.len, title: `${a.title} · ${b.title}` });
    i = Math.max(0, Math.min(i, j) - 1);
  }
  return raw.map(({ t, title }) => ({ t, title }));
}

export const stamp = (sec) => { const s = Math.floor(sec); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; };

/** The description text and the problems YouTube (or the forbid list) would reject. */
export function build(cfg, shots, meta, { forbid = [] } = {}) {
  const rate = cfg.rate ?? 1;
  const ch = chapters(shots, meta.steps, { rate, intro: cfg.chapters?.intro, end: cfg.chapters?.end ?? brand.end.cta });
  const links = cfg.links ?? [{ label: brand.end.cta, url: brand.end.url }, ...(brand.end.qr !== brand.end.url ? [{ label: 'QR', url: brand.end.qr }] : [])];
  const tags = cfg.tags ?? [];
  const hashtags = tags.slice(0, 3).map(t => `#${t.replace(/\s+/g, '')}`).join(' ');
  const description = [
    cfg.intro?.trim(),
    links.map(l => `▶ ${l.label}：${l.url}`).join('\n'),
    ch.map(c => `${stamp(c.t)} ${c.title}`).join('\n'),
    hashtags,
  ].filter(Boolean).join('\n\n');
  const errors = [];
  if (!cfg.title) errors.push('title is missing');
  if ([...(cfg.title ?? '')].length > 100) errors.push(`title is ${[...cfg.title].length} characters (max 100)`);
  if ([...description].length > 5000) errors.push(`description is ${[...description].length} characters (max 5000)`);
  if (/[<>]/.test(cfg.title ?? '') || /[<>]/.test(description)) errors.push('YouTube rejects < and > in the title and description');
  if (tags.join(',').length > 500) errors.push(`tags are ${tags.join(',').length} characters (max 500)`);
  if (ch.length < 3) errors.push(`only ${ch.length} chapter(s): YouTube needs 3 of at least ${MIN_CHAPTER} s`);
  for (const f of forbid) if (f && [cfg.title, description, ...tags].some(x => x?.includes(f))) errors.push(`contains forbidden "${f}"`);
  return { description, chapters: ch, tags, errors, duration: totalSeconds(shots) / rate };
}

const esc = (s) => s.replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

/** Thumbnail page: logo and two big lines on the left, a frame of the video on the right. */
function thumbHtml({ text, highlight = [], image }) {
  const fonts = [400, 600].map(w => {
    const css = join(ROOT, 'node_modules/@fontsource/noto-sans-tc', `${w}.css`);
    return existsSync(css) ? `<link rel="stylesheet" href="${pathToFileURL(css).href}">` : '';
  }).join('');
  let html = esc(text);
  for (const h of highlight) html = html.split(esc(h)).join(`<em>${esc(h)}</em>`);
  html = html.replace(/\n/g, '<br>');
  const c = brand.colors;
  return `<!doctype html><meta charset="utf-8">${fonts}<style>
  html,body{margin:0;width:1280px;height:720px;overflow:hidden;background:${c.subtle};font-family:"${brand.font.family}","Noto Sans TC",sans-serif}
  .logo{position:absolute;left:56px;top:48px;height:64px}
  .logo img{height:64px}
  h1{position:absolute;left:56px;top:170px;width:560px;margin:0;font-size:84px;line-height:1.18;font-weight:600;color:${c.ink};letter-spacing:-1px}
  em{font-style:normal;color:${c.accent}}
  .shot{position:absolute;right:-60px;top:110px;width:720px;height:405px;border-radius:16px;overflow:hidden;
    box-shadow:0 24px 64px rgba(0,0,0,.18);border:2px solid ${c.border};background:${c.bg}}
  .shot img{width:100%;height:100%;object-fit:cover}
  .bar{position:absolute;left:0;right:0;bottom:0;height:14px;background:${c.accent}}
  </style>
  <div class="logo"><img src="data:image/svg+xml;charset=utf-8,${encodeURIComponent(brand.logo)}"></div>
  <h1>${html}</h1>
  ${image ? `<div class="shot"><img src="${pathToFileURL(image).href}"></div>` : ''}
  <div class="bar"></div>`;
}

export async function thumbnail(t, outBase) {
  const { chromium } = createRequire(import.meta.url)('playwright');
  const browser = await chromium.launch();
  try {
    const page = await browser.newPage({ viewport: { width: 1280, height: 720 }, deviceScaleFactor: 1 });
    // Loaded from a file next to the output, so the page may read the frame and the font files.
    const html = `${outBase}.html`;
    writeFileSync(html, thumbHtml(t));
    try { await page.goto(pathToFileURL(html).href, { waitUntil: 'load' }); } finally { rmSync(html, { force: true }); }
    await page.evaluate(() => document.fonts.ready);
    let out = `${outBase}.png`;
    await page.screenshot({ path: out });
    if (statSync(out).size > MAX_BYTES) { rmSync(out); out = `${outBase}.jpg`; await page.screenshot({ path: out, type: 'jpeg', quality: 88 }); }
    return out;
  } finally { await browser.close(); }
}

async function main() {
  const [video, ...rest] = process.argv.slice(2);
  const opt = (k, d) => { const i = rest.indexOf(k); return i >= 0 ? rest[i + 1] : d; };
  if (!video) { console.error('usage: youtube.mjs <video> [--forbid "a,b"] [--json f] [--storyboard f] [--out dir]'); process.exit(2); }
  const cfgFile = resolve(opt('--json', join(ROOT, 'youtube', `${video}.json`)));
  const sbFile = resolve(opt('--storyboard', join(ROOT, 'storyboards', `${video}.md`)));
  const outDir = resolve(opt('--out', join(ROOT, 'youtube')));
  if (!existsSync(cfgFile)) { console.error(`write ${cfgFile} first (see the top of scripts/youtube.mjs)`); process.exit(2); }
  const cfg = JSON.parse(readFileSync(cfgFile, 'utf8'));
  const md = readFileSync(sbFile, 'utf8');
  const pkg = build(cfg, parseStoryboard(md), parseMeta(md), { forbid: (opt('--forbid', '') ?? '').split(',').map(s => s.trim()).filter(Boolean) });
  if (pkg.errors.length) { console.error(pkg.errors.map(e => `✗ ${e}`).join('\n')); process.exit(1); }
  mkdirSync(outDir, { recursive: true });

  // The thumbnail frame: an image file, or a frame of the final video.
  let image = cfg.thumbnail?.image ? resolve(join(ROOT, cfg.thumbnail.image)) : null;
  if (!image && cfg.thumbnail?.at != null) {
    const final = join(ROOT, 'output', `${video}-final.mp4`);
    if (!existsSync(final)) { console.error(`no ${final}: run voice.mjs first, or set thumbnail.image`); process.exit(2); }
    image = join(outDir, `.${video}-frame.png`);
    execFileSync('ffmpeg', ['-v', 'error', '-y', '-ss', String(cfg.thumbnail.at), '-i', final, '-frames:v', '1', image]);
  }
  const thumb = await thumbnail({ text: cfg.thumbnail?.text ?? cfg.title, highlight: cfg.thumbnail?.highlight, image }, join(outDir, `${video}-thumbnail`));
  if (image?.includes(`.${video}-frame.png`)) rmSync(image, { force: true });

  const doc = `# ${cfg.title}

YouTube package for \`output/${video}-final.mp4\` (${pkg.duration.toFixed(1)} s). Paste each block into YouTube Studio.
YouTube 上架素材，逐段貼進 YouTube 工作室。由 \`node scripts/youtube.mjs ${video}\` 產生，請改 \`youtube/${video}.json\` 再重跑。

## Title / 標題

\`\`\`
${cfg.title}
\`\`\`

## Description / 說明

\`\`\`
${pkg.description}
\`\`\`

## Tags / 標籤

\`\`\`
${pkg.tags.join(', ')}
\`\`\`

## Thumbnail / 縮圖

![thumbnail](${thumb.split('/').pop()})
`;
  writeFileSync(join(outDir, `${video}.md`), doc);
  console.log(`✓ ${join(outDir, `${video}.md`)}\n✓ ${thumb} (${(statSync(thumb).size / 1024).toFixed(0)} KB)\n${pkg.chapters.map(c => `  ${stamp(c.t)} ${c.title}`).join('\n')}`);
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) await main();
