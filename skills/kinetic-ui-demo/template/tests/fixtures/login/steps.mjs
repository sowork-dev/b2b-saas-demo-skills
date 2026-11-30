// Steps for tests/login.test.mjs: one take on the dashboard after the form login.
export default async (r) => {
  await r.go('/app');
  await r.take('dashboard', async () => { await r.move(400, 300, 300); await r.sleep(500); });
};
