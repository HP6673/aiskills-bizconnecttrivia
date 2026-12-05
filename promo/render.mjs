// Renders a reel page to a 1080x1920 30 fps H.264 MP4 for Instagram Reels.
// Usage: node promo/render.mjs <page.html> <out.mp4> [audio.wav]
//   e.g. node promo/render.mjs promo/reel.html promo/bizconnect-trivia-reel-silent.mp4
// Needs Playwright (Chromium) and ffmpeg on PATH.
import { createRequire } from "node:module";
const { chromium } = createRequire(import.meta.url)("playwright");
import { spawn } from "node:child_process";
import { fileURLToPath, pathToFileURL } from "node:url";
import path from "node:path";

const here = path.dirname(fileURLToPath(import.meta.url));
const src = path.resolve(process.argv[2] || path.join(here, "reel.html"));
const out = path.resolve(process.argv[3] || path.join(here, "bizconnect-trivia-reel-silent.mp4"));
const audio = process.argv[4] ? path.resolve(process.argv[4]) : null;
const FPS = 30;

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 432, height: 768 }, deviceScaleFactor: 2.5 });
await page.goto(pathToFileURL(src).href + "?capture=1");
await page.evaluate(() => window.ready);
const duration = await page.evaluate(() => window.DURATION);
const frames = Math.round(duration * FPS);
const stage = page.locator("#stage");

const args = [
  "-y", "-hide_banner", "-loglevel", "error",
  "-f", "image2pipe", "-framerate", String(FPS), "-i", "-",
  ...(audio ? ["-i", audio] : []),
  "-c:v", "libx264", "-preset", "slow", "-crf", "16", "-pix_fmt", "yuv420p",
  "-profile:v", "high", "-level", "4.1", "-r", String(FPS),
  "-color_primaries", "bt709", "-color_trc", "bt709", "-colorspace", "bt709",
  ...(audio ? ["-c:a", "aac", "-b:a", "192k", "-ar", "48000", "-shortest"] : ["-an"]),
  "-movflags", "+faststart", out
];
const ff = spawn("ffmpeg", args, { stdio: ["pipe", "inherit", "inherit"] });
const done = new Promise((res, rej) => ff.on("close", (c) => (c === 0 ? res() : rej(new Error(`ffmpeg exited ${c}`)))));

for (let i = 0; i < frames; i++) {
  await page.evaluate((t) => window.setT(t), i / FPS);
  const png = await stage.screenshot({ type: "png", animations: "allow", caret: "initial" });
  if (!ff.stdin.write(png)) await new Promise((r) => ff.stdin.once("drain", r));
  if (i % 60 === 0) process.stdout.write(`frame ${i}/${frames}\n`);
}
ff.stdin.end();
await done;
await browser.close();
console.log(`wrote ${out}`);
