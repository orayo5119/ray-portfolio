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
  return getComputedStyle(e).position !== "fixed" && !e.closest(".index-bg");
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
    for (const [cloud, texts] of [["#tags", [".hero-sub", ".hero-cta"]], ["#workTags", ["#worksHeading", "#indexList"]]])
      document.querySelectorAll(`${cloud} .tag`).forEach(t => {
        const b = box(t);
        if (b.left < 0 || b.right > W) bad.add(`${t.textContent} off screen`);
        texts.map(s => document.querySelector(s)).forEach(e => { const c = box(e); if (b.left < c.right && b.right > c.left && b.top < c.bottom && b.bottom > c.top) bad.add(`${t.textContent} covers text`); });
      });
    return [...bad];
  });
  const strays = new Set();
  const headerLight = () => home.evaluate(() => getComputedStyle(document.querySelector(".wordmark")).color === "rgb(255, 255, 255)");
  for (let i = 0; i < (mode === "desktop" ? 8 : 1); i++) { (await stray()).forEach(x => strays.add(x)); await home.waitForTimeout(250); }
  check(!await headerLight(), `${mode} home: header is white on the white hero`);
  check(await home.locator(".bar nav a[href^='mailto:']").isVisible(), `${mode} home: no email link in the header`);

  const top = s => home.evaluate(q => document.querySelector(q).getBoundingClientRect().top + scrollY, s);
  const jump = async y => { await home.evaluate(v => scrollTo({ top: v, behavior: "instant" }), y); await home.waitForTimeout(1300); };
  if (mode === "desktop") {
    await jump(await top("#works") - opts.viewport.height);
    const f = await home.locator("#diveFrame").boundingBox();
    check(f.width >= opts.viewport.width && f.height >= opts.viewport.height, "desktop home: dive does not fill the screen");
  }
  await jump(await top("#works"));
  check(await headerLight(), `${mode} home: header is not white over the works section`);
  for (let i = 0; i < (mode === "desktop" ? 8 : 1); i++) { (await stray()).forEach(x => strays.add(x)); await home.waitForTimeout(250); }
  check(!strays.size, `${mode} home: tags: ${[...strays].join(", ")}`);
  await home.screenshot({ path: `${shots}/${mode}-3-works.png` });
  await jump(await home.evaluate(() => document.body.scrollHeight));
  await home.screenshot({ path: `${shots}/${mode}-4-end.png` });

  const links = await home.locator("#indexList a").evaluateAll(x => x.map(e => e.getAttribute("href")));
  const projects = await home.evaluate(() => window.PROJECTS);
  const ready = projects.filter(p => p.sections.length);
  check(links.length === ready.length && links.length > 0, `${mode} home: ${links.length} links for ${ready.length} finished projects`);
  if (mode === "desktop") {
    for (let i = 0; i < projects.length; i++) {
      if (!projects[i].sections.length) continue;
      await home.locator(`#indexList a[data-slug="${projects[i].slug}"]`).focus();
      const on = await home.evaluate(() => [...document.querySelectorAll("#indexBg .vid")].findIndex(v => v.classList.contains("is-active")));
      check(on === i, `desktop home: background does not follow keyboard focus on ${projects[i].name}`);
    }
    for (const p of projects) {
      if (/^(Describe the|How you worked:|What shipped and)/.test(p.sections.map(s => s.body).find(b => /^(Describe the|How you worked:|What shipped and)/.test(b)) || "")) todos.add(`${p.name}: case study still shows the template instructions to visitors`);
      if (!p.sections.length) todos.add(`${p.name}: case study not written`);
      if (!p.video) todos.add(`${p.name}: no video`);
      const n = p.sections.filter(s => !s.image).length;
      if (n) todos.add(`${p.name}: ${n} of ${p.sections.length} images missing`);
    }
  }
  await home.close();

  await Promise.all(links.map(async (href, i) => {
    const where = `${mode} ${ready[i].slug}`;
    const p = await open(ctx, href, where);
    check(await p.locator("#pTitle").innerText() === ready[i].name, `${where}: wrong title`);
    check(await p.evaluate(() => getComputedStyle(document.querySelector(".wordmark")).color) === "rgb(255, 255, 255)", `${where}: header is not white over the hero`);
    const w = await overflow(p);
    check(!w.length, `${where}: wider than the screen: ${w}`);
    if (i === 0) await p.screenshot({ path: `${shots}/${mode}-5-project.png` });
    const cases = p.locator(".case");
    for (let k = 0; k < await cases.count(); k++) { await cases.nth(k).scrollIntoViewIfNeeded(); await p.evaluate(e => scrollBy({ top: 400, behavior: "instant" })); await p.waitForTimeout(250); }
    await p.waitForTimeout(1300);
    const dim = await p.evaluate(() => [...document.querySelectorAll(".case > *")].filter(e => +getComputedStyle(e).opacity < 0.99).length);
    check(!dim, `${where}: ${dim} blocks never finished fading in`);
    const tabs = p.locator(".steps button");
    if (await tabs.count() > 1) {
      const before = await p.locator(".case").last().locator(".case-media").innerHTML();
      const tapped = await tabs.last().click({ timeout: 4000 }).then(() => true, () => false);
      check(tapped && await tabs.last().getAttribute("aria-selected") === "true", `${where}: last step tab cannot be selected`);
      if (tapped) check(await p.locator(".case").last().locator(".case-media").innerHTML() !== before, `${where}: step tabs change nothing on the page`);
    }
    if (i === 0) await p.screenshot({ path: `${shots}/${mode}-6-case.png` });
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
