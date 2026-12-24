---
name: verify
description: Check the portfolio in a real browser before calling any change done. Use after every edit to HTML, CSS, JS or project content.
---

1. Run `node .claude/skills/verify/check.mjs <screenshot-folder>` (needs Playwright with Chromium). Use a folder outside the repo.
2. Look at the screenshots, not just the pass/fail lines: overlap, clipping, unreadable text, awkward crops.
3. Try to break what you changed: odd sizes, fast scrolling, keyboard only, reduced motion.
4. Fix and run again until it passes. Report what was tested, what failed and what is still open.

`FAIL` is a defect. `TODO` is content only Ray can supply: never invent it, and never weaken a check to make it pass.
