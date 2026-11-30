# Technique / 視覺與節奏

## The frame / 固定版面

Every frame is the same chrome (`src/kit/layout/Chrome.tsx`, set up by `stage()`): light-grey surround, the logo lockup
top-left (`brand.logo`, with its byline), the storyboard's 標示 top-right, a bordered stage in the middle, a step chip in
the stage corner during feature shots, and the progress bar along the bottom. Content is laid out in a 1920×1080 space and
scaled into the stage, so write scenes as if the stage were the whole screen.

## Shots / 鏡頭

- **Pain (3 shots).** Motion graphics, no product (`src/kit/motion/graphics.tsx`): floating cards, a ring of to-dos around
  "you", a counter that keeps climbing. One short line each. No people — use brand avatars (initials), channel icons, numbers.
- **Bridge.** Logo grows in with accent shapes, the tagline types under it, the progress bar's steps light one by one.
- **Feature shots.** A headline across the top, the recording in a white card (`ScreenClip`), the subtitle at the bottom.
  Push in twice per shot toward where the action happens (`pushIn(u, v, zoom)`, u/v 0..1 in the recording), back out
  (`reset`) to show the result. 0.5 s moves. A brand-colour stage marks an overview or a payoff shot.
- **End.** Logo, CTA and URL button (clicked by a cursor), then the QR code next to the URL for ≈6 s, then the logo.

## Pace / 節奏

Shots of 4–7 s, a new push-in or result every 2–3 s. Cut waiting out of recordings. After rendering, speed the whole
video up (×1.2 by default, `voice.mjs --rate`): the cursor, push-ins, subtitles and voice stay in sync because they all
come from one timeline. Every animation must end inside its shot; `shotClock` throws if it overruns.

## Brand rules / 品牌規範

One accent colour; everything else black, white, greys. Follow the brand's own design rules where they exist (radii,
shadows, logo lockup). Text at least 28 px at 1920×1080 before scaling, lines at least 2 px — both survive YouTube compression.
