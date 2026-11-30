# Example: onBrand Studio / 範例：onBrand Studio

A worked example of the `kinetic-ui-demo` skill for [onBrand Studio](https://onbrand.sowork.ai) by SoWork: the
**Freelancer** product intro (85 s storyboard, ≈71 s final at ×1.2), made by following `skills/kinetic-ui-demo/SKILL.md`.
All brands and data on screen are fictional; the product, logo, screenshots and recordings are © SoWork (`NOTICE.md`).

| What | Where |
|---|---|
| Storyboard (label, steps, shots, voice-over) | `storyboards/freelancer.md`, recording script `storyboards/freelancer-vo.md` |
| Brand, voice, site settings | `brand.config.ts` |
| Screenshots of every screen used | `reference/screens/` (`INDEX.md`) |
| Recording steps → takes → clips | `recordings/*.steps.mjs` → `scripts/record.mjs` → `reference/recordings/cuts.json` → `scripts/cut.mjs` |
| Scenes | `src/videos/freelancer/scenes/` (shared kit in `src/kit/`, including the motion graphics; onBrand's channel icons in `src/ui/icons.ts`) |
| YouTube package (title, description with chapters, tags, thumbnail) | `youtube/freelancer.json` → `scripts/youtube.mjs` → `youtube/freelancer.md`, `youtube/freelancer-thumbnail.png` |

```bash
npm install
node scripts/render.mjs freelancer                      # ≈15–20 min → output/freelancer.mp4 (85 s, silent)
node --test tests/video-freelancer.test.mjs             # duration, stage colours per shot, QR after 8 Mbps re-encode
node scripts/voice.mjs freelancer --rate 1.2            # OpenAI TTS (shimmer) + ×1.2 → output/freelancer-final.mp4
node scripts/sheet.mjs output/freelancer-final.mp4 --every 3   # contact sheet to check the video at a glance
node scripts/youtube.mjs freelancer                     # → youtube/freelancer.md + thumbnail
```

`storyboards/agency.md` and `storyboards/inhouse.md` are earlier drafts in the first format (no steps or voice-over yet);
rewrite them like `freelancer.md` before making those videos.
