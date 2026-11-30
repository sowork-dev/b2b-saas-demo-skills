# Narration / 口白

Write the voice-over as one conversation, then split it into shots — not one label per shot. It should sound like someone
showing a friend a tool they like.

把口白當成一段話來寫，再切到每一鏡；不要寫成「功能：動作」的條列。聽起來要像在旁邊示範給朋友看。

## Length / 長度

Each line must fit its shot **after** the final speed-up: `seconds ÷ rate`, minus about 0.3 s. Mandarin reads at about
3–4 syllables a second (an English word counts about 2). A 4 s shot at ×1.2 leaves ≈3 s: 9–11 syllables.
`voice.mjs` reports each line's length against its room and speeds up any line that would overrun — rewrite those instead.

## Style / 寫法

- Talk to the viewer ("you"), short clauses, verbs first. 用「你」，短句，動詞開頭。
- Let a sentence run across two shots; end the first part with a comma (the subtitle hides it, the voice keeps going).
- Say what happens on screen as it happens; do not repeat the headline word for word.
- Name the product once, early; say the URL once, at the end, in the form the voice reads well.
- No prices, plan names, or claims the screens do not show.

Example (Freelancer, ×1.2):

> 五個客戶、四個通路，每個品牌，語氣都不一樣，光改稿就改到半夜。交給 onBrand，五個步驟搞定。跟著做一遍，你就會了。
> 先切到今天要做的客戶，語氣和定位，系統都記得。接著，打一句你想發的內容，四個平台的貼文，一次寫好。……

## Voice / 聲音

`brand.voice.name` and `instructions` drive OpenAI TTS (`gpt-4o-mini-tts`): describe accent, energy and pace in words
("Taiwanese Mandarin, upbeat, brisk, not a newsreader") and how to read English names and the URL. Offer the user 2–3
voices as samples first. The free `edge` engine reads plainly and ignores the instructions; listen for the product name and
URL. A user recording (`files`) works the same way: one file per line, trimmed and placed at its shot's start.
Check the result by ear, or transcribe it back, before delivery.
