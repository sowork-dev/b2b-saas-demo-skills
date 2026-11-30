/**
 * Takes for the Freelancer video (shots 5–13), recorded logged in on the demo workspace.
 * Freelancer 影片第 5–13 鏡的錄影步驟（用示範工作區登入錄製）。
 *
 *   ONBRAND_EMAIL=… ONBRAND_PASSWORD=… node scripts/record.mjs recordings/freelancer.steps.mjs [--only write,image]
 *
 * Demo data this expects (fictional brands): 山嵐咖啡 (id 3126) and 青禾選物 (id 3127) with their ten positioning cards,
 * 山嵐咖啡's week of 11/30 scheduled. Writing, image generation and scheduling change the live workspace.
 * Cut the takes with reference/recordings/cuts.json. Approval-link creation (shot 13) needs clipboard access.
 */
const PROMPT = '冬季新品「手捏陶馬克杯」上架，台灣職人小量製作，每一只釉色都不一樣。同一個主題，請寫 Facebook、Instagram、LINE、Threads 四個版本。';

export default async (r) => {
  const p = r.page;
  await r.ctx.grantPermissions(['clipboard-read', 'clipboard-write'], { origin: 'https://onbrand.sowork.ai' });
  const chat = async (open) => {
    const sel = open ? '[aria-label="打開內容總監"],[title="打開內容總監"]' : '[aria-label="收起內容總監"],[title="收起內容總監"]';
    const b = p.locator(sel).first(); if (await b.count()) { await b.click({ force: true }); await r.sleep(800); }
  };

  // 5 — 山嵐咖啡's week, with the content director open on a fresh chat.
  await r.go('/planner?w=2026-11-30&b=3126');
  await chat(true);
  const fresh = p.getByText('新對話', { exact: true }).first(); if (await fresh.count()) { await fresh.click(); await r.sleep(800); }
  await r.take('home', async () => { await r.move(900, 520, 1500); await r.sleep(500); await r.move(1150, 330, 1800); await r.sleep(2000); });

  // 6 — brand switcher → 青禾選物.
  await r.take('switch', async () => {
    await r.click(p.getByText('山嵐咖啡', { exact: true }).first(), 900); await r.sleep(900);
    await r.click(p.getByRole('button', { name: /青禾選物/ }).first(), 900); await r.sleep(2500);
  });

  // 7 — positioning cards; open 品牌個性與語氣.
  await r.go('/brands/edit?b=3127');
  await r.take('positioning', async () => {
    await r.move(700, 420, 1000); await r.sleep(400);
    const card = p.getByText('品牌個性與語氣', { exact: true }).first();
    await r.to(card, 1100); await r.sleep(500);
    await r.click(card.locator('xpath=ancestor::*[.//text()[contains(.,"填寫")]][1]'), 300); await r.sleep(2500);
  });
  await p.keyboard.press('Escape');

  // 8–9 — one request, four channels.
  await r.go('/planner?w=2026-11-30&b=3127');
  await chat(false);
  await p.getByText('建立', { exact: true }).first().click(); await r.sleep(1000);
  const restart = p.locator('[role=dialog]').getByText('重新開始', { exact: true }); if (await restart.count()) { await restart.click(); await r.sleep(800); }
  await p.keyboard.press('Escape'); await r.sleep(600);
  await r.take('write', async () => {
    await r.click(p.getByText('建立', { exact: true }).first(), 900); await r.sleep(800);
    await r.click(p.locator('[role=dialog]').getByText('寫貼文', { exact: true }), 700); await r.sleep(700);
    await r.click(p.locator('[role=dialog] input, [role=dialog] textarea').first(), 500);
    await p.keyboard.press('End');
    r.mark('typing'); await r.type(PROMPT, 16); await r.sleep(400);
    await p.keyboard.press('Enter'); r.mark('sent');
    const links = p.locator('[role=dialog]').getByText('打開編輯');
    for (let i = 0; i < 150 && !(await links.count()); i++) await r.sleep(1000);
    r.mark('first');
    for (let i = 0; i < 90 && (await links.count()) < 4; i++) await r.sleep(1000);
    r.mark('all'); await r.sleep(1500);
    await r.to(links.first(), 900); await r.sleep(1500);
  });
  // A post approved earlier is locked and cannot take a new image: use the Facebook result just written.
  const fb = await p.locator('[role=dialog]').getByText(/Facebook・#\d+/).first().innerText();
  const id = fb.match(/#(\d+)/)[1];
  await r.go(`/run/${id}?b=3127`);

  // 10 — AI image. Choosing a style rewrites the prompt; 生成 stays disabled until that finishes.
  await r.take('image', async () => {
    await r.move(800, 600, 900);
    await r.click(p.getByText('AI 生成', { exact: true }).first(), 700); await r.sleep(1200);
    const d = p.locator('[role=dialog]'), gen = d.getByRole('button', { name: '生成', exact: true });
    await r.click(d.getByText('生活感', { exact: true }), 800); await r.sleep(1000);
    for (let i = 0; i < 90 && !(await gen.isEnabled()); i++) await r.sleep(500);
    await r.sleep(800);
    const done = p.waitForResponse(res => /image\.generate/.test(res.url()) && res.request().method() === 'POST', { timeout: 240_000 });
    r.mark('gen'); await r.click(gen, 700);
    await done; await r.sleep(3000); r.mark('done'); await r.sleep(1500);
    await r.click(d.getByRole('button', { name: '完成' }), 800); await r.sleep(2000);
  });

  // 11 — schedule it for Thursday 10:00.
  await r.take('schedule', async () => {
    await r.click(p.getByRole('button', { name: /排進本週企劃/ }), 900); await r.sleep(1000);
    const when = p.locator('[role=dialog] input[type="datetime-local"]');
    await r.to(when, 700); await r.sleep(300); await when.fill('2026-12-03T10:00'); await r.sleep(900);
    r.mark('confirm'); await r.click(p.getByRole('button', { name: '確認排程' }), 1300); await r.sleep(3500);
  });

  // 12 — the full week (every day of 11/30–12/6 already has a post scheduled).
  await r.go('/planner?w=2026-11-30&b=3127');
  await chat(false);
  await r.take('week', async () => { await r.move(300, 500, 1200); await r.sleep(400); await r.move(1350, 430, 5200); await r.sleep(1800); });

  // 13 — send the week for client review: title, 建立連結, the new link.
  await r.take('sendreview', async () => {
    await r.move(900, 450, 700);
    await r.click(p.getByRole('button', { name: /送交客戶審核/ }).first(), 900); await r.sleep(1200);
    const d = p.locator('[role=dialog]'), title = d.locator('input[type=text], input:not([type])').first();
    await r.click(title, 700); await p.keyboard.press('Control+A'); await r.sleep(150); await r.type('青禾選物｜12 月第一週貼文', 12); await r.sleep(400);
    r.mark('create'); await r.click(d.getByRole('button', { name: '建立連結' }), 900); await r.sleep(2500);
    await r.sleep(2000);
  });
  // The link for shot 14 (keep it out of the repo: anyone with it can approve posts).
  console.log('approval link:', await p.evaluate(() => navigator.clipboard.readText()));
};
