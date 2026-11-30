#!/usr/bin/env node
/**
 * Record real interactions on the live product as takes for the video.
 * 錄下正式站上的真實操作，作為影片素材。
 *
 *   node scripts/record.mjs recordings/<video>.steps.mjs [--only name1,name2] [--fresh] [--url https://…]
 *   → output/takes/<name>.webm   (VP9, 2560×1440, 30 fps)
 *     output/takes/<name>.txt    every line of page text seen during the take, for check-leaks.mjs
 *     output/takes/<name>.marks.json   times you marked with r.mark('label'), to choose cut points
 *
 * A steps file exports `default async (r) => { … }` and records one or more takes:
 *
 *   export default async (r) => {
 *     await r.go('/dashboard');
 *     await r.take('switch', async () => {
 *       await r.click(r.page.getByText('Acme', { exact: true }));   // the cursor glides there and clicks
 *       await r.type('Hello');
 *       r.mark('typed');
 *     });
 *   };
 *
 * Login, set in brand.config.ts → site (credentials from the environment or the git-ignored .env, never a file in git):
 *   loginUrl   a login page: the email and password fields are filled and submitted (most products)
 *   loginPath  a JSON API: POST {email, password}
 *   neither    run `npm run login` (record.mjs --manual-login): a browser window opens, the user signs in once (Google,
 *              two-factor…), and the session is kept in output/.record-profile for later recordings
 * A steps file can export `login(ctx, page)` instead. --fresh records a logged-out browser (e.g. a customer opening a link).
 *
 * Masking: strings listed one per line in .recording-deny (git-ignored) or in RECORD_DENY (comma-separated) are
 * hidden wherever they appear, continuously; brand.site.hide lists CSS selectors to hide (account menu, footer…);
 * brand.site.dismiss is a regex of toast texts to close before a take.
 * Playwright's own Chromium is used; videos are written by ffmpeg from a CDP screencast (real frame timing).
 */
import { createRequire } from 'node:module';
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { pathToFileURL } from 'node:url';
import { brand, ROOT } from './brand.mjs';

const { chromium } = createRequire(import.meta.url)('playwright');
const args = process.argv.slice(2);
const manual = args.includes('--manual-login');
const [stepsFile, ...rest] = manual ? [null, ...args] : args;
const opt = (k) => { const i = rest.indexOf(k); return i >= 0 ? rest[i + 1] : undefined; };
if (!stepsFile && !manual) { console.error('usage: record.mjs <steps.mjs> [--only a,b] [--fresh] [--url URL] [--out DIR]  |  record.mjs --manual-login'); process.exit(2); }
const only = (opt('--only') ?? '').split(',').filter(Boolean);
const fresh = rest.includes('--fresh');
const site = { ...(brand.site ?? {}), ...(process.env.RECORD_SITE ? JSON.parse(process.env.RECORD_SITE) : {}) };
const BASE = (opt('--url') ?? site.url ?? '').replace(/\/$/, '');
const OUT = path.resolve(opt('--out') ?? path.join(ROOT, 'output', 'takes'));
const VIEW = { width: 1600, height: 900 };
const denyFile = path.join(ROOT, '.recording-deny');
const DENY = [
  ...(fs.existsSync(denyFile) ? fs.readFileSync(denyFile, 'utf8').split('\n') : []),
  ...(process.env.RECORD_DENY ?? '').split(','),
].map(s => s.trim()).filter(s => s && !s.startsWith('#'));

// Runs inside every page: hides denied text and selectors, draws the cursor and the click ring.
const INIT = ({ deny, hide, accent }) => {
  const css = `${hide.length ? hide.join(',') + '{visibility:hidden!important}' : ''}
  #__cur{position:fixed;left:0;top:0;width:34px;height:34px;z-index:2147483647;pointer-events:none;transform:translate(-4px,-2px);filter:drop-shadow(0 3px 4px rgba(0,0,0,.35))}
  #__ring{position:fixed;width:44px;height:44px;margin:-22px 0 0 -22px;border-radius:50%;border:3px solid ${accent};z-index:2147483646;pointer-events:none;opacity:0;transform:scale(.4);transition:transform .35s ease-out,opacity .35s ease-out}`;
  const hit = (s) => deny.some(d => s.includes(d));
  const scrub = () => {
    if (!deny.length) return;
    const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT); let n;
    while ((n = w.nextNode())) if (hit(n.nodeValue) && n.parentElement) n.parentElement.style.visibility = 'hidden';
    for (const el of document.querySelectorAll('input,textarea')) if (hit(el.value || '')) el.style.visibility = 'hidden';
  };
  const boot = () => {
    if (!document.body || document.getElementById('__cur')) return;
    const st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
    const cur = document.createElement('div'); cur.id = '__cur';
    cur.innerHTML = '<svg viewBox="0 0 24 24" width="34" height="34"><path d="M4 2l15 11.5-6.6.9 3.9 7.4-3 1.5-3.9-7.5L4 20.6z" fill="#171717" stroke="#fff" stroke-width="1.6" stroke-linejoin="round"/></svg>';
    cur.style.left = '-100px'; document.body.appendChild(cur);
    const ring = document.createElement('div'); ring.id = '__ring'; document.body.appendChild(ring);
    addEventListener('mousemove', e => { cur.style.left = e.clientX + 'px'; cur.style.top = e.clientY + 'px'; }, true);
    addEventListener('mousedown', e => {
      ring.style.transition = 'none'; ring.style.left = e.clientX + 'px'; ring.style.top = e.clientY + 'px'; ring.style.opacity = '1'; ring.style.transform = 'scale(.4)';
      requestAnimationFrame(() => { ring.style.transition = ''; ring.style.transform = 'scale(1.4)'; ring.style.opacity = '0'; });
    }, true);
    scrub(); setInterval(scrub, 80);
    new MutationObserver(scrub).observe(document.body, { childList: true, subtree: true, characterData: true });
  };
  document.addEventListener('DOMContentLoaded', boot); setInterval(boot, 200);
};

