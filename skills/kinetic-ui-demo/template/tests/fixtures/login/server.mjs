// A tiny site with a login form, for tests/login.test.mjs. 測試用的登入網站。
import http from 'node:http';
export function start() {
  const server = http.createServer((req, res) => {
    const signedIn = /session=ok/.test(req.headers.cookie ?? '');
    if (req.method === 'POST' && req.url === '/login') {
      let body = ''; req.on('data', c => (body += c)); req.on('end', () => {
        const f = new URLSearchParams(body);
        const ok = f.get('email') === 'demo@example.com' && f.get('password') === 'pa55word';
        res.writeHead(302, ok ? { 'Set-Cookie': 'session=ok; Path=/', Location: '/app' } : { Location: '/login' }); res.end();
      });
      return;
    }
    res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
    if (req.url.startsWith('/login')) {
      res.end('<!doctype html><form method="post" action="/login"><input type="email" name="email"><input type="password" name="password"><button>Sign in</button></form>');
    } else {
      res.end(signedIn ? '<!doctype html><h1>Welcome to the dashboard</h1>' : '<!doctype html><h1>Please sign in</h1>');
    }
  });
  return new Promise(r => server.listen(0, () => r(server)));
}
