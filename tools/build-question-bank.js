// Builds docs/ai-trivia-question-bank.pdf from questions.js.
// Usage (needs Playwright + Chromium): node tools/build-question-bank.js
const fs = require("fs");
const os = require("os");
const path = require("path");
const { chromium } = require("playwright");

const ROOT = path.resolve(__dirname, "..");
const OUT = path.join(ROOT, "docs", "ai-trivia-question-bank.pdf");
const URL = "https://hp6673.github.io/aiskills-bizconnecttrivia/";

global.window = {};
require(path.join(ROOT, "questions.js"));
const QUESTIONS = window.QUESTIONS;

// Same order and mix as the game (ROUND_MIX in app.js).
const SECTIONS = [
  { cat: "AI Brands", perGame: 2, icon: "🏷️", blurb: "Who makes what: the assistants, chatbots and AI tools people hear about every day." },
  { cat: "What AI Can Do", perGame: 2, icon: "⚡", blurb: "Everyday AI capabilities, and a few limits and risks worth knowing about." },
  { cat: "AI at the Movies", perGame: 1, icon: "🎬", blurb: "The hard one. Each game includes one of these as its toughest question." }
];

const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const file = (p) => "file://" + path.join(ROOT, p);
const LETTERS = ["A", "B", "C", "D"];

