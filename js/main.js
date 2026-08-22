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
     `place` returns each tag's position; lines are drawn back to the
     heading's edge along the direction the tag actually sits in. */
  function tagCloud(host, anchor, tags, place) {
    if (!host || !anchor || !tags.length) return;
    const svgNS = "http://www.w3.org/2000/svg";
    const svg = document.createElementNS(svgNS, "svg");
    host.appendChild(svg);
    const nodes = [];

    function layout() {
      svg.innerHTML = "";
      host.querySelectorAll(".tag").forEach(n => n.remove());
      nodes.length = 0;
      const hostBox = host.getBoundingClientRect(), box = anchor.getBoundingClientRect();
      const ctx = {
        W: host.clientWidth, H: host.clientHeight,
        cx: box.left - hostBox.left + box.width / 2,
        cy: box.top - hostBox.top + box.height / 2,
        rx: box.width / 2, ry: box.height / 2,
        n: tags.length
      };

      tags.forEach((t, i) => {
        const { px, py } = place(i, ctx);
        // meet the heading's edge on the ray pointing at this tag
        const ang = Math.atan2(py - ctx.cy, px - ctx.cx);
        const ax = ctx.cx + Math.cos(ang) * ctx.rx * 0.92;
        const ay = ctx.cy + Math.sin(ang) * ctx.ry * 0.92;

        const line = document.createElementNS(svgNS, "line");
        line.setAttribute("x1", ax); line.setAttribute("y1", ay);
        line.setAttribute("x2", px); line.setAttribute("y2", py);
        svg.appendChild(line);

        const span = document.createElement("span");
        span.className = "tag"; span.textContent = t;
        span.style.left = px + "px"; span.style.top = py + "px";
        host.appendChild(span);
        nodes.push({ line, span, px, py });
      });
    }
    layout();
    addEventListener("resize", layout);

    // subtle parallax on pointer
    if (!reduce && !mobile) {
      addEventListener("pointermove", e => {
        const dx = (e.clientX / innerWidth - 0.5), dy = (e.clientY / innerHeight - 0.5);
        nodes.forEach((n, i) => {
          const k = 6 + (i % 4) * 4;
          const x = n.px + dx * k, y = n.py + dy * k;
          n.span.style.left = x + "px"; n.span.style.top = y + "px";
          n.line.setAttribute("x2", x); n.line.setAttribute("y2", y);
        });
      });
    }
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
