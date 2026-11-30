import { test, before } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { readFileSync, rmSync, writeFileSync, mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { ROOT, probe } from './helpers.mjs';

// record.mjs on a local page (no network): a take, its page text with the denied string masked, then cut.mjs.
const OUT = join(ROOT, 'output', 'test-takes');
before(() => {
  rmSync(OUT, { recursive: true, force: true });
  execFileSync('node', [join(ROOT, 'scripts/record.mjs'), join(ROOT, 'tests/fixtures/record/steps.mjs'), '--fresh', '--out', OUT],
    { env: { ...process.env, RECORD_DENY: 'Secret Corp' }, stdio: 'inherit', timeout: 180_000 });
});

test('record.mjs 錄下一段 2560×1440 的 WebM', () => {
  const p = probe(join(OUT, 'fixture.webm'));
  assert.equal(p.width, 2560); assert.equal(p.height, 1440);
  assert.ok(p.duration > 0.8, `duration ${p.duration}`);
});

test('錄影期間取樣的頁面文字包含操作結果，遮蔽的字串不在裡面', () => {
  const text = readFileSync(join(OUT, 'fixture.txt'), 'utf8');
  assert.match(text, /Clicked!/);
  assert.doesNotMatch(text, /Secret Corp/);
});

test('r.mark() 記下的時間點寫進 marks.json', () => {
  const marks = JSON.parse(readFileSync(join(OUT, 'fixture.marks.json'), 'utf8'));
  assert.equal(marks[0].label, 'clicked');
});

test('cut.mjs 依 cuts.json 剪出指定長度並附上頁面文字', () => {
  const cuts = join(OUT, 'cuts.json'), dst = join(OUT, 'clips');
  mkdirSync(dst, { recursive: true });
  writeFileSync(cuts, JSON.stringify({ 'a-clip': { take: 'fixture', segments: [[0, 0.6, 1], [0.6, 0.8, 2]] } }));
  execFileSync('node', [join(ROOT, 'scripts/cut.mjs'), '--cuts', cuts, '--takes', OUT, '--out', dst]);
  assert.ok(Math.abs(probe(join(dst, 'a-clip.webm')).duration - 0.7) < 0.1);
  assert.match(readFileSync(join(dst, 'a-clip.txt'), 'utf8'), /Clicked!/);
});
