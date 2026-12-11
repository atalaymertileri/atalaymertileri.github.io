# Atalay Mert Ileri — Personal Academic Website

Source repository for [atalaymertileri.github.io](https://atalaymertileri.github.io/).

Built as a lightweight, dependency-free static site (HTML5, modern CSS, vanilla JS) deployed directly via GitHub Pages (`.nojekyll`), with light/dark mode, print-friendly CV styling, filterable publications with BibTeX copy, and preserved legacy redirects.

## Structure

- `index.html` — Home / Biography, core research pillars, selected publications, recent milestones, and contact
- `research/index.html` — Research vision, three-layer verification roadmap, project showcases (`QuEST`, `VEL`, `ConFrm`/`ConFs`, `DiskSec`/`SFSCQ`, `DFSCQ`), and future directions
- `publications/index.html` — Complete bibliography (15 works) with category/topic filters, keyword search, expandable abstracts, and one-click BibTeX copy
- `teaching/index.html` — Teaching philosophy, MIT TA courses & evaluation summary, Kansas State guest lectures, mentored students, and talks
- `cv/index.html` — Full print-friendly Web CV and link to `files/Atalay_Mert_Ileri_CV.pdf`
- `about/`, `resume/`, `publication/confrm/`, `publication/vel-iswc/` — Redirects preserving previous AcademicPages URLs
- `assets/css/main.css` & `assets/js/main.js` — Shared design system and progressive client interactions

## Local Preview

```bash
python3 -m http.server 8000
```

Then open `http://localhost:8000/`.

## Deploying to GitHub Pages

Commit your changes and push to `master` (the `.nojekyll` file ensures GitHub Pages serves the static files directly with no build step).
