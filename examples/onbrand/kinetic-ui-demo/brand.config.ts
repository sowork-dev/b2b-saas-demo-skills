/**
 * onBrand Studio — worked example for the kinetic-ui-demo skill.
 * Brand assets (logo, screenshots) are © SoWork, not MIT; see NOTICE.md.
 */
export const brand = {
  name: 'onBrand Studio',
  colors: {
    ink: '#171717',
    bg: '#ffffff',
    subtle: '#f5f5f5',
    muted: '#e5e5e5',
    border: '#d4d4d4',
    accent: '#f37e4a',
    accentBg: '#fef3ed',
    accentBorder: '#fad0bb',
    dark: '#0a0a0a',
  },
  font: { family: 'Noto Sans TC' },
  // Lockup per onbrand OnBrandLogo.tsx (「三十合一」 mark + wordmark + by SoWork byline). Mark 92×92 at x 3–95.
  logo: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 540 100"><g fill="none"><path d="M58 15.8V6H6v52h9.8" stroke="#171717" stroke-width="3.2" stroke-opacity="0.4"/><path d="M72 28.5V18H18v54h10.5" stroke="#171717" stroke-width="4.4" stroke-opacity="0.65"/><rect x="32" y="32" width="60" height="60" stroke="#171717" stroke-width="7"/><rect x="32" y="32" width="20" height="20" fill="#f37e4a"/></g><text x="132" y="58" font-family="Helvetica Neue, Arial, sans-serif" font-weight="300" font-size="54" fill="#171717">onBrand Studio</text><text x="134" y="88" font-family="Helvetica Neue, Arial, sans-serif" font-weight="500" font-size="24" letter-spacing="0.6" fill="#a3a3a3">by SoWork</text></svg>',
  stepWord: '步驟',
  voice: {
    edge: 'zh-TW-HsiaoChenNeural',
    name: 'shimmer',
    instructions: '用台灣口音的國語，像 YouTuber 在旁邊示範一個好用的工具給朋友看：自然、親切、有精神，'
      + '語速偏快、一氣呵成，不要播報腔、不要每個字都加重。句尾逗號代表話還沒說完，要接下去的語氣。'
      + '英文照英文唸：onBrand 唸 on-brand；網址 onbrand.sowork.ai 唸成「onbrand 點 sowork 點 ai」。',
  },
  site: {
    url: 'https://onbrand.sowork.ai',
    loginPath: '/api/auth/login',
    emailEnv: 'ONBRAND_EMAIL',
    passwordEnv: 'ONBRAND_PASSWORD',
    // Account menu, notifications and the site footer stay out of every recording.
    hide: ['[title^="帳號"]', '[aria-label^="帳號"]', '[title^="通知"]', '[aria-label^="通知"]', 'footer:not([role=dialog] footer)'],
    dismiss: '完整定位完成|已排程發布|已更新',
  },
  end: {
    cta: '免費開始',
    url: 'https://onbrand.sowork.ai',
    qr: 'https://line.me/R/ti/p/@qzk4484e',
    tagline: '經過訓練的 AI 行銷團隊',
  },
};
export type Brand = typeof brand;
