#!/usr/bin/env node
// Builds the static share assets for "Can you beat the bot?":
//   assets/og.png                  1200x630 link preview (WhatsApp, iMessage, LinkedIn, X...)
//   qr/quiz-qr-sign-letter.pdf     print-ready 8.5x11 in "Scan to play" sign
//   qr/quiz-qr-sign-letter.png     the same sign as a 2550x3300 (300 dpi) image
//
// The sign reuses qr/quiz-qr.png, which links to the site root.
// Needs Node and Playwright:  node tools/build-share-assets.js

const fs = require("fs");
const path = require("path");
const { chromium } = require("playwright");

const ROOT = path.resolve(__dirname, "..");
const SITE_LABEL = "hp6673.github.io/aiskills-bizconnecttrivia";

const dataUri = (rel, type) =>
  `data:${type};base64,${fs.readFileSync(path.join(ROOT, rel)).toString("base64")}`;
const FONT = dataUri("assets/plus-jakarta-sans.woff2", "font/woff2");
const LOGO = dataUri("assets/ai-skills-logo.webp", "image/webp");
const QR = dataUri("qr/quiz-qr.png", "image/png");

const TASKS = ["✉️", "📥", "🧾", "📝", "📣"];

const BASE_CSS = `
@font-face { font-family: "Jakarta"; src: url(${FONT}) format("woff2"); font-weight: 200 800; }
:root {
  --navy: #01335d; --navy-500: #175a92; --teal: #94ded9; --teal-strong: #3fbdb2;
  --teal-ink: #1f7f77; --bg: #f6f9fc; --ink: #0b1b2b; --muted: #5a6b7d; --line: #e0e8f0;
  --warm-50: #fff4e0; --warm-ink: #a35a00;
}
* { box-sizing: border-box; margin: 0; }
html, body { width: 100%; height: 100%; }
body {
  position: relative; overflow: hidden; background: var(--bg); color: var(--ink);
  font-family: "Jakarta", "Noto Color Emoji", sans-serif; -webkit-font-smoothing: antialiased;
}
.emoji { font-family: "Noto Color Emoji", "Apple Color Emoji", sans-serif; }
.grid {
  position: absolute; inset: 0;
  background-image:
    linear-gradient(rgba(1, 51, 93, .05) 1px, transparent 1px),
    linear-gradient(90deg, rgba(1, 51, 93, .05) 1px, transparent 1px);
  background-size: var(--cell, 34px) var(--cell, 34px);
  -webkit-mask-image: radial-gradient(ellipse 90% 65% at 50% 0%, #000 10%, transparent 78%);
}
.tri {
  position: absolute; width: var(--s); aspect-ratio: 1 / .87; background: var(--teal);
  clip-path: polygon(0 0, 100% 0, 50% 100%); opacity: var(--o, .5); transform: rotate(var(--r, 0deg));
}
.hl {
  white-space: nowrap; padding: 0 .06em;
  background: linear-gradient(transparent 60%, var(--teal) 60%, var(--teal) 90%, transparent 90%);
}
.eyebrow {
  display: inline-flex; align-items: center; font-weight: 800; text-transform: uppercase; color: var(--navy-500);
}
`;

