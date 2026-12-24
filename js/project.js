(function () {
  const P = window.PROJECTS || [];
  const slug = new URLSearchParams(location.search).get("p") || (P[0] && P[0].slug);
  const found = P.findIndex(p => p.slug === slug);
  const i = found >= 0 ? found : Math.max(0, P.findIndex(p => p.sections.length));
  const p = P[i];
  if (!p) return;

  document.title = `${p.name} — Ray Lin`;
  document.getElementById("pLabel").textContent = `${p.role} · ${p.year}`;
  document.getElementById("pTitle").textContent = p.name;
  document.getElementById("pTagline").textContent = p.tagline;

  const hero = document.getElementById("pHero");
  hero.prepend(window.makeVid(p));

  document.getElementById("pFacts").innerHTML = p.metrics
    .map(m => `<div><dt>${m.label}</dt><dd>${m.value}</dd></div>`).join("");

  const body = document.getElementById("pBody");
  p.sections.forEach((s, n) => {
    const sec = document.createElement("section");
    // no image yet: the words take the full row instead of sitting beside an empty box
    sec.className = s.image ? "case" : "case is-text";
    const media = s.image ? `<div class="case-media"><img src="${s.image}" alt="${s.title}: ${p.name}"></div>` : "";
    const steps = n === p.sections.length - 1 && p.steps
      ? `<ol class="steps">${p.steps.map(st => `<li>${st}</li>`).join("")}</ol>`
      : "";
    sec.innerHTML = `
      ${media}
      <div class="case-text">
        <h2>${s.title}</h2>
        <div><p>${s.body}</p>${steps}</div>
      </div>`;
    body.appendChild(sec);
  });

  // skip projects whose case study is not written yet
  let k = i;
  do k = (k + 1) % P.length; while (!P[k].sections.length && k !== i);
  const next = P[k];
  const a = document.getElementById("pNext");
  a.textContent = next.name; a.href = `project.html?p=${next.slug}`;

  // reveal on scroll
  if (window.gsap && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
    gsap.registerPlugin(ScrollTrigger);
    gsap.utils.toArray(".case").forEach(c => {
      gsap.from(c.children, { y: 32, opacity: 0, duration: 0.9, stagger: 0.12, ease: "power3.out",
        scrollTrigger: { trigger: c, start: "top 85%" } });
    });
  }
})();
