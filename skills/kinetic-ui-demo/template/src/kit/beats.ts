/**
 * Scene building blocks driven by the storyboard. Every beat reads its text, background, highlight and length
 * from the shot's row, so the table stays the single source of truth.
 * 由分鏡表驅動的場景積木：文字、底色、強調字、秒數都從那一列讀出來。
 *
 *   export default makeScene2D(function* (view) {
 *     const st = stage(view, shots, 5, 7);      // this scene plays shots 5–7
 *     yield* bigLine(st, 5);
 *     …
 *   });
 */
import { Node, View2D } from '@motion-canvas/2d';
import { all, spawn, ThreadGenerator, useTime, waitFor } from '@motion-canvas/core';
import { KineticText } from './motion/KineticText';
import { SectionCut, CutColor } from './motion/SectionCut';
import { AiProcessing } from './motion/AiProcessing';
import { EndCard } from './motion/EndCard';
import { Chrome } from './layout/Chrome';
import { caption } from './layout/caption';
import { Shot, shotClock } from './storyboard';
import { colors, size } from './theme';

export type Stage = ReturnType<typeof stage>;

/**
 * Set up a scene for storyboard shots `first`..`last`: the fixed frame (logo, label, progress bar) around a stage,
 * subtitles from the 旁白 column, and the progress bar following each shot's 功能 N. Add content to `st.view`.
 * 建立第 first 到 last 鏡的場景：固定版面、旁白字幕、隨分鏡前進的進度條。內容加在 st.view。
 */
export function stage(root: View2D, shots: Shot[] & { label?: string; steps?: string[] }, first: number, last = first) {
  const clock = shotClock(shots, first);
  const steps = shots.steps ?? [];
  const bg = new SectionCut({ start: clock.shot(first).bg as CutColor });
  const chrome = new Chrome(root, shots.label ?? '', steps, bg);
  const view = chrome.content;
  const mine = shots.filter(s => s.n >= first && s.n <= last);
  const stateOf = (s: Shot) => Chrome.stateFor(s.segment, s.feature, steps.length);
  spawn(chrome.set(stateOf(mine[0]), 0));
  // These threads start a frame after the scene's, so they wait leniently instead of using the strict clock.
  const t0 = useTime(), base = clock.shot(first).start;
  const at = (s: Shot) => waitFor(Math.max(0, t0 + s.start - base - useTime()));
  spawn(function* () {
    for (const s of mine) { if (!s.vo) continue; yield* at(s); yield* caption(view, s.vo, s.seconds - 0.3); }
  });
  spawn(function* () {
    for (const s of mine.slice(1)) { yield* at(s); yield* chrome.set(stateOf(s)); }
  });
  return { view, root, chrome, clock, bg, current: clock.shot(first).bg as CutColor, shot: clock.shot };
}

/** Switch the stage background if shot n uses a different one. 需要時切換底色。 */
export function* enter(st: Stage, n: number): ThreadGenerator {
  const want = st.shot(n).bg as CutColor;
  if (want !== st.current) { st.current = want; yield* st.bg.to(want, 0.3); }
}

/** Phrases the action column marks as 「…」品牌色 (ignored on a brand-colour background). 動作欄標成品牌色的字。 */
export function highlights(s: Shot) {
  return s.bg === 'accent' ? [] : [...s.action.matchAll(/「([^」]+)」品牌色/g)].map(m => m[1]);
}

export const ink = (bg: string) => (bg === 'white' ? colors.ink : colors.bg);

/** Hold until shortly before shot n ends, fade `nodes` out, then finish the shot. 收尾一鏡。 */
export function* finish(st: Stage, n: number, nodes: Node[], fade = 0.3): ThreadGenerator {
  const s = st.shot(n);
  yield* st.clock.at(n, s.seconds - fade);
  yield* all(...nodes.map(nd => nd.opacity(0, fade)));
  nodes.forEach(nd => nd.remove());
  yield* st.clock.end(n);
}

/** A full-stage sentence: pain lines, feature titles, brand-colour lines. 全畫面大字。 */
export function* bigLine(st: Stage, n: number): ThreadGenerator {
  yield* enter(st, n);
  const s = st.shot(n);
  const t = new KineticText({ text: s.text, highlight: highlights(s), color: ink(s.bg), size: s.text.length <= 12 ? size.hero : size.title });
  st.view.add(t);
  yield* t.reveal();
  yield* finish(st, n, [t]);
}

/** Headline across the top while a clip plays below; added hidden — reveal() it, then pass it to finish(). 上方標題。 */
export function headline(st: Stage, n: number, y = -440) {
  const s = st.shot(n);
  const t = new KineticText({ text: s.text, highlight: highlights(s), color: ink(s.bg), size: 60, y });
  st.view.add(t);
  return t;
}

/** AI interlude: the shot text is the status; the action lists the steps after 「AI 過場：」, split by ／. AI 過場。 */
export function* aiBeat(st: Stage, n: number): ThreadGenerator {
  const switched = st.shot(n).bg !== st.current;
  yield* enter(st, n);
  const s = st.shot(n);
  const steps = (/AI 過場：(.+)$/.exec(s.action)?.[1] ?? '').split('／').map(x => x.trim()).filter(Boolean);
  const ai = new AiProcessing({ status: s.text, steps });
  st.view.add(ai);
  yield* ai.play(s.seconds - (switched ? 0.3 : 0) - 0.3);
  ai.remove();
  yield* st.clock.end(n);
}

/** Closing card with this video's own last line (the shot text before 「→」). 片尾。 */
export function* endBeat(st: Stage, n: number): ThreadGenerator {
  yield* enter(st, n);
  const card = new EndCard({ tagline: st.shot(n).text.split('→')[0].trim() });
  st.view.add(card);
  yield* card.play();
  yield* st.clock.end(n);
}

/** Wait until nodes (images, videos) are loaded, so they can be measured or played. 等節點載入完成。 */
export function* ready(...nodes: Node[]): ThreadGenerator {
  for (const n of nodes) yield n.toPromise();
}

/** Position of `node` in its view's coordinates, for aiming the cursor. Call ready() first. 節點在畫面上的位置。 */
export const at = (node: Node) => node.absolutePosition().transformAsPoint(node.view().worldToLocal());
