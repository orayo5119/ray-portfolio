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
      ? `<div class="steps" role="tablist">${p.steps.map((st, k) =>
          `<button role="tab" class="${k === 0 ? "is-on" : ""}" aria-selected="${k === 0}">${st}</button>`).join("")}</div>`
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

  // step tabs: purely visual for now — later each tab can swap the image
  body.addEventListener("click", e => {
    const b = e.target.closest(".steps button"); if (!b) return;
    b.parentElement.querySelectorAll("button").forEach(x => { x.classList.remove("is-on"); x.setAttribute("aria-selected", "false"); });
    b.classList.add("is-on"); b.setAttribute("aria-selected", "true");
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
