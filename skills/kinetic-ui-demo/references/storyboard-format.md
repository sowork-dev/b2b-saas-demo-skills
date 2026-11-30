# Storyboard format / 分鏡表格式

One Markdown file per video, `storyboards/<video>.md`. Two header lines above the table, then the table. Anything else is
free text (title, notes). The first table with a numeric `#` column is the storyboard; scenes read it at render time, so
changing a cell changes the video.

```markdown
# Freelancer: one person, a whole marketing team

標示：產品簡介｜接案行銷人篇
步驟：品牌大腦｜寫文案｜配圖｜排程｜客戶審核

| # | 段落 | 秒數 | 底色 | 畫面文字 | 動作 | 參考截圖 | 旁白／字幕 |
|---|---|---|---|---|---|---|---|
| 1 | 痛點 | 4 | 白 | 5 個客戶，4 個通路 | 貼文卡從四周浮入，「5 個客戶」品牌色 | — | 五個客戶、四個通路， |
| 4 | 轉場 | 5 | 白 | 給接案行銷人的 5 個步驟 | Logo 放大，進度條五步依序亮一下 | — | 交給 onBrand，五個步驟搞定。 |
| 8 | 功能2 | 6 | 白 | 一句話，四個通路一起寫 | 錄影：建立 → 寫貼文，打字，推近輸入框 | task-output.png | 接著，打一句你想發的內容， |
| 15 | 收尾 | 13 | 白 | 多接案子，不用多請人。→ 免費開始 onbrand.sowork.ai QR | EndCard | — | 多接案子，不用多請人。到 onbrand.sowork.ai，免費開始！ |
```

## Header lines / 表頭

| Line | Meaning |
|---|---|
| `標示：…` / `Label: …` | Shown top-right of every frame: what this video is and who it is for. |
| `步驟：A｜B｜C` / `Steps: A｜B｜C` | The progress bar, 3–5 steps. Shot segment `功能N` lights step N; earlier steps are ticked; the end ticks all. |

## Columns / 欄位

| Column | Values |
|---|---|
| `#` | Shot number, 1, 2, 3… |
| 段落 / segment | `痛點` / `pain`, `轉場` / `bridge`, `功能1`…`功能N` / `feature1`…, `收尾` / `end` |
| 秒數 / seconds | Shot length before any final speed-up (decimals allowed) |
| 底色 / background | `白` / `white`, `黑` / `black`, `品牌` / `accent` — the stage colour |
| 畫面文字 / on-screen text | The headline the viewer reads (feature shots: across the top) |
| 動作 / action | What moves. `「…」品牌色` puts that phrase in the accent colour; `錄影：…` names a recorded shot; `AI 過場：a／b／c` an AI interlude |
| 參考截圖 / screenshot | File in `reference/screens/` the shot is based on, or `—` |
| 旁白／字幕 / voice-over | One line, spoken and shown as the subtitle. A trailing comma means the sentence continues into the next shot |

## Rules checked by `scripts/check-storyboard.mjs`

- Total 80–90 s (before the final speed-up; ×1.2 gives ≈70–75 s).
- Order: pain → bridge → feature1…featureN (non-decreasing) → end; all four present. Pain 10–14 s, end 11–15 s.
- The end segment shows the URL from `brand.config.ts`. No `--forbid` strings in on-screen text.
- Referenced screenshots exist (unless `--skip-screens`). No feature number beyond the 步驟 list.