const opts = { viewport: VIEW, deviceScaleFactor: 2, locale: brand.locale ?? 'zh-TW', timezoneId: brand.timezone ?? 'Asia/Taipei' };
const PROFILE = process.env.RECORD_PROFILE ?? path.join(ROOT, 'output', '.record-profile');  // RECORD_PROFILE: tests use their own

if (manual) {
  // A visible window on the user's computer: they sign in, then close it. The session stays in PROFILE.
  const ctx = await chromium.launchPersistentContext(PROFILE, { ...opts, deviceScaleFactor: 1, headless: false });
  const page = ctx.pages()[0] ?? await ctx.newPage();
  await page.goto(BASE + (site.loginUrl ?? '/'));
  console.log('Sign in in the browser window, then close the window. 在視窗裡登入，完成後關閉視窗。');
  await new Promise(res => ctx.on('close', res));
  console.log(`session saved in ${path.relative(ROOT, PROFILE)}`);
  process.exit(0);
}

const steps = await import(pathToFileURL(path.resolve(stepsFile)).href);
const browser = fresh ? await chromium.launch() : null;
const ctx = fresh ? await browser.newContext(opts) : await chromium.launchPersistentContext(PROFILE, opts);
const creds = () => {
  const email = process.env[site.emailEnv], password = process.env[site.passwordEnv];
  if (!email || !password) { console.error(`set ${site.emailEnv} and ${site.passwordEnv} in .env (or run npm run login)`); process.exit(1); }
  return { email, password };
};
if (!fresh) {
  if (steps.login) await steps.login(ctx, ctx.pages()[0] ?? await ctx.newPage());
  else if (site.loginPath) {
    const res = await ctx.request.post(BASE + site.loginPath, { data: creds() });
    if (!res.ok()) { console.error(`login failed: ${res.status()} (check ${site.emailEnv} / ${site.passwordEnv})`); process.exit(1); }
  } else if (site.loginUrl) {
    // Only when not signed in already (the profile keeps the session): a password field on the login page means signed out.
    const lp = ctx.pages()[0] ?? await ctx.newPage();
    await lp.goto(BASE + site.loginUrl, { waitUntil: 'networkidle' });
    const pw = lp.locator('input[type=password]').first();
    if (await pw.isVisible().catch(() => false)) {
      const { email, password } = creds();
      await lp.locator('input[type=email], input[autocomplete=username], input[name*=email i], input[name*=user i], input[type=text]').first().fill(email);
      await pw.fill(password);
      await Promise.all([lp.waitForLoadState('networkidle').catch(() => {}), pw.press('Enter')]);
      await lp.waitForTimeout(1500);
      if (await lp.locator('input[type=password]').first().isVisible().catch(() => false)) {
        console.error('login failed: still on the login page (wrong password, captcha or two-factor? try npm run login)'); process.exit(1);
      }
    }
  }
}
await ctx.addInitScript(INIT, { deny: DENY, hide: site.hide ?? [], accent: brand.colors.accent });
const page = ctx.pages()[0] ?? await ctx.newPage();
const sleep = (ms) => page.waitForTimeout(ms);
let mouse = { x: VIEW.width / 2, y: VIEW.height + 40 };
const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const dismiss = site.dismiss ? new RegExp(site.dismiss) : null;
let t0 = 0, marks = [];

