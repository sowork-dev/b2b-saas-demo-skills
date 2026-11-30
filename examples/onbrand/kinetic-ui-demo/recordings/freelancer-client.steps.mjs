/**
 * Shot 14: the client opens the approval link in a logged-out browser, enters a name and approves a post.
 * 第 14 鏡：客戶用沒登入的瀏覽器打開審核連結，填名字後核准一篇。
 *
 *   APPROVAL_URL=<link printed by freelancer.steps.mjs> node scripts/record.mjs recordings/freelancer-client.steps.mjs --fresh
 *
 * The page shows who sent the link ("○○ 送來"): list that name in .recording-deny so it is hidden.
 */
export default async (r) => {
  const p = r.page;
  if (!process.env.APPROVAL_URL) throw new Error('set APPROVAL_URL to the link from freelancer.steps.mjs');
  await r.go(process.env.APPROVAL_URL);
  await r.take('client', async () => {
    await r.move(800, 300, 600);
    await r.click(p.getByPlaceholder(/名字/), 700); await r.type('林小姐', 8);
    await r.click(p.getByPlaceholder(/mail/i), 600); await r.type('client@example.com', 30); await r.sleep(400);
    await r.click(p.getByText(/冬天的早晨，最難的是從被窩/).first(), 900); await r.sleep(1200);
    const ok = p.getByRole('button', { name: '核准', exact: true }).first();
    await r.to(ok, 800); await r.sleep(300);
    r.mark('approve'); await r.click(ok, 200); await r.sleep(2500);
    const done = p.getByText('已核准', { exact: true }).first(); if (await done.count()) await r.to(done, 800);
    await r.sleep(1500);
  });
};
