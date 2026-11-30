/**
 * Storyboard parsing and rules with no Node imports, so scenes can use it in the browser
 * (src/kit/storyboard.ts). Node code imports scripts/storyboard.mjs instead.
 * 分鏡表解析與規則，不依賴 Node 模組，場景可以在瀏覽器裡使用。格式見 references/storyboard-format.md。
 */

const SEGMENT = { '痛點': 'pain', pain: 'pain', '轉場': 'bridge', bridge: 'bridge', '收尾': 'end', end: 'end' };
const BG = { '白': 'white', white: 'white', '黑': 'black', black: 'black', '品牌': 'accent', accent: 'accent' };

/** Parse the first Markdown table into shots: { n, segment, feature, seconds, start, bg, text, action, screen, vo }.
 *  An optional 8th column holds the voice-over line, also shown as the subtitle. */
export function parseStoryboard(md) {
  const rows = md.split('\n').filter(l => /^\|\s*\d+\s*\|/.test(l));
  let t = 0;
  return rows.map(line => {
    const c = line.split('|').slice(1, -1).map(s => s.trim());
    const [n, seg, sec, bg, text, action, screen, vo = ''] = c;
    const feat = /^(功能|feature)\s*(\d+)$/i.exec(seg);
    const shot = {
      n: Number(n), segment: feat ? 'feature' : (SEGMENT[seg.toLowerCase?.() ?? seg] ?? SEGMENT[seg] ?? 'unknown'),
      feature: feat ? Number(feat[2]) : 0, seconds: Number(sec), start: t, bg: BG[bg.toLowerCase()] ?? BG[bg] ?? 'unknown',
      text, action, screen: screen && screen !== '—' && screen !== '-' ? screen : null, vo, raw: seg,
    };
    t += shot.seconds;
    return shot;
  });
}

export const totalSeconds = (shots) => shots.reduce((s, x) => s + x.seconds, 0);

/**
 * Header lines above the table: 「標示：…」 (the label shown top-right of every frame, e.g. "Product intro | For freelancers")
 * and 「步驟：A｜B｜C」 (the steps of the progress bar; feature N lights step N). English keys Label: / Steps: work too.
 * 表格上方的標示與步驟。
 */
export function parseMeta(md) {
  const line = (...keys) => keys.map(k => new RegExp(`^${k}[：:]\\s*(.+)$`, 'm').exec(md)?.[1]).find(Boolean)?.trim() ?? '';
  const steps = line('步驟', 'Steps').split(/[｜|]/).map(s => s.trim()).filter(Boolean);
  return { label: line('標示', 'Label'), steps };
}

/** Return a list of human-readable problems; empty means the storyboard passes. */
/** `exists(file)` checks a referenced screenshot; without it screenshots are not checked. */
export function checkStoryboard(shots, { url, forbid = [], exists, skipScreens = false, steps } = {}) {
  const errors = [];
  if (!shots.length) return ['no shots found (expected a Markdown table with a # column)'];
  const total = totalSeconds(shots);
  if (total < 80 || total > 90) errors.push(`total ${total}s is outside 80–90s`);

  const rank = (s) => ({ pain: 0, bridge: 1, feature: 2, end: 3 }[s.segment] ?? -1);
  for (const s of shots) {
    if (rank(s) < 0) errors.push(`shot ${s.n}: unknown segment "${s.raw}"`);
    if (s.bg === 'unknown') errors.push(`shot ${s.n}: unknown background`);
    if (!(s.seconds > 0)) errors.push(`shot ${s.n}: seconds must be > 0`);
  }
  for (let i = 1; i < shots.length; i++) {
    const a = shots[i - 1], b = shots[i];
    if (rank(b) < rank(a) || (a.segment === 'feature' && b.segment === 'feature' && b.feature < a.feature)) {
      errors.push(`segment order: shot ${b.n} (${b.raw}) comes after ${a.raw}; expected pain → bridge → feature1..N → end`);
    }
  }
  for (const seg of ['pain', 'bridge', 'feature', 'end']) {
    if (!shots.some(s => s.segment === seg)) errors.push(`segment order: missing ${seg}`);
  }
  const sum = (seg) => totalSeconds(shots.filter(s => s.segment === seg));
  if (steps && steps.length) {
    const top = Math.max(0, ...shots.map(s => s.feature));
    if (top > steps.length) errors.push(`steps: shots use feature ${top} but the 步驟 line lists ${steps.length}`);
  }
  if (sum('pain') < 10 || sum('pain') > 14) errors.push(`pain is ${sum('pain')}s, expected 10–14s`);
  if (sum('end') < 11 || sum('end') > 15) errors.push(`end is ${sum('end')}s, expected 11–15s`);

  for (const s of shots) for (const f of forbid) {
    if (f && s.text.includes(f)) errors.push(`shot ${s.n}: forbidden text "${f}"`);
  }
  if (url) {
    const bare = url.replace(/^https?:\/\//, '').replace(/\/$/, '');
    if (!shots.filter(s => s.segment === 'end').some(s => s.text.includes(bare))) errors.push(`end: url ${bare} is not on screen`);
  }
  if (!skipScreens && exists) for (const s of shots) {
    if (s.screen && !exists(s.screen)) errors.push(`shot ${s.n}: screenshot ${s.screen} not found`);
  }
  return errors;
}

