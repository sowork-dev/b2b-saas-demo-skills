import { test } from 'node:test';
import assert from 'node:assert/strict';
import { render, probe, frameAt, diffRatio } from './helpers.mjs';

test('smoke 輸出 1920x1080、60fps、長度 2±0.1 秒', () => {
  const p = probe(render('smoke'));
  assert.equal(p.width, 1920);
  assert.equal(p.height, 1080);
  assert.equal(p.r_frame_rate, '60/1');
  assert.ok(Math.abs(p.duration - 2) <= 0.1, `duration ${p.duration}`);
});

test('中文字以品牌字體渲染（和 monospace 版本明顯不同）', () => {
  const brand = frameAt(render('smoke'), 1.0);
  const mono = frameAt(render('smoke', { query: 'font=monospace', out: 'smoke-mono' }), 1.0);
  const r = diffRatio(brand, mono, { x: 460, y: 400, w: 1000, h: 280 });
  assert.ok(r > 0.05, `diff ${r}`);
});
