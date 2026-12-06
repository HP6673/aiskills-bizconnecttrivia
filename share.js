// Share kit for "Can you beat the bot?".
// Everything is made in the browser on a <canvas>, personalized with the player's results:
//   - Post:  1080×1080 PNG for feeds, group chats and LinkedIn
//   - Story: 1080×1920 PNG for Instagram/Facebook Stories and WhatsApp Status
//   - Reel:  8-second 9:16 video (MP4 where the browser can record it, otherwise WebM)
//   - GIF:   looping 400×400 GIF, encoded by the small GIF encoder at the bottom of this file
// plus one-tap links for WhatsApp, Messages, Telegram, email, X, Facebook, LinkedIn and Threads.
// Usage from app.js: ShareKit.panel(stats) → HTML, ShareKit.mount(el, stats), ShareKit.openSheet(stats).
(() => {
  "use strict";

  const SITE_URL = "https://hp6673.github.io/aiskills-bizconnecttrivia/";
  const SITE_LABEL = "hp6673.github.io/aiskills-bizconnecttrivia";
  const LOGO = "assets/ai-skills-logo.webp";
  const FAMILY = '"Plus Jakarta Sans"';
  const FONT = `${FAMILY}, "Apple Color Emoji", "Segoe UI Emoji", "Noto Color Emoji", sans-serif`;
  const TITLE = "Can you beat the bot?";
  const C = {
    navy: "#01335d", navy500: "#175a92", teal: "#94ded9", tealStrong: "#3fbdb2", tealInk: "#1f7f77",
    teal50: "#e9f8f6", bg: "#f6f9fc", ink: "#0b1b2b", muted: "#5a6b7d", line: "#e0e8f0",
    warmInk: "#a35a00", warm50: "#fff4e0", gold: "#f5b83d", white: "#ffffff"
  };
  const REEL = { w: 720, h: 1280, secs: 8 };
  const GIF = { size: 400, fps: 8, secs: 5.8, holdCs: 300 };
  const SIZES = { square: [1080, 1080], story: [1080, 1920] };

  const FORMATS = [
    { id: "square", emoji: "🖼️", label: "Post", what: "image", hint: "A square image for feeds, group chats and LinkedIn." },
    { id: "story", emoji: "📱", label: "Story", what: "story", hint: "Sized for Instagram and Facebook Stories and WhatsApp Status. Add your link with a link sticker." },
    { id: "reel", emoji: "🎬", label: "Reel", what: "video", hint: "An 8-second video for Instagram Reels, TikTok and YouTube Shorts." },
    { id: "gif", emoji: "✨", label: "GIF", what: "GIF", hint: "A looping GIF for iMessage, WhatsApp, Slack and group chats." }
  ];

  /* ---------- small helpers ---------- */
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const enc = encodeURIComponent;
  const clamp01 = (x) => Math.max(0, Math.min(1, x));
  const seg = (t, start, dur) => clamp01((t - start) / dur);
  const easeOut = (p) => 1 - Math.pow(1 - p, 3);
  const easeBack = (p) => (p <= 0 ? 0 : p >= 1 ? 1 : 1 + 2.70158 * Math.pow(p - 1, 3) + 1.70158 * Math.pow(p - 1, 2));
  const font = (weight, px) => `${weight} ${px}px ${FONT}`;
  const fmtSecs = (s) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
  const nextTick = () => new Promise((r) => setTimeout(r, 0));

  function shareUrl(ref) {
    const base = /^https?:$/.test(location.protocol) ? new URL("./", location.href).href : SITE_URL;
    return `${base}?ref=${ref}`;
  }
  function shareText(s) {
    return s.personal
      ? `I raced AI on ${s.done} everyday business task${s.done === 1 ? "" : "s"} and it was ${s.mult}× faster than me 🤖 Can you beat the bot?`
      : "Can you beat the bot? 🤖 Race AI on 5 everyday business tasks and see how you stack up.";
  }

  let toastTimer;
  function toast(msg) {
    const el = document.getElementById("toast");
    if (!el) return;
    // A modal sheet sits above everything else, so show the toast inside it while it's open.
    const host = document.querySelector("dialog[open]") || document.body;
    if (el.parentElement !== host) host.appendChild(el);
    el.textContent = msg;
    el.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove("show"), 3200);
  }

  async function copyText(text) {
    try { await navigator.clipboard.writeText(text); return true; } catch { return false; }
  }

  /* ---------- canvas drawing ----------
     Layouts are drawn in a fixed 1080-wide coordinate space and scaled to the canvas.
     drawScene(ctx, "square" | "story", t, stats, still) draws the frame at time t (seconds);
     t = Infinity gives the finished still image. `still` freezes the background drift. */

  let assetsReady = null;
  let logoImg = null;
  function loadAssets() {
    if (!assetsReady) {
      assetsReady = Promise.all([
        document.fonts ? document.fonts.load(`800 40px ${FAMILY}`) : null,
        document.fonts ? document.fonts.load(`600 40px ${FAMILY}`) : null,
        new Promise((resolve) => {
          const img = new Image();
          img.onload = () => { logoImg = img; resolve(); };
          img.onerror = () => resolve();
          img.src = LOGO;
        })
      ]).catch(() => {});
    }
    return assetsReady;
  }

  function roundRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    if (ctx.roundRect) { ctx.roundRect(x, y, w, h, r); return; }
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }

  function spacing(ctx, px) { if ("letterSpacing" in ctx) ctx.letterSpacing = `${px}px`; }

  // Largest font size (<= px) at which every line fits in maxW.
  function fitSize(ctx, lines, weight, px, maxW) {
    let size = px;
    for (const line of lines) {
      ctx.font = font(weight, size);
      const w = ctx.measureText(line).width;
      if (w > maxW) size = Math.floor(size * maxW / w);
    }
    return size;
  }

  function tri(ctx, x, y, w, rot, alpha) {
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.translate(x + w / 2, y + w * 0.43);
    ctx.rotate(rot);
    ctx.beginPath();
    ctx.moveTo(-w / 2, -w * 0.43);
    ctx.lineTo(w / 2, -w * 0.43);
    ctx.lineTo(0, w * 0.44);
    ctx.closePath();
    ctx.fillStyle = C.teal;
    ctx.fill();
    ctx.restore();
  }

  const TRIS = [[-0.02, 0.05, 120, 0.5, 0], [0.85, 0.11, 56, 0.65, 1.3], [0.04, 0.7, 72, 0.45, 2.1], [0.86, 0.9, 200, 0.3, 3.4], [0.93, 0.47, 42, 0.55, 4.2]];

  function drawBg(ctx, W, H, t, still, noGlow) {
    ctx.fillStyle = C.bg;
    ctx.fillRect(0, 0, W, H);
    ctx.strokeStyle = "rgba(1, 51, 93, .06)";
    ctx.lineWidth = 2;
    ctx.beginPath();
    for (let x = 27; x < W; x += 54) { ctx.moveTo(x, 0); ctx.lineTo(x, H); }
    for (let y = 27; y < H; y += 54) { ctx.moveTo(0, y); ctx.lineTo(W, y); }
    ctx.stroke();
    const fade = ctx.createLinearGradient(0, 0, 0, H * 0.75);
    fade.addColorStop(0, "rgba(246, 249, 252, 0)");
    fade.addColorStop(1, C.bg);
    ctx.fillStyle = fade;
    ctx.fillRect(0, 0, W, H);
    if (!noGlow) {   // skipped in GIFs: 256 colors can't draw a soft gradient without rings
      const glow = ctx.createRadialGradient(W / 2, 0, 0, W / 2, 0, W * 0.75);
      glow.addColorStop(0, "rgba(148, 222, 217, .38)");
      glow.addColorStop(1, "rgba(148, 222, 217, 0)");
      ctx.fillStyle = glow;
      ctx.fillRect(0, 0, W, H);
    }
    for (const [fx, fy, size, alpha, phase] of TRIS) {
      const d = still ? 0 : Math.sin(t * 0.9 + phase);
      tri(ctx, fx * W + d * 10, fy * H - d * 16, size, d * 0.18, alpha);
    }
  }

  function logoEl(ctx, cx, y, w, p) {
    if (p <= 0 || !logoImg) return;
    const h = w * (logoImg.naturalHeight / logoImg.naturalWidth || 0.22);
    const e = easeOut(p);
    ctx.save();
    ctx.globalAlpha = e;
    ctx.drawImage(logoImg, cx - w / 2, y - (1 - e) * 24, w, h);
    ctx.restore();
  }

  function textEl(ctx, cx, y, px, weight, color, text, p, opts = {}) {
    if (p <= 0) return;
    const e = easeOut(p);
    ctx.save();
    ctx.globalAlpha = e;
    spacing(ctx, opts.spacing || 0);
    const size = opts.maxW ? fitSize(ctx, [text], weight, px, opts.maxW) : px;
    ctx.font = font(weight, size);
    ctx.fillStyle = color;
    ctx.textAlign = "center";
    ctx.textBaseline = "alphabetic";
    ctx.fillText(text, cx, y + (1 - e) * 20);
    ctx.restore();
  }

  // Lines that slide up one after another. `hl` = index of a line to underline with the teal highlight.
  function linesEl(ctx, cx, y, px, lh, lines, t, t0, color, o = {}) {
    const weight = o.weight || 800;
    const size = fitSize(ctx, lines, weight, px, o.maxW || 960);
    const lineH = lh * (size / px);
    lines.forEach((line, i) => {
      const p = seg(t, t0 + i * 0.12, 0.45);
      if (p <= 0) return;
      const e = easeOut(p);
      const by = y + i * lineH + (1 - e) * 30;
      ctx.save();
      ctx.globalAlpha = e;
      spacing(ctx, -size * 0.02);
      ctx.font = font(weight, size);
      ctx.textAlign = "center";
      ctx.textBaseline = "alphabetic";
      if (o.hl === i) {
        const w = ctx.measureText(line).width;
        ctx.fillStyle = C.teal;
        ctx.fillRect(cx - w / 2 - size * 0.05, by - size * 0.2, (w + size * 0.1) * easeOut(seg(t, t0 + i * 0.12 + 0.2, 0.4)), size * 0.3);
      }
      ctx.fillStyle = color;
      ctx.fillText(line, cx, by);
      ctx.restore();
    });
  }

  function chip(ctx, cx, cy, px, text, bg, fg) {
    ctx.save();
    spacing(ctx, px * 0.12);
    ctx.font = font(800, px);
    const w = ctx.measureText(text).width + px * 1.5;
    const h = px * 1.75;
    roundRect(ctx, cx - w / 2, cy - h / 2, w, h, h / 2);
    ctx.fillStyle = bg;
    ctx.fill();
    ctx.fillStyle = fg;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(text, cx + px * 0.06, cy + px * 0.05);
    ctx.restore();
  }

  // "YOU vs AI" cards. You count up slowly; AI spins for a moment and finishes first.
  function vsEl(ctx, o) {
    const { cx, y, w, h, gap, t0, t, s } = o;
    const pIn = easeBack(seg(t, t0, 0.45));
    if (pIn <= 0) return;
    const valuePx = o.valuePx || 96;
    const chipPx = o.chipPx || 26;
    const cards = [
      { x: cx - gap / 2 - w, label: "YOU", chipBg: C.warm50, chipFg: C.warmInk, color: C.warmInk },
      { x: cx + gap / 2, label: "AI", chipBg: C.navy, chipFg: C.teal, color: C.tealInk }
    ];
    cards.forEach((c, i) => {
      ctx.save();
      ctx.globalAlpha = clamp01(pIn);
      ctx.translate(c.x + w / 2, y + h / 2);
      ctx.scale(pIn, pIn);
      ctx.translate(-(c.x + w / 2), -(y + h / 2));
      ctx.shadowColor = "rgba(1, 51, 93, .12)";
      ctx.shadowBlur = 30;
      ctx.shadowOffsetY = 10;
      roundRect(ctx, c.x, y, w, h, 34);
      ctx.fillStyle = C.white;
      ctx.fill();
      ctx.shadowColor = "transparent";
      ctx.lineWidth = 3;
      ctx.strokeStyle = C.line;
      ctx.stroke();
      chip(ctx, c.x + w / 2, y + h * 0.28, chipPx, c.label, c.chipBg, c.chipFg);
      const vy = y + h * 0.7;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillStyle = c.color;
      spacing(ctx, -valuePx * 0.02);
      if (i === 0) {
        const text = s.personal ? fmtSecs(Math.round(s.youSecs * easeOut(seg(t, t0 + 0.25, 1.6)))) : "?";
        ctx.font = font(800, valuePx);
        ctx.fillText(text, c.x + w / 2, vy);
      } else {
        const spinEnd = t0 + 0.95;
        if (t > t0 + 0.25 && t < spinEnd) {
          const r = valuePx * 0.32;
          ctx.lineWidth = valuePx * 0.09;
          ctx.lineCap = "round";
          ctx.strokeStyle = C.tealStrong;
          ctx.beginPath();
          const a = (t - t0) * 9;
          ctx.arc(c.x + w / 2, vy, r, a, a + Math.PI * 1.4);
          ctx.stroke();
        } else if (t >= spinEnd) {
          const pp = easeBack(seg(t, spinEnd, 0.3));
          ctx.translate(c.x + w / 2, vy);
          ctx.scale(pp, pp);
          ctx.font = font(800, valuePx);
          ctx.fillText(s.personal ? s.ai : "2.5s", 0, 0);
        }
      }
      ctx.restore();
    });
    // VS badge
    ctx.save();
    const r = gap * 0.38;
    ctx.globalAlpha = clamp01(pIn);
    ctx.beginPath();
    ctx.arc(cx, y + h / 2, r * pIn, 0, Math.PI * 2);
    ctx.fillStyle = C.navy;
    ctx.fill();
    ctx.fillStyle = C.white;
    ctx.font = `italic ${font(800, r * 0.72)}`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("VS", cx, y + h / 2 + r * 0.04);
    ctx.restore();
  }

  // The big "39×" that counts up.
  function multEl(ctx, o) {
    const { cx, y, px, t, t0, s } = o;
    const p = seg(t, t0, 1.1);
    if (p <= 0) return;
    const n = String(Math.max(1, Math.round(s.mult * easeOut(p))));
    const sc = 0.55 + 0.45 * easeBack(seg(t, t0, 0.55));
    ctx.save();
    ctx.globalAlpha = clamp01(p * 4);
    ctx.translate(cx, y - px * 0.36);
    ctx.scale(sc, sc);
    ctx.translate(-cx, -(y - px * 0.36));
    ctx.textBaseline = "alphabetic";
    ctx.textAlign = "left";
    spacing(ctx, -px * 0.04);
    ctx.font = font(800, px);
    const wN = ctx.measureText(n).width;
    ctx.font = font(800, px * 0.5);
    const wX = ctx.measureText("×").width;
    const x0 = cx - (wN + wX + px * 0.03) / 2;
    ctx.font = font(800, px);
    ctx.fillStyle = C.navy;
    ctx.fillText(n, x0, y);
    ctx.font = font(800, px * 0.5);
    ctx.fillStyle = C.tealStrong;
    ctx.fillText("×", x0 + wN + px * 0.03, y - px * 0.34);
    ctx.restore();
  }

  function badgesEl(ctx, o) {
    const { cx, y, size, gap, t, t0, s } = o;
    const total = s.badges.length * size + (s.badges.length - 1) * gap;
    s.badges.forEach((b, i) => {
      const p = easeBack(seg(t, t0 + i * 0.15, 0.4));
      if (p <= 0) return;
      const x = cx - total / 2 + size / 2 + i * (size + gap);
      const r = (size / 2) * p;
      ctx.save();
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      if (b.on) {
        const g = ctx.createRadialGradient(x - r * 0.35, y - r * 0.4, r * 0.1, x, y, r);
        g.addColorStop(0, "#fff8e6");
        g.addColorStop(1, C.gold);
        ctx.fillStyle = g;
        ctx.fill();
        ctx.lineWidth = size * 0.06;
        ctx.strokeStyle = "rgba(245, 184, 61, .3)";
        ctx.stroke();
      } else {
        ctx.fillStyle = "#edf2f7";
        ctx.fill();
        ctx.setLineDash([size * 0.08, size * 0.07]);
        ctx.lineWidth = size * 0.03;
        ctx.strokeStyle = "#c5d3e0";
        ctx.stroke();
        ctx.globalAlpha = 0.28;
      }
      ctx.font = font(400, size * 0.5 * p);
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(b.emoji, x, y + size * 0.03);
      ctx.restore();
    });
  }

  function tilesEl(ctx, o) {
    const { cx, y, size, gap, t, t0, s } = o;
    const total = s.tasks.length * size + (s.tasks.length - 1) * gap;
    s.tasks.forEach((emoji, i) => {
      const p = easeBack(seg(t, t0 + i * 0.12, 0.4));
      if (p <= 0) return;
      const x = cx - total / 2 + i * (size + gap);
      ctx.save();
      ctx.translate(x + size / 2, y + size / 2);
      ctx.scale(p, p);
      ctx.rotate((1 - Math.min(1, p)) * -0.3);
      ctx.shadowColor = "rgba(1, 51, 93, .12)";
      ctx.shadowBlur = 24;
      ctx.shadowOffsetY = 8;
      roundRect(ctx, -size / 2, -size / 2, size, size, size * 0.26);
      ctx.fillStyle = C.white;
      ctx.fill();
      ctx.shadowColor = "transparent";
      ctx.lineWidth = 3;
      ctx.strokeStyle = C.line;
      ctx.stroke();
      ctx.font = font(400, size * 0.52);
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(emoji, 0, size * 0.03);
      ctx.restore();
    });
  }

  function ctaEl(ctx, o) {
    const { cx, y, w, h, px, text, t, t0, still } = o;
    const p = easeBack(seg(t, t0, 0.45));
    if (p <= 0) return;
    const pulse = still || t < t0 + 0.6 ? 0 : Math.sin((t - t0 - 0.6) * 4.5) * 0.025;
    const sc = p * (1 + pulse);
    ctx.save();
    ctx.globalAlpha = clamp01(p);
    ctx.translate(cx, y + h / 2);
    ctx.scale(sc, sc);
    ctx.shadowColor = "rgba(1, 51, 93, .35)";
    ctx.shadowBlur = 40;
    ctx.shadowOffsetY = 14;
    roundRect(ctx, -w / 2, -h / 2, w, h, h / 2);
    ctx.fillStyle = C.navy;
    ctx.fill();
    ctx.shadowColor = "transparent";
    ctx.fillStyle = C.white;
    spacing(ctx, -px * 0.01);
    const size = fitSize(ctx, [text], 800, px, w - h * 0.8);
    ctx.font = font(800, size);
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(text, 0, size * 0.04);
    ctx.restore();
  }

  const taskWord = (n) => `business task${n === 1 ? "" : "s"}`;

  const LAYOUTS = {
    personal: {
      story(ctx, t, s, still) {
        const cx = 540;
        logoEl(ctx, cx, 220, 430, seg(t, 0, 0.5));
        textEl(ctx, cx, 420, 36, 800, C.navy500, "🤖  HUMAN VS. AI", seg(t, 0.25, 0.4), { spacing: 9 });
        linesEl(ctx, cx, 545, 78, 94, ["I raced AI on", `${s.done} ${taskWord(s.done)}…`], t, 0.45, C.navy);
        vsEl(ctx, { cx, y: 700, w: 420, h: 236, gap: 130, t0: 1.0, t, s, valuePx: 100 });
        multEl(ctx, { cx, y: 1240, px: 300, t, t0: 2.9, s });
        textEl(ctx, cx, 1340, 56, 700, C.muted, "faster than me 🤯", seg(t, 3.5, 0.4));
        badgesEl(ctx, { cx, y: 1480, size: 140, gap: 28, t, t0: 4.0, s });
        ctaEl(ctx, { cx, y: 1610, w: 860, h: 132, px: 50, text: "Can you beat the bot? 👉", t, t0: 5.2, still });
        textEl(ctx, cx, 1822, 30, 700, C.navy500, SITE_LABEL, seg(t, 5.4, 0.4));
      },
      square(ctx, t, s, still) {
        const cx = 540;
        logoEl(ctx, cx, 58, 300, seg(t, 0, 0.5));
        textEl(ctx, cx, 182, 28, 800, C.navy500, "🤖  HUMAN VS. AI", seg(t, 0.25, 0.4), { spacing: 7 });
        linesEl(ctx, cx, 256, 54, 0, [`I raced AI on ${s.done} ${taskWord(s.done)}…`], t, 0.45, C.navy);
        multEl(ctx, { cx, y: 500, px: 230, t, t0: 2.9, s });
        textEl(ctx, cx, 572, 44, 700, C.muted, "faster than me 🤯", seg(t, 3.5, 0.4));
        vsEl(ctx, { cx, y: 612, w: 380, h: 148, gap: 100, t0: 1.0, t, s, valuePx: 66, chipPx: 21 });
        badgesEl(ctx, { cx, y: 840, size: 92, gap: 22, t, t0: 4.0, s });
        ctaEl(ctx, { cx, y: 914, w: 700, h: 88, px: 36, text: "Can you beat the bot? 👉", t, t0: 5.2, still });
        textEl(ctx, cx, 1046, 24, 700, C.navy500, SITE_LABEL, seg(t, 5.4, 0.4));
      }
    },
    generic: {
      story(ctx, t, s, still) {
        const cx = 540;
        logoEl(ctx, cx, 220, 430, seg(t, 0, 0.5));
        textEl(ctx, cx, 420, 36, 800, C.navy500, "🤖  HUMAN VS. AI", seg(t, 0.25, 0.4), { spacing: 9 });
        linesEl(ctx, cx, 610, 132, 150, ["Can you", "beat the bot?"], t, 0.45, C.navy, { hl: 1 });
        linesEl(ctx, cx, 905, 50, 66, ["Race AI on 5 everyday", "business tasks."], t, 1.1, C.muted, { weight: 600 });
        tilesEl(ctx, { cx, y: 1060, size: 150, gap: 24, t, t0: 1.7, s });
        vsEl(ctx, { cx, y: 1300, w: 400, h: 210, gap: 120, t0: 2.6, t, s, valuePx: 92 });
        ctaEl(ctx, { cx, y: 1610, w: 640, h: 132, px: 52, text: "Play free 👉", t, t0: 4.4, still });
        textEl(ctx, cx, 1822, 30, 700, C.navy500, SITE_LABEL, seg(t, 4.6, 0.4));
      },
      square(ctx, t, s, still) {
        const cx = 540;
        logoEl(ctx, cx, 60, 300, seg(t, 0, 0.5));
        textEl(ctx, cx, 190, 28, 800, C.navy500, "🤖  HUMAN VS. AI", seg(t, 0.25, 0.4), { spacing: 7 });
        linesEl(ctx, cx, 330, 108, 122, ["Can you", "beat the bot?"], t, 0.45, C.navy, { hl: 1 });
        textEl(ctx, cx, 548, 38, 600, C.muted, "Race AI on 5 everyday business tasks", seg(t, 1.1, 0.4), { maxW: 940 });
        tilesEl(ctx, { cx, y: 610, size: 124, gap: 22, t, t0: 1.7, s });
        ctaEl(ctx, { cx, y: 812, w: 520, h: 100, px: 42, text: "Play free 👉", t, t0: 3.0, still });
        textEl(ctx, cx, 990, 26, 700, C.navy500, SITE_LABEL, seg(t, 3.2, 0.4));
      }
    }
  };

  function drawScene(ctx, fmt, t, s, still, forGif) {
    const [W, H] = SIZES[fmt];
    ctx.save();
    ctx.setTransform(ctx.canvas.width / W, 0, 0, ctx.canvas.height / H, 0, 0);
    drawBg(ctx, W, H, t, still, forGif);
    LAYOUTS[s.personal ? "personal" : "generic"][fmt](ctx, t, s, still);
    ctx.restore();
  }

  /* ---------- making the files ---------- */
  const canvasToBlob = (c, type) => new Promise((resolve, reject) => c.toBlob((b) => (b ? resolve(b) : reject(new Error("toBlob failed"))), type));

  async function makeImage(fmt, s) {
    await loadAssets();
    const [w, h] = SIZES[fmt];
    const c = document.createElement("canvas");
    c.width = w;
    c.height = h;
    drawScene(c.getContext("2d"), fmt, Infinity, s, true);
    const blob = await canvasToBlob(c, "image/png");
    return new File([blob], `beat-the-bot-${fmt === "square" ? "post" : "story"}.png`, { type: "image/png" });
  }

  const VIDEO_TYPES = ["video/mp4;codecs=avc1.42E01F", "video/mp4;codecs=avc1", "video/mp4", "video/webm;codecs=vp9", "video/webm;codecs=vp8", "video/webm"];
  function videoType() {
    if (!window.MediaRecorder || !HTMLCanvasElement.prototype.captureStream) return null;
    return VIDEO_TYPES.find((t) => { try { return MediaRecorder.isTypeSupported(t); } catch { return false; } }) || null;
  }

  // Records the animated story layout in real time (8 seconds).
  async function makeReel(canvas, s, onProgress) {
    await loadAssets();
    const type = videoType();
    if (!type) throw new Error("Video recording isn't supported in this browser");
    const ctx = canvas.getContext("2d");
    drawScene(ctx, "story", 0, s, false);
    const stream = canvas.captureStream(30);
    const rec = new MediaRecorder(stream, { mimeType: type, videoBitsPerSecond: 5000000 });
    const chunks = [];
    rec.ondataavailable = (e) => { if (e.data && e.data.size) chunks.push(e.data); };
    const stopped = new Promise((resolve, reject) => { rec.onstop = resolve; rec.onerror = (e) => reject(e.error || e); });
    rec.start(500);
    await new Promise((resolve) => {
      const t0 = performance.now();
      const frame = (now) => {
        const t = (now - t0) / 1000;
        drawScene(ctx, "story", Math.min(t, REEL.secs), s, false);
        onProgress(Math.min(1, t / REEL.secs));
        if (t < REEL.secs) requestAnimationFrame(frame); else resolve();
      };
      requestAnimationFrame(frame);
    });
    rec.stop();
    await stopped;
    stream.getTracks().forEach((tr) => tr.stop());
    const base = type.split(";")[0];
    return new File([new Blob(chunks, { type: base })], `beat-the-bot-reel.${base === "video/mp4" ? "mp4" : "webm"}`, { type: base });
  }

  async function makeGif(canvas, s, onProgress) {
    await loadAssets();
    const N = GIF.size;
    const ctx = canvas.getContext("2d", { willReadFrequently: true });
    const { palette, lut } = gifPalette();
    const gif = gifEncoder(N, N, palette);
    const frames = Math.round(GIF.secs * GIF.fps);
    const delay = Math.round(100 / GIF.fps);
    for (let i = 0; i <= frames; i++) {
      const last = i === frames;
      drawScene(ctx, "square", last ? Infinity : i / GIF.fps, s, true, true);
      const d = ctx.getImageData(0, 0, N, N).data;
      const idx = new Uint8Array(N * N);
      for (let p = 0, j = 0; p < idx.length; p++, j += 4) idx[p] = lut[((d[j] >> 3) << 10) | ((d[j + 1] >> 3) << 5) | (d[j + 2] >> 3)];
      gif.add(idx, last ? GIF.holdCs : delay);
      onProgress(i / frames);
      await nextTick();
    }
    return new File([gif.finish()], "beat-the-bot.gif", { type: "image/gif" });
  }

  /* ---------- jobs: each format is made once per set of results ---------- */
  let cacheSig = "";
  let jobs = {};

  function getJob(fmt, s) {
    const sig = JSON.stringify(s);
    if (sig !== cacheSig) {
      Object.values(jobs).forEach((j) => j.url && URL.revokeObjectURL(j.url));
      jobs = {};
      cacheSig = sig;
    }
    if (jobs[fmt]) return jobs[fmt];
    const job = { fmt, progress: 0, done: false, error: null, listeners: new Set() };
    const notify = () => job.listeners.forEach((f) => f(job));
    let work;
    if (fmt === "reel" || fmt === "gif") {
      job.canvas = document.createElement("canvas");
      [job.canvas.width, job.canvas.height] = fmt === "reel" ? [REEL.w, REEL.h] : [GIF.size, GIF.size];
      const onProgress = (p) => { job.progress = p; notify(); };
      work = fmt === "reel" ? makeReel(job.canvas, s, onProgress) : makeGif(job.canvas, s, onProgress);
    } else {
      work = makeImage(fmt, s);
    }
    job.promise = work.then((file) => {
      job.file = file;
      job.url = URL.createObjectURL(file);
      job.done = true;
      notify();
      return file;
    }, (err) => {
      job.error = err;
      notify();
      throw err;
    });
    job.promise.catch(() => {});
    jobs[fmt] = job;
    return job;
  }

  /* ---------- the share panel ---------- */
  const icon = {
    share: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M12 15V3.5M7.5 8L12 3.5 16.5 8"/><path d="M5 12.5V19a1.5 1.5 0 0 0 1.5 1.5h11A1.5 1.5 0 0 0 19 19v-6.5"/></svg>',
    save: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3.5V15M7.5 10.5L12 15l4.5-4.5"/><path d="M4.5 19.5h15"/></svg>',
    link: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M10 14a4.5 4.5 0 0 0 6.4 0l3-3a4.5 4.5 0 0 0-6.4-6.4l-1.2 1.2"/><path d="M14 10a4.5 4.5 0 0 0-6.4 0l-3 3a4.5 4.5 0 0 0 6.4 6.4l1.2-1.2"/></svg>',
    mail: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="5" width="18" height="14" rx="2.5"/><path d="M3.5 6.5l8.5 6.5 8.5-6.5"/></svg>',
    sms: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 3.5c-5 0-9 3.4-9 7.6 0 2.4 1.3 4.6 3.4 6-.2 1.3-.9 2.5-1.9 3.4 2 0 3.8-.7 5.1-1.8.8.2 1.6.3 2.4.3 5 0 9-3.4 9-7.6S17 3.5 12 3.5z"/></svg>',
    close: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round"><path d="M6.5 6.5l11 11M17.5 6.5l-11 11"/></svg>'
  };
  // Brand marks from Simple Icons (CC0), LinkedIn drawn by hand.
  const BRAND = {
    whatsapp: "M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z",
    instagram: "M7.0301.084c-1.2768.0602-2.1487.264-2.911.5634-.7888.3075-1.4575.72-2.1228 1.3877-.6652.6677-1.075 1.3368-1.3802 2.127-.2954.7638-.4956 1.6365-.552 2.914-.0564 1.2775-.0689 1.6882-.0626 4.947.0062 3.2586.0206 3.6671.0825 4.9473.061 1.2765.264 2.1482.5635 2.9107.308.7889.72 1.4573 1.388 2.1228.6679.6655 1.3365 1.0743 2.1285 1.38.7632.295 1.6361.4961 2.9134.552 1.2773.056 1.6884.069 4.9462.0627 3.2578-.0062 3.668-.0207 4.9478-.0814 1.28-.0607 2.147-.2652 2.9098-.5633.7889-.3086 1.4578-.72 2.1228-1.3881.665-.6682 1.0745-1.3378 1.3795-2.1284.2957-.7632.4966-1.636.552-2.9124.056-1.2809.0692-1.6898.063-4.948-.0063-3.2583-.021-3.6668-.0817-4.9465-.0607-1.2797-.264-2.1487-.5633-2.9117-.3084-.7889-.72-1.4568-1.3876-2.1228C21.2982 1.33 20.628.9208 19.8378.6165 19.074.321 18.2017.1197 16.9244.0645 15.6471.0093 15.236-.005 11.977.0014 8.718.0076 8.31.0215 7.0301.0839m.1402 21.6932c-1.17-.0509-1.8053-.2453-2.2287-.408-.5606-.216-.96-.4771-1.3819-.895-.422-.4178-.6811-.8186-.9-1.378-.1644-.4234-.3624-1.058-.4171-2.228-.0595-1.2645-.072-1.6442-.079-4.848-.007-3.2037.0053-3.583.0607-4.848.05-1.169.2456-1.805.408-2.2282.216-.5613.4762-.96.895-1.3816.4188-.4217.8184-.6814 1.3783-.9003.423-.1651 1.0575-.3614 2.227-.4171 1.2655-.06 1.6447-.072 4.848-.079 3.2033-.007 3.5835.005 4.8495.0608 1.169.0508 1.8053.2445 2.228.408.5608.216.96.4754 1.3816.895.4217.4194.6816.8176.9005 1.3787.1653.4217.3617 1.056.4169 2.2263.0602 1.2655.0739 1.645.0796 4.848.0058 3.203-.0055 3.5834-.061 4.848-.051 1.17-.245 1.8055-.408 2.2294-.216.5604-.4763.96-.8954 1.3814-.419.4215-.8181.6811-1.3783.9-.4224.1649-1.0577.3617-2.2262.4174-1.2656.0595-1.6448.072-4.8493.079-3.2045.007-3.5825-.006-4.848-.0608M16.953 5.5864A1.44 1.44 0 1 0 18.39 4.144a1.44 1.44 0 0 0-1.437 1.4424M5.8385 12.012c.0067 3.4032 2.7706 6.1557 6.173 6.1493 3.4026-.0065 6.157-2.7701 6.1506-6.1733-.0065-3.4032-2.771-6.1565-6.174-6.1498-3.403.0067-6.156 2.771-6.1496 6.1738M8 12.0077a4 4 0 1 1 4.008 3.9921A3.9996 3.9996 0 0 1 8 12.0077",
    tiktok: "M12.525.02c1.31-.02 2.61-.01 3.91-.02.08 1.53.63 3.09 1.75 4.17 1.12 1.11 2.7 1.62 4.24 1.79v4.03c-1.44-.05-2.89-.35-4.2-.97-.57-.26-1.1-.59-1.62-.93-.01 2.92.01 5.84-.02 8.75-.08 1.4-.54 2.79-1.35 3.94-1.31 1.92-3.58 3.17-5.91 3.21-1.43.08-2.86-.31-4.08-1.03-2.02-1.19-3.44-3.37-3.65-5.71-.02-.5-.03-1-.01-1.49.18-1.9 1.12-3.72 2.58-4.96 1.66-1.44 3.98-2.13 6.15-1.72.02 1.48-.04 2.96-.04 4.44-.99-.32-2.15-.23-3.02.37-.63.41-1.11 1.04-1.36 1.75-.21.51-.15 1.07-.14 1.61.24 1.64 1.82 3.02 3.5 2.87 1.12-.01 2.19-.66 2.77-1.61.19-.33.4-.67.41-1.06.1-1.79.06-3.57.07-5.36.01-4.03-.01-8.05.02-12.07z",
    x: "M14.234 10.162 22.977 0h-2.072l-7.591 8.824L7.251 0H.258l9.168 13.343L.258 24H2.33l8.016-9.318L16.749 24h6.993zm-2.837 3.299-.929-1.329L3.076 1.56h3.182l5.965 8.532.929 1.329 7.754 11.09h-3.182z",
    facebook: "M9.101 23.691v-7.98H6.627v-3.667h2.474v-1.58c0-4.085 1.848-5.978 5.858-5.978.401 0 .955.042 1.468.103a8.68 8.68 0 0 1 1.141.195v3.325a8.623 8.623 0 0 0-.653-.036 26.805 26.805 0 0 0-.733-.009c-.707 0-1.259.096-1.675.309a1.686 1.686 0 0 0-.679.622c-.258.42-.374.995-.374 1.752v1.297h3.919l-.386 2.103-.287 1.564h-3.246v8.245C19.396 23.238 24 18.179 24 12.044c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.628 3.874 10.35 9.101 11.647Z",
    threads: "M18.263 11.097c-.03-3.486-1.92-5.586-5.111-5.586-2.13 0-3.922.963-4.863 2.499l2.062 1.438c.535-.843 1.272-1.543 2.628-1.543 1.528 0 2.318.85 2.544 2.431a15 15 0 0 0-2.236-.173c-4.125 0-6.068 1.867-6.068 4.336s1.943 3.99 4.804 3.99c3.139 0 5.013-2.115 5.781-4.735.798.361 1.348 1.204 1.348 2.47 0 3.387-3.907 5.232-7.22 5.232-4.885 0-8.077-3.207-8.077-8.424 0-6.392 4.223-10.487 9.9-10.487 3.808 0 5.69 1.671 6.97 3.914l2.108-1.475C21.44 2.078 18.331 0 13.663 0 6.227 0 1.168 5.277 1.168 12.934c0 7 4.953 11.066 10.856 11.066 4.878 0 9.809-2.846 9.809-7.716 0-2.545-1.46-4.231-3.569-5.187m-6.33 4.855c-1.077 0-2.026-.512-2.026-1.453 0-1.483 1.822-1.934 3.606-1.934.678 0 1.34.045 1.927.173-.422 1.927-1.671 3.215-3.508 3.214Z",
    telegram: "M11.944 0A12 12 0 0 0 0 12a12 12 0 0 0 12 12 12 12 0 0 0 12-12A12 12 0 0 0 12 0a12 12 0 0 0-.056 0zm4.962 7.224c.1-.002.321.023.465.14a.506.506 0 0 1 .171.325c.016.093.036.306.02.472-.18 1.898-.962 6.502-1.36 8.627-.168.9-.499 1.201-.82 1.23-.696.065-1.225-.46-1.9-.902-1.056-.693-1.653-1.124-2.678-1.8-1.185-.78-.417-1.21.258-1.91.177-.184 3.247-2.977 3.307-3.23.007-.032.014-.15-.056-.212s-.174-.041-.249-.024c-.106.024-1.793 1.14-5.061 3.345-.48.33-.913.49-1.302.48-.428-.008-1.252-.241-1.865-.44-.752-.245-1.349-.374-1.297-.789.027-.216.325-.437.893-.663 3.498-1.524 5.83-2.529 6.998-3.014 3.332-1.386 4.025-1.627 4.476-1.635z"
  };
  BRAND.linkedin = "M6.94 5a2 2 0 1 1-4-.002 2 2 0 0 1 4 .002zM7 8.48H3V21h4V8.48zm6.32 0H9.34V21h3.94v-6.57c0-3.66 4.77-4 4.77 0V21H22v-7.93c0-6.17-7.06-5.94-8.72-2.91l.04-1.68z";
  const brandIcon = (k) => `<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="${BRAND[k]}"/></svg>`;

  function targets(s) {
    const text = shareText(s);
    return [
      { id: "wa", label: "WhatsApp", color: "#25D366", icon: brandIcon("whatsapp"), href: `https://wa.me/?text=${enc(`${text}\n${shareUrl("wa")}`)}` },
      { id: "sms", label: "Messages", color: "#34C759", icon: icon.sms, href: `sms:?&body=${enc(`${text} ${shareUrl("sms")}`)}`, self: true },
      { id: "ig", label: "Instagram", cls: "st-ig", icon: brandIcon("instagram"), act: "instagram" },
      { id: "tt", label: "TikTok", color: "#000000", icon: brandIcon("tiktok"), act: "tiktok" },
      { id: "x", label: "X", color: "#000000", icon: brandIcon("x"), href: `https://twitter.com/intent/tweet?text=${enc(text)}&url=${enc(shareUrl("x"))}` },
      { id: "fb", label: "Facebook", color: "#0866FF", icon: brandIcon("facebook"), href: `https://www.facebook.com/sharer/sharer.php?u=${enc(shareUrl("fb"))}` },
      { id: "li", label: "LinkedIn", color: "#0A66C2", icon: brandIcon("linkedin"), href: `https://www.linkedin.com/sharing/share-offsite/?url=${enc(shareUrl("li"))}` },
      { id: "th", label: "Threads", color: "#000000", icon: brandIcon("threads"), href: `https://www.threads.net/intent/post?text=${enc(`${text} ${shareUrl("th")}`)}` },
      { id: "tg", label: "Telegram", color: "#26A5E4", icon: brandIcon("telegram"), href: `https://t.me/share/url?url=${enc(shareUrl("tg"))}&text=${enc(text)}` },
      { id: "em", label: "Email", color: C.navy500, icon: icon.mail, href: `mailto:?subject=${enc(TITLE)}&body=${enc(`${text}\n\n${shareUrl("email")}`)}`, self: true },
      { id: "cp", label: "Copy link", color: C.muted, icon: icon.link, act: "copy" }
    ];
  }

  const canShareFiles = (() => {
    try { return !!(navigator.canShare && navigator.canShare({ files: [new File(["x"], "x.png", { type: "image/png" })] })); }
    catch { return false; }
  })();
  const canShareFile = (file) => { try { return !!(navigator.canShare && navigator.canShare({ files: [file] })); } catch { return false; } };

  function panel(s) {
    const fmts = FORMATS.filter((f) => f.id !== "reel" || videoType());
    return `
      <section class="share" data-share>
        <div class="share-head">
          <p class="share-eyebrow">📣 ${s.personal ? "Share your score" : "Challenge a friend"}</p>
          <h2>${s.personal ? "Dare your friends to beat it" : "Who should race the bot next?"}</h2>
        </div>
        <div class="formats" role="tablist" aria-label="What to share" style="--n:${fmts.length}">
          ${fmts.map((f) => `<button class="fmt" role="tab" data-fmt="${f.id}" aria-selected="false"><span aria-hidden="true">${f.emoji}</span>${f.label}</button>`).join("")}
        </div>
        <div class="stage" data-stage="square">
          <div class="stage-media"></div>
          <div class="stage-progress" hidden><div class="sp-bar"><i></i></div><span></span></div>
        </div>
        <p class="fmt-hint" data-hint></p>
        <div class="fmt-actions ${canShareFiles ? "" : "single"}">
          ${canShareFiles ? `<button class="btn btn-primary" data-share-act="share" disabled>${icon.share}<span>Share</span></button>` : ""}
          <button class="btn ${canShareFiles ? "btn-ghost" : "btn-primary"}" data-share-act="save" disabled>${icon.save}<span>${canShareFiles ? "Save" : "Download"}</span></button>
        </div>
        <p class="share-sub">or send the link</p>
        <div class="share-grid">
          ${targets(s).map((t) => {
            const inner = `<span class="st-ic" style="${t.color ? `--c:${t.color}` : ""}">${t.icon}</span><span class="st-label">${t.label}</span>`;
            return t.href
              ? `<a class="st ${t.cls || ""}" href="${esc(t.href)}" ${t.self ? "" : 'target="_blank" rel="noopener"'}>${inner}</a>`
              : `<button class="st ${t.cls || ""}" data-share-act="${t.act}">${inner}</button>`;
          }).join("")}
        </div>
      </section>`;
  }

  function mount(root, s) {
    if (!root) return;
    const st = { root, s, fmt: null, unsub: null };
    getJob("square", s);
    getJob("story", s);
    root.addEventListener("click", (e) => {
      const tab = e.target.closest("[data-fmt]");
      if (tab) { select(st, tab.dataset.fmt); return; }
      const act = e.target.closest("[data-share-act]");
      if (act) onAction(st, act.dataset.shareAct);
    });
    select(st, "square");
  }

  function select(st, fmt) {
    const { root, s } = st;
    if (st.fmt === fmt) return;
    st.fmt = fmt;
    if (st.unsub) st.unsub();
    const f = FORMATS.find((x) => x.id === fmt);
    root.querySelectorAll("[data-fmt]").forEach((b) => b.setAttribute("aria-selected", String(b.dataset.fmt === fmt)));
    const stage = root.querySelector(".stage");
    stage.dataset.stage = fmt;
    root.querySelector("[data-hint]").textContent = f.hint;
    const shareBtn = root.querySelector('[data-share-act="share"]');
    if (shareBtn) shareBtn.querySelector("span").textContent = `Share ${f.what}`;

    const job = getJob(fmt, s);
    const media = stage.querySelector(".stage-media");
    const prog = stage.querySelector(".stage-progress");
    const setButtons = (on) => root.querySelectorAll('[data-share-act="share"], [data-share-act="save"]').forEach((b) => { b.disabled = !on; });

    const update = (j) => {
      if (st.fmt !== fmt) return;
      if (j.error) {
        prog.hidden = false;
        prog.querySelector("span").textContent = fmt === "reel" ? "Couldn't make a video in this browser. Try the GIF!" : "Something went wrong. Try another format.";
        setButtons(false);
        return;
      }
      if (j.done) {
        prog.hidden = true;
        stage.classList.remove("loading");
        const alt = `Your ${f.what}: ${shareText(s)}`;
        media.innerHTML = fmt === "reel"
          ? `<video src="${j.url}" autoplay muted loop playsinline aria-label="${esc(alt)}"></video>`
          : `<img src="${j.url}" alt="${esc(alt)}">`;
        setButtons(true);
        return;
      }
      if (j.canvas) {
        prog.hidden = false;
        prog.querySelector("i").style.width = `${Math.round(j.progress * 100)}%`;
        prog.querySelector("span").textContent = `Making your ${f.what}… ${Math.round(j.progress * 100)}%`;
      }
    };

    setButtons(false);
    prog.hidden = true;
    media.innerHTML = "";
    if (!job.done && job.canvas) media.appendChild(job.canvas);   // watch it being made
    if (!job.done && !job.canvas) stage.classList.add("loading");
    job.listeners.add(update);
    st.unsub = () => job.listeners.delete(update);
    update(job);
  }

  function saveFile(job) {
    const a = document.createElement("a");
    a.href = job.url;
    a.download = job.file.name;
    document.body.appendChild(a);
    a.click();
    a.remove();
  }

  async function shareJob(st, job) {
    const withText = job.fmt === "square" || job.fmt === "gif";
    const text = `${shareText(st.s)} ${shareUrl(job.fmt)}`;
    if (!canShareFile(job.file)) {
      saveFile(job);
      if (withText) await copyText(text);
      toast(withText ? "Saved! The caption and link are copied too 📋" : "Saved! Post it from your phone 📲");
      return;
    }
    // Instagram and TikTok take the file on its own; the link goes on the clipboard for a sticker or caption.
    if (!withText) copyText(shareUrl(job.fmt === "story" ? "ig" : "reel"));
    try {
      await navigator.share(withText ? { files: [job.file], text, title: TITLE } : { files: [job.file] });
      if (!withText) toast("Your link is copied. Add it with a link sticker or in your caption 🔗");
    } catch (e) {
      if (e && e.name === "NotAllowedError") toast("Tap Share again to send it 📲");
    }
  }

  async function onAction(st, act) {
    const current = jobs[st.fmt];
    switch (act) {
      case "share":
        if (current && current.done) shareJob(st, current);
        break;
      case "save":
        if (current && current.done) { saveFile(current); toast("Saved! 🎉"); }
        break;
      case "copy":
        toast((await copyText(`${shareText(st.s)} ${shareUrl("link")}`)) ? "Copied! Paste it anywhere 📋" : "Couldn't copy. Share this page's link instead!");
        break;
      case "instagram": {
        select(st, "story");
        const job = getJob("story", st.s);
        if (!job.done) await job.promise.catch(() => {});
        if (job.done) shareJob(st, job);
        break;
      }
      case "tiktok": {
        const fmt = videoType() ? "reel" : "gif";
        select(st, fmt);
        const job = getJob(fmt, st.s);
        if (job.done) shareJob(st, job);
        else toast(`Making your ${fmt === "reel" ? "reel" : "GIF"}… tap Share when it's ready 🎬`);
        break;
      }
    }
  }

  /* ---------- bottom sheet (used outside the report card) ---------- */
  function openSheet(s) {
    let dlg = document.getElementById("share-sheet");
    if (!dlg) {
      dlg = document.createElement("dialog");
      dlg.id = "share-sheet";
      dlg.className = "sheet";
      dlg.setAttribute("aria-label", "Share");
      document.body.appendChild(dlg);
      dlg.addEventListener("click", (e) => {
        if (e.target === dlg || e.target.closest("[data-close]")) dlg.close();
      });
      // Empty it on close so a looping reel doesn't keep playing out of sight.
      dlg.addEventListener("close", () => {
        const toastEl = document.getElementById("toast");
        if (toastEl && dlg.contains(toastEl)) document.body.appendChild(toastEl);
        dlg.innerHTML = "";
      });
    }
    dlg.innerHTML = `
      <div class="sheet-inner">
        <div class="sheet-grab" aria-hidden="true"></div>
        <button class="sheet-close" data-close aria-label="Close">${icon.close}</button>
        ${panel(s)}
      </div>`;
    if (dlg.showModal) dlg.showModal(); else dlg.setAttribute("open", "");
    mount(dlg.querySelector("[data-share]"), s);
  }

  /* ---------- GIF encoder (GIF89a, 256-color global palette, LZW, per-frame dirty rectangles) ---------- */
  let paletteCache = null;
  let paletteCount = 0;
  function gifPalette() {
    if (paletteCache) return paletteCache;
    const hex = (h) => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
    const mix = (a, b, f) => a.map((v, i) => Math.round(v + (b[i] - v) * f));
    const cols = [];
    const ramp = (a, b, n) => { for (let i = 0; i < n; i++) cols.push(mix(hex(a), hex(b), i / (n - 1))); };
    // Brand colors and the anti-aliasing shades between them...
    ramp(C.navy, C.bg, 16); ramp(C.navy, C.white, 6); ramp(C.navy500, C.bg, 8); ramp(C.teal, C.bg, 6);
    ramp("#d1efef", C.bg, 14);   // the soft glow at the top, which bands badly without fine steps
    ramp(C.tealStrong, C.white, 8); ramp(C.tealInk, C.bg, 8); ramp(C.muted, C.bg, 8); ramp(C.warmInk, C.warm50, 8);
    ramp(C.warmInk, C.white, 6); ramp(C.gold, "#fff8e6", 8); ramp(C.gold, C.warmInk, 6); ramp(C.navy, C.teal, 6);
    ramp(C.navy, C.tealStrong, 4); ramp(C.ink, C.bg, 6); ramp(C.line, C.white, 4); ramp("#c5d3e0", "#edf2f7", 4);
    // ...plus a coarse color cube for emoji.
    const L = [0, 64, 128, 192, 255];
    for (const r of L) for (const g of L) for (const b of L) cols.push([r, g, b]);
    const seen = new Set();
    const uniq = cols.filter((c) => { const k = c.join(","); if (seen.has(k)) return false; seen.add(k); return true; }).slice(0, 256);
    paletteCount = uniq.length;
    while (uniq.length < 256) uniq.push([0, 0, 0]);
    const palette = new Uint8Array(768);
    uniq.forEach((c, i) => palette.set(c, i * 3));
    // 15-bit color → nearest palette index.
    const lut = new Uint8Array(32768);
    for (let k = 0; k < 32768; k++) {
      const r = ((k >> 10) << 3) + 4, g = (((k >> 5) & 31) << 3) + 4, b = ((k & 31) << 3) + 4;
      let best = 0, bestD = Infinity;
      for (let i = 0; i < 256; i++) {
        const dr = r - palette[i * 3], dg = g - palette[i * 3 + 1], db = b - palette[i * 3 + 2];
        const dist = 2 * dr * dr + 4 * dg * dg + 3 * db * db;
        if (dist < bestD) { bestD = dist; best = i; }
      }
      lut[k] = best;
    }
    paletteCache = { palette, lut };
    return paletteCache;
  }

  const LZW_TABLE = new Int32Array(1 << 20);
  let lzwGen = 0;
  function lzw(indices) {
    const MIN = 8, CLEAR = 256, EOI = 257;
    const out = [];
    let codeSize = MIN + 1, next = EOI + 1, acc = 0, bits = 0;
    const emit = (code) => {
      acc |= code << bits;
      bits += codeSize;
      while (bits >= 8) { out.push(acc & 255); acc >>>= 8; bits -= 8; }
    };
    const reset = () => {
      if (++lzwGen > 500000) { LZW_TABLE.fill(0); lzwGen = 1; }
      codeSize = MIN + 1;
      next = EOI + 1;
    };
    reset();
    emit(CLEAR);
    let prefix = indices[0];
    for (let i = 1; i < indices.length; i++) {
      const k = indices[i];
      const key = (prefix << 8) | k;
      const v = LZW_TABLE[key];
      if ((v >>> 12) === lzwGen) { prefix = v & 4095; continue; }
      emit(prefix);
      if (next < 4096) {
        LZW_TABLE[key] = (lzwGen << 12) | next++;
        if (next > (1 << codeSize) && codeSize < 12) codeSize++;
      } else {
        emit(CLEAR);
        reset();
      }
      prefix = k;
    }
    emit(prefix);
    emit(EOI);
    if (bits > 0) out.push(acc & 255);
    return out;
  }

  function gifEncoder(w, h, palette) {
    const chunks = [];
    const u16 = (n) => [n & 255, (n >> 8) & 255];
    chunks.push(Uint8Array.from([0x47, 0x49, 0x46, 0x38, 0x39, 0x61, ...u16(w), ...u16(h), 0xf7, 0, 0]));
    chunks.push(palette);
    chunks.push(Uint8Array.from([0x21, 0xff, 0x0b, ..."NETSCAPE2.0".split("").map((c) => c.charCodeAt(0)), 0x03, 0x01, 0, 0, 0]));
    let prev = null;
    let lastGce = null;
    return {
      add(idx, delayCs) {
        let x0 = 0, y0 = 0, x1 = w - 1, y1 = h - 1;
        if (prev) {
          x0 = w; y0 = h; x1 = -1; y1 = -1;
          for (let y = 0; y < h; y++) {
            const row = y * w;
            for (let x = 0; x < w; x++) {
              if (idx[row + x] !== prev[row + x]) {
                if (x < x0) x0 = x;
                if (x > x1) x1 = x;
                if (y < y0) y0 = y;
                y1 = y;
              }
            }
          }
          if (x1 < 0) {   // nothing changed: just hold the previous frame longer
            const d = Math.min(65535, (lastGce[4] | (lastGce[5] << 8)) + delayCs);
            lastGce[4] = d & 255;
            lastGce[5] = d >> 8;
            return;
          }
        }
        const fw = x1 - x0 + 1, fh = y1 - y0 + 1;
        const sub = new Uint8Array(fw * fh);
        for (let y = 0; y < fh; y++) sub.set(idx.subarray((y0 + y) * w + x0, (y0 + y) * w + x0 + fw), y * fw);
        lastGce = Uint8Array.from([0x21, 0xf9, 0x04, 0x04, delayCs & 255, (delayCs >> 8) & 255, 0, 0]);
        chunks.push(lastGce);
        chunks.push(Uint8Array.from([0x2c, ...u16(x0), ...u16(y0), ...u16(fw), ...u16(fh), 0, 8]));
        const data = lzw(sub);
        const blocks = new Uint8Array(data.length + Math.ceil(data.length / 255) + 1);
        let o = 0;
        for (let i = 0; i < data.length; i += 255) {
          const n = Math.min(255, data.length - i);
          blocks[o++] = n;
          for (let j = 0; j < n; j++) blocks[o++] = data[i + j];
        }
        blocks[o++] = 0;
        chunks.push(blocks.subarray(0, o));
        prev = idx;
      },
      finish() {
        chunks.push(Uint8Array.of(0x3b));
        return new Blob(chunks, { type: "image/gif" });
      }
    };
  }

  window.ShareKit = { panel, mount, openSheet, drawScene, makeImage, makeGif, shareText, shareUrl, loadAssets, paletteSize: () => (gifPalette(), paletteCount) };
})();
