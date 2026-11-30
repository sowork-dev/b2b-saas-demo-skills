# For Claude: start here / 給 Claude：從這裡開始

This repository is a library of skills for making B2B SaaS product videos. It is for **Claude on the user's computer** —
the Claude desktop app (Code tab) or Claude Code in a terminal. It does not run in claude.ai chat or a cloud session:
it records the user's live product in a local browser and renders video locally.

When a user shares this repository and asks for a product video (demo, intro, explainer, tutorial, YouTube video):

0. **Check where you run first:** `echo "$CLAUDE_CODE_REMOTE"`. If it prints `true`, or you have no shell, you are not on the
   user's computer: do not try to reach the product, install anything or ask for the user's computer. Follow "First: where are
   you running?" in `skills/kinetic-ui-demo/SKILL.md` — one short message with the way to start locally, and an offer to draft
   the scripts here.
1. Follow `skills/kinetic-ui-demo/SKILL.md` from step 0. Do not make the video inside this repository: step 0 copies the
   template into a new folder of the user's (e.g. `~/videos/<product>`), and all work happens there.
2. Use `examples/onbrand/kinetic-ui-demo/` as the reference for every file you write — storyboard, recording steps,
   cuts, scenes, voice settings, YouTube package. The finished example video shows the target format.
3. Ask one question at a time, in the user's language. Never ask for passwords or API keys in the chat.

If the user is working on this repository itself (improving a skill, adding an example), the rules are in `README.md`
("Add a skill") and each skill's template must keep passing `npm test`.

這個 repo 是 B2B SaaS 產品影片的 skill 庫，只支援**使用者電腦上的 Claude**（Claude 桌面版的 Code 分頁，或終端機的 Claude Code）。
先執行 `echo "$CLAUDE_CODE_REMOTE"`：若是 `true` 或沒有 shell，代表不在使用者電腦上，不要嘗試連產品、安裝或要求使用者電腦權限，
照 SKILL.md「先確認在哪裡執行」用一則短訊息說明如何在本機開始，並提議先在這裡寫腳本草稿。
在使用者電腦上時，從 `skills/kinetic-ui-demo/SKILL.md` 第 0 步開始照做：把模板複製到使用者自己的資料夾再開始，
所有檔案都照 `examples/onbrand/kinetic-ui-demo/` 的寫法。一次問一題，用使用者的語言，不在對話裡要密碼或金鑰。
