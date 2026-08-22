// ─────────────────────────────────────────────────────────────
//  EDIT THIS FILE TO CHANGE CONTENT
//  Each project drives both the index entry and its detail page.
//  video: path to an mp4 in assets/video/ (leave "" for placeholder)
//  hue:   two colors used for the placeholder gradient
// ─────────────────────────────────────────────────────────────
window.PROJECTS = [
  {
    slug: "walmart",
    name: "Walmart",
    tagline: "New work — details coming soon.",
    year: "2026",
    role: "Senior UX Designer",
    contributions: "Design, Research",
    video: "",
    hue: ["#2D3BD6", "#8F7BF0"],
    metrics: [
      { label: "Status", value: "In progress" }
    ],
    sections: [
      { kind: "challenge", title: "Challenge", body: "Describe the business problem and the user pain in two or three sentences.", image: "" },
      { kind: "process",   title: "Process",   body: "How you worked: research, partners, iterations, what you tested.", image: "" },
      { kind: "solution",  title: "Solution",  body: "What shipped and what changed for users and the business.", image: "" }
    ],
    steps: ["1 Overview", "2 Research", "3 Design", "4 Result"]
  },
  {
    slug: "mercari",
    name: "Mercari Cross Border",
    tagline: "Let U.S. users buy pre-owned items from Japan's largest resale marketplace.",
    year: "2024",
    role: "Senior UX Designer",
    contributions: "Design, Research, Strategy",
    video: "",
    hue: ["#E0475B", "#F5A4B8"],
    metrics: [
      { label: "Annual revenue", value: "$22M+" },
      { label: "Contributions", value: "Design, Research" },
      { label: "Year", value: "2024" }
    ],
    sections: [
      { kind: "challenge", title: "Challenge", body: "Japanese inventory was invisible to U.S. shoppers, and the purchase flow assumed a domestic address, currency and shipping model.", image: "" },
      { kind: "process",   title: "Process",   body: "Mapped the cross-border journey end to end, partnered with logistics and payments teams, and tested checkout variants with U.S. users.", image: "" },
      { kind: "solution",  title: "Solution",  body: "A single listing experience that surfaces Japanese items, converts price and shipping up front, and lands in a checkout that feels domestic.", image: "" }
    ],
    steps: ["1 Browse", "2 Listing", "3 Shipping", "4 Checkout", "5 Tracking"]
  },
  {
    slug: "amazon",
    name: "Amazon Pay Wallet",
    tagline: "Redesign payments management so it can grow with new products.",
    year: "2023",
    role: "Senior UX Designer",
    contributions: "Design, Systems",
    video: "",
    hue: ["#E08A1E", "#F7D27A"],
    metrics: [
      { label: "Scope", value: "Platform-wide" },
      { label: "Contributions", value: "Design, Systems" },
      { label: "Year", value: "2023" }
    ],
    sections: [
      { kind: "challenge", title: "Challenge", body: "Payment methods lived in scattered settings pages that could not absorb new products without another bolt-on.", image: "" },
      { kind: "process",   title: "Process",   body: "Audited every entry point, defined an extensible wallet model, and validated it with internal product teams before users.", image: "" },
      { kind: "solution",  title: "Solution",  body: "One wallet surface with a consistent card pattern that new payment capabilities plug into.", image: "" }
    ],
    steps: ["1 Wallet", "2 Add method", "3 Manage", "4 Default"]
  },
  {
    slug: "cathay",
    name: "Cathay My Rewards",
    tagline: "A homepage that makes checking points effortless and promotes new services.",
    year: "2022",
    role: "UX Designer",
    contributions: "Design, Research",
    video: "",
    hue: ["#0F9D8A", "#7FE0C9"],
    metrics: [
      { label: "Focus", value: "Mobile app" },
      { label: "Contributions", value: "Design, Research" },
      { label: "Year", value: "2022" }
    ],
    sections: [
      { kind: "challenge", title: "Challenge", body: "Members opened the app to see their points and left; promotions were buried and rarely seen.", image: "" },
      { kind: "process",   title: "Process",   body: "Interviewed members, prioritized the jobs the homepage needed to do, and prototyped three layouts.", image: "" },
      { kind: "solution",  title: "Solution",  body: "Points first, then a clear, scannable row of services that earns the second glance.", image: "" }
    ],
    steps: ["1 Home", "2 Points", "3 Services", "4 Redeem"]
  },
  {
    slug: "waitable",
    name: "Waitable",
    tagline: "A startup idea: a better wait for restaurants and the people queuing for them.",
    year: "2021",
    role: "Founder, Designer",
    contributions: "Product, Design",
    video: "",
    hue: ["#5B4BE0", "#B8A4F5"],
    metrics: [
      { label: "Type", value: "Side project" },
      { label: "Contributions", value: "Product, Design" },
      { label: "Year", value: "2021" }
    ],
    sections: [
      { kind: "challenge", title: "Challenge", body: "Long queues frustrate guests and give restaurants no visibility into who will actually show up.", image: "" },
      { kind: "process",   title: "Process",   body: "Observed queues in person, interviewed hosts, and tested a remote-waitlist prototype with both sides.", image: "" },
      { kind: "solution",  title: "Solution",  body: "Guests join from anywhere and get a live estimate; hosts see a real queue and fill tables faster.", image: "" }
    ],
    steps: ["1 Join", "2 Estimate", "3 Notify", "4 Seat"]
  }
];

// Hero tags, grouped by theme — hovering one tag gathers its group.
// Edit freely: rename groups, move tags between them, add new ones.
window.TAGS = {
  process: ["ux strategy", "research", "prototyping", "storytelling"],
  fintech: ["payments", "fintech", "cross-border", "e-commerce"],
  craft:   ["design systems", "motion", "accessibility", "mobile", "ai tooling", "10+ years"]
};

// Works-section tags — same grouped format
window.WORK_TAGS = {
  form:   ["precision", "craft", "detail", "form"],
  visual: ["art", "branding", "contrast", "clarity"],
  rhythm: ["systems", "rhythm"]
};
