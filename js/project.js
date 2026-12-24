(function () {
  const P = window.PROJECTS || [];
  const slug = new URLSearchParams(location.search).get("p") || (P[0] && P[0].slug);
  const i = Math.max(0, P.findIndex(p => p.slug === slug));
  const p = P[i];
  if (!p) return;

  document.title = `${p.name} — Ray Lin`;
  document.getElementById("pLabel").textContent = `${p.role} · ${p.year}`;
  document.getElementById("pTitle").textContent = p.name;
  document.getElementById("pTagline").textContent = p.tagline;

  const hero = document.getElementById("pHero");
  hero.prepend(window.makeVid(p));

  const body = document.getElementById("pBody");
  p.sections.forEach((s, n) => {
    const sec = document.createElement("section");
    sec.className = "case";
    const media = s.image ? `<img src="${s.image}" alt="${s.title} — ${p.name}">`
                          : `<span class="ph">${s.title} image</span>`;
    const steps = n === p.sections.length - 1 && p.steps
      ? `<ol class="steps">${p.steps.map(st => `<li>${st}</li>`).join("")}</ol>`
      : "";
    const metrics = n === p.sections.length - 1
      ? `<div class="metrics">${p.metrics.map(m => `<div><span>${m.label}</span><span>${m.value}</span></div>`).join("")}</div>`
      : "";
    sec.innerHTML = `
      <div class="case-media">${media}</div>
      <div class="case-text">
        <div class="label">${s.kind}</div>
        <h2>${s.title}</h2>
        <p>${s.body}</p>
        ${steps}${metrics}
      </div>`;
    body.appendChild(sec);
  });

  const next = P[(i + 1) % P.length];
  const a = document.getElementById("pNext");
  a.textContent = next.name; a.href = `project.html?p=${next.slug}`;

  // reveal on scroll
  if (window.gsap && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
    gsap.registerPlugin(ScrollTrigger);
    gsap.utils.toArray(".case").forEach(c => {
      gsap.from(c.children, { y: 32, opacity: 0, duration: 0.9, stagger: 0.12, ease: "power3.out",
        scrollTrigger: { trigger: c, start: "top 70%" } });
    });
  }
})();
