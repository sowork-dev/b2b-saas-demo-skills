# onBrand 參考截圖 / Reference screenshots

拍攝日期 2026-11-29，正式站 `https://onbrand.sowork.ai`。1920×1080、DPR 2（實際檔案 3840×2160）。
每張截圖旁的 `*.txt` 是同一畫面的 DOM 文字（`document.body.innerText`），供外洩檢查用。

Captured 2026-11-29 on production. Each `*.png` has a `*.txt` with the page's visible DOM text for the leak check.

## 示範資料 / Demo data

- 三個虛構品牌：山嵐咖啡、青禾選物、拾光旅宿。定位十張卡全部填寫。
- 山嵐咖啡：冬日綜合四通路貼文、AI 配圖、下週 7 篇排程（1 篇待審、1 篇退回、5 篇已核准）、虛構的 Meta 廣告匯出檔（成效頁）。
- 拾光旅宿：內容總監排出的 12/7 那週企劃（5 篇）。
- 青禾選物：手捏陶馬克杯四通路貼文。

## 遮蔽 / Masking

截圖前用 CSS 隱藏，不改帳號資料（遮蔽清單放在不進 repo 的 `.recording-deny`）：帳號選單、通知、頁尾、工作區名稱、送審人名稱、品牌選單裡其他工作區與非示範品牌。
定位書提案的「競爭者」以下段落含真實店家名稱，一併隱藏。

Hidden with CSS before capture (account data unchanged): account menu, notifications, footer, workspace name, submitter names, non-demo brands in the brand picker, and the competitor section of the positioning book.

## 外洩檢查 / Leak check

```
node scripts/check-leaks.mjs reference/screens --deny "$(paste -sd, .recording-deny)"   # 示範帳號 email、真實姓名、其他客戶品牌，一行一個
✓ 15 file(s) clean
```

## 逐張確認 / Per-screenshot review

「Claude」欄是 Claude 看過整張圖的結果；「使用者」欄請公開 repo 前親自打勾。

| 檔案 | 畫面 | 分鏡表使用 | Claude | 使用者 |
|---|---|---|---|---|
| `home.png` | 山嵐咖啡本週企劃＋內容總監對話框 | 三支 #4、agency #15 | ✓ | [ ] |
| `brand-switch.png` | 品牌切換選單，只剩三個示範品牌 | freelancer #6、agency #14 | ✓ | [ ] |
| `positioning.png` | 定位十張卡總覽（已填 10/10） | freelancer #7、agency #6、inhouse #6 | ✓ | [ ] |
| `positioning-card.png` | 單張卡片編輯＋品牌策略師對話 | （元件參考） | ✓ | [ ] |
| `positioning-book.png` | 品牌定位書提案（摘要～受眾與洞察） | agency #7、inhouse #7 | ✓ | [ ] |
| `task-output.png` | 一個指令產出 FB／IG／LINE／Threads 四則貼文 | freelancer #11、#12、inhouse #14 | ✓ | [ ] |
| `post-editor.png` | FB 貼文預覽＋AI 配圖＋主筆面板 | （元件參考） | ✓ | [ ] |
| `image-gen.png` | AI 生成圖片面板 | freelancer #15 | ✓ | [ ] |
| `review.png` | 待審核：等我審核的一篇 | agency #10–12 | ✓ | [ ] |
| `review-progress.png` | 全部進度：待審／退回（附意見）／可以發布 | agency #10–12 | ✓ | [ ] |
| `calendar.png` | 下週行事曆，七天排滿 | freelancer #17–18、inhouse #15 | ✓ | [ ] |
| `schedule-list.png` | 全部排程清單（接下來 90 天） | （元件參考） | ✓ | [ ] |
| `weekly-plan.png` | 拾光旅宿 12/7 那週，內容總監排的 5 篇 | inhouse #11–12 | ✓ | [ ] |
| `performance.png` | 成效總覽：重點數字＋走勢（虛構匯入資料） | agency #18、inhouse #17 | ✓ | [ ] |
| `channels.png` | 通路與工具設定（FB／IG／Threads／LINE） | （元件參考） | ✓ | [ ] |

## 注意 / Notes

- `performance.png` 的「花費 $27,359」是虛構匯入檔的廣告花費，不是方案價格；影片重畫成效圖時不放這個數字。
- LINE、Threads 貼文在行事曆上顯示為 Facebook 圖示，這是正式站把「other」類型貼文排程時的顯示方式。重畫時照分鏡表用各自的通路圖示。