// ---------- Link preview (1200x630) ----------
const OG_HTML = `<!DOCTYPE html><html><head><meta charset="utf-8"><style>${BASE_CSS}
body { --cell: 40px; }
.wrap { position: absolute; inset: 0; display: grid; grid-template-columns: 1fr 430px; gap: 40px; align-items: center; padding: 0 70px 0 78px; }
.logo { height: 56px; width: auto; display: block; margin-bottom: 30px; }
.eyebrow { gap: 10px; font-size: 19px; letter-spacing: .24em; }
.eyebrow .emoji { font-size: 27px; letter-spacing: 0; }
h1 { margin: 14px 0 18px; font-size: 92px; line-height: 1.02; letter-spacing: -.035em; font-weight: 800; color: var(--navy); }
.sub { font-size: 29px; line-height: 1.35; color: var(--muted); font-weight: 500; max-width: 25ch; }
.row { display: flex; align-items: center; gap: 18px; margin-top: 30px; }
.cta { display: inline-flex; align-items: center; gap: 10px; padding: 15px 30px; border-radius: 999px; background: var(--navy); color: #fff; font-size: 26px; font-weight: 800; }
.url { font-size: 19px; font-weight: 700; color: var(--navy-500); }

.card {
  position: relative; background: #fff; border: 2px solid var(--line); border-radius: 30px; padding: 28px 30px 30px;
  box-shadow: 0 2px 4px rgba(1,51,93,.05), 0 24px 50px -14px rgba(1,51,93,.22); transform: rotate(2.2deg);
}
.task { display: flex; align-items: center; gap: 14px; font-size: 22px; font-weight: 800; color: var(--navy); }
.task .ic { display: grid; place-items: center; width: 54px; height: 54px; border-radius: 16px; background: #e9f8f6; font-size: 30px; }
.task small { display: block; font-size: 14px; letter-spacing: .14em; text-transform: uppercase; color: var(--teal-ink); margin-bottom: 2px; }
.race { margin-top: 24px; display: grid; gap: 16px; }
.lane { display: grid; grid-template-columns: 62px 1fr auto; align-items: center; gap: 12px; }
.who { font-size: 15px; font-weight: 800; letter-spacing: .1em; text-align: center; padding: 6px 0; border-radius: 999px; }
.bar { height: 16px; border-radius: 999px; background: #edf2f7; overflow: hidden; }
.bar i { display: block; height: 100%; border-radius: inherit; }
.t { font-size: 30px; font-weight: 800; font-variant-numeric: tabular-nums; min-width: 92px; text-align: right; }
.you .who { background: var(--warm-50); color: var(--warm-ink); }
.you .bar i { width: 100%; background: linear-gradient(90deg, #f5b83d, #e8932a); }
.you .t { color: var(--warm-ink); }
.ai .who { background: var(--navy); color: #fff; }
.ai .bar i { width: 7%; background: var(--teal-strong); }
.ai .t { color: var(--teal-ink); }
.mult { margin-top: 24px; padding-top: 20px; border-top: 2px dashed var(--line); display: flex; align-items: baseline; justify-content: center; gap: 12px; color: var(--navy); }
.mult b { font-size: 64px; line-height: 1; letter-spacing: -.04em; font-weight: 800; }
.mult b em { font-style: normal; color: var(--teal-strong); }
.mult span { font-size: 22px; font-weight: 700; color: var(--muted); }
.tiles { display: flex; justify-content: center; gap: 12px; margin-top: 30px; transform: rotate(2.2deg); }
.tiles span { display: grid; place-items: center; width: 62px; height: 62px; border-radius: 18px; background: #fff; border: 2px solid var(--line); font-size: 32px; box-shadow: 0 6px 14px -8px rgba(1,51,93,.3); }
</style></head><body>
<div class="grid"></div>
<div class="tri" style="--s:110px;--o:.4;top:-18px;left:-30px;--r:8deg"></div>
<div class="tri" style="--s:38px;--o:.65;top:92px;right:46%"></div>
<div class="tri" style="--s:54px;--o:.45;bottom:40px;left:44%;--r:-12deg"></div>
<div class="tri" style="--s:150px;--o:.3;bottom:-40px;right:-40px;--r:14deg"></div>
<div class="tri" style="--s:30px;--o:.6;top:40px;right:60px"></div>
<div class="wrap">
  <div>
    <img class="logo" src="${LOGO}" alt="">
    <p class="eyebrow"><span class="emoji">🤖</span>Human vs. AI</p>
    <h1>Can you<br><span class="hl">beat the bot</span>?</h1>
    <p class="sub">Race AI on 5 everyday business tasks. See who's faster.</p>
    <div class="row"><span class="cta">Play free <span class="emoji">👉</span></span></div>
  </div>
  <div>
    <div class="card">
      <div class="task"><span class="ic emoji">✉️</span><div><small>Task 1</small>Reply to an upset customer</div></div>
      <div class="race">
        <div class="lane you"><span class="who">YOU</span><span class="bar"><i></i></span><span class="t">1:35</span></div>
        <div class="lane ai"><span class="who">AI</span><span class="bar"><i></i></span><span class="t">2.6s</span></div>
      </div>
      <div class="mult"><b>37<em>×</em></b><span>faster</span></div>
    </div>
    <div class="tiles">${TASKS.map((e) => `<span class="emoji">${e}</span>`).join("")}</div>
  </div>
</div>
</body></html>`;

