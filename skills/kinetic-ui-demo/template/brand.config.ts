/**
 * Everything product-specific lives here. Fill it in for your product.
 * 產品相關的設定全部集中在這裡，換成你自己的產品。
 */
export const brand = {
  name: 'Your Product',
  colors: {
    ink: '#171717',
    bg: '#ffffff',
    subtle: '#f5f5f5',
    muted: '#e5e5e5',
    border: '#d4d4d4',
    accent: '#3b82f6',
    accentBg: '#eff6ff',
    accentBorder: '#bfdbfe',
    dark: '#0a0a0a',
  },
  font: { family: 'Noto Sans TC' },
  /** SVG markup of your logo (single color is fine). */
  logo: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect x="8" y="8" width="48" height="48" rx="8" fill="none" stroke="#171717" stroke-width="6"/></svg>',
  /** Word before the step number on the step chip, e.g. 「步驟」 → 「步驟 2／5 寫文案」. */
  stepWord: 'Step',
  /**
   * Voice-over (scripts/voice.mjs). engine: 'openai' (best, cents per video, needs OPENAI_API_KEY), 'edge' (free
   * Microsoft Edge voices, no key) or 'files' (the user's own recordings in voice/<video>/). Leave it out to use
   * openai when a key is set, otherwise edge. name + instructions are for openai; edge is the Edge voice.
   */
  voice: {
    edge: 'en-US-AvaNeural',
    name: 'shimmer',
    instructions: 'Friendly and upbeat, like showing a friend a tool you love; brisk pace, not a newsreader. Read English names in English.',
  },
  /** The live product, for scripts/record.mjs. Passwords come from environment variables, never this file. */
  site: {
    url: 'https://example.com',
    // How record.mjs signs in (SKILL.md step 2): a login page it fills in, or loginPath for a JSON API,
    // or neither and the user runs `npm run login` once. Credentials come from .env, never from this file.
    loginUrl: '/login',
    emailEnv: 'DEMO_EMAIL',
    passwordEnv: 'DEMO_PASSWORD',
  },
  end: {
    cta: 'Start free',
    url: 'https://example.com',
    qr: 'https://example.com',
    tagline: 'Your tagline here',
  },
};
export type Brand = typeof brand;
