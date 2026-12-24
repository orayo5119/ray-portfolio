// Makes a project's intro film: the voice reads the transcript in data/projects.js,
// one sentence per scene, while the project's demo plays on screen.
//
//   Setup, in a folder outside this repo: npm i kokoro-js, then put the voice model
//   onnx-community/Kokoro-82M-v1.0-ONNX (Apache 2.0) in ./models/
//   Run from that folder: node <repo>/tools/make-film.mjs amazon
import { createRequire } from "node:module"; import { spawn, execFileSync } from "node:child_process";
import { pathToFileURL, fileURLToPath } from "node:url"; import fs from "node:fs"; import path from "node:path"; import vm from "node:vm";
const repo = path.resolve(path.dirname(fileURLToPath(import.meta.url)), ".."), work = process.cwd(), slug = process.argv[2];
const { chromium } = createRequire(import.meta.url)("playwright");
const box = { window: {} }; vm.runInNewContext(fs.readFileSync(`${repo}/data/projects.js`, "utf8"), box);
const p = box.window.PROJECTS.find(x => x.slug === slug);

// what the demo does: [sentence, seconds after it starts, button to press]
const SCENES = {
  amazon: [[1, .4, "step:1"], [2, .6, "tab:0"], [3, -.1, "tab:1"], [3, 1, "add:0"], [3, 2, "add:1"], [4, 0, "tab:3"], [4, 1.8, "main:1"], [5, -.1, "tab:0"]],
  cathay: [[0, -.7, "tab:1"], [2, 0, "tab:2"], [3, 0, "tab:0"], [3, 1.2, "pick:1"], [3, 2.1, "pick:2"], [4, 0, "tab:3"], [4, .6, "slide:4000", 1.4], [4, 3, "redeem"]],
  waitable: [[0, .8, "size:1"], [0, 1.3, "size:1"], [1, 1.2, "size:-1"], [1, 2.4, "size:1"], [2, 1.2, "size:-1"], [2, 3.4, "size:-1"], [3, 0, "step:1"], [3, 1.2, "move"], [3, 1.9, "move"], [3, 2.6, "move"], [4, 0, "tab:2"], [5, 0, "tab:3"]]
};
const lines = p.video.transcript.split(/(?<=[.?!]) (?=[A-Z])/), FPS = 25, GAP = .55, dir = fs.mkdtempSync(`${work}/${slug}-`);

const load = f => import(pathToFileURL(`${work}/node_modules/${f}`));
const { env } = await load("@huggingface/transformers/dist/transformers.node.mjs"), { KokoroTTS } = await load("kokoro-js/dist/kokoro.js");
env.localModelPath = work + "/models/"; env.allowRemoteModels = false;
const tts = await KokoroTTS.from_pretrained("onnx-community/Kokoro-82M-v1.0-ONNX", { dtype: "q8", device: "cpu" });
const len = [];
for (const [i, l] of lines.entries()) { const a = await tts.generate(l, { voice: "af_heart" }); await a.save(`${dir}/${i}.wav`); len.push(a.audio.length / a.sampling_rate); }
let t = .7; const cue = len.map(x => { const s = t; t += x + GAP; return s; }), total = t + 1.4;

