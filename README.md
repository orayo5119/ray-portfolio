# Ray Lin — Portfolio

Static site, no build step. Open `index.html` or deploy to GitHub Pages.

## Structure
- `index.html` — hero → zoom dive → project index
- `project.html?p=<slug>` — one template for every project
- `data/projects.js` — **all content lives here** (names, copy, metrics, video paths)
- `css/style.css` — tokens + layout
- `js/main.js`, `js/project.js` — motion and rendering
- `assets/video/`, `assets/img/` — drop media here, then reference it in `data/projects.js`

## Videos
Until you have real footage, each project shows an animated gradient placeholder.
To use a temporary video, download a free muted clip (Pexels / Mixkit / Coverr), save it as
`assets/video/<slug>.mp4`, and set `video: "assets/video/<slug>.mp4"` for that project.
Keep clips under ~8 MB and 10 s for fast loads.

## Deploy to GitHub Pages
```bash
cd ray-portfolio
git init && git add . && git commit -m "Portfolio skeleton"
gh repo create ray-portfolio --public --source=. --push
gh api -X POST repos/orayo5119/ray-portfolio/pages -f source[branch]=main -f source[path]=/
```
Site URL: https://orayo5119.github.io/ray-portfolio/
(Or: repo Settings → Pages → Source: main / root.)

## Iterating with Claude
- Claude Code: `cd ray-portfolio && claude` then ask for changes to any file.
- Claude in Chrome: open the GitHub Pages URL and describe what to adjust.
