---
name: kinetic-ui-demo
description: Make 70–90 second B2B SaaS product intro videos from screen recordings of the real product — one video per target audience, each walking through 3–5 steps with a progress bar, a fixed branded frame (logo top-left, audience label top-right), subtitles and a conversational voice-over, rendered to 1080p MP4 with Motion Canvas. Use when someone asks for a SaaS product demo, explainer, tutorial or feature-intro video for YouTube or a landing page, or for different demo videos for different customer segments.
---

# Product intro video from real screen recordings / 用正式站錄影做產品簡介影片

One video per audience. Each video tells one workflow in 3–5 steps ("write the copy → add an image → schedule → client review"),
shown with **screen recordings of the live product**, inside a fixed frame: logo top-left, "Product intro | For freelancers"
top-right, a step chip ("Step 2/5 Write copy") and a progress bar of the steps along the bottom. Subtitles and a voice-over
carry the story; no people on screen. The template lives in `template/`; `examples/onbrand/` in this repository is a full
worked example (storyboard, recording steps, clips, scenes, voice).

每個族群一支影片，用 3–5 個步驟講完一條工作流程，畫面是**正式站的實際操作錄影**，放在固定版面裡：左上 Logo、右上「產品簡介｜○○篇」、
舞台角落的步驟標籤、底部的步驟進度條。字幕加口語配音說故事，畫面上不出現真人。

**Runs on the user's computer only / 只支援電腦版:** the Claude desktop app (Code tab) or Claude Code in a terminal.
Not claude.ai chat, not a cloud session: it records the live product in a local browser (and a window may open for the user
to log in) and renders locally. Needs Node.js 20+ and ffmpeg; Playwright's Chromium is installed in step 0. The voice-over
is the user's choice: OpenAI (best, cents per video, needs an API key), free Microsoft Edge voices (no key), or their own
recordings. A video takes a few hours of mostly unattended work (a render alone is 15–20 min).

## First: where are you running? / 先確認在哪裡執行

Before anything else, run `echo "$CLAUDE_CODE_REMOTE"`. If it prints `true` (a cloud session, including the Claude app's
cloud environments), or you have no shell at all (claude.ai chat), **you are not on the user's computer and this skill
cannot make the video here.** Then:

- **Do not try anyway.** Do not open the product's site, install packages, run the template's tests, or ask to use the
  user's computer or folders. The product is blocked by the cloud network allowlist, no login window can open, and remote
  commands time out long before a render ends: every attempt fails and costs the user time.
- **Answer in one short message**, in the user's language, along these lines:

  > 這個 skill 要在你的電腦上跑：它用本機瀏覽器錄你的產品，影片也在本機輸出。這個對話在雲端，所以這裡沒辦法錄影和做影片。
  >
  > **1 分鐘開始：** 打開 Claude 桌面版 → **Code** 分頁 → 確認在**本機**執行（不是雲端環境）→ 選一個資料夾（例如 `Videos`）→ 貼上：
  > 「用 https://github.com/SoWork-dev/b2b-saas-demo-skills 幫我的 SaaS 做產品介紹影片」。也可以在終端機執行 `claude` 再貼上。
  >
  > **先備好：** 你自己產品正式站上的示範帳號，裡面不要有真實客戶資料（錄影會真的在站上建立內容；帳密之後放 `.env`，
  > 不要貼在對話裡）；Node.js 20 以上、ffmpeg、約 1 GB 空間。配音可選 OpenAI（一支幾毛錢）、免費的 Edge 語音，或自己錄。
  >
  > 要不要我先在這裡把三個族群的腳本草稿寫好？到 Code 分頁貼上就能接著用。

  (In English: it runs on your computer — it records your product in a local browser and renders locally; this conversation
  is in the cloud. Open the Claude desktop app → Code tab → make sure it runs locally → pick a folder → paste the prompt.
  Have ready: a demo account on your own live product with no real customer data, Node.js 20+, ffmpeg, 1 GB; for the voice,
  an OpenAI key, the free Edge voices, or your own recordings.
  Offer to draft the scripts here.)
- **What you can do here: draft the scripts.** If the user wants, ask step 1's questions and propose three audiences
  (step 5) from what they tell you and the product's public website, if you can read it. Write each draft in
  `references/storyboard-format.md` with `—` in the screenshot column, and end with **one block to paste** into the local
  session: the step 1 answers and the storyboards, headed `腳本草稿（請在第 4 步確認功能都已上線）`.

On the user's computer, go on with step 0.

## The workflow / 流程

Steps marked **(ask)** need the user's answer before you go on. Ask one question at a time; when the user hands you a choice,
propose an answer they can correct.

### 0. Start the project / 建立專案

