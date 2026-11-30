# For Claude: start here / 給 Claude：從這裡開始

This repository is a library of skills for making B2B SaaS product videos. It is for **Claude on the user's computer** —
the Claude desktop app (Code tab) or Claude Code in a terminal. It does not run in claude.ai chat or a cloud session:
it records the user's live product in a local browser and renders video locally.

When a user shares this repository and asks for a product video (demo, intro, explainer, tutorial, YouTube video):

1. Follow `skills/kinetic-ui-demo/SKILL.md` from step 0. Do not make the video inside this repository: step 0 copies the
   template into a new folder of the user's (e.g. `~/videos/<product>`), and all work happens there.
2. Use `examples/onbrand/kinetic-ui-demo/` as the reference for every file you write — storyboard, recording steps,
   cuts, scenes, voice settings, YouTube package. The finished example video shows the target format.
3. Ask one question at a time, in the user's language. Never ask for passwords or API keys in the chat.

If the user is working on this repository itself (improving a skill, adding an example), the rules are in `README.md`
("Add a skill") and each skill's template must keep passing `npm test`.

這個 repo 是 B2B SaaS 產品影片的 skill 庫，只支援**使用者電腦上的 Claude**（Claude 桌面版的 Code 分頁，或終端機的 Claude Code）。
使用者分享這個 repo 並要做產品影片時，從 `skills/kinetic-ui-demo/SKILL.md` 第 0 步開始照做：把模板複製到使用者自己的資料夾再開始，
所有檔案都照 `examples/onbrand/kinetic-ui-demo/` 的寫法。一次問一題，用使用者的語言，不在對話裡要密碼或金鑰。
