/* Type motion shared by both pages. Without GSAP, or with reduced motion, text is simply there. */
(function () {
  if (!window.gsap || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  gsap.registerPlugin(ScrollTrigger);

  // wrap every word, keeping links and screen-reader text intact
  function words(el) {
    const out = [];
    const walk = node => [...node.childNodes].forEach(n => {
      if (n.nodeType === 1) return walk(n);
      if (n.nodeType !== 3 || !n.textContent.trim()) return;
      const frag = document.createDocumentFragment();
      n.textContent.split(/(\s+)/).forEach(t => {
        if (!t.trim()) return frag.append(t);
        const s = document.createElement("span");
        s.className = "w"; s.textContent = t; out.push(s); frag.append(s);
      });
      n.replaceWith(frag);
    });
    walk(el);
    return out;
  }

  // intro: words darken as you read down
  document.querySelectorAll("[data-read]").forEach(el => {
    gsap.fromTo(words(el), { opacity: 0.22 }, { opacity: 1, stagger: 0.1, ease: "none",
      scrollTrigger: { trigger: el, start: "top 80%", end: "bottom 60%", scrub: true } });
  });

  // headings: words rise into place once
  document.querySelectorAll("h1[data-rise], .work h3, .beat h2, .xp h2, .contact h2").forEach(el => {
    gsap.from(words(el), { yPercent: 60, opacity: 0, duration: 0.7, stagger: 0.04, ease: "power3.out",
      scrollTrigger: { trigger: el, start: "top 88%" } });
  });
  // result numbers count up once, and always finish on the exact text from the data file
  document.querySelectorAll("[data-count]").forEach(el => {
    const full = el.textContent, m = full.match(/[\d,.]*\d/);
    if (!m) return;
    const end = +m[0].replace(/,/g, ""), dp = (m[0].split(".")[1] || "").length, n = { v: 0 };
    el.style.minWidth = el.offsetWidth + "px";
    gsap.to(n, { v: end, duration: 1.4, ease: "power2.out", scrollTrigger: { trigger: el, start: "top 88%" },
      onUpdate: () => { el.textContent = full.replace(m[0], n.v.toLocaleString("en-US", { minimumFractionDigits: dp, maximumFractionDigits: dp })); },
      onComplete: () => { el.textContent = full; } });
  });
  document.fonts?.ready.then(() => ScrollTrigger.refresh());
})();
