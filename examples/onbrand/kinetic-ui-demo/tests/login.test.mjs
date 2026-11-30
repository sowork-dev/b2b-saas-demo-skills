import { test } from 'node:test';
import assert from 'node:assert/strict';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { readFileSync, rmSync } from 'node:fs';
import { join } from 'node:path';
import { ROOT } from './helpers.mjs';
import { start } from './fixtures/login/server.mjs';

// record.mjs signing in through a login form (site.loginUrl, given via RECORD_SITE), against a local server — no network.
const run = promisify(execFile);
const OUT = join(ROOT, 'output', 'test-login');

async function record(server, password) {
  const { port } = server.address();
  rmSync(OUT, { recursive: true, force: true });
  return run('node', [join(ROOT, 'scripts/record.mjs'), join(ROOT, 'tests/fixtures/login/steps.mjs'), '--url', `http://localhost:${port}`, '--out', OUT],
    { env: { ...process.env, RECORD_PROFILE: join(OUT, 'profile'), RECORD_SITE: JSON.stringify({ loginUrl: '/login', loginPath: null, emailEnv: 'T_EMAIL', passwordEnv: 'T_PASSWORD' }), T_EMAIL: 'demo@example.com', T_PASSWORD: password }, timeout: 180_000 })
    .then(() => ({ ok: true }), e => ({ ok: false, err: String(e.stderr) }));
}

test('loginUrl：填表登入後錄到登入後的畫面', async () => {
  const server = await start();
  try {
    const r = await record(server, 'pa55word');
    assert.ok(r.ok, r.err);
    assert.match(readFileSync(join(OUT, 'dashboard.txt'), 'utf8'), /Welcome to the dashboard/);
  } finally { server.close(); }
});

test('loginUrl：密碼錯誤時停下來並說明原因', async () => {
  const server = await start();
  try {
    const r = await record(server, 'wrong');
    assert.equal(r.ok, false);
    assert.match(r.err, /login failed/);
  } finally { server.close(); }
});
