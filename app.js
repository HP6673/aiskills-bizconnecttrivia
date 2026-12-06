(() => {
  "use strict";

  const DEMOS = window.DEMOS;
  const N = DEMOS.length;
  const LOGO = "assets/ai-skills-logo.webp";
  const SITE = "https://ai-skills.work/";
  const WEBINAR = "https://webinar.ai-skills.work/";
  const STORE_KEY = "aisk_bot_v1";
  const AI_MIN_MS = 2200;   // the "AI is working" spinner runs for 2.2 to 3 seconds
  const AI_MAX_MS = 3000;
  const WEEKS_PER_YEAR = 48;

  const app = document.getElementById("app");

  const icon = {
    arrow: '<svg class="i-arrow" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14M13 6l6 6-6 6"/></svg>',
    back: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M15 18l-6-6 6-6"/></svg>',
    check: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>',
    x: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round"><path d="M6.5 6.5l11 11M17.5 6.5l-11 11"/></svg>',
    clock: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="13" r="8"/><path d="M12 9v4l2.5 2M9.5 2.5h5"/></svg>',
    lock: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><rect x="5" y="10.5" width="14" height="10" rx="2.5"/><path d="M8.5 10.5V7.5a3.5 3.5 0 0 1 7 0v3"/></svg>',
    sparkle: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2.5l1.9 5.6 5.6 1.9-5.6 1.9L12 17.5l-1.9-5.6L4.5 10l5.6-1.9z"/><path d="M19 15l.8 2.2 2.2.8-2.2.8L19 21l-.8-2.2-2.2-.8 2.2-.8z" opacity=".7"/></svg>',
    replay: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M3.5 12a8.5 8.5 0 1 0 2.6-6.1"/><path d="M3.5 4v4.5H8"/></svg>',
    share: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M12 15V3.5M7.5 8L12 3.5 16.5 8"/><path d="M5 12.5V19a1.5 1.5 0 0 0 1.5 1.5h11A1.5 1.5 0 0 0 19 19v-6.5"/></svg>',
    play: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><rect x="2.5" y="5" width="19" height="14" rx="3"/><path d="M10 9.5v5l4.5-2.5z" fill="currentColor"/></svg>'
  };

  /* ---------- helpers ---------- */
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const countWords = (s) => (String(s).trim().match(/\S+/g) || []).length;
  const plural = (n, word) => `${n} ${word}${n === 1 ? "" : "s"}`;
  const fmtClock = (ms) => { const s = Math.floor(ms / 1000); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`; };
  const fmtAI = (ms) => `${(ms / 1000).toFixed(1)}s`;
  const money = (n) => `$${n.toFixed(2)}`;
  const restartAnim = (el, cls) => { el.classList.remove(cls); void el.offsetWidth; el.classList.add(cls); };
  const prefersReducedMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const vibrate = (p) => { try { navigator.vibrate && navigator.vibrate(p); } catch { /* unsupported */ } };
  const smooth = () => (prefersReducedMotion() ? "auto" : "smooth");
  const val = (id) => { const el = document.getElementById(id); return el ? el.value.trim() : ""; };

  const store = {
    load() {
      try {
        const v = JSON.parse(localStorage.getItem(STORE_KEY));
        if (v && typeof v === "object" && v.done && typeof v.done === "object") return v;
      } catch { /* bad JSON or private mode */ }
      return { done: {} };
    },
    save(v) { try { localStorage.setItem(STORE_KEY, JSON.stringify(v)); } catch { /* private mode */ } }
  };
  let progress = store.load();
  const doneCount = () => DEMOS.filter((d) => progress.done[d.id]).length;

  /* ---------- view lifecycle ----------
     Every render bumps `view`; timers created with later()/every() die with their view,
     so leaving a task mid-spinner never paints into the next screen. */
  let view = 0;
  let timers = [];
  let skippers = [];
  let cur = null;   // the task being played

  function later(fn, ms) {
    const v = view;
    timers.push(setTimeout(() => { if (v === view) fn(); }, ms));
  }
  function every(fn, ms) {
    const v = view;
    const t = setInterval(() => { if (v === view) fn(); else clearInterval(t); }, ms);
    timers.push(t);
    return t;
  }
  const wait = (ms) => new Promise((resolve) => later(resolve, ms));

  function render(html) {
    view++;
    timers.forEach((t) => { clearTimeout(t); clearInterval(t); });
    timers = [];
    skippers = [];
    cur = null;
    app.innerHTML = html;
    window.scrollTo(0, 0);
  }

  // Types text into an element over `ms`, like a streaming AI reply. Tap the AI card to finish.
  function typewrite(el, text, ms) {
    return new Promise((resolve) => {
      if (!el) { resolve(); return; }
      if (prefersReducedMotion()) { el.textContent = text; resolve(); return; }
      const v = view;
      let finished = false;
      const finish = () => {
        if (finished) return;
        finished = true;
        el.textContent = text;
        el.classList.remove("typing");
        resolve();
      };
      el.textContent = "";
      el.classList.add("typing");
      const t0 = performance.now();
      const step = (t) => {
        if (finished) return;
        if (v !== view) { finished = true; resolve(); return; }
        const p = Math.min(1, (t - t0) / ms);
        el.textContent = text.slice(0, Math.round(text.length * p));
        if (p < 1) requestAnimationFrame(step); else finish();
      };
      requestAnimationFrame(step);
      skippers.push(finish);
    });
  }
  const skipTyping = () => skippers.splice(0).forEach((f) => f());

  /* ---------- shared bits ---------- */
  const turnLabel = (text, forId) =>
    `<${forId ? `label for="${forId}"` : "p"} class="turn"><span class="who you">You</span>${esc(text)}</${forId ? "label" : "p"}>`;

  const textArea = (id, placeholder, rows = 6) => `
    <div class="field">
      <textarea id="${id}" class="input" rows="${rows}" placeholder="${esc(placeholder)}" autocomplete="off" spellcheck="true"></textarea>
      <span class="count" id="${id}-count" aria-hidden="true">0 words</span>
    </div>`;

  function bindTextArea(id, minWords) {
    const ta = document.getElementById(id);
    const count = document.getElementById(`${id}-count`);
    ta.addEventListener("input", () => {
      const n = countWords(ta.value);
      count.textContent = plural(n, "word");
      setReady(n >= minWords);
    });
  }

  function setReady(ok) {
    if (!cur || cur.phase !== "you" || cur.ready === ok) return;
    cur.ready = ok;
    const btn = app.querySelector(".btn-ai");
    btn.disabled = !ok;
    btn.innerHTML = ok ? `${icon.sparkle}<span>${esc(cur.d.cta)}</span>` : `${icon.lock}<span>${esc(cur.d.locked)}</span>`;
    if (ok) { restartAnim(btn, "unlock"); vibrate(12); }
  }

  /* ---------- the five tasks ----------
     body():    the scenario and the player's inputs
     mount():   wire up inputs (call setReady when the player has done enough)
     collect(): read the player's answer when they hand off to AI
     result():  the AI's answer (HTML); animate() brings it in and resolves when done
     youSub()/aiSub(): the small print under each side of the VS card
     score():   optional "how did you compare" line */

  const MONTHS = ["jan", "feb", "mar", "apr", "may", "jun", "jul", "aug", "sep", "oct", "nov", "dec"];
  const invoiceTotals = (v) => {
    const sub = v.lines.reduce((s, l) => s + l.qty * l.price, 0);
    const tax = Math.round(sub * v.taxRate * 100) / 100;
    return { sub, tax, total: Math.round((sub + tax) * 100) / 100 };
  };
  // Lenient answer checks for the invoice fields, built from the invoice itself.
  function invoiceChecks(v) {
    const [m, day] = v.date.split("/").map(Number);
    const vendor = v.vendor.toLowerCase().replace(/\s+/g, "");
    const digits = v.number.replace(/\D/g, "");
    const { total } = invoiceTotals(v);
    const dateRx = [
      new RegExp(`\\b0?${m}\\s*[/.-]\\s*0?${day}\\b`),
      new RegExp(`\\b0?${day}\\s*[/.-]\\s*0?${m}\\b`),
      new RegExp(`\\b\\d{4}-0?${m}-0?${day}\\b`)
    ];
    return {
      vendor: (s) => s.toLowerCase().replace(/\s+/g, "").includes(vendor),
      number: (s) => digits.length > 0 && s.replace(/\D/g, "").includes(digits),
      date: (s) => {
        const t = s.toLowerCase();
        return dateRx.some((rx) => rx.test(t)) || (t.includes(MONTHS[m - 1]) && new RegExp(`\\b0?${day}(st|nd|rd|th)?\\b`).test(t));
      },
      total: (s) => { const n = parseFloat(s.replace(/[^0-9.]/g, "")); return Math.abs(n - total) < 0.006; }
    };
  }

  const youMark = (ok, wrongText) =>
    `<span class="mine ${ok ? "ok" : "no"}">${ok ? icon.check : icon.x}${ok ? "You too" : esc(wrongText)}</span>`;

  const TASKS = {
    email: {
      body(d) {
        const e = d.email;
        return `
          <article class="mail card">
            <div class="mail-top">
              <span class="avatar" style="--h:12">${esc(e.initials)}</span>
              <div class="mail-from"><b>${esc(e.from)}</b><span>to me · ${esc(e.time)}</span></div>
              <span class="new-dot">New</span>
            </div>
            <h2 class="mail-subject">${esc(e.subject)}</h2>
            <div class="mail-body">${e.body.map((p) => `<p>${esc(p)}</p>`).join("")}</div>
          </article>
          ${turnLabel("Write your reply", "reply")}
          ${textArea("reply", "Hi Dana, …", 7)}`;
      },
      mount() { bindTextArea("reply", 3); },
      collect() { return { words: countWords(val("reply")) }; },
      result(d) {
        return `
          <div class="mail mail-ai">
            <div class="mail-top">
              <span class="avatar ai">${icon.sparkle}</span>
              <div class="mail-from"><b>Draft reply</b><span>to ${esc(d.email.from)}</span></div>
            </div>
            <h3 class="mail-subject">${esc(d.ai.subject)}</h3>
            <div class="type" data-type></div>
          </div>`;
      },
      animate(d, card) { return typewrite(card.querySelector("[data-type]"), d.ai.text, 2200); },
      insights: (d) => d.ai.insights,
      youSub: (d, s) => plural(s.mine.words, "word"),
      aiSub: (d) => plural(countWords(d.ai.text), "word")
    },

    triage: {
      body(d) {
        return `
          ${turnLabel("Tap a label for each message")}
          <ol class="inbox">
            ${d.messages.map((m, i) => `
              <li class="msg card" data-msg="${i}" style="--i:${i}">
                <div class="msg-top">
                  <span class="avatar sm" style="--h:${m.hue}">${esc(m.initials)}</span>
                  <b class="msg-from">${esc(m.from)}</b>
                  <span class="msg-time">${esc(m.time)}</span>
                </div>
                <p class="msg-subj">${esc(m.subject)}</p>
                <p class="msg-prev">${esc(m.preview)}</p>
                <div class="sort" role="group" aria-label="Label for the message from ${esc(m.from)}">
                  ${d.labels.map((l) => `
                    <button class="sort-btn" data-action="sort" data-i="${i}" data-l="${l.id}" aria-pressed="false">
                      <span aria-hidden="true">${l.emoji}</span>${esc(l.name)}
                    </button>`).join("")}
                </div>
              </li>`).join("")}
          </ol>
          <p class="sorted-count" id="sorted">0 of ${d.messages.length} sorted</p>`;
      },
      mount(d) { cur.picks = d.messages.map(() => null); },
      pick(i, label, btn) {
        if (!cur || cur.phase !== "you") return;
        cur.picks[i] = label;
        const card = app.querySelector(`[data-msg="${i}"]`);
        card.querySelectorAll(".sort-btn").forEach((b) => b.setAttribute("aria-pressed", String(b === btn)));
        card.classList.add("sorted");
        restartAnim(btn, "boing");
        vibrate(8);
        const n = cur.picks.filter(Boolean).length;
        document.getElementById("sorted").textContent = `${n} of ${cur.picks.length} sorted`;
        setReady(n === cur.picks.length);
      },
      collect() { return { picks: cur.picks.slice() }; },
      score(d, mine) {
        const got = d.messages.filter((m, i) => mine.picks[i] === m.label).length;
        return { got, of: d.messages.length, text: `You matched the AI on ${got} of ${d.messages.length}` };
      },
      result(d, s) {
        const ranked = d.messages.map((m, i) => ({ ...m, i })).sort((a, b) => a.rank - b.rank);
        const label = (id) => d.labels.find((l) => l.id === id);
        return `
          <p class="ai-lead">Sorted and ranked. Here’s what to do first:</p>
          <ol class="ranked">
            ${ranked.map((m, k) => {
              const l = label(m.label);
              const mine = s.skipped ? null : s.mine.picks[m.i];
              return `
                <li class="rk" style="--i:${k}">
                  <span class="rk-n">${k + 1}</span>
                  <div class="rk-body">
                    <span class="rk-from">${esc(m.from)}</span>
                    <b>${esc(m.subject)}</b>
                    <p class="rk-why">${esc(m.why)}</p>
                    <div class="rk-tags">
                      <span class="tag tag-${l.id}">${l.emoji} ${esc(l.name)}</span>
                      ${mine ? youMark(mine === m.label, `You: ${label(mine).name}`) : ""}
                    </div>
                  </div>
                </li>`;
            }).join("")}
          </ol>`;
      },
      animate(d) { return wait(prefersReducedMotion() ? 0 : d.messages.length * 110 + 350); },
      insights: (d) => d.insights,
      youSub: (d, s) => `${s.score.got}/${s.score.of} matched`,
      aiSub: (d) => `${d.messages.length} sorted + ranked`
    },

    invoice: {
      body(d) {
        const v = d.invoice;
        const { sub, tax, total } = invoiceTotals(v);
        return `
          <figure class="invoice" aria-label="Supplier invoice">
            <div class="inv-head">
              <div class="inv-brand">
                <span class="inv-logo" aria-hidden="true">🌿</span>
                <div><b>${esc(v.vendor)}</b><span>${esc(v.vendorSub)}</span></div>
              </div>
              <div class="inv-meta"><b>Invoice</b><span>No. ${esc(v.number)}</span><span>Date: ${esc(v.date)}</span></div>
            </div>
            <p class="inv-addr">${esc(v.address)}</p>
            <p class="inv-bill"><span>Bill to</span>${esc(v.billTo)}</p>
            <table class="inv-lines">
              <thead><tr><th>Item</th><th>Qty</th><th>Price</th><th>Amount</th></tr></thead>
              <tbody>
                ${v.lines.map((l) => `<tr><td>${esc(l.item)}</td><td>${l.qty}</td><td>${l.price.toFixed(2)}</td><td>${(l.qty * l.price).toFixed(2)}</td></tr>`).join("")}
              </tbody>
            </table>
            <div class="inv-totals">
              <span>Subtotal</span><span>${sub.toFixed(2)}</span>
              <span>Tax (${Math.round(v.taxRate * 100)}%)</span><span>${tax.toFixed(2)}</span>
              <b>Total due</b><b>${money(total)}</b>
            </div>
            <p class="inv-terms">Terms: ${esc(v.terms)} · Thank you for your business!</p>
            <span class="stamp" aria-hidden="true">Received</span>
          </figure>
          ${turnLabel("Type it into your books")}
          <div class="ledger card">
            ${d.fields.map((f) => `
              <label class="lf">
                <span>${esc(f.label)}</span>
                <input class="input" id="f-${f.id}" placeholder="${esc(f.placeholder)}" ${f.inputmode ? `inputmode="${f.inputmode}"` : ""} autocomplete="off" autocapitalize="off" spellcheck="false" enterkeyhint="next">
              </label>`).join("")}
          </div>`;
      },
      mount(d) {
        const inputs = d.fields.map((f) => document.getElementById(`f-${f.id}`));
        inputs.forEach((el, i) => {
          el.addEventListener("input", () => setReady(inputs.every((x) => x.value.trim())));
          el.addEventListener("keydown", (e) => {
            if (e.key !== "Enter") return;
            e.preventDefault();
            if (inputs[i + 1]) inputs[i + 1].focus();
            else if (cur.ready) handToAI(false);
          });
        });
      },
      collect(d) { return Object.fromEntries(d.fields.map((f) => [f.id, val(`f-${f.id}`)])); },
      score(d, mine) {
        const checks = invoiceChecks(d.invoice);
        const got = d.fields.filter((f) => checks[f.id](mine[f.id])).length;
        return { got, of: d.fields.length, text: `You got ${got} of ${d.fields.length} fields right` };
      },
      result(d, s) {
        const checks = invoiceChecks(d.invoice);
        const row = (r, k) => {
          let mine = "";
          if (r.check && !s.skipped) {
            const v = s.mine[r.check];
            mine = youMark(checks[r.check](v), `You: ${v || "blank"}`);
          }
          return `
            <div class="rec ${r.check ? "" : "extra"}" style="--i:${k}">
              <dt>${esc(r.label)}</dt>
              <dd><span class="rec-val" data-val="${esc(r.value)}"></span>${mine}</dd>
            </div>`;
        };
        const main = d.ai.record.filter((r) => r.check);
        const extra = d.ai.record.filter((r) => !r.check);
        return `
          <p class="ai-lead">Read the invoice and filled in your books:</p>
          <dl class="record">
            ${main.map(row).join("")}
            <div class="extra-head">${icon.sparkle} Bonus details AI pulled out</div>
            ${extra.map((r, k) => row(r, k + main.length)).join("")}
          </dl>`;
      },
      async animate(d, card) {
        for (const el of card.querySelectorAll("[data-val]")) await typewrite(el, el.dataset.val, 170);
      },
      insights: (d) => d.ai.insights,
      youSub: (d, s) => `${s.score.got}/${s.score.of} correct`,
      aiSub: (d) => `${d.ai.record.length} fields filled`
    },

    meeting: {
      body(d) {
        return `
          <article class="call card">
            <div class="call-head">
              <span class="rec-live">● REC</span>
              <b>${esc(d.call.title)}</b>
              <span>${esc(d.call.length)}</span>
            </div>
            <ol class="chat">
              ${d.transcript.map((t) => `
                <li class="bubble" style="--h:${t.hue}">
                  <span class="avatar xs" style="--h:${t.hue}">${esc(t.who[0])}</span>
                  <div><b>${esc(t.who)}</b><p>${esc(t.text)}</p></div>
                </li>`).join("")}
            </ol>
          </article>
          ${turnLabel("List the to-dos: who, what, when", "notes")}
          ${textArea("notes", "Devon: order the banner by Fri\n…", 5)}`;
      },
      mount() { bindTextArea("notes", 3); },
      collect() { const text = val("notes"); return { text, words: countWords(text) }; },
      caught(d, text) {
        const t = ` ${text.toLowerCase()} `;
        return d.ai.actions.map((a) => a.keys.some((k) => new RegExp(`\\b${k}`).test(t)));
      },
      score(d, mine) {
        const got = this.caught(d, mine.text).filter(Boolean).length;
        return { got, of: d.ai.actions.length, text: `You caught ${got} of ${d.ai.actions.length} to-dos` };
      },
      result(d, s) {
        const caught = s.skipped ? [] : this.caught(d, s.mine.text);
        const hue = (who) => (d.transcript.find((t) => t.who === who) || { hue: 200 }).hue;
        return `
          <p class="ai-lead">Meeting recap</p>
          <p class="summary type" data-type></p>
          <ul class="todo">
            ${d.ai.actions.map((a, k) => `
              <li style="--i:${k}">
                <span class="avatar sm" style="--h:${hue(a.who)}">${esc(a.who[0])}</span>
                <div class="todo-body">
                  <b>${esc(a.what)}</b>
                  <span>${esc(a.who)}${caught[k] ? ` · <em class="caught">${icon.check}You caught it</em>` : ""}</span>
                </div>
                <span class="when">${esc(a.when)}</span>
              </li>`).join("")}
          </ul>
          <p class="risk">${esc(d.ai.risk)}</p>`;
      },
      async animate(d, card) {
        await typewrite(card.querySelector("[data-type]"), d.ai.summary, 1100);
        card.querySelector(".todo").classList.add("show");
        card.querySelector(".risk").classList.add("show");
        await wait(prefersReducedMotion() ? 0 : d.ai.actions.length * 110 + 400);
      },
      insights: (d) => d.ai.insights,
      youSub: (d, s) => `${s.score.got}/${s.score.of} to-dos`,
      aiSub: (d) => `${d.ai.actions.length} to-dos + recap`
    },

    social: {
      body(d) {
        return `
          <article class="brief card">
            <p class="brief-title">📋 The brief</p>
            <ul class="brief-list">${d.brief.map(([e, t]) => `<li><span aria-hidden="true">${e}</span>${esc(t)}</li>`).join("")}</ul>
          </article>
          ${turnLabel("Write your caption", "caption")}
          <div class="post card">
            ${this.postTop(d)}
            <div class="post-img" aria-hidden="true"><span>🎁</span><b>Holiday Open House</b><small>Sat · 10–4 · 20% off</small></div>
            <div class="post-field">${textArea("caption", "Write a caption…", 5)}</div>
          </div>`;
      },
      postTop: (d) => `
        <div class="post-top">
          <span class="avatar sm ring" style="--h:190">${esc(d.handle.slice(0, 2).toUpperCase())}</span>
          <b>${esc(d.handle)}</b><span class="post-more" aria-hidden="true">•••</span>
        </div>`,
      mount() { bindTextArea("caption", 3); },
      collect() { return { words: countWords(val("caption")) }; },
      result(d) {
        return `
          <div class="post post-ai">
            ${this.postTop(d)}
            <div class="post-actions" aria-hidden="true">♡ 💬 ↗</div>
            <p class="caption"><b>${esc(d.handle)}</b> <span class="hook" id="hook">${esc(d.ai.hooks[0])}</span>\n\n<span data-type></span></p>
          </div>
          <div class="hooks">
            <p>Tap to try a different opening line</p>
            <div class="hook-chips">
              ${d.ai.hooks.map((h, i) => `<button class="chip-btn ${i === 0 ? "on" : ""}" data-action="hook" data-i="${i}" aria-pressed="${i === 0}">${esc(h)}</button>`).join("")}
            </div>
          </div>`;
      },
      animate(d, card) { return typewrite(card.querySelector("[data-type]"), d.ai.body, 1900); },
      hook(i, btn) {
        if (!cur || cur.d.id !== "social") return;
        const el = document.getElementById("hook");
        el.textContent = cur.d.ai.hooks[i];
        restartAnim(el, "swap");
        app.querySelectorAll(".chip-btn").forEach((b) => {
          b.classList.toggle("on", b === btn);
          b.setAttribute("aria-pressed", String(b === btn));
        });
        vibrate(8);
      },
      insights: (d) => d.ai.insights,
      youSub: (d, s) => plural(s.mine.words, "word"),
      aiSub: (d) => `caption + ${d.ai.insights.length} extras`
    }
  };

  /* ---------- hub ---------- */
  const resultLine = (r) => (r.skipped ? `Skipped · AI did it in ${fmtAI(r.aiMs)}` : `You ${fmtClock(r.youMs)} · AI ${fmtAI(r.aiMs)}`);

  function renderHub() {
    const done = doneCount();
    const next = DEMOS.find((d) => !progress.done[d.id]);
    render(`
      <section class="screen hub">
        <div class="hero">
          <img class="logo-lg tap" src="${LOGO}" alt="AI-Skills" width="250" height="55">
          <p class="eyebrow"><span class="bot" aria-hidden="true">🤖</span>Human vs. AI</p>
          <h1>Can you <span class="hl">beat the bot</span>?</h1>
          <p class="lede">${N} everyday business tasks. Do each one yourself against the clock, then watch AI do it in seconds.</p>
        </div>

        <div class="hub-progress">
          <div class="hp-row"><span>Badges</span><b>${done} of ${N}</b></div>
          <div class="hp-bar" role="progressbar" aria-label="Tasks done" aria-valuemin="0" aria-valuemax="${N}" aria-valuenow="${done}"><i style="width:${(done / N) * 100}%"></i></div>
          <div class="hp-badges">
            ${DEMOS.map((d) => `<span class="mini-badge tap ${progress.done[d.id] ? "on" : ""}" title="${esc(d.badge.name)}">${d.badge.emoji}</span>`).join("")}
          </div>
        </div>

        <ol class="tasks">
          ${DEMOS.map((d, i) => {
            const r = progress.done[d.id];
            return `
              <li style="--i:${i}">
                <a class="task ${r ? "done" : ""}" href="#${d.id}">
                  <span class="task-icon" aria-hidden="true">${d.emoji}</span>
                  <span class="task-body">
                    <span class="task-kicker">Task ${i + 1}${r ? " · Done" : ""}</span>
                    <b class="task-title">${esc(d.title)}</b>
                    <span class="task-blurb">${esc(r ? resultLine(r) : d.blurb)}</span>
                  </span>
                  <span class="task-go" aria-hidden="true">${r ? icon.check : icon.arrow}</span>
                </a>
              </li>`;
          }).join("")}
        </ol>

        <a class="btn btn-primary btn-lg btn-block" href="#${next ? next.id : "report"}">
          ${next ? (done ? `Next: ${esc(next.title)}` : "Start the challenge") : "See your report card"} ${icon.arrow}
        </a>
        <button class="btn btn-ghost btn-block hub-share" data-action="share">${icon.share} Challenge a friend</button>
        ${done && next ? `<a class="linkbtn" href="#report">See my results so far</a>` : ""}
        ${done && !next ? `<button class="linkbtn" data-action="reset">Start over</button>` : ""}

        ${footer()}
      </section>`);
  }

  const footer = () => `
    <footer class="foot">
      <span>Brought to you by</span>
      <div class="foot-links">
        <a class="btn btn-ghost btn-sm" href="${SITE}" target="_blank" rel="noopener">AI-Skills.work ${icon.arrow}</a>
        <a class="btn btn-ghost btn-sm" href="${WEBINAR}" target="_blank" rel="noopener">${icon.play} Free webinars</a>
      </div>
    </footer>`;

  /* ---------- a task ---------- */
  function renderDemo(d) {
    const idx = DEMOS.indexOf(d);
    const T = TASKS[d.id];
    render(`
      <section class="screen demo" data-demo="${d.id}">
        <header class="topbar">
          <a class="back" href="#">${icon.back}<span>All tasks</span></a>
          <div class="pill clock" id="clock" role="timer" aria-label="Your time">${icon.clock}<b>0:00</b></div>
        </header>
        <div class="progress" style="--n:${N}" aria-hidden="true">
          ${DEMOS.map((x, i) => `<span class="seg ${i === idx ? "current" : progress.done[x.id] ? "ok" : ""}"></span>`).join("")}
        </div>
        <div class="demo-head">
          <span class="demo-icon" aria-hidden="true">${d.emoji}</span>
          <div>
            <p class="kicker">Task ${idx + 1} of ${N}</p>
            <h1 class="demo-title" tabindex="-1">${esc(d.title)}</h1>
          </div>
        </div>
        <p class="mission"><span>Your mission</span>${esc(d.mission)}</p>
        ${T.body(d)}
        <div class="go" id="go">
          <button class="btn btn-primary btn-block btn-ai" data-action="ai" disabled>${icon.lock}<span>${esc(d.locked)}</span></button>
          <button class="linkbtn" data-action="skip">Skip, just show me the AI</button>
        </div>
        <div class="ai-zone" id="ai" aria-live="polite"></div>
      </section>`);
    cur = { d, T, idx, t0: Date.now(), phase: "you", ready: false };
    if (T.mount) T.mount(d);
    app.querySelector(".demo-title").focus({ preventScroll: true });
    every(() => {
      if (cur && cur.phase === "you") document.querySelector("#clock b").textContent = fmtClock(Date.now() - cur.t0);
    }, 250);
  }

  function handToAI(skipped) {
    if (!cur || cur.phase !== "you" || (!skipped && !cur.ready)) return;
    const { d, T } = cur;
    cur.phase = "thinking";
    cur.youMs = Date.now() - cur.t0;
    cur.skipped = skipped;
    cur.mine = T.collect(d);
    cur.score = !skipped && T.score ? T.score(d, cur.mine) : null;
    cur.aiMs = AI_MIN_MS + Math.random() * (AI_MAX_MS - AI_MIN_MS);

    if (document.activeElement && document.activeElement.blur) document.activeElement.blur();
    app.querySelectorAll(".demo textarea, .demo input").forEach((el) => { el.readOnly = true; });
    app.querySelectorAll(".sort-btn").forEach((el) => { el.disabled = true; });
    const clock = document.getElementById("clock");
    clock.classList.add("stopped");
    clock.querySelector("b").textContent = skipped ? "Skipped" : fmtClock(cur.youMs);
    document.getElementById("go").remove();

    const zone = document.getElementById("ai");
    zone.classList.add("busy");   // reserve room so the spinner and result can scroll into view
    zone.innerHTML = `
      <div class="thinking" role="status">
        <div class="spinner" aria-hidden="true"><span></span></div>
        <div class="think-body">
          <p class="think-title">AI is on it<span class="dots" aria-hidden="true"><i>.</i><i>.</i><i>.</i></span></p>
          <ul class="steps">${d.steps.map((s) => `<li class="step">${icon.check}<span>${esc(s)}</span></li>`).join("")}</ul>
        </div>
        <span class="think-time">0.0s</span>
        <div class="think-bar" style="--ms:${Math.round(cur.aiMs)}ms" aria-hidden="true"><i></i></div>
      </div>`;
    requestAnimationFrame(() => zone.firstElementChild.scrollIntoView({ behavior: smooth(), block: "center" }));

    const steps = zone.querySelectorAll(".step");
    steps.forEach((s, i) => later(() => {
      s.classList.add("on");
      if (i > 0) steps[i - 1].classList.add("done");
    }, (i * cur.aiMs) / steps.length));
    const timeEl = zone.querySelector(".think-time");
    const t0 = performance.now();
    const tick = every(() => { timeEl.textContent = fmtAI(Math.min(cur.aiMs, performance.now() - t0)); }, 70);
    later(() => { clearInterval(tick); showResult(); }, cur.aiMs);
  }

  function showResult() {
    const s = cur;
    const { d, T } = s;
    s.phase = "done";
    const firstTime = !progress.done[d.id];
    progress.done[d.id] = {
      youMs: s.youMs,
      aiMs: Math.round(s.aiMs),
      skipped: s.skipped,
      score: s.score ? [s.score.got, s.score.of] : null
    };
    store.save(progress);

    const nextDemo = DEMOS.slice(s.idx + 1).concat(DEMOS.slice(0, s.idx)).find((x) => !progress.done[x.id]);
    const zone = document.getElementById("ai");
    zone.innerHTML = `
      <article class="ai-card" aria-label="AI result">
        <header class="ai-head">
          <span class="who ai">${icon.sparkle} AI</span>
          <span class="ai-done">Done in <b>${fmtAI(s.aiMs)}</b></span>
        </header>
        ${T.result(d, s)}
      </article>
      <div class="after" id="after" hidden>
        <div class="insight-card">
          <p class="insight-title">🧠 What the AI noticed</p>
          <ul class="insights">${T.insights(d).map((t, i) => `<li style="--i:${i}">${esc(t)}</li>`).join("")}</ul>
        </div>
        ${vsCard(d, s)}
        <div class="earned">
          <span class="earned-badge" aria-hidden="true">${d.badge.emoji}</span>
          <div class="earned-text"><small>${firstTime ? "Badge unlocked" : "Badge earned"}</small><b>${esc(d.badge.name)}</b></div>
          <button class="earned-share" data-action="share">${icon.share}<span>Share</span></button>
        </div>
        <p class="tip"><b>Try this at work:</b> ${esc(d.tools)}.</p>
        <div class="next-row">
          <a class="btn btn-teal btn-block" href="#${nextDemo ? nextDemo.id : "report"}">
            ${nextDemo ? `Next: ${esc(nextDemo.title)}` : "See your report card"} ${icon.arrow}
          </a>
          <a class="btn btn-ghost btn-block" href="#">All tasks</a>
        </div>
      </div>`;

    const card = zone.querySelector(".ai-card");
    // Scroll to the zone, not the card: the card is mid pop-in animation, so its box is offset.
    requestAnimationFrame(() => window.scrollTo({ top: window.scrollY + zone.getBoundingClientRect().top - 14, behavior: smooth() }));
    const r = card.getBoundingClientRect();
    confetti.burst(r.left + r.width * 0.2, Math.max(40, r.top + 20), 18, 6);
    vibrate(18);

    Promise.resolve(T.animate ? T.animate(d, card) : null).then(() => {
      if (cur !== s) return;
      const after = document.getElementById("after");
      after.hidden = false;
      if (s.score && s.score.got === s.score.of) later(() => confetti.celebrate(1), 200);
      if (doneCount() === N && firstTime) later(() => confetti.celebrate(2), 300);
    });
  }

  function vsCard(d, s) {
    const T = TASKS[d.id];
    const mult = Math.round(s.youMs / s.aiMs);
    let verdict;
    if (s.skipped) verdict = `⚡ Done in ${fmtAI(s.aiMs)}. Most people take about ${Math.round(d.typicalSecs / 60)} min.`;
    else if (mult >= 2) verdict = `⚡ AI was <b>${mult}×</b> faster`;
    else verdict = "⚡ Speedy! But AI did the whole job.";
    const perfect = s.score && s.score.got === s.score.of;
    return `
      <div class="vs">
        <div class="vs-side">
          <span class="who you">You</span>
          <b>${s.skipped ? "–" : fmtClock(s.youMs)}</b>
          <small>${s.skipped ? "skipped" : esc(T.youSub(d, s))}</small>
        </div>
        <span class="vs-mid" aria-hidden="true">VS</span>
        <div class="vs-side ai">
          <span class="who ai">${icon.sparkle} AI</span>
          <b>${fmtAI(s.aiMs)}</b>
          <small>${esc(T.aiSub(d))}</small>
        </div>
        <p class="vs-verdict">${verdict}</p>
        ${s.score ? `<p class="vs-score">🎯 ${esc(s.score.text)}${perfect ? ". Perfect! 🏆" : ""}</p>` : ""}
      </div>`;
  }

  /* ---------- report card ---------- */
  function fmtDuration(secs) {
    if (secs < 60) return `${Math.round(secs)} sec`;
    if (secs < 3600) return `${Math.round(secs / 60)} min`;
    const h = secs / 3600;
    return `${h < 10 ? h.toFixed(1).replace(/\.0$/, "") : Math.round(h)} hrs`;
  }

  // Skipped tasks count at a typical human time so the comparison stays fair.
  const humanMs = ({ d, r }) => (r.skipped ? d.typicalSecs * 1000 : r.youMs);
  function summary() {
    const rows = DEMOS.map((d) => ({ d, r: progress.done[d.id] })).filter((x) => x.r);
    const totalYou = rows.reduce((s, x) => s + humanMs(x), 0);
    const totalAI = rows.reduce((s, x) => s + x.r.aiMs, 0);
    const mult = rows.length ? Math.max(1, Math.round(totalYou / totalAI)) : null;
    return { rows, done: rows.length, totalYou, totalAI, mult };
  }

  // What the share images and links show. With no tasks done yet, they show a general invite.
  function shareStats() {
    const sm = summary();
    return {
      personal: sm.done > 0,
      done: sm.done,
      mult: sm.mult,
      you: fmtClock(sm.totalYou),
      youSecs: Math.floor(sm.totalYou / 1000),
      ai: fmtAI(sm.totalAI),
      badges: DEMOS.map((d) => ({ emoji: d.badge.emoji, on: !!progress.done[d.id] })),
      tasks: DEMOS.map((d) => d.emoji)
    };
  }

  function renderReport() {
    const { rows, done, totalYou, totalAI, mult } = summary();
    const weekSecs = rows.reduce((s, x) => s + (humanMs(x) / 1000) * x.d.perWeek, 0);
    const yearHrs = Math.round((weekSecs * WEEKS_PER_YEAR) / 3600);
    const workWeeks = yearHrs / 40;
    const anySkipped = rows.some((x) => x.r.skipped);
    const week = rows.map((x) => `${x.d.perWeek} ${x.d.unit}`);
    const weekText = week.length > 1 ? `${week.slice(0, -1).join(", ")} and ${week[week.length - 1]}` : week[0];

    render(`
      <section class="screen report">
        <header class="topbar">
          <a class="back" href="#">${icon.back}<span>All tasks</span></a>
          <span class="pill">Report card</span>
        </header>

        <div class="result-card">
          <p class="eyebrow">${done === N ? "Challenge complete" : `${done} of ${N} tasks done`}</p>
          <div class="big-x" aria-hidden="true"><b id="mult">1</b><span>×</span></div>
          <h1 class="rank">AI was ${mult}× faster</h1>
          <p class="rank-msg">You bring the judgment. AI does the busywork in seconds, and you just review it.</p>
          <div class="totals">
            <div class="tot"><span class="who you">You</span><b>${fmtClock(totalYou)}</b></div>
            <div class="tot ai"><span class="who ai">${icon.sparkle} AI</span><b>${fmtAI(totalAI)}</b></div>
          </div>
          <div class="badges">
            ${DEMOS.map((d) => `<span class="badge-slot tap ${progress.done[d.id] ? "on" : ""}" style="--i:${DEMOS.indexOf(d)}"><span aria-hidden="true">${d.badge.emoji}</span><small>${esc(d.badge.name)}</small></span>`).join("")}
          </div>
        </div>

        ${ShareKit.panel(shareStats())}

        <div class="proj">
          <p class="proj-eyebrow">⏳ Your week, automated</p>
          <p class="proj-big">At your pace, a typical week of these tasks takes about <b>${fmtDuration(weekSecs)}</b>.</p>
          ${yearHrs >= 1 ? `<p class="proj-sub">That’s about <b>${yearHrs} hours a year</b>${workWeeks >= 1 ? ` (${workWeeks.toFixed(1).replace(/\.0$/, "")} work weeks)` : ""} that AI could draft for you.</p>` : ""}
          <p class="proj-note">Estimate based on your times and a typical week of ${esc(weekText)}.${anySkipped ? " Skipped tasks use a typical time." : ""}</p>
        </div>

        <ol class="rrows">
          ${rows.map((x, i) => {
            const m = Math.max(1, Math.round(humanMs(x) / x.r.aiMs));
            return `
              <li style="--i:${i}">
                <span class="r-emoji" aria-hidden="true">${x.d.emoji}</span>
                <div class="r-body">
                  <b>${esc(x.d.title)}</b>
                  <span>${esc(resultLine(x.r))}${x.r.score ? ` · ${x.r.score[0]}/${x.r.score[1]} 🎯` : ""}</span>
                </div>
                <span class="r-x">${x.r.skipped ? "–" : `${m}×`}</span>
              </li>`;
          }).join("")}
        </ol>

        ${done < N
          ? `<a class="btn btn-primary btn-block" href="#${DEMOS.find((d) => !progress.done[d.id]).id}">Finish the last ${plural(N - done, "task")} ${icon.arrow}</a>`
          : `<button class="btn btn-primary btn-block" data-action="reset">${icon.replay} Play again</button>`}

        <aside class="cta">
          <p class="cta-eyebrow">Want this at your business?</p>
          <h2>Put AI to work, for real.</h2>
          <p>Get practical, role-based AI training built around your job, or start free with guides, prompts and live webinars.</p>
          <div class="cta-actions">
            <a class="btn btn-teal btn-block" href="${SITE}" target="_blank" rel="noopener">Visit AI-Skills.work ${icon.arrow}</a>
            <a class="btn btn-outline-light btn-block" href="${WEBINAR}" target="_blank" rel="noopener">${icon.play} Free webinars &amp; guides</a>
          </div>
        </aside>

        <footer class="foot">AI-Skills.work · Practical AI Training for Everyday Work</footer>
      </section>`);

    countUp(document.getElementById("mult"), mult, 900);
    ShareKit.mount(app.querySelector("[data-share]"), shareStats());
    if (done === N) later(() => confetti.celebrate(2), 300);
  }
  function countUp(el, to, ms) {
    if (prefersReducedMotion()) { el.textContent = to; return; }
    const t0 = performance.now();
    const step = (t) => {
      const p = Math.min(1, (t - t0) / ms);
      el.textContent = Math.max(1, Math.round(to * (1 - Math.pow(1 - p, 3))));
      if (p < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }

  function reset() {
    progress = { done: {} };
    store.save(progress);
    if (location.hash && location.hash !== "#") location.hash = "";
    else route();
    toast("Fresh start! Good luck 🍀");
  }

  /* ---------- routing ---------- */
  function route() {
    const id = decodeURIComponent(location.hash.replace(/^#\/?/, ""));
    const demo = DEMOS.find((d) => d.id === id);
    if (demo) renderDemo(demo);
    else if (id === "report" && doneCount()) renderReport();
    else renderHub();
  }
  window.addEventListener("hashchange", route);

  /* ---------- events ---------- */
  app.addEventListener("click", (e) => {
    const tap = e.target.closest(".tap");
    if (tap) restartAnim(tap, "boing");
    if (e.target.closest(".ai-card")) skipTyping();

    const el = e.target.closest("[data-action]");
    if (!el) return;
    switch (el.dataset.action) {
      case "ai": handToAI(false); break;
      case "skip": handToAI(true); break;
      case "sort": TASKS.triage.pick(Number(el.dataset.i), el.dataset.l, el); break;
      case "hook": TASKS.social.hook(Number(el.dataset.i), el); break;
      case "share": ShareKit.openSheet(shareStats()); break;
      case "reset": reset(); break;
    }
  });

  // Ctrl/Cmd + Enter hands off to AI from any text box.
  document.addEventListener("keydown", (e) => {
    if (e.key === "Enter" && (e.metaKey || e.ctrlKey) && cur && cur.phase === "you" && cur.ready) {
      e.preventDefault();
      handToAI(false);
    }
  });

  let toastTimer;
  function toast(msg) {
    const el = document.getElementById("toast");
    el.textContent = msg;
    el.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove("show"), 2400);
  }

  // Ripple on every button-like element, spawned on pointerdown so it feels instant.
  document.addEventListener("pointerdown", (e) => {
    const el = e.target.closest(".btn, .sort-btn, .chip-btn, .task");
    if (!el || el.disabled || prefersReducedMotion()) return;
    const rect = el.getBoundingClientRect();
    const size = Math.max(rect.width, rect.height) * 2.2;
    const dot = document.createElement("span");
    dot.className = "ripple";
    dot.style.width = dot.style.height = `${size}px`;
    dot.style.left = `${e.clientX - rect.left - size / 2}px`;
    dot.style.top = `${e.clientY - rect.top - size / 2}px`;
    el.appendChild(dot);
    dot.addEventListener("animationend", () => dot.remove(), { once: true });
  }, { passive: true });

  /* ---------- confetti (brand colors + logo triangles) ---------- */
  const confetti = (() => {
    const canvas = document.getElementById("confetti");
    const ctx = canvas.getContext("2d");
    const COLORS = ["#01335d", "#94ded9", "#3fbdb2", "#175a92", "#f5b83d"];
    let parts = [];
    let raf = 0;
    let dpr = 1;

    function resize() {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(window.innerWidth * dpr);
      canvas.height = Math.round(window.innerHeight * dpr);
    }
    window.addEventListener("resize", resize);
    resize();

    function add(x, y, angle, spread, speed) {
      const a = angle + (Math.random() - 0.5) * spread;
      const v = speed * (0.55 + Math.random() * 0.6);
      parts.push({
        x, y,
        vx: Math.cos(a) * v,
        vy: Math.sin(a) * v,
        rot: Math.random() * Math.PI * 2,
        vr: (Math.random() - 0.5) * 0.35,
        size: 6 + Math.random() * 6,
        color: COLORS[Math.floor(Math.random() * COLORS.length)],
        tri: Math.random() < 0.4,
        life: 0,
        ttl: 70 + Math.random() * 50
      });
    }

    function tick() {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
      parts = parts.filter((p) => p.life < p.ttl && p.y < window.innerHeight + 40);
      for (const p of parts) {
        p.life++;
        p.vy += 0.22;
        p.vx *= 0.985;
        p.vy *= 0.985;
        p.x += p.vx;
        p.y += p.vy;
        p.rot += p.vr;
        ctx.save();
        ctx.globalAlpha = Math.max(0, 1 - Math.max(0, p.life - p.ttl * 0.7) / (p.ttl * 0.3));
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.fillStyle = p.color;
        if (p.tri) {
          ctx.beginPath();
          ctx.moveTo(-p.size / 2, -p.size * 0.43);
          ctx.lineTo(p.size / 2, -p.size * 0.43);
          ctx.lineTo(0, p.size * 0.43);
          ctx.closePath();
          ctx.fill();
        } else {
          ctx.fillRect(-p.size / 2, -p.size / 4, p.size, p.size / 2);
        }
        ctx.restore();
      }
      if (parts.length) raf = requestAnimationFrame(tick);
      else { raf = 0; ctx.clearRect(0, 0, window.innerWidth, window.innerHeight); }
    }

    function run() { if (!raf) raf = requestAnimationFrame(tick); }

    return {
      burst(x, y, n = 24, speed = 7) {
        if (prefersReducedMotion()) return;
        for (let i = 0; i < n; i++) add(x, y, -Math.PI / 2, Math.PI * 1.6, speed);
        run();
      },
      celebrate(level = 1) {
        if (prefersReducedMotion()) return;
        const w = window.innerWidth, h = window.innerHeight;
        const n = level > 1 ? 70 : 45;
        for (let i = 0; i < n; i++) {
          add(0, h * 0.75, -Math.PI / 3, 0.9, 17);
          add(w, h * 0.75, -Math.PI * 2 / 3, 0.9, 17);
        }
        if (level > 1) {
          setTimeout(() => {
            for (let i = 0; i < 60; i++) add(Math.random() * w, -10, Math.PI / 2, 0.6, 4);
            run();
          }, 450);
        }
        run();
      }
    };
  })();

  route();
})();
