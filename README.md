# AI Trivia Challenge · AI-Skills.work

A mobile-first, 5-question AI trivia quiz with AI-Skills.work branding. Each game draws 5 questions at random from a pool of 30 about AI brands and what AI can do (in `questions.js`), shuffles the answers, and prefers questions this device hasn't seen yet.

It's a static site with no build step: `index.html`, `styles.css`, `app.js` and `questions.js`, plus `assets/` (logo, favicon, brand font, share image).

## Run locally

```bash
python3 -m http.server 8000
```

Then open http://localhost:8000.

## Edit questions

In `questions.js`, the first item in each question's `a` array is the correct answer. The order is shuffled when the game runs.
