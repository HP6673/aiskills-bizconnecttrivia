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

## Question bank PDF

`docs/ai-trivia-question-bank.pdf` lists all questions by category, with the correct answers highlighted, fun facts and an answer key. It's handy for reviewing questions or running the quiz out loud.

It's generated from `questions.js`. After you edit questions, rebuild it (needs Node and Playwright):

```bash
node tools/build-question-bank.js
```
