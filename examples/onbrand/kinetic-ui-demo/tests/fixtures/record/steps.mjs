// Steps for tests/record.test.mjs: one take on a local page.
export default async (r) => {
  await r.go(new URL('./page.html', import.meta.url).href);
  await r.take('fixture', async () => {
    await r.click(r.page.getByRole('button', { name: 'Press me' }), 400);
    r.mark('clicked');
    await r.sleep(500);
  });
};
