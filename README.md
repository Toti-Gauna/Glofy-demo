# Glofy · unofficial redesign concept

A redesign concept for [glofy.co](https://glofy.co/en) made by **Ignacio Gauna** (Senior AI Fullstack Engineer).
It is **not** Glofy's website, is not affiliated with or endorsed by Glofy, and uses none of its logos, photos, client marks or testimonials.

## Pages
- `index.html` · home: typographic loader, live globe, services rail, time-zone bridge, 8→2 weeks, comparison, stacked process, LATAM map, AI roles, talent matcher demo (TF-IDF, fictional profiles), and a step-by-step contact request (concept preview, sends nothing).
- `jobs.html` · open positions portal: snapshot of the roles listed on the careers page (1 Dec 2026), filters, search, "Find my fit" keyword ranking and a role drawer that links to the real site.

## Stack
Static HTML/CSS/JS. GSAP + ScrollTrigger and Lenis from jsDelivr. Canvas for the globe and map. No build step.

## Deploy
Pushes to `main` deploy with GitHub Actions (`.github/workflows/pages.yml`).
In **Settings → Pages**, set **Source** to **GitHub Actions** once.

## Data notes
Figures marked `*` (150+ professionals, 85% retention, 95% graduates, 97% efficiency, 30+ applications a day, ~6 weeks faster hiring) are the company's own public claims and were not verified. Job areas and fit keywords are this concept's own grouping.
