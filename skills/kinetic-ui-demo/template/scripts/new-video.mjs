#!/usr/bin/env node
/**
 * Scaffold a new video: storyboards/<name>.md (if missing) and src/videos/<name>/{project.ts, project.meta, shots.ts,
 * scenes/01-pain.tsx, scenes/99-end.tsx}.
 * 建立一支新影片的骨架。用法：node scripts/new-video.mjs <name>
 */
import { existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const name = process.argv[2];
if (!name || !/^[a-z0-9-]+$/.test(name)) { console.error('usage: new-video.mjs <name>  (lowercase letters, digits, dashes)'); process.exit(2); }
const dir = join(ROOT, 'src/videos', name);
if (existsSync(dir)) { console.error(`src/videos/${name} already exists`); process.exit(1); }
mkdirSync(join(dir, 'scenes'), { recursive: true });

writeFileSync(join(dir, 'project.meta'), JSON.stringify({
  version: 0, name,
  shared: { background: 'rgb(255,255,255)', range: [0, null], size: { x: 1920, y: 1080 }, audioOffset: 0 },
  preview: { fps: 30, resolutionScale: 1 },
  rendering: { fps: 60, resolutionScale: 1, colorSpace: 'srgb', exporter: { name: '@motion-canvas/ffmpeg', options: { fastStart: true, includeAudio: false } } },
}, null, 2) + '\n');

// A starter storyboard (two shots, 85 s total is checked by check-storyboard.mjs once you fill it in).
const sb = join(ROOT, 'storyboards', `${name}.md`);
if (!existsSync(sb)) {
  mkdirSync(dirname(sb), { recursive: true });
  writeFileSync(sb, `# ${name}

標示：Product intro｜For ${name}
步驟：Step one｜Step two｜Step three

| # | 段落 | 秒數 | 底色 | 畫面文字 | 動作 | 參考截圖 | 旁白／字幕 |
|---|---|---|---|---|---|---|---|
| 1 | 痛點 | 4 | 白 | Replace with the pain | 大字逐字跳出，「pain」品牌色 | — | Replace with the first line, |
| 2 | 收尾 | 13 | 白 | Your closing line → example.com QR | EndCard | — | Your closing line. |
`);
}

writeFileSync(join(dir, 'shots.ts'), `import { loadShots } from '../../kit/storyboard';
import md from '../../../storyboards/${name}.md?raw';

/** Shot timings, text, voice-over and steps for this video, read from storyboards/${name}.md. */
export const shots = loadShots(md);
`);

writeFileSync(join(dir, 'project.ts'), `import { makeProject } from '@motion-canvas/core';
import { fontsReady } from '../../kit/theme';
import pain from './scenes/01-pain?scene';
import end from './scenes/99-end?scene';

await fontsReady();
// Add scenes in storyboard order; each plays a range of shots. 依分鏡表順序加入場景。
export default makeProject({ scenes: [pain, end] });
`);

writeFileSync(join(dir, 'scenes/01-pain.tsx'), `import { makeScene2D } from '@motion-canvas/2d';
import { bigLine, stage } from '../../../kit/beats';
import { shots } from '../shots';

// Shot 1: a pain line. Text, background, highlight and length come from the storyboard row.
export default makeScene2D(function* (view) {
  const st = stage(view, shots, 1);
  yield* bigLine(st, 1);
});
`);

writeFileSync(join(dir, 'scenes/99-end.tsx'), `import { makeScene2D } from '@motion-canvas/2d';
import { endBeat, stage } from '../../../kit/beats';
import { shots } from '../shots';

// The closing card: CTA, URL and QR from brand.config.ts, this video's own last line from the storyboard.
export default makeScene2D(function* (view) {
  yield* endBeat(stage(view, shots, 2), 2);
});
`);
console.log(`created src/videos/${name} and storyboards/${name}.md — render with: node scripts/render.mjs ${name}`);
