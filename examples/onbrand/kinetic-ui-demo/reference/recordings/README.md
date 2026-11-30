# onBrand 操作錄影 / Screen recordings

正式站 `https://onbrand.sowork.ai` 的真實操作，用示範工作區錄製（2026-11-30），每段剪成剛好一鏡的長度。
錄影時以 CSS 遮掉帳號選單、通知、頁尾、工作區名稱與非示範品牌；游標是注入頁面、跟著真實滑鼠移動的指標。
每段 `*.webm` 旁的 `*.txt` 是錄影過程中每 0.3 秒取樣的頁面文字聯集，供外洩檢查用。原始長錄影不進 repo。

重做方式：`recordings/freelancer.steps.mjs`（第 5–13 鏡，登入錄製）與 `recordings/freelancer-client.steps.mjs`（第 14 鏡，未登入）用 `scripts/record.mjs` 錄成 `output/takes/`，再用 `scripts/cut.mjs` 照 `cuts.json` 剪成這裡的檔案。重錄會在正式站上寫入資料（貼文、配圖、排程、審核連結）。

Real interactions on the production site, recorded with the demo workspace and trimmed to one storyboard shot each.
VP9 WebM (Playwright's Chromium has no H.264 decoder), 2560×1440, 30 fps, no audio. © SoWork, see ../../NOTICE.md.

| 檔案 | 分鏡 | 內容 |
|---|---|---|
| `05-home.webm` | freelancer #5 | 山嵐咖啡本週企劃 |
| `06-switch.webm` | freelancer #6 | 品牌選單切到青禾選物 |
| `07-positioning.webm` | freelancer #7 | 青禾選物定位卡，打開「品牌個性與語氣」 |
| `08-write.webm` | freelancer #8 | 建立 → 寫貼文，打字送出（加速） |
| `09-results.webm` | freelancer #9 | 四通路結果出現（剪掉約 45 秒等待） |
| `10-image.webm` | freelancer #10 | AI 生成圖片（剪掉約 16 秒等待） |
| `11-schedule.webm` | freelancer #11 | 排進週四 10:00，確認排程 |
| `12-week.webm` | freelancer #12 | 青禾選物一週七天排滿 |
| `13-sendreview.webm` | freelancer #13 | 送交客戶審核：填標題、建立連結 |
| `14-client.webm` | freelancer #14 | 客戶免登入打開連結（沒登入的瀏覽器），填名字後核准一篇 |

外洩檢查：`node scripts/check-leaks.mjs reference/recordings --deny "$(paste -sd, .recording-deny)"` → ✓ 10 file(s) clean；另逐格檢查左下角帳號頭像位置，沒有出現。