const b = await chromium.launch(), page = await b.newPage({ viewport: { width: 1280, height: 720 }, deviceScaleFactor: 1.5 });
await page.setContent(`<!doctype html><meta charset=utf-8><style>${fs.readFileSync(`${repo}/css/style.css`, "utf8")}
body{width:1280px;height:720px;overflow:hidden;background:color-mix(in srgb,${p.hue} 13%,#fff)}
#cap{position:absolute;left:80px;top:0;height:720px;width:600px;display:flex;align-items:center;font:700 54px/1.08 "Inter Tight",Inter,Arial,sans-serif;letter-spacing:-.035em}
#cap span{display:inline-block}#n{position:absolute;left:80px;top:48px;font:600 20px Inter,Arial}
#s{position:absolute;left:790px;top:58px;background:none;padding:0;transform:scale(1.16);transform-origin:top left;width:292px}
.demo-tabs,.demo-note{display:none!important}.phone{flex:none}.view.is-in>*{animation:none!important}</style><div id=n>${p.name}</div><div id=cap></div><div id=s class=stage></div>`);
await page.addScriptTag({ path: `${repo}/data/projects.js` }); await page.addScriptTag({ path: `${repo}/js/demos.js` });
await page.evaluate(([slug, lines, cue, scenes]) => {
  const el = document.getElementById("s"), cap = document.getElementById("cap"), scr = () => el.querySelector(".screen");
  mountDemo(el, slug);
  const tab = () => el.querySelector("[data-tab][aria-pressed=true]").dataset.tab;
  const ease = x => 1 - Math.pow(1 - Math.min(1, Math.max(0, x)), 3);
  const press = a => { const b = a.startsWith("tab:") ? el.querySelector(`[data-tab="${a.slice(4)}"]`) : scr().querySelector(`[data-act="${a}"]`); if (!b) throw new Error(`no button ${a}`); b.click(); };
  const ev = scenes.map(([l, o, a, d]) => ({ at: cue[l] + o, a, d })); let was = -1, flip = 0, slide;
  window.at = t => {
    while (ev.length && t >= ev[0].at) {
      const e = ev.shift(), before = tab();
      if (e.d) { const r = scr().querySelector("input"); slide = { ...e, r, v0: +r.value, v1: +e.a.split(":")[1] }; } else press(e.a);
      if (tab() !== before) flip = t;
    }
    if (slide) { slide.r.value = slide.v0 + (slide.v1 - slide.v0) * ease((t - slide.at) / slide.d); slide.r.dispatchEvent(new Event("input", { bubbles: true })); if (t > slide.at + slide.d) slide = null; }
    const k = Math.max(0, cue.findLastIndex(c => t >= c - .15));
    if (k !== was) { was = k; cap.innerHTML = "<div>" + lines[k].split(" ").map(w => `<span>${w}</span>`).join(" ") + "</div>"; if (k === lines.length - 1) cap.style.fontSize = "64px"; }
    const show = (list, start, step, y) => [...list].forEach((s, n) => { const v = ease((t - start - n * step) / .5); s.style.opacity = v; s.style.transform = `translateY(${(1 - v) * y}px)`; });
    show(cap.querySelectorAll("span"), cue[k] - .15, .06, 26); show(scr().querySelectorAll(".view > *"), flip, .05, 16);
  };
}, [slug, lines, cue, SCENES[slug]]);
await page.evaluate(() => document.fonts.ready);

fs.mkdirSync(`${repo}/assets/video`, { recursive: true });
const out = `${repo}/${p.video.src}`, draft = `${dir}/film.mp4`, ids = lines.map((_, i) => i);
const sound = ids.map(i => `[${i + 1}:a]adelay=${Math.round(cue[i] * 1000)}:all=1[a${i}]`).join(";") + ";" + ids.map(i => `[a${i}]`).join("") + `amix=inputs=${ids.length}:normalize=0,loudnorm=I=-16:TP=-1.5,apad[a]`;
const ff = spawn("ffmpeg", ["-y", "-loglevel", "error", "-f", "image2pipe", "-framerate", FPS, "-c:v", "mjpeg", "-i", "-", ...ids.flatMap(i => ["-i", `${dir}/${i}.wav`]), "-filter_complex", sound, "-map", "0:v", "-map", "[a]", "-t", total.toFixed(2), "-c:v", "libx264", "-crf", "20", "-pix_fmt", "yuv420p", "-c:a", "aac", "-b:a", "128k", "-ar", "44100", "-movflags", "+faststart", draft], { stdio: ["pipe", "inherit", "inherit"] });
for (let f = 0; f < Math.ceil(total * FPS); f++) { await page.evaluate(t => at(t), f / FPS); if (!ff.stdin.write(await page.screenshot({ type: "jpeg", quality: 93 }))) await new Promise(r => ff.stdin.once("drain", r)); }
ff.stdin.end(); const code = await new Promise(r => ff.on("close", r)); await b.close();
if (code) process.exit(code);
fs.copyFileSync(draft, out); // only a finished film replaces the old one
execFileSync("ffmpeg", ["-y", "-loglevel", "error", "-ss", (cue[1] - .4).toFixed(2), "-i", out, "-frames:v", "1", "-q:v", "3", `${repo}/${p.video.poster}`]);
fs.rmSync(dir, { recursive: true });
console.log(slug, total.toFixed(1) + "s", (fs.statSync(out).size / 1e6).toFixed(2) + " MB", lines.length, "sentences");