// ---------- Printable sign (Letter, 816x1056 CSS px) ----------
const SIGN_HTML = `<!DOCTYPE html><html><head><meta charset="utf-8"><style>${BASE_CSS}
@page { size: 8.5in 11in; margin: 0; }
html, body { width: 816px; height: 1056px; }
body { --cell: 22px; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
.page { position: absolute; inset: 0; display: flex; flex-direction: column; align-items: center; text-align: center; padding-top: 58px; }
.logo { width: 250px; height: auto; display: block; }
.eyebrow { gap: 8px; margin-top: 28px; font-size: 16px; letter-spacing: .26em; }
.eyebrow .emoji { font-size: 24px; letter-spacing: 0; }
h1 { margin: 12px 0 12px; font-size: 82px; line-height: 1.0; letter-spacing: -.04em; font-weight: 800; color: var(--navy); }
.sub { font-size: 21px; color: var(--muted); font-weight: 500; }
.qr-card {
  position: relative; margin-top: 30px; width: 384px; padding: 34px 34px 50px; border-radius: 28px;
  background: #fff; border: 1.5px solid var(--line);
  box-shadow: 0 1px 2px rgba(1,51,93,.05), 0 18px 40px -16px rgba(1,51,93,.22);
}
.qr-card img { width: 100%; height: auto; display: block; }
.qr-card .tri { top: -1px; right: 36px; }
.scan {
  position: absolute; left: 50%; bottom: -30px; transform: translateX(-50%); white-space: nowrap;
  display: inline-flex; align-items: center; gap: 10px; padding: 14px 30px; border-radius: 999px;
  background: var(--navy); color: #fff; font-size: 26px; font-weight: 800;
  box-shadow: 0 10px 22px -10px rgba(1,51,93,.6);
}
.url { margin-top: 46px; font-size: 16px; font-weight: 700; color: var(--navy-500); letter-spacing: .01em; }
.steps { display: flex; gap: 10px; margin-top: 18px; }
.steps > span { display: inline-flex; align-items: center; gap: 7px; padding: 7px 14px; border-radius: 999px; background: #fff; border: 1.5px solid var(--line); font-size: 14px; font-weight: 700; color: var(--navy); }
.foot { position: absolute; left: 0; right: 0; bottom: 52px; font-size: 15px; color: var(--muted); }
.foot b { color: var(--navy); font-weight: 800; }
</style></head><body>
<div class="grid"></div>
<div class="tri" style="--s:50px;--o:.55;top:52px;left:0"></div>
<div class="tri" style="--s:28px;--o:.6;top:136px;right:64px"></div>
<div class="tri" style="--s:18px;--o:.55;top:478px;right:40px"></div>
<div class="tri" style="--s:44px;--o:.45;bottom:280px;left:32px"></div>
<div class="tri" style="--s:94px;--o:.35;bottom:-12px;right:-6px"></div>
<div class="page">
  <img class="logo" src="${LOGO}" alt="">
  <p class="eyebrow"><span class="emoji">🤖</span>Human vs. AI</p>
  <h1>Can you<br><span class="hl">beat the bot</span>?</h1>
  <p class="sub">5 everyday business tasks · you vs. AI · who's faster?</p>
  <div class="qr-card">
    <div class="tri" style="--s:36px;--o:1"></div>
    <img src="${QR}" alt="">
    <span class="scan"><span class="emoji">📱</span>Scan to play</span>
  </div>
  <p class="url">${SITE_LABEL}</p>
  <div class="steps">
    <span><span class="emoji">⏱️</span>Do the task</span>
    <span><span class="emoji">🤖</span>Watch AI do it</span>
    <span><span class="emoji">🏅</span>Earn badges</span>
  </div>
  <p class="foot">Brought to you by <b>AI-Skills.work</b> · Practical AI Training for Everyday Work</p>
</div>
</body></html>`;

async function ready(page) {
  await page.evaluate(async () => {
    await document.fonts.ready;
    await Promise.all([...document.images].map((i) => i.decode().catch(() => {})));
  });
}

(async () => {
  const browser = await chromium.launch();
  try {
    // Link preview
    const og = await browser.newPage({ viewport: { width: 1200, height: 630 }, deviceScaleFactor: 1 });
    await og.setContent(OG_HTML);
    await ready(og);
    await og.screenshot({ path: path.join(ROOT, "assets/og.png") });
    console.log("wrote assets/og.png");

    // Sign: 300 dpi PNG and vector PDF
    const sign = await browser.newPage({ viewport: { width: 816, height: 1056 }, deviceScaleFactor: 2550 / 816 });
    await sign.setContent(SIGN_HTML);
    await ready(sign);
    const fit = await sign.evaluate(() => {
      const r = (q) => document.querySelector(q).getBoundingClientRect();
      return { steps: Math.round(r(".steps").bottom), foot: Math.round(r(".foot").top) };
    });
    if (fit.steps > fit.foot - 16) throw new Error(`sign content overlaps the footer: ${JSON.stringify(fit)}`);
    await sign.screenshot({ path: path.join(ROOT, "qr/quiz-qr-sign-letter.png") });
    console.log("wrote qr/quiz-qr-sign-letter.png");
    await sign.emulateMedia({ media: "print" });
    await sign.pdf({
      path: path.join(ROOT, "qr/quiz-qr-sign-letter.pdf"),
      width: "8.5in",
      height: "11in",
      printBackground: true,
      margin: { top: 0, right: 0, bottom: 0, left: 0 },
      pageRanges: "1",
    });
    console.log("wrote qr/quiz-qr-sign-letter.pdf");
  } finally {
    await browser.close();
  }
})().catch((err) => {
  console.error(err);
  process.exit(1);
});