Make a folder for the user's videos outside this repository, copy the template into it and check the setup:

```bash
cp -r <this repository>/skills/kinetic-ui-demo/template ~/videos/<product> && cd ~/videos/<product>
npm install && npx playwright install chromium
npm test            # the template's own tests (≈10 min) must pass before you change anything
```

If `node`, `npm` or `ffmpeg` is missing, tell the user how to install it for their system and wait. Everything below happens
in this folder.

While `npm install` and the tests run, tell the user once what to have ready, so nothing stops them halfway: a demo account
on their own live product with no real customer data (recording creates content there), its credentials in `.env`
(never in the chat), a choice of voice for later (OpenAI with a key, the free Edge voices, or their own recordings — step 9),
and about half a day for the first video, mostly
unattended.

If the user brings script drafts from an earlier conversation, use them: confirm the step 1 answers instead of asking again,
and in step 5 start from the drafts, changing only what step 4 shows is not live.

### 1. Brand and product (ask) / 品牌與產品

Brand name, product name, website, the one-line promise, the language of the video (on-screen text and voice).
The product is **the user's own**: ask for it. Never take the product, its website or its login URL from `examples/`, the
folder name or a guess; the example is only a reference for how files are written. Only if the user says their product is
the example's (onBrand Studio) may you reuse its brand files, and then confirm the website with them.

### 2. Access to the live product (ask) / 登入資訊

A **demo account** on the user's own live product (the website from step 1), with nothing real in it — you will create fictional demo data there. Say plainly that
recording writes to the live product (posts, images, schedules, links). Never ask for a password in the chat. Pick the way in
that fits the product and set it in `brand.config.ts` → `site`:

- **Login form** (most products): `loginUrl` — `record.mjs` fills the email and password fields and submits. The user puts the
  credentials in a git-ignored `.env` file in the project (`DEMO_EMAIL=…`, `DEMO_PASSWORD=…`, names from `emailEnv` /
  `passwordEnv`); you never read the values.
- **Login API**: `loginPath` — a JSON POST `{email, password}` with the same variables.
- **Google sign-in, two-factor, captcha**: ask the user to run `npm run login` in their own terminal; a browser window opens,
  they sign in once, and the session is kept in `output/.record-profile` for every later recording.

If a flow needs a second person (a reviewer, a client), ask for that account too, or record that side logged out
(`record.mjs --fresh`).

### 3. Logo and visual rules (ask) / Logo 與視覺規範

The logo as SVG, with the byline the brand uses next to it (e.g. "by SoWork") — draw the lockup into `brand.logo`. Accent colour,
font, and the brand's design rules: if the user points to a design-system document or a repository, read it and follow it
(logo lockup, radii — e.g. buttons 4 px, never pills; cards 8; windows 16 —, shadows, which colours may appear where). Ask
whether the video may use the accent colour more freely than the product UI does (marketing usually may).

### 4. Explore the product / 實際逛一遍產品

Log in (Playwright or `scripts/record.mjs` with a short steps file) and list what is live: every feature a viewer could try
today, with a screenshot each in `reference/screens/` (1920×1080, a `.txt` of the page text next to each). Run
`node scripts/check-leaks.mjs reference/screens --deny "$(paste -sd, .recording-deny)"` and look at every screenshot yourself.
Only live features go in a video.

### 5. Audiences and scripts (ask) / 族群與腳本

Propose **three** audiences (two to four if the product calls for it). If the product is the one in this repository's
`examples/` (onBrand Studio), propose audiences other than the example's (freelancers) so the new videos do not repeat it. For each, write `storyboards/<audience>.md` in `references/storyboard-format.md`:

- a pain (≈12 s, 3 short lines), a bridge that names the product and lights the steps (≈5 s),
- **3–5 steps** = the progress bar (`步驟：A｜B｜C`), each one or two recorded shots of 4–7 s,
- the closing card (13 s): CTA, URL, QR,
- the label for the frame (`標示：產品簡介｜接案行銷人篇`) and a **voice-over line per shot** (`references/narration.md`).

Run `node scripts/check-storyboard.mjs storyboards/<audience>.md --forbid "<prices>,<plan names>" --skip-screens`.
**Show the storyboards and let the user choose which videos to make and change any shot before you record anything.**
If this repository offers other video styles (other skills), offer them here as well.

### 6. Demo data / 示範資料

Create fictional brands and content in the demo account so every recorded screen looks lived-in. No real customers, people
or prices. Follow the product's own rules (e.g. a post must be scheduled before it can be sent for review).

### 7. Record and cut / 錄影與剪輯

