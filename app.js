(() => {
  "use strict";

  // Every game: 1 hard movie question, 2 brand questions, 2 capability questions, shuffled.
  const ROUND_MIX = [
    { cat: "AI at the Movies", n: 1 },
    { cat: "AI Brands", n: 2 },
    { cat: "What AI Can Do", n: 2 }
  ];
  const ROUND = ROUND_MIX.reduce((sum, m) => sum + m.n, 0);
  const LOGO = "assets/ai-skills-logo.webp";
  const SITE = "https://ai-skills.work/";
  const WEBINAR = "https://webinar.ai-skills.work/";
  const KEYS = ["A", "B", "C", "D"];
  const STORE = { best: "aisk_trivia_best", seen: "aisk_trivia_seen_v3" };

  const app = document.getElementById("app");

  const icon = {
    arrow: '<svg class="i-arrow" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14M13 6l6 6-6 6"/></svg>',
    check: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>',
    x: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round"><path d="M6.5 6.5l11 11M17.5 6.5l-11 11"/></svg>',
    star: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2.8l2.8 5.9 6.4.8-4.7 4.4 1.2 6.4L12 17.2l-5.7 3.1 1.2-6.4-4.7-4.4 6.4-.8z"/></svg>',
    replay: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M3.5 12a8.5 8.5 0 1 0 2.6-6.1"/><path d="M3.5 4v4.5H8"/></svg>',
    share: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M12 15V3.5M7.5 8L12 3.5 16.5 8"/><path d="M5 12.5V19a1.5 1.5 0 0 0 1.5 1.5h11A1.5 1.5 0 0 0 19 19v-6.5"/></svg>',
    play: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><rect x="2.5" y="5" width="19" height="14" rx="3"/><path d="M10 9.5v5l4.5-2.5z" fill="currentColor"/></svg>',
    chev: '<svg class="i-chev" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M6 9.5l6 6 6-6"/></svg>'
  };

  const RANKS = [
    { emoji: "🌱", title: "AI Newbie", msg: "Everyone starts somewhere, and you just picked up 5 fun facts!" },
    { emoji: "🤔", title: "AI Curious", msg: "You've dipped a toe in. Play again and level up!" },
    { emoji: "🔍", title: "AI Explorer", msg: "Not bad! You know more about AI than you think." },
    { emoji: "🚀", title: "AI Enthusiast", msg: "Solid score! You clearly keep an eye on AI." },
    { emoji: "🧠", title: "AI Pro", msg: "So close to perfect. You really know your stuff!" },
    { emoji: "🏆", title: "AI Genius", msg: "A perfect score! Are you sure you're not a robot? 🤖" }
  ];
  const YAY = ["Correct! 🎉", "Nailed it! 🙌", "You got it! ✨", "Spot on! 🎯", "Big brain move! 🧠"];
  const NAY = ["Not quite! 😅", "So close! 🙈", "Oops! 🤖", "Tricky one! 🤔"];

  let state = null;

  /* ---------- helpers ---------- */
  const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
  const shuffle = (arr) => {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  };
  const store = {
    get(k, fallback) {
      try { const v = localStorage.getItem(k); return v === null ? fallback : JSON.parse(v); }
      catch { return fallback; }
    },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* private mode */ } }
  };
  const fmtTime = (s) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
  const restartAnim = (el, cls) => { el.classList.remove(cls); void el.offsetWidth; el.classList.add(cls); };

  // Rotate through each category like a shuffled deck of cards: every question in a
  // category is dealt once before any repeats. When a deck runs out it's reshuffled,
  // with the previous game's questions moved to the bottom so they can't repeat back-to-back.
  function drawFromCategory(cat, n, mem) {
    const pool = window.QUESTIONS.filter((q) => q.cat === cat);
    const byId = new Map(pool.map((q) => [q.id, q]));
    const last = (mem.last[cat] || []).filter((id) => byId.has(id));
    let deck = (mem.decks[cat] || []).filter((id) => byId.has(id));
    const picked = [];
    while (picked.length < Math.min(n, pool.length)) {
      if (!deck.length) {
        const rest = pool.map((q) => q.id).filter((id) => !picked.includes(id));
        deck = shuffle(rest.filter((id) => !last.includes(id))).concat(shuffle(rest.filter((id) => last.includes(id))));
      }
      picked.push(deck.shift());
    }
    mem.decks[cat] = deck;
    mem.last[cat] = picked;
    return picked.map((id) => byId.get(id));
  }

  function drawQuestions() {
    let mem = store.get(STORE.seen, null);
    if (!mem || typeof mem !== "object" || !mem.decks || !mem.last) mem = { decks: {}, last: {} };
    const chosen = ROUND_MIX.flatMap((m) => drawFromCategory(m.cat, m.n, mem));
    store.set(STORE.seen, mem);
    return shuffle(chosen).map((q) => ({
      ...q,
      opts: shuffle(q.a.map((text, i) => ({ text, ok: i === 0 })))
    }));
  }

  function render(html) {
    app.innerHTML = html;
    window.scrollTo(0, 0);
  }

  /* ---------- start ---------- */
  function renderStart() {
    const best = store.get(STORE.best, null);
    render(`
      <section class="screen start">
        <img class="logo-lg tap" src="${LOGO}" alt="AI-Skills" width="250" height="55">
        <p class="eyebrow"><span class="bot" aria-hidden="true">🤖</span>AI Trivia Challenge</p>
        <h1>How <span class="hl">AI-savvy</span> are you?</h1>
        <p class="lede">5 quick questions on the AI you already use, with one tough movie question thrown in.</p>
        <div class="chips">
          <span class="chip tap">🏷️ 2 AI brands</span>
          <span class="chip tap">⚡ 2 AI capabilities</span>
          <span class="chip tap">🎬 1 hard movie</span>
          <span class="chip tap">🎲 New mix every game</span>
        </div>
        <button class="btn btn-primary btn-lg" data-action="start">Let's play ${icon.arrow}</button>
        ${best !== null ? `<p class="best">Your best: <b>${best}/${ROUND}</b> 🏆</p>` : ""}
        <footer class="foot">
          <span>Brought to you by</span>
          <div class="foot-links">
            <a class="btn btn-ghost btn-sm" href="${SITE}" target="_blank" rel="noopener">AI-Skills.work ${icon.arrow}</a>
            <a class="btn btn-ghost btn-sm" href="${WEBINAR}" target="_blank" rel="noopener">${icon.play} Free webinars</a>
          </div>
        </footer>
      </section>`);
  }

  /* ---------- quiz ---------- */
  function startGame() {
    state = {
      qs: drawQuestions(),
      idx: 0,
      score: 0,
      streak: 0,
      bestStreak: 0,
      results: [],
      locked: false,
      t0: Date.now()
    };
    renderQuestion();
  }

  function segClass(i) {
    if (i < state.results.length) return state.results[i].ok ? "ok" : "no";
    return i === state.idx ? "current" : "";
  }

  function streakBadge() {
    return state.streak >= 2 ? `<span class="streak">🔥 ${state.streak} in a row</span>` : "";
  }

  function renderQuestion() {
    const q = state.qs[state.idx];
    state.locked = false;
    render(`
      <section class="screen quiz">
        <header class="topbar">
          <img class="logo-sm tap" src="${LOGO}" alt="AI-Skills" width="118" height="26">
          <div class="pill" id="score" aria-label="Score">${icon.star}<b>${state.score}</b></div>
        </header>
        <div class="progress" aria-hidden="true">
          ${Array.from({ length: ROUND }, (_, i) => `<span class="seg ${segClass(i)}"></span>`).join("")}
        </div>
        <div class="meta">
          <span class="qnum">Question ${state.idx + 1} of ${ROUND}</span>
          <span id="streak">${streakBadge()}</span>
        </div>
        <article class="qcard">
          <div class="qtags">
            <span class="qtag">${q.cat}</span>
            ${q.hard ? `<span class="qhard">🔥 Hard</span>` : ""}
          </div>
          <h2 class="qtext" tabindex="-1">${q.q}</h2>
        </article>
        <div class="answers" role="group" aria-label="Answer choices">
          ${q.opts.map((o, i) => `
            <button class="ans" style="--i:${i}" data-action="answer" data-i="${i}">
              <span class="key">${KEYS[i]}</span>
              <span class="label">${o.text}</span>
              <span class="mark" aria-hidden="true"></span>
            </button>`).join("")}
        </div>
        <div id="fb"></div>
      </section>`);
    app.querySelector(".qtext").focus({ preventScroll: true });
  }

  function answer(i) {
    if (!state || state.locked) return;
    state.locked = true;

    const q = state.qs[state.idx];
    const ok = q.opts[i].ok;
    const correct = q.opts.find((o) => o.ok);
    const buttons = app.querySelectorAll(".ans");

    buttons.forEach((b, j) => {
      b.disabled = true;
      const mark = b.querySelector(".mark");
      if (q.opts[j].ok) {
        b.classList.add("correct", j === i ? "picked" : "reveal");
        mark.innerHTML = icon.check;
      } else if (j === i) {
        b.classList.add("wrong");
        mark.innerHTML = icon.x;
      } else {
        b.classList.add("dim");
      }
    });

    state.results.push({ q: q.q, ok, picked: q.opts[i].text, correct: correct.text });
    if (ok) {
      state.score++;
      state.streak++;
      state.bestStreak = Math.max(state.bestStreak, state.streak);
    } else {
      state.streak = 0;
    }

    // HUD updates
    const scoreEl = document.getElementById("score");
    scoreEl.querySelector("b").textContent = state.score;
    if (ok) restartAnim(scoreEl, "bump");
    document.getElementById("streak").innerHTML = streakBadge();
    const seg = app.querySelectorAll(".seg")[state.idx];
    seg.className = `seg ${ok ? "ok" : "no"}`;

    // Juice
    const r = buttons[i].getBoundingClientRect();
    if (ok) {
      confetti.burst(r.left + r.width * 0.85, r.top + r.height / 2, 26, 7);
      vibrate(18);
    } else {
      vibrate([30, 40, 30]);
    }

    const last = state.idx === ROUND - 1;
    const fb = document.getElementById("fb");
    fb.innerHTML = `
      <div class="feedback">
        <p class="fb-title" role="status">${ok ? pick(YAY) : pick(NAY)}</p>
        ${ok ? "" : `<p class="fb-answer">The answer: <b>${correct.text}</b></p>`}
        <p class="fb-fact"><span>Fun fact:</span> ${q.fact}</p>
        <button class="btn btn-teal btn-block" data-action="next">${last ? "See my results" : "Next question"} ${icon.arrow}</button>
      </div>`;
    const nextBtn = fb.querySelector("button");
    requestAnimationFrame(() => {
      fb.firstElementChild.scrollIntoView({ behavior: prefersReducedMotion() ? "auto" : "smooth", block: "nearest" });
      nextBtn.focus({ preventScroll: true });
    });
  }

  function next() {
    if (!state || !state.locked) return;
    state.idx++;
    if (state.idx >= ROUND) renderEnd();
    else renderQuestion();
  }

  /* ---------- end ---------- */
  function renderEnd() {
    const { score, bestStreak, results } = state;
    const secs = Math.max(1, Math.round((Date.now() - state.t0) / 1000));
    const rank = RANKS[score];
    const prevBest = store.get(STORE.best, null);
    const newBest = prevBest !== null && score > prevBest;
    if (prevBest === null || score > prevBest) store.set(STORE.best, score);
    state.final = { score, rank };

    const R = 64;
    const C = +(2 * Math.PI * R).toFixed(2);

    render(`
      <section class="screen end">
        <header class="topbar">
          <img class="logo-sm tap" src="${LOGO}" alt="AI-Skills" width="118" height="26">
          <span class="pill">AI Trivia Challenge</span>
        </header>

        <div class="result-card">
          ${newBest ? `<div class="newbest">⭐ New personal best</div>` : ""}
          <div class="ring" role="img" aria-label="You scored ${score} out of ${ROUND}">
            <svg viewBox="0 0 156 156" aria-hidden="true">
              <defs>
                <linearGradient id="ringGrad" x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0%" stop-color="#3fbdb2"/>
                  <stop offset="100%" stop-color="#01335d"/>
                </linearGradient>
              </defs>
              <circle class="track" cx="78" cy="78" r="${R}"/>
              <circle class="bar" cx="78" cy="78" r="${R}" stroke-dasharray="${C}" stroke-dashoffset="${C}"/>
            </svg>
            <div class="ring-num" aria-hidden="true"><b id="count">0</b><span>/${ROUND}</span></div>
          </div>
          <div class="rank-emoji" aria-hidden="true">${rank.emoji}</div>
          <h1 class="rank">${rank.title}</h1>
          <p class="rank-msg">${rank.msg}</p>
          <div class="stats">
            <div class="stat tap"><b>${score}/${ROUND}</b><span>Correct</span></div>
            <div class="stat tap"><b>${bestStreak}${bestStreak >= 2 ? "🔥" : ""}</b><span>Best streak</span></div>
            <div class="stat tap"><b>${fmtTime(secs)}</b><span>Time</span></div>
          </div>
        </div>

        <div class="actions">
          <button class="btn btn-primary" data-action="restart">${icon.replay} Play again</button>
          <button class="btn btn-ghost" data-action="share">${icon.share} Share</button>
        </div>

        <button class="btn btn-ghost btn-block review-toggle" data-action="review" aria-expanded="false" aria-controls="review">
          Review your answers ${icon.chev}
        </button>
        <ol class="review" id="review" hidden>
          ${results.map((r, i) => `
            <li style="--i:${i}">
              <span class="r-icon ${r.ok ? "" : "no"}">${r.ok ? icon.check : icon.x}</span>
              <div>
                <p class="r-q">${r.q}</p>
                <p class="r-a">${r.ok
                  ? `<b>${r.correct}</b>`
                  : `You said <s>${r.picked}</s> · Answer: <b>${r.correct}</b>`}</p>
              </div>
            </li>`).join("")}
        </ol>

        <aside class="cta">
          <p class="cta-eyebrow">Ready for the next level?</p>
          <h2>Put AI to work, for real.</h2>
          <p>Get practical, role-based AI training built around your job, or start free with guides, prompts and live webinars.</p>
          <div class="cta-actions">
            <a class="btn btn-teal btn-block" href="${SITE}" target="_blank" rel="noopener">Visit AI-Skills.work ${icon.arrow}</a>
            <a class="btn btn-outline-light btn-block" href="${WEBINAR}" target="_blank" rel="noopener">${icon.play} Free webinars &amp; guides</a>
          </div>
        </aside>

        <footer class="foot">AI-Skills.work · Practical AI Training for Everyday Work</footer>
      </section>`);

    // Animate ring + count-up
    const bar = app.querySelector(".ring .bar");
    requestAnimationFrame(() => requestAnimationFrame(() => {
      bar.style.strokeDashoffset = String(C * (1 - score / ROUND));
    }));
    countUp(document.getElementById("count"), score, 800);

    if (score >= 3) setTimeout(() => confetti.celebrate(score === ROUND ? 2 : 1), 250);
  }

  function countUp(el, to, ms) {
    if (to === 0 || prefersReducedMotion()) { el.textContent = to; return; }
    const t0 = performance.now();
    const step = (t) => {
      const p = Math.min(1, (t - t0) / ms);
      el.textContent = Math.round(to * (1 - Math.pow(1 - p, 3)));
      if (p < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }

  function toggleReview(btn) {
    const list = document.getElementById("review");
    const open = list.hidden;
    list.hidden = !open;
    btn.setAttribute("aria-expanded", String(open));
    if (open) requestAnimationFrame(() => list.scrollIntoView({ behavior: prefersReducedMotion() ? "auto" : "smooth", block: "nearest" }));
  }

  async function share() {
    const { score, rank } = state.final;
    const url = location.origin + location.pathname;
    const text = `I scored ${score}/${ROUND} and earned "${rank.title}" ${rank.emoji} on the AI-Skills AI Trivia Challenge. Can you beat me?`;
    if (navigator.share) {
      try { await navigator.share({ title: "AI Trivia Challenge", text, url }); } catch { /* cancelled */ }
      return;
    }
    try {
      await navigator.clipboard.writeText(`${text} ${url}`);
      toast("Copied! Paste it anywhere to challenge a friend.");
    } catch {
      toast("Couldn't copy. Share this page's link instead!");
    }
  }

  /* ---------- feedback utilities ---------- */
  const prefersReducedMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const vibrate = (p) => { try { navigator.vibrate && navigator.vibrate(p); } catch { /* unsupported */ } };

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
    const el = e.target.closest(".btn, .ans, .chip, .stat");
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

  /* ---------- events ---------- */
  app.addEventListener("click", (e) => {
    const tap = e.target.closest(".tap");
    if (tap) restartAnim(tap, "boing");

    const el = e.target.closest("[data-action]");
    if (!el) return;
    switch (el.dataset.action) {
      case "start": startGame(); break;
      case "answer": answer(Number(el.dataset.i)); break;
      case "next": next(); break;
      case "restart": startGame(); break;
      case "share": share(); break;
      case "review": toggleReview(el); break;
    }
  });

  document.addEventListener("keydown", (e) => {
    if (e.metaKey || e.ctrlKey || e.altKey || !state) return;
    const onQuiz = app.querySelector(".quiz");
    if (!onQuiz) return;
    const k = e.key.toLowerCase();
    const idx = ["1", "2", "3", "4"].indexOf(k) !== -1 ? Number(k) - 1 : ["a", "b", "c", "d"].indexOf(k);
    if (!state.locked && idx >= 0) {
      e.preventDefault();
      const btn = app.querySelectorAll(".ans")[idx];
      if (btn) btn.click();
    } else if (state.locked && (k === "arrowright" || (k === "enter" && !(document.activeElement instanceof HTMLButtonElement)))) {
      e.preventDefault();
      next();
    }
  });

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
        color: pick(COLORS),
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

  renderStart();
})();
