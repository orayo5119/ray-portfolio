/* Shared helper: build a video block, or a placeholder if no file yet */
function makeVid(project, extraClass = "") {
  const el = document.createElement("div");
  el.className = `vid ${extraClass}`;
  el.style.setProperty("--c1", project.hue[0]);
  el.style.setProperty("--c2", project.hue[1]);
  if (project.video) {
    const v = document.createElement("video");
    v.src = project.video; v.muted = true; v.loop = true; v.playsInline = true; v.autoplay = true;
    v.setAttribute("aria-hidden", "true");
    el.appendChild(v);
  } else {
    el.classList.add("is-placeholder");
  }
  return el;
}
window.makeVid = makeVid;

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

  function tagCloud(host, anchor, tags, place) {
    // accept a flat array or {group: [tags]} — flatten to {t, g} items
    const items = Array.isArray(tags)
      ? tags.map(t => ({ t, g: null }))
      : Object.entries(tags).flatMap(([g, arr]) => arr.map(t => ({ t, g })));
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
      const hostBox = host.getBoundingClientRect(), box = anchor.getBoundingClientRect();
      ctx = {
        W: host.clientWidth, H: host.clientHeight,
        cx: box.left - hostBox.left + box.width / 2,
        cy: box.top - hostBox.top + box.height / 2,
        rx: box.width / 2, ry: box.height / 2,
        n: items.length
      };

      items.forEach(({ t, g }, i) => {
        const line = document.createElementNS(svgNS, "line");
        svg.appendChild(line);
        const span = document.createElement("span");
        span.className = "tag"; span.textContent = t;
        host.appendChild(span);
        const { px, py } = place(i, ctx);
        // wander phases/speeds vary per tag so the drift looks organic
        const node = {
          line, span, g, hx: px, hy: py, x: px, y: py,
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

    function draw(n) {
      // leader line meets the heading's edge on the ray toward the tag
      const ang = Math.atan2(n.y - ctx.cy, n.x - ctx.cx);
      n.line.setAttribute("x1", ctx.cx + Math.cos(ang) * ctx.rx * 0.92);
      n.line.setAttribute("y1", ctx.cy + Math.sin(ang) * ctx.ry * 0.92);
      n.line.setAttribute("x2", n.x); n.line.setAttribute("y2", n.y);
      n.span.style.left = n.x + "px"; n.span.style.top = n.y + "px";
    }

    layout();
    addEventListener("resize", layout);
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
        // ease toward target for organic lag
        n.x += (tx - n.x) * ease;
        n.y += (ty - n.y) * ease;
        draw(n);
      });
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
    });

  // works: heading sits bottom-left and the list owns the right column,
  // so fan the tags up over the open space above the heading only
  tagCloud(document.getElementById("workTags"), document.getElementById("worksHeading"), window.WORK_TAGS || [],
    (i, c) => {
      const a = Math.PI * 1.12 + (i / (c.n - 1)) * Math.PI * 0.76;
      return {
        px: c.cx + Math.cos(a) * c.rx * 0.88,
        py: c.cy + Math.sin(a) * (c.ry + c.H * 0.24 + (i % 2) * c.H * 0.06)
      };
    });

  /* ── Dive: scale the frame until it fills the viewport ── */
  const frame = document.getElementById("diveFrame");
  if (frame && window.gsap && !mobile && !reduce) {
    gsap.registerPlugin(ScrollTrigger);
    const fit = () => Math.max(innerWidth / frame.offsetWidth, innerHeight / frame.offsetHeight) * 1.02;
    gsap.timeline({
      scrollTrigger: { trigger: "#dive", start: "top top", end: "bottom bottom", scrub: 0.6, invalidateOnRefresh: true }
    })
    .fromTo(frame, { scale: 0.6 }, { scale: fit, ease: "none", duration: 1 })
    .to(".dive-title", { opacity: 0, scale: 1.3, ease: "none", duration: 0.4 }, 0.45);
    addEventListener("resize", () => ScrollTrigger.refresh());
  } else if (frame && window.gsap) {
    // mobile / reduced motion: gentle fade-in instead of zoom
    gsap.registerPlugin(ScrollTrigger);
    gsap.from(frame, { opacity: 0, y: 24, duration: 0.8, scrollTrigger: { trigger: frame, start: "top 85%" } });
  }

  /* ── Index: list + background video swap ── */
  const list = document.getElementById("indexList");
  const bg = document.getElementById("indexBg");
  if (list && bg) {
    const vids = {};
    (window.PROJECTS || []).forEach((p, i) => {
      const v = makeVid(p); bg.appendChild(v); vids[p.slug] = v;
      const li = document.createElement("li");
      li.innerHTML = `<a href="project.html?p=${p.slug}" data-slug="${p.slug}">
          <span class="yr">${p.year}</span><span>${p.name}</span><span class="yr">→</span>
          <span class="tg">${p.tagline}</span></a>`;
      list.appendChild(li);
      if (i === 0) v.classList.add("is-active");
    });
    const activate = slug => {
      Object.values(vids).forEach(v => v.classList.remove("is-active"));
      vids[slug] && vids[slug].classList.add("is-active");
    };
    list.addEventListener("pointerover", e => { const a = e.target.closest("a"); a && activate(a.dataset.slug); });
    list.addEventListener("focusin", e => { const a = e.target.closest("a"); a && activate(a.dataset.slug); });

    // index bg is fixed; only show it while the index section is in view
    const idx = document.getElementById("works");
    const io = new IntersectionObserver(([en]) => { bg.style.opacity = en.isIntersecting ? 1 : 0; }, { threshold: 0.02 });
    bg.style.transition = "opacity .5s"; io.observe(idx);
  }
})();