Follow `references/recording-guide.md`: write `recordings/<video>.steps.mjs`, list real names and emails in `.recording-deny`
(git-ignored), `node scripts/record.mjs recordings/<video>.steps.mjs` → `output/takes/`. Make a contact sheet of each take (`node scripts/sheet.mjs <take> --every 1`),
choose segments (keep the action, speed up the moves, drop the waits) in `reference/recordings/cuts.json`, then
`node scripts/cut.mjs` → one clip per shot in `reference/recordings/`. Check leaks again on the clips' `.txt` and look at frames.

### 8. Build the scenes / 製作場景

`node scripts/new-video.mjs <audience>` scaffolds the video. One scene file per 15–30 s; each calls `stage(view, shots, first,
last)` from `src/kit/beats.ts`, which draws the fixed frame and runs the subtitles and the progress bar from the storyboard.
Pain and bridge shots use the motion graphics in `src/kit/motion/graphics.tsx` with the product's own words: `floatingCards`
(clients' posts drifting in), `todoRing` (you, ringed by to-dos), `counter` (hours that keep climbing), `logoReveal` (the
bridge), `pills` (the steps over a recording) — or `bigLine` for a plain sentence. Recorded shots use `headline` + `ScreenClip`
(`playClip()`, `enter()`, two `pushIn()`s toward where the click happens); `endBeat` closes with `EndCard` (logo, URL button
clicked, QR, logo). Icons and other small pieces of the product's own go in `src/ui/`.
Read `references/technique.md`. Open the editor (`npx vite`) or render: an animation longer than its shot throws
"animation overran the storyboard" — tighten it. `node scripts/render.mjs <audience>` takes ≈15–20 min with recordings.
Copy the example's `tests/video.mjs` checks (duration, stage colours, QR decodes after 8 Mbps re-encode).

### 9. Voice and final cut / 配音與成品

**(ask)** Let the user choose where the voice comes from (`brand.voice.engine`, or `--engine`):

- `openai` — the most natural reading, follows `brand.voice.instructions` (accent, energy, pace); cents per video; needs
  `OPENAI_API_KEY` in `.env`.
- `edge` — free Microsoft Edge voices, no key (`brand.voice.edge`, e.g. `zh-TW-HsiaoChenNeural`, `zh-TW-YunJheNeural`,
  `en-US-AvaNeural`). Flatter, ignores instructions. It is an unofficial service that may change or stop; tell the user to
  check its terms if the video is commercial.
- `files` — the user records each line: `voice/<audience>/01.m4a`, `02.m4a`… (shot number); the script lists any missing.

Make samples first so the user can hear them: `node scripts/voice.mjs <audience> --sample --engine edge` (and `--engine openai`,
other `--voice`s) → `output/voice/samples/`. Then `node scripts/voice.mjs <audience> --rate 1.2` places each line at its
shot's start and speeds video and voice up together → `output/<audience>-final.mp4`. Listen, or transcribe the lines back,
before you deliver: names and URLs are where synthetic voices stumble.

### 10. Deliver / 交付

The final MP4 and its contact sheet (`node scripts/sheet.mjs output/<audience>-final.mp4 --every 3`). Then the YouTube
package: write `youtube/<audience>.json` (title, opening lines, chapter names, links, tags, thumbnail text and the second to
show — see the top of `scripts/youtube.mjs` and the example's `youtube/freelancer.json`), run
`node scripts/youtube.mjs <audience> --forbid "<prices>,<plan names>"` → `youtube/<audience>.md` (title, description with
chapters timed from the storyboard steps, tags, ready to paste) and a 1280×720 thumbnail under 2 MB. Show the user the
thumbnail and the description. Uploading stays with the user.

## Rules / 規則

- Only real, live screens; never redraw the product UI. No people on screen (AI pictures included — prefer object-only images).
- Never show real customer data, names or emails; mask them while recording, check every clip's text and frames.
- The storyboard is the single source of truth for timing, on-screen text, steps and voice-over.
- Passwords and API keys never go in chat, files or the repository.
- Do not edit `src/kit/`: it is shared, and the tests compare it with the template. If the kit does not work for a product,
  fix the template in this repository.

## Pitfalls we hit / 已知的坑

- Never name a component method `start`, `end`, `draw`, `render`… (Motion Canvas's own): it silently breaks the node.
  `tests/reserved.test.mjs` checks.
- Call `ScreenClip.playClip()` from the scene's own thread, not inside `all()`, or the clip freezes on its first frame.
- `yield* ready(node)` before measuring or playing a node that loads an image or video.
- Every npm package a scene imports must be in `vite.config.ts` → `optimizeDeps.include`, or the second video rendered in a
  session hangs (`tests/deps.test.mjs` checks).
- Playwright's Chromium cannot decode H.264: recordings are VP9 WebM.
