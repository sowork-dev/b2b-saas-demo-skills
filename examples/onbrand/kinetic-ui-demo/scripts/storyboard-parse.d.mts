// Types for scripts/storyboard-parse.mjs, so src/kit/storyboard.ts can import it from TypeScript.
export function parseStoryboard(md: string): any[];
export function totalSeconds(shots: { seconds: number }[]): number;
export function checkStoryboard(shots: any[], opts?: { url?: string; forbid?: string[]; exists?: (f: string) => boolean; skipScreens?: boolean; steps?: string[] }): string[];
export function parseMeta(md: string): { label: string; steps: string[] };
