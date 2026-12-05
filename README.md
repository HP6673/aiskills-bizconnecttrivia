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
