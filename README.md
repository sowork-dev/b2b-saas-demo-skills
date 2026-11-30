# B2B SaaS Demo Skills

Claude Code skills for making **B2B SaaS product videos**. Each skill is one video style, with a template and a full worked
example. Give Claude a product and a demo account; it explores the product, proposes a script per customer segment,
records the real screens, and renders the video with subtitles and a voice-over.

給 Claude Code 用的 **B2B SaaS 產品影片** skill 庫。每個 skill 是一種影片風格，附模板與完整範例。
給 Claude 產品與示範帳號，它會實際逛一遍產品、替每個客群寫腳本、錄下正式站畫面，輸出有字幕與配音的影片。

## Skills

| Skill | Style | Example |
|---|---|---|
| [`kinetic-ui-demo`](skills/kinetic-ui-demo/SKILL.md) | 70–90 s product intro per audience: real screen recordings in a fixed branded frame, a 3–5-step progress bar, subtitles, conversational voice-over. 每個族群一支 70–90 秒產品簡介：正式站錄影、固定版面、步驟進度條、字幕、口語配音。 | [onBrand Studio — Freelancer](examples/onbrand/kinetic-ui-demo/) · video: _coming soon_ |

## Runs on your computer only / 只支援電腦版

Use it with **Claude on your own computer**: the Claude desktop app (Code tab) or Claude Code in a terminal. It does not run in
claude.ai chat or in a cloud session, because it records your live product in a local browser (a window may open for you
to sign in) and renders the video on your machine.

請在**自己電腦上的 Claude** 使用：Claude 桌面版的 Code 分頁，或終端機的 Claude Code。claude.ai 網頁對話與雲端工作階段都不支援，
因為要在本機瀏覽器錄下你的產品（可能會跳出視窗請你登入），並在本機輸出影片。

In a cloud session or claude.ai chat, Claude tells you so straight away and can draft the scripts for three audiences there;
paste the drafts into Claude on your computer to continue. 在雲端或網頁對話裡，Claude 會直接說明，並可以先寫好三個族群的腳本草稿，
之後貼到電腦上的 Claude 接著做。

| | |
|---|---|
| **Software / 軟體** | Node.js 20+, ffmpeg, ≈1 GB of disk. Claude installs Playwright's Chromium in the first step. Node.js 20 以上、ffmpeg、約 1 GB 空間。 |
| **Product / 產品** | A demo account on your own live product with nothing real in it — Claude creates fictional demo data there. 你自己產品正式站上的示範帳號（裡面不要有真實資料）。 |
| **Voice / 配音** | Your choice: OpenAI (most natural, cents per video, needs an API key), free Microsoft Edge voices (no key), or record the lines yourself. 三選一：OpenAI（最自然，一支幾毛錢，要金鑰）、免費的 Edge 語音（不用金鑰）、或自己錄。 |
| **Time / 時間** | Half a day for the first video, mostly unattended: exploring, recording, a 15–20 min render per video. You answer a few questions and approve the scripts. 第一支約半天，大多不用顧：逛產品、錄影、每支算圖 15–20 分鐘；你只要回答幾個問題、確認腳本。 |
| **Cost / 費用** | Your Claude plan; the voice-over is free with Edge voices or your own recordings. Claude 方案；配音用 Edge 或自己錄就免費。 |

## Start / 開始

Open the Claude desktop app → **Code** tab → make sure it runs **locally** (not in a cloud environment) → pick a folder such as
`Videos` — or run `claude` in a terminal — and paste:
打開 Claude 桌面版 → **Code** 分頁 → 確認在**本機**執行（不是雲端環境）→ 選一個資料夾（例如 `Videos`），或在終端機執行 `claude`，然後貼上：

> Make a product intro video of my SaaS with https://github.com/SoWork-dev/b2b-saas-demo-skills
>
> 用 https://github.com/SoWork-dev/b2b-saas-demo-skills 幫我的 SaaS 做產品介紹影片

Claude reads [`CLAUDE.md`](CLAUDE.md), sets up a project folder of yours, and asks one question at a time. Passwords and API
keys go in a `.env` file in that folder, never in the chat. Or install the skill once:

```
/plugin marketplace add SoWork-dev/b2b-saas-demo-skills
/plugin install b2b-saas-demo-skills@b2b-saas-demo-skills
```

and ask "幫我的產品做一支產品介紹影片" or "make demo videos of our app for each customer segment".

## How a session goes / 互動流程

1. **Brand and product** — name, product, website, one-line promise, language. 品牌、產品、網站、一句話賣點、語言。
2. **Access** — a demo account on your live product. Claude fills in your login form with the credentials in `.env`; for
   Google sign-in or two-factor you run `npm run login` and sign in once in a browser window.
   示範帳號：密碼放 `.env`，Claude 自動填登入表單；Google 登入或兩步驟驗證就執行 `npm run login`，在跳出的視窗登入一次。
3. **Logo and visual rules** — logo SVG with its byline, accent colour, your design-system docs if you have them.
   Logo、品牌色、設計規範。
4. **Claude explores the product** and lists what is live, with screenshots. 實際逛一遍產品。
5. **Audiences and scripts** — three segments, each with a pain, 3–5 steps and a voice-over line per shot. You choose which
   videos to make and edit any shot. 提出三個族群與腳本，你挑要做哪幾支、改哪幾鏡。
6. **Demo data, recording, cutting, scenes, voice** — then the MP4 and a YouTube package: title, description with chapters,
   tags and a thumbnail. 建立示範資料、錄影、剪輯、做場景、配音，交付 MP4 與 YouTube 素材（標題、含章節的說明、標籤、縮圖）。

## Repository / 結構

```
skills/<skill>/SKILL.md          what Claude follows / Claude 照著做的流程
skills/<skill>/references/       storyboard format, recording guide, technique, narration
skills/<skill>/template/         a product-free Motion Canvas project with tests / 不含產品資訊的模板與測試
examples/<product>/<skill>/      a full worked example / 完整範例
```

## Add a skill / 新增一個 skill

1. `skills/<name>/SKILL.md` with `name` and a `description` that says when to use it; `references/` and `template/` beside it.
2. The template must contain no product names (`tests/neutral.test.mjs`) and pass `npm test` in `template/`.
3. A worked example in `examples/<product>/<name>/`, made by following SKILL.md only.
4. A row in the table above, and the skill in `.claude-plugin/` descriptions.

## License / 授權

Code: MIT. The onBrand Studio name, logo, screenshots and recordings in `examples/onbrand/` are © SoWork, for demonstration
only (see its `NOTICE.md`). All brands and data shown in the example are fictional.
