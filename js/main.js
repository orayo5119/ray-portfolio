(function () {
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const mobile = matchMedia("(max-width: 820px)").matches;

  /* ── Tag cloud: labels on leader lines converging on a heading ──
     `place` returns each tag's home position. Tags then wander around
     home continuously and gravitate toward the cursor (Synapser-style);
     lines are redrawn every frame from the heading's edge to the tag. */
  const pointer = { x: -1e4, y: -1e4 };
  addEventListener("pointermove", e => { pointer.x = e.clientX; pointer.y = e.clientY; });
  addEventListener("pointerleave", () => { pointer.x = -1e4; pointer.y = -1e4; });

  function tagCloud(host, anchor, tags, place, avoid = []) {
    // accept a flat array or {group: [tags]} — flatten to {t, g} items
    const all = Array.isArray(tags)
      ? tags.map(t => ({ t, g: null }))
      : Object.entries(tags).flatMap(([g, arr]) => arr.map(t => ({ t, g })));
    // phones only have room for a few, spread evenly around the name
    const items = mobile ? all.filter((_, i) => i % 3 === 0) : all;
    if (!host || !anchor || !items.length) return;
    const svgNS = "http://www.w3.org/2000/svg";
    const svg = document.createElementNS(svgNS, "svg");
    host.appendChild(svg);
    const nodes = [];
    let ctx = null;
    let hot = null; // hovered node: its group gathers around it

    function layout() {
      svg.innerHTML = "";
      host.querySelectorAll(".tag").forEach(n => n.remove());
      nodes.length = 0;
      hot = null; host.classList.remove("has-hot");
      const hostBox = host.getBoundingClientRect(), box = anchor.getBoundingClientRect();
      ctx = {
        W: host.clientWidth, H: host.clientHeight,
        cx: box.left - hostBox.left + box.width / 2,
        cy: box.top - hostBox.top + box.height / 2,
        rx: box.width / 2, ry: box.height / 2,
        n: items.length,
        // text the tags must not cover, in host coordinates
        blocks: avoid.filter(Boolean).map(el => {
          const b = el.getBoundingClientRect();
          return { l: b.left - hostBox.left, r: b.right - hostBox.left, t: b.top - hostBox.top, b: b.bottom - hostBox.top };
        })
      };

      items.forEach(({ t, g }, i) => {
        const line = document.createElementNS(svgNS, "line");
        svg.appendChild(line);
        const span = document.createElement("span");
        span.className = "tag"; span.textContent = t;
        host.appendChild(span);
        const size = { w: span.offsetWidth / 2, h: span.offsetHeight / 2 };
        const home = place(i, ctx);
        const [px, py] = keepClear(home.px, home.py, size);
        // wander phases/speeds vary per tag so the drift looks organic
        const node = {
          line, span, g, size, hx: px, hy: py, x: px, y: py,
          p1: i * 2.399, p2: i * 1.731 + 1.2,
          s1: 0.11 + (i % 5) * 0.017, s2: 0.09 + (i % 7) * 0.013
        };
        nodes.push(node);
        draw(node);

        // hovering a tag gathers its group around it and mutes the rest
        if (g && !reduce && !mobile) {
          span.addEventListener("mouseenter", () => {
            hot = node; node.fx = node.x; node.fy = node.y; // freeze the gather point
            host.classList.add("has-hot");
            span.classList.add("hot");
            nodes.forEach(n => {
              const out = n.g !== node.g;
              n.span.classList.toggle("mute", out);
              n.line.classList.toggle("mute", out);
            });
          });
          span.addEventListener("mouseleave", () => {
            hot = null;
            host.classList.remove("has-hot");
            span.classList.remove("hot");
            nodes.forEach(n => { n.span.classList.remove("mute"); n.line.classList.remove("mute"); });
          });
        }
      });
    }

    // nearest spot that stays on screen and off the protected text
    function keepClear(x, y, { w, h }) {
      const GAP = 10;
      const inX = v => Math.min(Math.max(v, w + GAP), ctx.W - w - GAP);
      const inY = v => Math.min(Math.max(v, h + GAP), ctx.H - h - GAP);
      x = inX(x); y = inY(y);
      ctx.blocks.forEach(b => {
        const l = b.l - w - GAP, r = b.r + w + GAP, t = b.t - h - GAP, bt = b.b + h + GAP;
        if (x <= l || x >= r || y <= t || y >= bt) return;
        const exits = [[l, y], [r, y], [x, t], [x, bt]].filter(([ex, ey]) => ex === inX(ex) && ey === inY(ey));
        exits.sort((p, q) => Math.hypot(p[0] - x, p[1] - y) - Math.hypot(q[0] - x, q[1] - y));
        if (exits.length) [x, y] = exits[0];
      });
      return [x, y];
    }

    function draw(n) {
      // leader line meets the heading's edge on the ray toward the tag
      const ang = Math.atan2(n.y - ctx.cy, n.x - ctx.cx);
      n.line.setAttribute("x1", ctx.cx + Math.cos(ang) * ctx.rx * 0.92);
      n.line.setAttribute("y1", ctx.cy + Math.sin(ang) * ctx.ry * 0.92);
      n.line.setAttribute("x2", n.x); n.line.setAttribute("y2", n.y);
      n.span.style.left = n.x + "px"; n.span.style.top = n.y + "px";
    }

    // ease overlapping labels apart
    function separate(k) {
      nodes.forEach((a, i) => nodes.slice(i + 1).forEach(b => {
        const ox = a.size.w + b.size.w + 8 - Math.abs(a.x - b.x), oy = a.size.h + b.size.h + 2 - Math.abs(a.y - b.y);
        if (ox <= 0 || oy <= 0) return;
        const s = (a.y <= b.y ? 1 : -1) * oy * k;
        if (a !== hot) [a.x, a.y] = keepClear(a.x, a.y - s, a.size);
        if (b !== hot) [b.x, b.y] = keepClear(b.x, b.y + s, b.size);
      }));
    }

    layout();
    addEventListener("resize", layout);
    document.fonts?.ready.then(layout); // text sizes change once the web font arrives
    if (reduce || mobile) return;

    const AMP = 0.055;      // wander amplitude, fraction of host size
    const PULL_R = 300;     // cursor influence radius (px)
    const PULL = 0.8;       // how close attracted tags get to the cursor
    let running = false;

    function tick(now) {
      const t = now / 1000;
      const hostBox = host.getBoundingClientRect();
      // sleep while off-screen
      if (hostBox.bottom < 0 || hostBox.top > innerHeight) { running = false; return; }
      const mx = pointer.x - hostBox.left, my = pointer.y - hostBox.top;

      const kin = hot ? nodes.filter(n => n !== hot && n.g === hot.g) : null;

      nodes.forEach(n => {
        let tx, ty, ease = 0.045;

        if (hot && n === hot) {
          // hovered tag holds still so its group has a stable point to gather on
          tx = hot.fx; ty = hot.fy; ease = 0.12;
        } else if (hot && n.g === hot.g) {
          // group-mates ring up around the hovered tag, breathing slightly
          const idx = kin.indexOf(n);
          const a = (idx / kin.length) * Math.PI * 2 - Math.PI / 2 + Math.sin(t * 0.4 + idx) * 0.12;
          const r = 78 + (idx % 2) * 26;
          tx = hot.fx + Math.cos(a) * r * 1.35; // wider than tall: labels are wide
          ty = hot.fy + Math.sin(a) * r * 0.75;
          ease = 0.09;
        } else {
          // slow figure-eight wander around home
          tx = n.hx + Math.sin(t * n.s1 * 2 * Math.PI + n.p1) * ctx.W * AMP
                    + Math.sin(t * n.s2 * 3.1 + n.p2) * ctx.W * AMP * 0.4;
          ty = n.hy + Math.cos(t * n.s2 * 2 * Math.PI + n.p2) * ctx.H * AMP
                    + Math.cos(t * n.s1 * 2.3 + n.p1) * ctx.H * AMP * 0.4;
          // cursor gravity: nearer tags are pulled harder (off while a group is gathered)
          if (!hot) {
            const dx = mx - tx, dy = my - ty, d = Math.hypot(dx, dy);
            if (d < PULL_R) {
              const k = (1 - d / PULL_R) ** 2 * PULL;
              tx += dx * k; ty += dy * k;
            }
          }
        }
        [tx, ty] = keepClear(tx, ty, n.size);
        // ease toward target for organic lag
        n.x += (tx - n.x) * ease;
        n.y += (ty - n.y) * ease;
      });
      separate(0.12);
      nodes.forEach(draw);
      requestAnimationFrame(tick);
    }

    function wake() { if (!running) { running = true; requestAnimationFrame(tick); } }
    wake();
    addEventListener("scroll", wake, { passive: true });
  }

  // hero: a full ring around the centred name
  tagCloud(document.getElementById("tags"), document.querySelector(".hero-name"), window.TAGS || [],
    (i, c) => {
      const a = (i / c.n) * Math.PI * 2 + 0.35;
      return {
        px: c.cx + Math.cos(a) * (c.rx + c.W * 0.12 + (i % 3) * c.W * 0.04),
        py: c.cy + Math.sin(a) * (c.ry + c.H * 0.16 + (i % 2) * c.H * 0.06)
      };
    }, [document.querySelector(".hero-sub"), document.querySelector(".hero-cta")]);

  /* ── Results: large numbers, shared with the project page ── */
  window.resultsHTML = p => !p.results ? "" : `<dl class="results">${p.results.map(r => `<div><dt>${r.label}</dt><dd data-count>${r.value}</dd></div>`).join("")}</dl>`;

  /* ── Work: one line beside a live demo ── */
  const work = document.getElementById("workList");
  (window.PROJECTS || []).forEach(p => {
    if (!work) return;
    const el = document.createElement("article");
    el.className = "work";
    if (!p.story.length) {
      el.classList.add("is-soon");
      el.innerHTML = `<h3>${p.name}</h3><p>${p.line}</p>`;
    } else {
      el.innerHTML = `
        <div class="work-text">
          <h3><a href="project.html?p=${p.slug}">${p.name}</a></h3>
          <p class="work-line">${p.line}</p>
          ${resultsHTML(p)}
          <a class="more" href="project.html?p=${p.slug}" aria-label="See ${p.name}">See the project</a>
        </div>
        <div class="stage" data-demo="${p.slug}"></div>`;
    }
    work.appendChild(el);
  });

  /* ── Experience ── */
  const xp = document.getElementById("xpList");
  if (xp) xp.innerHTML = (window.EXPERIENCE || []).map(x => `<li>
      <span class="xp-place">${x.slug ? `<a href="project.html?p=${x.slug}">${x.place}</a>` : x.place}</span>
      <span>${x.role}</span><span class="xp-when">${x.when}</span></li>`).join("");

  /* ── Demos: play through once on arrival, then they belong to the visitor ── */
  document.querySelectorAll("#workList .stage").forEach(el => {
    const demo = mountDemo(el, el.dataset.demo);
    if (reduce) return;
    let timers = [];
    const stop = () => { timers.forEach(clearTimeout); timers = []; };
    el.addEventListener("pointerdown", stop); el.addEventListener("keydown", stop); el.addEventListener("focusin", stop);
    new IntersectionObserver(([e], io) => {
      if (!e.isIntersecting) return;
      io.disconnect();
      for (let i = 1; i < demo.count; i++) timers.push(setTimeout(() => demo.go(i), i * 1100));
    }, { threshold: 0.6 }).observe(el);
  });

  /* ── Header: tuck away while reading down, return on the way up ── */
  let lastY = scrollY;
  addEventListener("scroll", () => {
    const y = scrollY;
    if (Math.abs(y - lastY) < 6) return;
    document.body.classList.toggle("bar-away", y > lastY && y > 120);
    lastY = y;
  }, { passive: true });
  document.querySelector(".bar").addEventListener("focusin", () => document.body.classList.remove("bar-away"));
})();
