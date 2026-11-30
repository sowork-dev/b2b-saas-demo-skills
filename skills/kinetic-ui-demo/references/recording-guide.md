# Recording guide / 錄影指南

The product is shown with **screen recordings of the live site**, never redrawn. `scripts/record.mjs` drives Playwright's
Chromium through a steps file, records each take from the browser's own frames (CDP screencast) and writes
`output/takes/<take>.webm` (VP9, 2560×1440, 30 fps), `<take>.txt` (every line of page text seen during the take) and
`<take>.marks.json` (moments you marked).

## Before you record / 錄影前

1. **Demo account and data.** A workspace that holds only fictional brands and content (see SKILL.md step 6). Credentials in
   the environment variables named in `brand.config.ts` → `site`, never in a file.
2. **Masking.** List, one per line, everything that must never appear — the demo account's email, real people's names, other
   customers' brands — in `.recording-deny` (git-ignored). Those strings are hidden on every page, continuously, as the page
   changes. CSS selectors in `brand.site.hide` hide whole elements (account menu, notifications, footer).
3. **Toasts.** `brand.site.dismiss` is a regex of notification texts closed before each take.

## A steps file / 步驟檔

```js
export default async (r) => {
  await r.go('/planner?brand=2');                          // a path on brand.site.url, or a full URL
  await r.take('switch', async () => {                     // one take = one or a few storyboard shots
    await r.click(r.page.getByText('Acme', { exact: true }), 900);   // the cursor glides there (900 ms) and clicks
    await r.sleep(800);
    await r.click(r.page.getByRole('button', { name: /Globex/ }));
    r.mark('switched');                                    // note the moment, to choose cut points
    await r.sleep(2000);                                   // hold on the result
  });
};
```

`r.type(text, cps)` types like a person; `r.to(locator)` only moves; `r.page` is the Playwright page; `r.ctx` the context.
Act at a human pace while recording — you speed it up when cutting. Wait for real results (a network response, a button
becoming enabled) instead of fixed sleeps. Record a client's or reviewer's view with `--fresh` (logged out). Re-run one take
with `--only <take>`.

## Cut / 剪輯

Make a contact sheet of each take — `node scripts/sheet.mjs output/takes/<take>.webm --every 1` (then `--every 0.5 --from … --to …`
around the action for the exact second) — find the action, and write `reference/recordings/cuts.json`:

```json
{ "06-switch": { "take": "switch", "segments": [[1.0, 5.0, 1.6], [5.0, 8.6, 2.2]] } }
```

Each segment is `[from, to, speed]` in seconds of the take. Keep clicks and results near real speed (1.3–1.6×), speed moves
and typing up (2–3×), drop waiting for AI or the network. Aim for clips about as long as the shot. `node scripts/cut.mjs`
writes `reference/recordings/<clip>.webm` and copies the take's page text next to it.

## Check / 檢查

`node scripts/check-leaks.mjs reference/recordings --deny "$(paste -sd, .recording-deny)"` must report 0, and look at frames:
the script only catches strings you thought of. Clips that pass go in the repository; raw takes and `.recording-deny` do not.
