# How the site looks and moves

Direction set by Ray on 24 Dec 2026: simple and straightforward, with product UI people can use.

- **Type:** Inter Tight for display, tightly spaced; Inter for body. Tags are italic.
- **Colour:** warm off-white and near-black. Each project has one accent (`hue`), used as a soft tint behind its demo.
- **Signature:** tags drift around the name on thin leader lines and gather by theme on hover.
- **Home:** name, short intro, each project beside a working demo (sides alternate), experience, contact.
- **Project page:** title, one line, intro film if there is one, big result, role facts, then short beats on the left with the demo pinned on the right and following along. Phones show the demo first, then the text.
- **Demos:** `js/demos.js`. Redrawn with sample data and labelled that way. Every control does something real.
- **Results:** large numbers that count up once. Confirmed numbers only.
- **Films:** under 30 seconds, captions on screen, transcript below, AI voice labelled. Made with `tools/make-film.mjs` (Mercari came from an earlier version of it).
- **Motion:** `js/motion.js`, GSAP 3.12.5 with ScrollTrigger. Intro words darken while reading, headings rise once. Reduced motion turns all of it off.
