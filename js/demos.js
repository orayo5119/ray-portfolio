/* Small working versions of each project, redrawn with sample data.
   mountDemo(el, slug) fills el and returns { go(step), count }. */
(function () {
  const usd = n => "$" + n.toFixed(2);
  const yen = n => "¥" + n.toLocaleString("en-US");
  const btn = (act, label, cls = "d-btn", extra = "") => `<button type="button" class="${cls}" data-act="${act}" ${extra}>${label}</button>`;
  const on = v => `aria-pressed="${!!v}"`;

  // simple item drawings
  const art = {
    camera: `<svg viewBox="0 0 80 60" aria-hidden="true"><rect x="8" y="16" width="64" height="36" rx="6" fill="#33333b"/><rect x="8" y="24" width="64" height="16" fill="#8a5a44"/><rect x="28" y="9" width="24" height="9" rx="2" fill="#33333b"/><circle cx="40" cy="33" r="14" fill="#d9d9de"/><circle cx="40" cy="33" r="9" fill="#1c1c22"/><circle cx="37" cy="30" r="3" fill="#7d8fc9"/></svg>`,
    bag: `<svg viewBox="0 0 80 60" aria-hidden="true"><path d="M28 22c0-16 24-16 24 0" fill="none" stroke="#7a4b2c" stroke-width="4"/><path d="M16 22h48l5 30H11z" fill="#c98a55"/><rect x="34" y="30" width="12" height="8" rx="2" fill="#7a4b2c"/></svg>`,
    watch: `<svg viewBox="0 0 80 60" aria-hidden="true"><rect x="31" y="2" width="18" height="56" rx="4" fill="#50618f"/><circle cx="40" cy="30" r="17" fill="#d5d8e0"/><circle cx="40" cy="30" r="13" fill="#fff"/><path d="M40 21v9l6 4" stroke="#22222a" stroke-width="2.5" fill="none" stroke-linecap="round"/></svg>`,
    game: `<svg viewBox="0 0 80 60" aria-hidden="true"><rect x="8" y="14" width="64" height="32" rx="10" fill="#7a72c9"/><rect x="26" y="19" width="28" height="22" rx="3" fill="#cfe3d0"/><path d="M17 26v8M13 30h8" stroke="#fff" stroke-width="3" stroke-linecap="round"/><circle cx="63" cy="27" r="3" fill="#fff"/><circle cx="60" cy="34" r="3" fill="#fff"/></svg>`
  };

  const DEMOS = {
    mercari: {
      state: { usd: true, item: 0, fast: false, paid: false },
      items: [["camera", "Film camera", 18000], ["bag", "Leather bag", 12000], ["watch", "Wristwatch", 24000], ["game", "Handheld game", 9000]],
      view(s, step) {
        const [pic, name, y] = this.items[s.item], price = y / 150, ship = s.fast ? 32 : 18;
        const show = v => s.usd ? usd(v / 150) : yen(v);
        return [
          `<div class="d-head"><b>From Japan</b><span class="d-seg">${btn("usd:0", "¥", "", on(!s.usd))}${btn("usd:1", "$", "", on(s.usd))}</span></div>
           <div class="d-grid">${this.items.map(([p, n, v], i) => btn("item:" + i, `<span class="d-pic">${art[p]}</span><b>${show(v)}</b><small>${n}</small>`, "d-card")).join("")}</div>`,
          `<div class="d-pic is-big">${art[pic]}</div><b class="d-big">${show(y)}</b><span>${name}, pre-owned</span>
           <p class="d-note">Ships from Japan. About ${usd(ship)} to the U.S.</p>${btn("step:2", "See the full price")}`,
          `<b class="d-title">Your full price</b>
           ${btn("fast:0", `<span>Standard<small>10 to 14 days</small></span><b>${usd(18)}</b>`, "d-row", on(!s.fast))}
           ${btn("fast:1", `<span>Express<small>3 to 5 days</small></span><b>${usd(32)}</b>`, "d-row", on(s.fast))}
           <dl class="d-sum"><div><dt>${name}</dt><dd>${usd(price)}</dd></div><div><dt>Shipping</dt><dd>${usd(ship)}</dd></div><div class="is-total"><dt>Total</dt><dd>${usd(price + ship)}</dd></div></dl>
           ${btn("step:3", "Check out")}`,
          `<b class="d-title">Checkout</b><div class="d-row"><span>Deliver to<small>123 Sample St, Chicago, IL</small></span></div>
           <div class="d-row"><span>Pay with<small>Card ending 42</small></span></div>
           <dl class="d-sum"><div class="is-total"><dt>Total</dt><dd>${usd(price + ship)}</dd></div></dl>${btn("pay", "Place order")}`,
          `<b class="d-title">On its way</b><ol class="d-track">${["Seller in Japan", "Checked and packed", "Flying to the U.S.", "At your door"].map((t, i) => `<li class="${i < 3 ? "is-done" : ""}">${t}</li>`).join("")}</ol>
           <p class="d-note">${name}, ${s.fast ? "3 to 5" : "10 to 14"} days</p>${btn("reset", "Start again")}`
        ][step];
      },
      act(s, k, v) {
        if (k === "usd") s.usd = v === "1";
        if (k === "fast") s.fast = v === "1";
        if (k === "item") { s.item = +v; return 1; }
        if (k === "pay") return 4;
      }
    },

    amazon: {
      state: { cards: [["Credit card", "Ending 42"], ["Bank account", "Ending 18"]], open: 0, main: 0 },
      more: [["Gift balance", "$25.00"], ["Pay later", "4 payments"]],
      view(s, step) {
        const card = ([n, d], i, act, extra = "") => btn(act + ":" + i, `<span>${n}<small>${d}</small></span>${i === s.main ? "<em>Default</em>" : ""}`, `d-pay t${i % 4}`, extra);
        const left = this.more.filter(m => !s.cards.some(c => c[0] === m[0]));
        return [
          `<b class="d-title">Wallet</b><div class="d-stack">${s.cards.map((c, i) => card(c, i, "open")).join("")}</div>${btn("step:1", "Add a payment method")}`,
          `<b class="d-title">Add a method</b>${left.map(m => btn("add:" + this.more.indexOf(m), `<span>${m[0]}<small>${m[1]}</small></span><b>Add</b>`, "d-row")).join("") || `<p class="d-note">Everything is in. Same card, same place.</p>`}
           <div class="d-stack is-small">${s.cards.map((c, i) => card(c, i, "open")).join("")}</div>`,
          `<b class="d-title">${s.cards[s.open][0]}</b><div class="d-stack">${card(s.cards[s.open], s.open, "none", "disabled")}</div>
           ${s.open === s.main ? `<p class="d-note">This is your default.</p>` : btn("main:" + s.open, "Make default")}
           ${s.open > 1 ? btn("drop:" + s.open, "Remove", "d-btn is-quiet") : ""}${btn("step:0", "Back to wallet", "d-btn is-quiet")}`,
          `<b class="d-title">Pay first with</b>${s.cards.map((c, i) => btn("main:" + i, `<span>${c[0]}<small>${c[1]}</small></span>`, "d-row", on(i === s.main))).join("")}`
        ][step];
      },
      act(s, k, v) {
        if (k === "open") { s.open = +v; return 2; }
        if (k === "add") s.cards.push(this.more[+v]);
        if (k === "main") s.main = +v;
        if (k === "drop") { s.cards.splice(+v, 1); if (s.main >= s.cards.length) s.main = 0; s.open = 0; return 0; }
      }
    },

    cathay: {
      state: { pts: 48200, pick: 0, use: 10000, done: false },
      services: [["Flights", "Trips from 7,500"], ["Hotels", "Nights from 6,000"], ["Dining", "Tables from 2,000"], ["Shopping", "Gifts from 1,000"]],
      view(s, step) {
        const n = v => v.toLocaleString("en-US");
        const bal = `<div class="d-points"><small>Your points</small><b>${n(s.pts)}</b></div>`;
        const row = `<div class="d-grid is-flat">${this.services.map(([t], i) => btn("pick:" + i, `<b>${t}</b>`, "d-card", on(i === s.pick))).join("")}</div>`;
        return [
          `<b class="d-title">Good morning</b>${bal}${row}`,
          `${bal}<ol class="d-track is-plain"><li>Earned on flights<b>+3,200</b></li><li>Earned on dining<b>+450</b></li><li>Hotel night<b>-6,000</b></li></ol>${btn("step:2", "Use points")}`,
          `<b class="d-title">Use your points</b>${row}<p class="d-note">${this.services[s.pick][1]} points</p>${btn("step:3", "Redeem")}`,
          s.done ? `${bal}<p class="d-note">Done. ${n(s.use)} points used on ${this.services[s.pick][0].toLowerCase()}.</p>${btn("reset", "Start again")}`
            : `<b class="d-title">Redeem for ${this.services[s.pick][0].toLowerCase()}</b><b class="d-big" data-out>${n(s.use)}</b>
               <input type="range" min="1000" max="48000" step="1000" value="${s.use}" data-range="use" aria-label="Points to redeem"><p class="d-note"><span data-left>${n(s.pts - s.use)}</span> points left</p>${btn("redeem", "Redeem")}`
        ][step];
      },
      act(s, k, v) {
        if (k === "pick") { s.pick = +v; }
        if (k === "redeem") { s.pts -= s.use; s.done = true; }
      },
      slide(s, el) {
        el.querySelector("[data-out]").textContent = s.use.toLocaleString("en-US");
        el.querySelector("[data-left]").textContent = (s.pts - s.use).toLocaleString("en-US");
      }
    },

    waitable: {
      state: { size: 2, ahead: 5 },
      view(s, step) {
        const party = `Party of ${s.size}`;
        return [
          `<b class="d-title">Join the wait</b><div class="d-step">${btn("size:-1", "−", "d-round", 'aria-label="Fewer people"')}<span><b class="d-big">${s.size}</b><small>${s.size === 1 ? "person" : "people"}</small></span>${btn("size:1", "+", "d-round", 'aria-label="More people"')}</div>${btn("step:1", "Join from here")}`,
          `<b class="d-title">${party}</b><div class="d-points"><small>Your wait</small><b>${s.ahead ? s.ahead * 5 + " min" : "Now"}</b></div>
           <div class="d-queue" role="img" aria-label="${s.ahead} ahead of you">${Array.from({ length: 6 }, (_, i) => `<i class="${i < s.ahead ? "" : i === s.ahead ? "is-you" : "is-gone"}"></i>`).join("")}</div><p class="d-note">${s.ahead ? s.ahead + " ahead of you" : "You are next"}</p>${s.ahead ? btn("move", "Move the queue") : btn("step:2", "See the message")}`,
          `<div class="d-toast"><b>Your table is ready</b><small>${party}. Please head back.</small></div>${btn("step:3", "I’m on my way")}`,
          `<b class="d-title">Host view</b><div class="d-row is-hot"><span>${party}<small>On the way</small></span><b>Table 4</b></div><div class="d-row"><span>Party of 4<small>15 min</small></span></div><div class="d-row"><span>Party of 3<small>20 min</small></span></div>${btn("reset", "Seat them")}`
        ][step];
      },
      act(s, k, v) {
        if (k === "size") s.size = Math.min(8, Math.max(1, s.size + +v));
        if (k === "move") s.ahead = Math.max(0, s.ahead - 1);
      }
    }
  };

  window.mountDemo = function (el, slug) {
    const p = window.PROJECTS.find(x => x.slug === slug), d = DEMOS[slug];
    const fresh = () => JSON.parse(JSON.stringify(d.state));
    let s = fresh(), step = 0;
    el.style.setProperty("--hue", p.hue);
    el.innerHTML = `
      <div class="phone" role="group" aria-label="${p.name} demo"><div class="screen"></div></div>
      <div class="demo-tabs" role="group" aria-label="Demo steps">${p.steps.map((t, i) => `<button type="button" data-tab="${i}">${t}</button>`).join("")}</div>
      <p class="demo-note">Redrawn demo with sample data</p>`;
    const screen = el.querySelector(".screen"), tabs = [...el.querySelectorAll("[data-tab]")];

    function render(moved) {
      const had = screen.contains(document.activeElement) ? document.activeElement.dataset.act : null;
      screen.innerHTML = `<div class="view${moved ? " is-in" : ""}">${d.view(s, step)}</div>`;
      tabs.forEach((t, i) => t.setAttribute("aria-pressed", i === step));
      // redrawing must not drop keyboard users out of the demo
      if (had) (screen.querySelector(`[data-act="${had}"]:not(:disabled)`) || screen.querySelector("button") || tabs[step]).focus({ preventScroll: true });
    }
    function go(i) { if (i !== step) { step = i; render(true); } }

    el.addEventListener("click", e => {
      const t = e.target.closest("[data-tab]"); if (t) return go(+t.dataset.tab);
      const a = e.target.closest("[data-act]"); if (!a) return;
      const [k, v] = a.dataset.act.split(/:(.*)/);
      if (k === "step") { step = +v; return render(true); }
      if (k === "reset") { s = fresh(); step = 0; return render(true); }
      const to = d.act(s, k, v);
      if (to !== undefined) step = to;
      render(to !== undefined);
    });
    el.addEventListener("input", e => { const k = e.target.dataset.range; if (k) { s[k] = +e.target.value; d.slide(s, el); } });
    render();
    return { go, count: p.steps.length };
  };
})();
