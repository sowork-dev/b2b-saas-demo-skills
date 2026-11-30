import { test, after } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync, rmSync } from 'node:fs';
import { join } from 'node:path';
import { ROOT } from './helpers.mjs';

const dir = join(ROOT, 'src/videos/zz-scaffold-test');
const sb = join(ROOT, 'storyboards/zz-scaffold-test.md');
after(() => { rmSync(dir, { recursive: true, force: true }); rmSync(sb, { force: true }); });

test('new-video 建立可輸出的影片骨架', () => {
  execFileSync('node', [join(ROOT, 'scripts/new-video.mjs'), 'zz-scaffold-test']);
  assert.ok(existsSync(join(dir, 'project.ts')));
  assert.ok(existsSync(join(dir, 'scenes/01-pain.tsx')));
  assert.ok(existsSync(join(dir, 'shots.ts')));
  assert.match(readFileSync(sb, 'utf8'), /^步驟：/m);
  const meta = JSON.parse(readFileSync(join(dir, 'project.meta'), 'utf8'));
  assert.equal(meta.rendering.fps, 60);
  assert.equal(meta.rendering.exporter.name, '@motion-canvas/ffmpeg');
});

test('new-video 不覆蓋已存在的影片', () => {
  assert.throws(() => execFileSync('node', [join(ROOT, 'scripts/new-video.mjs'), 'zz-scaffold-test'], { stdio: 'pipe' }));
});
