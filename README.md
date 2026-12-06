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

## "Can you beat the bot?" demos (`/1/`)

A second, separate experience lives in `1/` and is served at https://hp6673.github.io/aiskills-bizconnecttrivia/1/. It's 5 mini games showing everyday business tasks AI can automate. In each one you do the task yourself against a clock, tap the AI button, watch a 2-3 second "AI is on it" spinner, and then see the AI's result:

| Task | You do | AI shows |
| --- | --- | --- |
| The Upset Customer | Type a reply to an email about a broken order | A full reply draft |
| Inbox Overload | Label 6 messages Urgent / Lead / Support / Junk | The inbox sorted, ranked and scored against your picks |
| Paperwork Pileup | Copy 4 fields from an invoice | All fields plus extras, with your answers checked |
| Meeting Mayhem | List the to-dos from a team chat | A recap, owners and due dates, and which to-dos you caught |
| Post It, Now! | Write an Instagram caption | A caption with swappable opening lines |

Each task ends with a You vs. AI scoreboard and a badge. After all 5, a report card estimates how much time these tasks take in a typical week at your pace.

The AI results are pre-written, so nothing is sent anywhere and it works offline. To change the wording, scenarios or AI answers, edit `1/demos.js`. The page logic is in `1/app.js` and the styles in `1/styles.css`. It uses the shared files in `assets/` through `../assets/`. To move it to the site root later, move the 4 files up a level and change `../assets/` to `assets/` in `index.html`, `styles.css` and `app.js`.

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