// Fixed answer order for the printout: the correct answer's letter follows a balanced
// pattern (A-D appear equally, no long runs) and the wrong answers are mixed per question.
const BALANCED = [2, 0, 3, 1, 1, 3, 0, 2, 3, 1, 2, 0];
function mulberry32(a) {
  return () => {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
function fixedOrder(q, n) {
  const rand = mulberry32(q.id * 7919);
  const wrong = [1, 2, 3];
  for (let i = 2; i > 0; i--) { const j = Math.floor(rand() * (i + 1)); [wrong[i], wrong[j]] = [wrong[j], wrong[i]]; }
  const order = wrong.slice();
  order.splice(BALANCED[(n - 1) % BALANCED.length], 0, 0);   // 0 = the correct answer
  return order;
}

const check = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>';

let n = 0;
const answerKey = [];
const sectionsHtml = SECTIONS.map((s) => {
  const qs = QUESTIONS.filter((q) => q.cat === s.cat);
  const cards = qs.map((q) => {
    n++;
    const order = fixedOrder(q, n);
    const correctLetter = LETTERS[order.indexOf(0)];
    answerKey.push({ n, letter: correctLetter, text: q.a[0] });
    const opts = order.map((ai, i) => `
      <div class="opt ${ai === 0 ? "ok" : ""}">
        <span class="k">${ai === 0 ? check : LETTERS[i]}</span><span>${esc(q.a[ai])}</span>
      </div>`).join("");
    return `
      <article class="q">
        <div class="qhead">
          <span class="num">Q${n}</span>
          ${q.hard ? '<span class="hard">🔥 Hard</span>' : ""}
          <span class="ans">Answer: <b>${correctLetter}</b></span>
        </div>
        <h3>${esc(q.q)}</h3>
        <div class="opts">${opts}</div>
        <p class="fact"><b>💡 Fun fact:</b> ${esc(q.fact)}</p>
      </article>`;
  }).join("");
  return `
    <section class="sec">
      <header class="sechead">
        <span class="secicon">${s.icon}</span>
        <div><h2>${esc(s.cat)}</h2><p>${esc(s.blurb)}</p></div>
        <span class="seccount">${qs.length} questions · ${s.perGame} per game</span>
      </header>
      ${cards}
    </section>`;
}).join("");

const keyRows = answerKey.map((a) => `<li><b>Q${a.n}</b> ${a.letter} · ${esc(a.text)}</li>`).join("");
const today = new Date().toLocaleDateString("en-US", { month: "long", year: "numeric" });
const mixRows = SECTIONS.map((s) => `<tr><td>${s.icon} ${esc(s.cat)}${s.cat === "AI at the Movies" ? " <em>(hard)</em>" : ""}</td><td>${s.perGame}</td><td>${QUESTIONS.filter((q) => q.cat === s.cat).length}</td></tr>`).join("");

const html = `<!DOCTYPE html><html><head><meta charset="UTF-8"><style>
@font-face { font-family: "Plus Jakarta Sans"; src: url("${file("assets/plus-jakarta-sans.woff2")}") format("woff2"); font-weight: 200 800; }
@page { size: Letter; margin: 0.5in 0.6in 0.7in; }
* { box-sizing: border-box; }
html { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
body { margin: 0; font-family: "Plus Jakarta Sans", system-ui, sans-serif; color: #0b1b2b; font-size: 10.5pt; line-height: 1.4; }
.cover { position: relative; overflow: hidden; border-radius: 22px; background: #f6f9fc; border: 1px solid #e0e8f0; padding: 30px 32px 28px; margin-bottom: 22px; }
.cover::after { content: ""; position: absolute; top: -1px; right: 40px; width: 46px; aspect-ratio: 1/.87; background: #94ded9; clip-path: polygon(0 0,100% 0,50% 100%); }
.cover .logo { width: 190px; margin-bottom: 18px; }
.eyebrow { font-size: 9pt; font-weight: 800; letter-spacing: .22em; text-transform: uppercase; color: #175a92; margin: 0; }
.cover h1 { font-size: 30pt; line-height: 1.05; letter-spacing: -.03em; color: #01335d; margin: 6px 0 8px; }
.hl { background: linear-gradient(transparent 60%, #94ded9 60%, #94ded9 90%, transparent 90%); }
.cover .lede { color: #5a6b7d; margin: 0 0 16px; max-width: 60ch; }
.coverrow { display: flex; gap: 22px; align-items: flex-start; }
table.mix { border-collapse: collapse; flex: 1; background: #fff; border-radius: 14px; overflow: hidden; border: 1px solid #e0e8f0; }
.mix th, .mix td { text-align: left; padding: 8px 12px; border-bottom: 1px solid #e0e8f0; font-size: 10pt; }
.mix th { background: #01335d; color: #fff; font-size: 8.5pt; letter-spacing: .08em; text-transform: uppercase; }
.mix td:nth-child(n+2), .mix th:nth-child(n+2) { text-align: center; width: 80px; }
.mix tr:last-child td { border-bottom: 0; font-weight: 800; color: #01335d; }
.mix em { color: #a35a00; font-style: normal; font-weight: 700; }
.qrbox { width: 150px; text-align: center; font-size: 8pt; color: #5a6b7d; }
.qrbox img { width: 130px; height: 130px; display: block; margin: 0 auto 4px; border-radius: 10px; background: #fff; border: 1px solid #e0e8f0; padding: 6px; }
.qrbox b { color: #01335d; font-size: 9pt; display: block; }
.howto { margin: 14px 0 0; font-size: 9pt; color: #5a6b7d; }
.sec { margin-top: 6px; }
.sec + .sec { break-before: page; }
.sechead { display: flex; align-items: center; gap: 12px; background: #01335d; color: #fff; border-radius: 16px; padding: 14px 18px; margin-bottom: 12px; position: relative; overflow: hidden; break-after: avoid; }
.sechead::after { content: ""; position: absolute; top: -1px; right: 26px; width: 30px; aspect-ratio: 1/.87; background: #94ded9; clip-path: polygon(0 0,100% 0,50% 100%); }
.secicon { font-size: 22pt; }
.sechead h2 { margin: 0; font-size: 16pt; letter-spacing: -.01em; }
.sechead p { margin: 2px 0 0; font-size: 9pt; color: rgba(255,255,255,.8); }
.seccount { margin-left: auto; margin-right: 52px; font-size: 8.5pt; font-weight: 800; color: #94ded9; white-space: nowrap; }
.q { border: 1px solid #e0e8f0; border-radius: 14px; padding: 10px 14px 9px; margin-bottom: 8px; break-inside: avoid; }
.qhead { display: flex; align-items: center; gap: 8px; margin-bottom: 4px; }
.num { font-size: 8.5pt; font-weight: 800; color: #01335d; background: #e9f8f6; border-radius: 999px; padding: 2px 9px; }
.hard { font-size: 8pt; font-weight: 800; color: #a35a00; background: #fff4e0; border-radius: 999px; padding: 2px 8px; text-transform: uppercase; letter-spacing: .05em; }
.ans { margin-left: auto; font-size: 8.5pt; color: #5a6b7d; }
.ans b { color: #01335d; }
.q h3 { margin: 1px 0 7px; font-size: 12pt; line-height: 1.3; color: #01335d; letter-spacing: -.01em; }
.opts { display: grid; grid-template-columns: 1fr 1fr; gap: 5px; }
.opt { display: flex; align-items: center; gap: 8px; border: 1.5px solid #e0e8f0; border-radius: 10px; padding: 4px 9px; font-size: 9.5pt; font-weight: 600; }
.opt .k { flex: none; width: 20px; height: 20px; border-radius: 6px; display: grid; place-items: center; background: #f6f9fc; border: 1px solid #e0e8f0; font-size: 8pt; font-weight: 800; color: #01335d; }
.opt .k svg { width: 12px; height: 12px; }
.opt.ok { border-color: #3fbdb2; background: #e9f8f6; font-weight: 800; color: #01335d; }
.opt.ok .k { background: #3fbdb2; color: #fff; border-color: transparent; }
.fact { margin: 6px 0 0; font-size: 9pt; line-height: 1.35; color: #5a6b7d; }
.fact b { color: #0d6b64; }
.key { break-before: page; }
.key ol { list-style: none; padding: 0; margin: 0; columns: 2; column-gap: 22px; font-size: 9.5pt; }
.key li { break-inside: avoid; padding: 5px 0; border-bottom: 1px solid #e0e8f0; }
.key li b { color: #01335d; display: inline-block; width: 34px; }
.cta { margin-top: 22px; border-radius: 16px; background: #01335d; color: #fff; padding: 16px 20px; display: flex; justify-content: space-between; align-items: center; gap: 16px; break-inside: avoid; }
.cta p { margin: 0; font-size: 10pt; color: rgba(255,255,255,.85); }
.cta b { color: #94ded9; }
</style></head><body>
  <div class="cover">
    <img class="logo" src="${file("assets/ai-skills-logo.webp")}" alt="AI-Skills">
    <p class="eyebrow">🤖 AI Trivia Challenge</p>
    <h1>Question <span class="hl">bank</span></h1>
    <p class="lede">All ${QUESTIONS.length} questions in the quiz, with answers and the fun fact players see after each one. Correct answers are highlighted, and the answer order here is fixed so you can also run the quiz out loud.</p>
    <div class="coverrow">
      <table class="mix">
        <tr><th>Category</th><th>Per game</th><th>In bank</th></tr>
        ${mixRows}
        <tr><td>Total</td><td>${SECTIONS.reduce((a, s) => a + s.perGame, 0)}</td><td>${QUESTIONS.length}</td></tr>
      </table>
      <div class="qrbox"><img src="${file("qr/quiz-qr.png")}" alt=""><b>Scan to play</b>hp6673.github.io/<br>aiskills-bizconnecttrivia</div>
    </div>
    <p class="howto">In the online game, each category rotates like a shuffled deck: players see every question in a category before any repeat, and answers are reshuffled every game. Updated ${esc(today)}.</p>
  </div>
  ${sectionsHtml}
  <section class="key">
    <header class="sechead"><span class="secicon">✅</span><div><h2>Answer key</h2><p>Quick reference for hosts.</p></div></header>
    <ol>${keyRows}</ol>
    <div class="cta"><p><b>AI-Skills.work</b> · Practical AI training for everyday work</p><p>Free guides &amp; webinars: <b>webinar.ai-skills.work</b></p></div>
  </section>
</body></html>`;

(async () => {
  const tmp = path.join(os.tmpdir(), `question-bank-${process.pid}.html`);
  fs.writeFileSync(tmp, html);
  const browser = await chromium.launch();
  const page = await browser.newPage();
  await page.goto("file://" + tmp, { waitUntil: "networkidle" });
  await page.evaluate(() => document.fonts.ready);
  await page.pdf({
    path: OUT,
    format: "Letter",
    printBackground: true,
    preferCSSPageSize: true,
    displayHeaderFooter: true,
    headerTemplate: "<span></span>",
    footerTemplate: `<div style="width:100%;font-size:8px;color:#5a6b7d;padding:0 0.6in;display:flex;justify-content:space-between;font-family:sans-serif">
      <span>AI-Skills.work · AI Trivia Challenge · Question bank</span>
      <span>Page <span class="pageNumber"></span> of <span class="totalPages"></span></span></div>`
  });
  await browser.close();
  fs.unlinkSync(tmp);
  console.log(`Wrote ${path.relative(ROOT, OUT)} (${QUESTIONS.length} questions)`);
})();
