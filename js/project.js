(function () {
  const P = (window.PROJECTS || []).filter(p => p.story.length);
  const slug = new URLSearchParams(location.search).get("p");
  const i = Math.max(0, P.findIndex(p => p.slug === slug));
  const p = P[i];
  const $ = id => document.getElementById(id);

  document.title = `${p.name} — Ray Lin`;
  $("pTitle").textContent = p.name;
  $("pLine").textContent = p.line;
  $("pFacts").innerHTML = [
    ["Role", p.role], ["What I did", p.did.join(", ")], ["Year", p.year]
  ].map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join("");

  $("pResults").innerHTML = resultsHTML(p);

  if (p.video) $("pFilm").innerHTML = `
    <video controls playsinline preload="metadata" poster="${p.video.poster}" src="${p.video.src}" aria-label="Short intro to ${p.name}"></video>
    <p class="film-note">The voice is AI-generated. The screens are redrawn with sample data.</p>
    <details><summary>Read the transcript</summary><p>${p.video.transcript}</p></details>`;
  else $("pFilm").remove();

  $("pBeats").innerHTML = p.story.map(b => `
    <section class="beat" data-step="${b.step}">
      <h2>${b.title}</h2><p>${b.body}</p>${b.tip ? `<p class="tip"><b>Try it:</b> ${b.tip}</p>` : ""}
    </section>`).join("");

  // the demo stays beside the text and follows whichever beat is being read
  const demo = mountDemo($("pStage"), p.slug);
  demo.go(p.story[0].step);
  if (matchMedia("(min-width: 821px)").matches) {
    const io = new IntersectionObserver(es => es.forEach(e => {
      if (!e.isIntersecting) return;
      demo.go(+e.target.dataset.step);
      document.querySelectorAll(".beat").forEach(b => b.classList.toggle("is-now", b === e.target));
    }), { rootMargin: "-49% 0px -49% 0px" });
    document.querySelectorAll(".beat").forEach(b => io.observe(b));
  }

  const next = P[(i + 1) % P.length];
  $("pNext").textContent = next.name;
  $("pNext").href = `project.html?p=${next.slug}`;
})();
