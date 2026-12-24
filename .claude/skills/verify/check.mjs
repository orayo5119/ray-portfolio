// Opens every page at desktop, phone and reduced-motion settings and tries to break it.
import { createServer } from "node:http";
import { readFile, mkdir } from "node:fs/promises";
import { existsSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { createRequire } from "node:module";
import { tmpdir } from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

const { chromium } = createRequire(import.meta.url)("playwright");
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../..");
const shots = path.resolve(process.argv[2] || path.join(tmpdir(), "ray-portfolio-shots"));
await mkdir(shots, { recursive: true });

const types = { ".html": "text/html", ".css": "text/css", ".js": "text/javascript", ".mp4": "video/mp4", ".svg": "image/svg+xml", ".png": "image/png", ".jpg": "image/jpeg", ".webp": "image/webp" };
const server = createServer(async (q, r) => {
  const file = path.join(root, decodeURIComponent(new URL(q.url, "http://x").pathname));
  if (!file.startsWith(root + path.sep)) return r.writeHead(403).end();
  try { const b = await readFile(file); r.writeHead(200, { "content-type": types[path.extname(file)] || "application/octet-stream" }).end(b); }
  catch { r.writeHead(404).end(); }
}).listen(0, "127.0.0.1");
await new Promise(r => server.once("listening", r));
const base = `http://127.0.0.1:${server.address().port}/`;

// GSAP normally comes from cdnjs. Where that is blocked, use the same version from npm.
let gsapDir = null;
const cdnOk = await fetch("https://cdnjs.cloudflare.com/ajax/libs/gsap/3.12.5/gsap.min.js", { signal: AbortSignal.timeout(8000) }).then(r => r.ok, () => false);
if (!cdnOk) {
  const dir = path.join(tmpdir(), "ray-portfolio-gsap");
  gsapDir = path.join(dir, "node_modules/gsap/dist");
  if (!existsSync(gsapDir)) { await mkdir(dir, { recursive: true }); execFileSync("npm", ["i", "--silent", "--no-save", "--prefix", dir, "gsap@3.12.5"]); }
}

const fails = [], todos = new Set();
let passed = 0;
const check = (ok, msg) => ok ? passed++ : fails.push(msg);

const browser = await chromium.launch();
const modes = {
  desktop: { viewport: { width: 1440, height: 900 } },
  phone: { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true },
  reduced: { viewport: { width: 1440, height: 900 }, reducedMotion: "reduce" },
};

async function open(ctx, url, where) {
  const page = await ctx.newPage();
  page.on("pageerror", e => fails.push(`${where}: script error: ${e.message}`));
  page.on("response", r => r.url().startsWith(base) && r.status() >= 400 && !r.url().endsWith("favicon.ico") && fails.push(`${where}: missing file ${r.url().slice(base.length)}`));
  await page.goto(base + url, { waitUntil: "load" });
  check(await page.evaluate(() => !!(window.gsap && window.ScrollTrigger)), `${where}: GSAP did not load`);
  return page;
}
const overflow = p => p.evaluate(() => [...document.querySelectorAll("body *")].filter(e => {
  const b = e.getBoundingClientRect();
  if (!b.width || b.right <= document.documentElement.clientWidth + 1) return false;
  for (let n = e.parentElement; n && n !== document.body; n = n.parentElement) if (getComputedStyle(n).overflowX !== "visible") return false;
  return getComputedStyle(e).position !== "fixed";
}).map(e => e.className || e.tagName).slice(0, 4));

async function run(mode, opts) {
  const ctx = await browser.newContext(opts);
  if (gsapDir) await ctx.route("https://cdnjs.cloudflare.com/**", r => r.fulfill({ path: path.join(gsapDir, path.basename(new URL(r.request().url()).pathname)), contentType: "text/javascript" }));

  const home = await open(ctx, "index.html", `${mode} home`);
  await home.waitForTimeout(800);
  await home.screenshot({ path: `${shots}/${mode}-1-hero.png` });
  const of = await overflow(home);
  check(!of.length, `${mode} home: wider than the screen: ${of}`);

  const lines = await home.evaluate(() => [...document.querySelectorAll(".tags")].map(h => {
    const t = [...h.querySelectorAll(".tag")], l = [...h.querySelectorAll("line")];
    return t.filter((x, i) => getComputedStyle(x).display === "none" && getComputedStyle(l[i]).display !== "none").length;
  }));
  check(!lines.some(Boolean), `${mode} home: ${lines.reduce((a, b) => a + b, 0)} leader lines point at hidden tags`);

  const pos = () => home.evaluate(() => [...document.querySelectorAll("#tags .tag")].map(t => t.style.left + t.style.top).join());
  const a = await pos(); await home.waitForTimeout(500); const moved = a !== await pos();
  check(mode === "desktop" ? moved : !moved, `${mode} home: tags ${moved ? "move" : "do not move"}`);

  if (mode === "desktop") {
    // hover needs a real pointer; the tag drifts, so aim a few times
    let hot = 0;
    for (let i = 0; i < 6 && !hot; i++) {
      const b = await home.locator("#tags .tag").first().boundingBox();
      await home.mouse.move(b.x + b.width / 2, b.y + b.height / 2);
      await home.waitForTimeout(120);
      hot = await home.locator("#tags.has-hot .tag.hot").count();
    }
    check(hot === 1, "desktop home: hovering a tag does not gather its group");
    await home.waitForTimeout(900);
    await home.screenshot({ path: `${shots}/${mode}-2-tag-hover.png` });
    await home.mouse.move(720, 5);
    // a resize while a tag is hovered must not leave the cloud stuck
    await home.setViewportSize({ width: 1024, height: 700 }); await home.waitForTimeout(300);
    await home.setViewportSize(opts.viewport); await home.waitForTimeout(300);
    check(!await home.locator("#tags.has-hot").count(), "desktop home: tag cloud stuck after resize");
  }

  // tags on screen and off the text; sampled over time on desktop because they drift
  const stray = () => home.evaluate(() => {
    const box = e => e.getBoundingClientRect(), W = document.documentElement.clientWidth, bad = new Set();
    for (const [cloud, texts] of [["#tags", [".hero-sub", ".hero-cta"]]])
      document.querySelectorAll(`${cloud} .tag`).forEach(t => {
        const b = box(t);
        if (b.left < 0 || b.right > W) bad.add(`${t.textContent} off screen`);
        texts.map(s => document.querySelector(s)).forEach(e => { const c = box(e); if (b.left < c.right && b.right > c.left && b.top < c.bottom && b.bottom > c.top) bad.add(`${t.textContent} covers text`); });
      });
    return [...bad];
  });
  const strays = new Set();
  for (let i = 0; i < (mode === "desktop" ? 8 : 1); i++) { (await stray()).forEach(x => strays.add(x)); await home.waitForTimeout(250); }
  check(await home.locator(".bar nav a[href^='mailto:']").isVisible(), `${mode} home: no email link in the header`);

  check(!strays.size, `${mode} home: tags: ${[...strays].join(", ")}`);

  const projects = await home.evaluate(() => window.PROJECTS);
  const ready = projects.filter(p => p.story.length);
  const links = await home.locator("#workList .more").evaluateAll(x => x.map(e => e.getAttribute("href")));
  check(links.length === ready.length && links.length > 0, `${mode} home: ${links.length} links for ${ready.length} finished projects`);
  check(await home.locator("#xpList li").count() > 0, `${mode} home: experience is empty`);

  // read down the whole page, then nothing may be left half faded
  const readDown = async p => {
    const h = await p.evaluate(() => document.body.scrollHeight);
    for (let y = 0; y < h; y += 500) { await p.evaluate(v => scrollTo({ top: v, behavior: "instant" }), y); await p.waitForTimeout(110); }
    await p.waitForTimeout(1300);
  };
  const faded = p => p.evaluate(() => [...document.querySelectorAll(".w")].filter(e => +getComputedStyle(e).opacity < 0.99).map(e => e.textContent).slice(0, 5));
  await home.locator("#about").scrollIntoViewIfNeeded(); await home.waitForTimeout(500);
  await home.screenshot({ path: `${shots}/${mode}-2-intro.png` });
  await readDown(home);
  const f = await faded(home); check(!f.length, `${mode} home: text left faded: ${f}`);
  await home.screenshot({ path: `${shots}/${mode}-4-end.png` });
  await home.locator(".work").first().scrollIntoViewIfNeeded(); await home.waitForTimeout(400);
  await home.screenshot({ path: `${shots}/${mode}-3-work.png`, fullPage: true });

  // every demo: every tab draws something new, and every control does something
  await Promise.all(ready.map(async p => {
    const where = `${mode} ${p.slug} demo`, stage = home.locator(`[data-demo="${p.slug}"]`);
    check(!(await stage.innerText()).match(/undefined|NaN|\[object/), `${where}: broken text`);
    const res = await stage.evaluate(el => {
      const bad = [], html = () => el.querySelector(".screen").innerHTML, tabs = [...el.querySelectorAll("[data-tab]")], seen = new Set();
      tabs.forEach(t => {
        t.click(); seen.add(html());
        const v = el.querySelector(".view");
        if (v.scrollWidth > v.clientWidth + 1) bad.push(`${t.textContent} is too wide`);
        if (v.scrollHeight > v.clientHeight + 1) bad.push(`${t.textContent} is cut off`);
        el.querySelectorAll(".view button").forEach(b => { if (b.getBoundingClientRect().height < 28) bad.push(`"${b.textContent.trim()}" is too small to tap`); });
        const n = el.querySelectorAll("[data-act]").length;
        for (let i = 0; i < n; i++) {
          t.click();
          const b = el.querySelectorAll("[data-act]")[i];
          if (!b || b.disabled || b.getAttribute("aria-pressed") === "true") continue;
          const was = html(), name = b.textContent.trim(); b.click();
          if (html() === was) bad.push(`"${name}" on ${t.textContent} does nothing`);
          if (/undefined|NaN|\[object/.test(html())) bad.push(`"${name}" breaks the text`);
        }
      });
      if (seen.size !== tabs.length) bad.push("two tabs look the same");
      return bad;
    });
    check(!res.length, `${where}: ${[...new Set(res)].join("; ")}`);
  }));
  const counted = await home.locator("[data-count]").allInnerTexts(), want = ready.flatMap(p => (p.results || []).map(r => r.value));
  check(counted.join() === want.join(), `${mode} home: result numbers show ${counted}, not ${want}`);
  await home.close();

  if (mode === "desktop") for (const p of projects) {
    if (!p.story.length) todos.add(`${p.name}: case study not written`);
    else { if (!p.video) todos.add(`${p.name}: no intro film`); if (!p.results) todos.add(`${p.name}: no confirmed result number`); }
  }

  await Promise.all(links.map(async (href, i) => {
    const where = `${mode} ${ready[i].slug}`;
    const p = await open(ctx, href, where);
    check(await p.locator("#pTitle").innerText() === ready[i].name, `${where}: wrong title`);
    const w = await overflow(p);
    check(!w.length, `${where}: wider than the screen: ${w}`);
    await p.waitForTimeout(900);
    await p.screenshot({ path: `${shots}/${mode}-5-${ready[i].slug}.png` });
    if (ready[i].video) {
      const ok = await p.evaluate(async () => { const v = document.querySelector("#pFilm video"); v.muted = true; await v.play().catch(() => {}); await new Promise(r => setTimeout(r, 1200)); const t = v.currentTime; v.pause(); return t > 0 && v.duration > 5; });
      check(ok, `${where}: intro film does not play`);
      // the films run at 1.7 to 2 words a second, pauses included; much faster means the end is missing
      const [secs, words] = await p.evaluate(() => [document.querySelector("#pFilm video").duration, document.querySelector("#pFilm details p").textContent.split(/\s+/).length]);
      check(secs > words / 2.1, `${where}: intro film looks cut off: ${secs.toFixed(1)}s for ${words} words`);
    }
    if (mode !== "phone") for (const [k, b] of ready[i].story.entries()) {
      await p.locator(".beat").nth(k).evaluate(e => { const r = e.getBoundingClientRect(); scrollTo({ top: scrollY + r.top + r.height / 2 - innerHeight / 2, behavior: "instant" }); });
      await p.waitForTimeout(700);
      check(await p.locator("#pStage [data-tab][aria-pressed=true]").getAttribute("data-tab") === String(b.step), `${where}: demo does not follow beat ${k + 1}`);
      const s = await p.locator("#pStage").boundingBox();
      check(s.y >= -1 && s.y + s.height <= opts.viewport.height + 1, `${where}: demo is cut off beside beat ${k + 1} (${Math.round(s.y)} to ${Math.round(s.y + s.height)})`);
      if (k === 1) await p.screenshot({ path: `${shots}/${mode}-6-${ready[i].slug}.png` });
    }
    await readDown(p);
    const f = await faded(p); check(!f.length, `${where}: text left faded: ${f}`);
    check((await p.locator("#pNext").getAttribute("href")) === links[(i + 1) % links.length], `${where}: wrong next link`);
    await p.close();
  }));

  const bad = await open(ctx, "project.html?p=does-not-exist", `${mode} unknown project`);
  check((await bad.locator("#pTitle").innerText()).length > 0, `${mode}: unknown project shows a blank page`);
  await ctx.close();
}

try { await Promise.all(Object.entries(modes).map(m => run(...m))); }
finally { await browser.close(); server.close(); }

fails.forEach(f => console.log("FAIL", f));
todos.forEach(t => console.log("TODO", t));
console.log(`${passed} passed, ${fails.length} failed, ${todos.size} content to-dos. Screenshots: ${shots}`);
process.exitCode = fails.length ? 1 : 0;
