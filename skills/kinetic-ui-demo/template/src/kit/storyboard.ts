import { ThreadGenerator, useTime, waitFor } from '@motion-canvas/core';
import { parseMeta, parseStoryboard } from '../../scripts/storyboard-parse.mjs';

export interface Shot {
  n: number; segment: string; feature: number; seconds: number; start: number;
  bg: 'white' | 'black' | 'accent'; text: string; action: string; screen: string | null;
  /** Voice-over line (optional 8th column), also the subtitle. */
  vo: string;
}

export type Shots = Shot[] & { label: string; steps: string[] };

/** Parse a storyboard imported with `?raw`, with its 標示 and 步驟 header. 解析以 ?raw 匯入的分鏡表。 */
export const loadShots = (md: string): Shots => Object.assign(parseStoryboard(md) as Shot[], parseMeta(md));

/**
 * Timing for one scene, taken from the storyboard instead of hard-coded seconds.
 * Call at the top of the scene with the number of its first shot; then `yield* clock.end(n)` after
 * shot n's animation waits out the rest of that shot. 場景的時間表：每一鏡的長度由分鏡表決定。
 *
 *   const clock = shotClock(shots, 5);
 *   yield* title.reveal();
 *   yield* clock.end(5);      // holds until shot 5's last frame, however long reveal() took
 */
export function shotClock(shots: Shot[], first: number) {
  const get = (n: number) => {
    const s = shots.find(x => x.n === n);
    if (!s) throw new Error(`storyboard has no shot ${n}`);
    return s;
  };
  const base = get(first).start;
  const t0 = useTime();
  const until = function* (at: number): ThreadGenerator {
    const left = t0 + (at - base) - useTime();
    if (left < -1 / 60) throw new Error(`animation overran the storyboard by ${(-left).toFixed(2)} s`);
    yield* waitFor(Math.max(0, left));
  };
  return {
    shot: get,
    /** Wait until shot n ends. */
    end: (n: number) => until(get(n).start + get(n).seconds),
    /** Wait until `t` seconds into shot n. */
    at: (n: number, t: number) => until(get(n).start + t),
  };
}