const r = {
  page, ctx, sleep,
  /** Open a path on the site (or a full URL) and close leftover toasts. */
  async go(url) {
    await page.goto(/^[a-z]+:/.test(url) ? url : BASE + url, { waitUntil: 'networkidle' }); await sleep(1000);
    for (let i = 0; dismiss && i < 6; i++) {
      const t = page.getByText(dismiss).first();
      if (!(await t.count())) break;
      await t.locator('xpath=ancestor::*[.//button][1]').locator('button').last().click({ timeout: 2000 }).catch(() => {});
      await sleep(300);
    }
  },
  /** Glide the cursor to (x, y) with ease-in-out. */
  async move(x, y, ms = 700) {
    const from = { ...mouse }, n = Math.max(8, Math.round(ms / 16));
    for (let i = 1; i <= n; i++) { const t = ease(i / n); await page.mouse.move(from.x + (x - from.x) * t, from.y + (y - from.y) * t); await sleep(ms / n); }
    mouse = { x, y };
  },
  /** Glide to an element (dx, dy: where inside it, 0..1). */
  async to(loc, ms = 700, dx = 0.5, dy = 0.5) {
    await loc.scrollIntoViewIfNeeded().catch(() => {});
    const b = await loc.boundingBox(); if (!b) throw new Error('element not visible');
    await r.move(b.x + b.width * dx, b.y + b.height * dy, ms); return b;
  },
  /** Glide to an element and click it, with a visible press. */
  async click(loc, ms = 700) { await r.to(loc, ms); await sleep(120); await page.mouse.down(); await sleep(90); await page.mouse.up(); await sleep(250); },
  /** Type at `cps` characters per second, like a person. */
  async type(text, cps = 14) { await page.keyboard.type(text, { delay: 1000 / cps }); },
  /** Note a moment in the take (seconds from its start) to help choose cut points. */
  mark(label) { const t = Date.now() / 1000 - t0; marks.push({ label, t }); console.log(`  mark ${label} ${t.toFixed(2)}s`); },
  /** Record one take while `fn` runs. */
  async take(name, fn) {
    if (only.length && !only.includes(name)) { console.log(`skip ${name}`); return; }
    const cdp = await ctx.newCDPSession(page); const frames = [];
    cdp.on('Page.screencastFrame', (f) => { frames.push({ data: f.data, t: f.metadata.timestamp }); cdp.send('Page.screencastFrameAck', { sessionId: f.sessionId }).catch(() => {}); });
    await cdp.send('Page.startScreencast', { format: 'jpeg', quality: 92, maxWidth: VIEW.width * 2, maxHeight: VIEW.height * 2, everyNthFrame: 1 });
    t0 = Date.now() / 1000; marks = [];
    // Sample the visible text through the whole take, so the leak check sees every state, not just the last.
    const seen = new Set(); let sampling = true;
    const sampler = (async () => { while (sampling) { try { (await page.evaluate(() => document.body.innerText)).split('\n').forEach(l => l.trim() && seen.add(l.trim())); } catch {} await sleep(300); } })();
    try { await fn(); } finally {
      sampling = false; await sampler; await sleep(600);
      const t1 = Date.now() / 1000;
      await cdp.send('Page.stopScreencast'); await cdp.detach();
      const dir = path.join(OUT, '_frames', name); fs.rmSync(dir, { recursive: true, force: true }); fs.mkdirSync(dir, { recursive: true });
      const fr = frames.filter(f => f.t >= t0 - 0.2);
      if (!fr.length) throw new Error(`take ${name}: no frames captured`);
      let list = 'ffconcat version 1.0\n';
      fr.forEach((f, i) => {
        const file = path.join(dir, `${String(i).padStart(5, '0')}.jpg`); fs.writeFileSync(file, Buffer.from(f.data, 'base64'));
        const next = i + 1 < fr.length ? fr[i + 1].t : t1;
        list += `file '${file}'\nduration ${Math.max(0.001, next - Math.max(f.t, t0)).toFixed(4)}\n`;
      });
      list += `file '${path.join(dir, String(fr.length - 1).padStart(5, '0') + '.jpg')}'\n`;
      fs.writeFileSync(path.join(dir, 'list.txt'), list);
      const out = path.join(OUT, `${name}.webm`);
      execFileSync('ffmpeg', ['-v', 'error', '-y', '-f', 'concat', '-safe', '0', '-i', path.join(dir, 'list.txt'),
        '-vf', 'scale=2560:1440:flags=lanczos,fps=30,format=yuv420p', '-c:v', 'libvpx-vp9', '-crf', '30', '-b:v', '0', '-row-mt', '1', '-deadline', 'good', '-cpu-used', '4', '-an', out]);
      fs.rmSync(dir, { recursive: true, force: true });
      fs.writeFileSync(path.join(OUT, `${name}.txt`), [...seen].join('\n') + '\n');
      fs.writeFileSync(path.join(OUT, `${name}.marks.json`), JSON.stringify(marks, null, 1));
      const d = execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', out]).toString().trim();
      console.log(`take ${name}: ${Number(d).toFixed(1)} s → ${path.relative(ROOT, out)}`);
    }
  },
};

fs.mkdirSync(OUT, { recursive: true });
let failed = false;
try { await steps.default(r); }
catch (e) { failed = true; console.error('ERROR', e.message.split('\n').slice(0, 4).join('\n')); await page.screenshot({ path: path.join(OUT, 'error.png') }).catch(() => {}); console.error(`screenshot: ${path.relative(ROOT, path.join(OUT, 'error.png'))}`); }
finally { await ctx.close(); await browser?.close(); }
process.exit(failed ? 1 : 0);
