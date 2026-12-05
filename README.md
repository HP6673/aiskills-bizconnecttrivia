# AI Trivia Challenge · AI-Skills.work

A mobile-first, 5-question AI trivia quiz with AI-Skills.work branding.

Every game has the same mix, in random order:

| Category | Per game | Pool |
| --- | --- | --- |
| AI at the Movies (hard) | 1 | 12 |
| AI Brands | 2 | 16 |
| What AI Can Do | 2 | 14 |

Each category rotates like a shuffled deck: on a given device, every question in a category is shown once before any repeat, and nothing repeats in back-to-back games. Answer order is shuffled every time. To change the mix, edit `ROUND_MIX` at the top of `app.js`.

It's a static site with no build step: `index.html`, `styles.css`, `app.js` and `questions.js`, plus `assets/` (logo, favicon, brand font, share image).

## Run locally

```bash
python3 -m http.server 8000
```

Then open http://localhost:8000.

## Edit questions

In `questions.js`, each question has a `cat` (which must match a category in `ROUND_MIX`), and the first item in its `a` array is the correct answer. Add `hard: true` to show the 🔥 Hard badge.

## QR code

The `qr/` folder links to https://hp6673.github.io/aiskills-bizconnecttrivia/:

- `quiz-qr.png`: 1960px PNG with the AI-Skills mark in the center, for screens, slides and social posts.
- `quiz-qr.svg`: plain vector version for printers (scales to any size).
- `quiz-qr-sign-letter.pdf` / `.png`: print-ready 8.5×11 in sign that says "Scan to play".

The code uses high error correction, so the center logo doesn't affect scanning. Print it at least 2 cm (about 1 in) wide. Bigger is better for signs people scan from a distance.

## Promo video (Instagram Reel)

The `promo/` folder has a 20-second Reel inviting Biz Connect attendees to come play. It uses the site's backdrop (grid plus drifting teal triangles) and its animations: a hook, the headline and chips, a sample question answered correctly with confetti, a 5/5 "AI Genius" result, then the QR code to play.

- `bizconnect-trivia-reel.mp4`: 1080×1920 (9:16), 30 fps, H.264 + AAC, with an original synthesized music track (royalty-free, about −14 LUFS).
- `bizconnect-trivia-reel-silent.mp4`: the same video with no audio, for adding a song from Instagram's music library.
- `bizconnect-trivia-reel-cover.jpg`: cover frame. The text sits inside the 3:4 area Instagram shows on the profile grid.

Text stays out of the areas Instagram covers: the top bar, the caption and audio area at the bottom, and the buttons down the right side. Open `promo/reel.html?safe=1` in a browser to see those zones.

To edit: change `promo/reel.html` (every element's timing is its `--t` value in seconds), open it in a browser to watch a looping preview, then rebuild:

```bash
python3 promo/music.py /tmp/music_raw.wav
ffmpeg -y -i /tmp/music_raw.wav -af loudnorm=I=-14:TP=-1.5:LRA=7 -ar 48000 /tmp/music.wav
node promo/render.mjs promo/bizconnect-trivia-reel-silent.mp4
ffmpeg -y -i promo/bizconnect-trivia-reel-silent.mp4 -i /tmp/music.wav -map 0:v -map 1:a -c:v copy -c:a aac -b:a 192k -shortest -movflags +faststart promo/bizconnect-trivia-reel.mp4
```

Rendering needs Node with Playwright (Chromium), ffmpeg, and Python with numpy.
