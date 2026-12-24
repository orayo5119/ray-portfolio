// ─────────────────────────────────────────────────────────────
//  EDIT THIS FILE TO CHANGE CONTENT
//  line:  one sentence shown on the home page
//  hue:   the project's accent colour, used as a soft tint
//  steps: the screens of its interactive demo in js/demos.js
//  story: short beats beside the demo. `step` is the demo screen shown with that beat.
//         Leave story empty and the project is listed as in progress.
//  results: real, confirmed numbers only. They show large and count up. Leave out if there are none.
//  video: optional short intro film, with a poster image and a written transcript
// ─────────────────────────────────────────────────────────────
window.PROJECTS = [
  {
    slug: "mercari",
    name: "Mercari Cross Border",
    year: "2024",
    role: "Senior UX Designer",
    line: "I helped U.S. shoppers buy pre-owned items from Japan’s largest resale marketplace.",
    hue: "#E0475B",
    results: [{ value: "$22M+", label: "Annual revenue" }],
    did: ["Design", "Research", "Strategy"],
    steps: ["Browse", "Listing", "Shipping", "Checkout", "Tracking"],
    video: {
      src: "assets/video/mercari-intro.mp4",
      poster: "assets/video/mercari-intro.jpg",
      transcript: "Japan’s largest resale marketplace was out of reach for U.S. shoppers. Buying assumed a domestic address, currency and shipping. So I mapped the whole journey, end to end. Price and shipping are converted up front. And checkout feels domestic. The result: more than 22 million dollars in annual revenue."
    },
    story: [
      { step: 0, title: "The items were there. U.S. shoppers couldn’t see them.", body: "Buying also assumed a domestic address, currency and shipping.", tip: "Switch the prices between yen and dollars." },
      { step: 2, title: "Show the full price early.", body: "Price and shipping are converted up front, so the total is no surprise at the end.", tip: "Change the shipping speed." },
      { step: 3, title: "Make checkout feel domestic.", body: "I mapped the journey end to end, worked with logistics and payments teams, and tested checkout variants with U.S. users.", tip: "Place the order." }
    ]
  },
  {
    slug: "amazon",
    name: "Amazon Pay Wallet",
    year: "2023",
    role: "Senior UX Designer",
    line: "I redesigned how people manage payments, so the wallet can grow with new products.",
    hue: "#E08A1E",
    did: ["Design", "Systems"],
    steps: ["Wallet", "Add method", "Manage", "Default"],
    video: {
      src: "assets/video/amazon-intro.mp4",
      poster: "assets/video/amazon-intro.jpg",
      transcript: "Payment methods lived in scattered settings pages. Every new product meant another bolt-on. So I audited every entry point, and defined one wallet model. New payment types plug into the same card pattern. I tested it with product teams first, then with users. One wallet, with room to grow."
    },
    story: [
      { step: 0, title: "Payment methods were scattered.", body: "They lived across settings pages that couldn’t take new products without another bolt-on.", tip: "Open a card." },
      { step: 1, title: "One card pattern for everything.", body: "I audited every entry point and defined a wallet model that new payment types plug into.", tip: "Add a new type and watch it fit." },
      { step: 3, title: "Tested with teams, then with users.", body: "I validated the model with internal product teams before taking it to users.", tip: "Change the default." }
    ]
  },
  {
    slug: "cathay",
    name: "Cathay My Rewards",
    year: "2022",
    role: "UX Designer",
    line: "I designed a rewards homepage that makes checking points effortless.",
    hue: "#0F9D8A",
    did: ["Design", "Research"],
    steps: ["Home", "Points", "Services", "Redeem"],
    video: {
      src: "assets/video/cathay-intro.mp4",
      poster: "assets/video/cathay-intro.jpg",
      transcript: "Members opened the app to see their points, and left. Promotions were buried, and rarely seen. So I interviewed members, and prototyped three layouts. Points come first, then a clear row of services. Checking is effortless, and services earn a second look."
    },
    story: [
      { step: 1, title: "Members checked their points and left.", body: "Promotions were buried and rarely seen.", tip: "Look at the balance." },
      { step: 2, title: "Points first. Then a reason to stay.", body: "The balance leads, followed by a short row of services that is easy to scan.", tip: "Pick a service." },
      { step: 3, title: "Three layouts, one clear job.", body: "I interviewed members, ranked what the homepage had to do, and prototyped three layouts.", tip: "Drag to redeem." }
    ]
  },
  {
    slug: "waitable",
    name: "Waitable",
    year: "2021",
    role: "Founder, Designer",
    line: "I started a side project to fix the restaurant queue, for guests and for hosts.",
    hue: "#5B4BE0",
    did: ["Product", "Design"],
    steps: ["Join", "Estimate", "Notify", "Seat"],
    video: {
      src: "assets/video/waitable-intro.mp4",
      poster: "assets/video/waitable-intro.jpg",
      transcript: "Long queues frustrate guests. And restaurants can’t tell who will actually show up. So I watched queues in person, interviewed hosts, and tested a prototype with both sides. Guests join from anywhere, and get a live estimate. When the table is ready, they get a message. And hosts see a real queue."
    },
    story: [
      { step: 0, title: "Nobody knew who would show up.", body: "Long queues frustrate guests and leave restaurants guessing.", tip: "Choose a party size and join." },
      { step: 1, title: "Wait from anywhere.", body: "Guests get a live estimate instead of standing in line.", tip: "Move the queue along." },
      { step: 3, title: "Hosts see a real queue.", body: "I watched queues in person, interviewed hosts, and tested a remote waitlist with both sides.", tip: "Seat the party." }
    ]
  },
  { slug: "walmart", name: "Walmart", year: "2026", role: "Senior UX Designer", line: "In progress. Case study to come.", hue: "#2D3BD6", did: ["Design", "Research"], steps: [], story: [] }
];

// Simple work history. Years are the project years until Ray adds exact dates.
window.EXPERIENCE = [
  { place: "Walmart", role: "Senior UX Designer", when: "2026" },
  { place: "Mercari", role: "Senior UX Designer", when: "2024", slug: "mercari" },
  { place: "Amazon Pay", role: "Senior UX Designer", when: "2023", slug: "amazon" },
  { place: "Cathay", role: "UX Designer", when: "2022", slug: "cathay" },
  { place: "Waitable", role: "Founder, Designer", when: "2021", slug: "waitable" }
];

// Hero tags, grouped by theme — hovering one tag gathers its group.
// Edit freely: rename groups, move tags between them, add new ones.
window.TAGS = {
  process: ["ux strategy", "research", "prototyping", "storytelling"],
  fintech: ["payments", "fintech", "cross-border", "e-commerce"],
  craft:   ["design systems", "motion", "accessibility", "mobile", "ai tooling", "10+ years"]
};
