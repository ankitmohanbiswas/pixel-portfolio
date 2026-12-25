# Ankit Mohan Biswas — Ankit's Magnum Opus

An editorial notebook portfolio with a pixel soul: a capybara mascot at top-left, **Ankit's Magnum Opus / projects built.** in classic serif type, a quiet **Download CV** link, an **Experience → Education → Contact** column, and a connected **Project chain** where each project rises out from behind the one before it.

No frameworks, no build step, no npm. Plain HTML, CSS and vanilla JavaScript — it runs on any static host, including GitHub Pages.

**Live site:** <https://ankitmohanbiswas.github.io/pixel-portfolio/>  
**Repository:** <https://github.com/ankitmohanbiswas/pixel-portfolio>

## What changed in this version

- **Masthead:** _Ankit's Magnum Opus_ (title case, Libre Caslon Display).
- **Typography:** three classic roles, all roman — no bold-italic display pairing:
  - **Libre Caslon Display 400** — masthead, panel titles, project titles.
  - **Source Serif 4 (variable 200–900)** — body copy, descriptions, names, links, footer.
  - **IBM Plex Mono 400/500** — labels, dates, numbers, tags, the CV link.
- **Download CV:** a thin ruled text link with an arrow icon, not a filled button or shadowed box.
- **Experience first:** Research Intern at Boise State University (Idaho, USA), Jun 2026 – Present, Supervisor Prof. Zhuang, with the QVIB paper and noisy-label-loss work described above Education.
- **Education:** college first (Dr. Sudhir Chandra Sur Institute of Technology, B.Tech CSE (AI-ML), Kolkata, Graduating 2027, CGPA 8.1 / 10), then school marks (Class 10 · ICSE 95.6%, Class 12 · ISC 85.5%).
- **Contact:** heading is the single word _Contact_; no location line.
- **Project chain:** initially only project 01 is visible; project 02 clears from behind project 01 as you scroll, then 03 from behind 02, then 04 from behind 03. Once a project has cleared the previous one it stays visible, the items never overlap at rest, and exactly one item carries the accent highlight. The numbered nodes and hand-drawn connectors remain; there is no card box or shadow.
- **Editorial surfaces:** hairline top rules on side panels, flat warm paper with a subtle inline-SVG grain, no card boxes or drop shadows.

## Files

```text
pixel-portfolio/
├── index.html                  All page content (edit text here)
├── style.css                   Design tokens, layout, type, project chain, responsive rules
├── script.js                   Capybara reaction + pinned project-chain controller
├── README.md                   This file
└── assets/
    ├── cv.pdf                  Download CV target (replace with your latest PDF)
    └── fonts/
        ├── libre-caslon-display-400.woff2   Display: Libre Caslon Display 400
        ├── source-serif-4-var.woff2         Text: Source Serif 4 variable (200–900)
        ├── ibm-plex-mono-400.woff2          Labels: IBM Plex Mono regular
        ├── ibm-plex-mono-500.woff2          Labels: IBM Plex Mono medium
        ├── OFL-LibreCaslonDisplay.txt       Licence (SIL OFL 1.1)
        ├── OFL-SourceSerif4.txt             Licence (SIL OFL 1.1)
        └── OFL-IBMPlexMono.txt              Licence (SIL OFL 1.1)
```

## Edit your content

All text lives in `index.html`; comments beginning with `EDIT:` mark the spots.

### Header, CV and footer

- **Masthead / tagline:** in `<header class="site-header">`, edit `.site-title` and `.tagline`.
- **Download CV:** replace `assets/cv.pdf`, keeping the filename and path. The link uses:
  ```html
  <a class="cv-button" href="assets/cv.pdf" download="Ankit_Mohan_Biswas_CV.pdf">
  ```
  If you rename the file, update both `href` and `download`.
- **Page title / description:** in `<head>`, edit `<title>` and `<meta name="description">`.
- **Footer:** edit `.footer-note`, `.footer-also`, and the year.

### Side column

- **Experience** (`.exp-card`): role, organisation, dates, supervisor and `.exp-points` bullets.
- **Education** (`.edu-card`): college name, degree, location, graduation/CGPA chips, then school marks. The school name is not in the source material, so the school item shows a generic **School** label with the supplied Class 10 and Class 12 marks. Add `<p class="edu-name">Your school's name</p>` above `.marks-list` when you want it shown.
- **Contact** (`.contact-card`): heading and the Email / GitHub / LinkedIn links. The `01`, `02`, `03` at the right of each panel are decorative section codes; remove `.panel-code` if you prefer.

### Projects

Each project is one `<li class="chain-item">` inside `<ol class="project-chain">` in `index.html`:

1. Update the number in `.chain-node` (`01`–`04`).
2. Update `.project-title`, the `.project-link` URL (or remove the link), `.project-desc` and the `.tag-list` items.
3. To **add** a project, copy an existing `<li class="chain-item">…</li>` block together with its `.chain-connector` SVG and paste it before the last item. The old last item now has a next item, so give it the same connector line right after its `.chain-node`:
   ```html
   <svg class="chain-connector" viewBox="0 0 8 40" preserveAspectRatio="none" aria-hidden="true" focusable="false"><path d="M4 0 L1 5 L7 10 L1 15 L7 20 L1 25 L7 30 L1 35 L4 40" fill="none" stroke="currentColor" stroke-width="2" vector-effect="non-scaling-stroke"/></svg>
   ```
   To **remove** one, delete its whole `<li>` block; if it was the last item, remove the `.chain-connector` SVG from the new last item. Update the static `#project-total` text as well — `script.js` rewrites it at runtime and counts the items itself, so the active highlight, stacking order, connectors and runway adapt automatically. Renumber `.chain-node` afterwards.

Keep each description around 110–125 characters so it stays at two lines in the desktop circle and one or two lines in the compact deck.

Project-link notes:

- `MarketPulse` → `https://github.com/ankitmohanbiswas/MARKETPULSE`
- `SchemeShield` → `https://github.com/ankitmohanbiswas/SCHEME-SHIELD`
- `Molecular Quantum Layer` and `Tuition Agent` have no verified public repository URL yet, so both currently point to your GitHub profile. Replace them with the exact repository links once public.

### Colours, fonts and grain

- **Colours:** edit the custom properties in `:root` at the top of `style.css` (`--paper`, `--ink`, `--ink-soft`, `--muted`, `--accent`, `--accent-deep`, `--focus`, etc.). `--accent` is for shapes and the active node; `--accent-deep` passes AA contrast for small text; `--focus` is the 2px keyboard outline.
- **Fonts:** local files in `assets/fonts/`. The three roles are `--font-display`, `--font-body` and `--font-mono` in `:root`. If a file fails to load, fallback stacks (Iowan Old Style / Palatino / Georgia for display, Source Serif 4 / Georgia / Times New Roman for text, IBM Plex Mono / Consolas for labels) keep the page readable. If you swap a family, update its `@font-face` rules in `style.css` and the matching token in `:root`.
- **Film grain:** inline `<svg class="grain">` in `index.html`; adjust opacity in `.grain` in `style.css`.
- **Capybara:** inline SVG inside `<button class="pet">` in `index.html`; poses and colours are in the `Capybara pet` section of `style.css`. `script.js` adds a replayable `.is-happy` burst on click/tap/Enter/Space. Hover and focus-visible poses are pure CSS.

## How the project chain behaves

The HTML is a plain ordered list first. `script.js` progressively enhances it into a pinned sequence only when all of these are true:

- the viewport is a desktop window at least **1000 × 600 px**, or a tall phone/tablet **360–999 px wide and at least 780 px tall**; and
- the visitor has **not** asked for reduced motion.

Mode details:

- **Pinned deck (enhanced):** only project 01 is visible at the start. `script.js` gives `#projects-runway` a tall scroll distance and pins `#projects-pin` with `position: sticky`. As you scroll, the next project starts about 28 px tucked behind the previous item (lower z-index, scaled to 94%, fading in), then moves down into its natural slot. It becomes the single accent-highlighted item at the moment it has fully cleared the previous one. Past projects stay fully readable, recede slightly in colour, and never move again. At the end the pinned card releases and normal scrolling resumes to the footer.
- **Desktop deck:** a large dashed/dotted paper circle frames the chain; the header row reads `PROJECT CHAIN`, `scroll to read ↓`, `01 / 04`.
- **Compact deck (tall phones and tablets):** the same mechanics inside a full-viewport sticky stage, with the circle outline removed, tighter spacing and the scroll hint hidden on phones so everything fits without dropping text below 18px.
- **Plain chain (fallback):** phones narrower than 360px, short windows, reduced-motion users and no-JS visitors get the always-readable vertical chain — every project visible at once, connected by the same numbered nodes and hand-drawn squiggles, with no pinned scrolling. The progress counter and scroll hint are hidden in this mode.
- **Reduced motion or resizing across the threshold:** `script.js` cleans up inline transforms/heights/z-index and restores the plain chain; switching back re-enables the deck.
- **Scroll smoothing:** scroll progress is eased with `requestAnimationFrame` so reveals settle smoothly; a sub-pixel snap at either end keeps project 02 fully hidden at progress 0.
- **Print:** the deck unwraps into a flat list of all projects.

Tuning lives near the top of the deck section in `script.js` (`STEP_VH`, `COMPACT_STEP_VH`, `SCROLL_USE`, `BEHIND`) and in section 9 of `style.css`.

## Preview locally

**Recommended — local web server** (matches GitHub Pages and loads the woff2 files cleanly):

```powershell
# from the pixel-portfolio folder, if Python is installed
python -m http.server 8080
# then open http://localhost:8080
```

**Double-clicking `index.html`** also shows the whole site and works without JavaScript. The local fonts load through `@font-face` in `style.css`, with no preload hints and no console noise. The only `file://` quirk is the CV link: Chrome may open the PDF in a tab instead of downloading it because it ignores `download` on `file://`. Use the local server above for the production-identical experience.

## Deployment (GitHub Pages)

The site is live at <https://ankitmohanbiswas.github.io/pixel-portfolio/> from the public repository `ankitmohanbiswas/pixel-portfolio`, branch **main**, folder **/ (root)**.

```powershell
git add .
git commit -m "Describe the update"
git push
```

GitHub Pages redeploys automatically, usually within a minute or two. All paths are relative (`style.css`, `script.js`, `assets/...`), so the site works from the `/pixel-portfolio/` subpath with no build workflow or Actions file.

**Recreating from scratch:** create a public repository named `pixel-portfolio`, push this folder to `main`, then in **Settings → Pages → Build and deployment** choose **Deploy from a branch**, branch **main**, folder **/ (root)**, and **Save**.

## Responsive layout

- **1360px and wider:** side column (Experience, then Education, then Contact) on the left; project chain on the right.
- **1000–1359px:** one workspace column; Experience spans the top, Education and Contact share the next row, the project chain runs full-width underneath (up to 960px). The desktop deck still runs when the viewport is at least 600px tall.
- **361–999px, 780px+ tall:** single column; Experience → Education → Contact stack above the compact pinned project deck.
- **≤ 760px / ≤ 640px / ≤ 420px:** side column stacks to one column at 760px, phone header sizes tighten at 640px, and the CV icon and tighter gutters take over at 420px.
- **320–1920px:** checked for horizontal overflow at 320, 360, 375, 390, 414, 430, 640, 760, 768, 999, 1000, 1024, 1280, 1366, 1440, 1536, 1680 and 1920px. No horizontal scroll; readable text stays at 18px or larger.

## Accessibility and motion

- Semantic landmarks (`header`, `main`, `aside`, `section`, `footer`), one `h1`, logical heading levels, a skip link that moves focus straight to `<main>` (`tabindex="-1"`, outline suppressed on the wrapper only), and visible 2px focus outlines (`--focus`) with a 4–5px offset on every interactive control.
- The capybara is a real `<button>` with an `aria-label`: click/tap, Enter and Space replay the happy animation; hover and keyboard focus trigger it in CSS.
- Decorative SVGs, grain, panel codes, chain nodes and connector squiggles are hidden from assistive tech. New-tab links include hidden “(opens in a new tab)” text.
- `prefers-reduced-motion: reduce` stops the blink, ear/orange bounce, arrow nudge, smooth scroll and the pinned deck: every project is simply listed and visible.
- With JavaScript disabled, all content is visible in the plain chain and Download CV still works; only the scroll choreography and the tap-to-repeat pet burst are skipped.
- Hidden future projects in the deck use `visibility: hidden` (not just opacity), so keyboard users cannot tab into links they cannot see. Previously revealed items stay in the accessibility tree and keyboard order.

## Font licences

All three families are distributed under the **SIL Open Font License, Version 1.1**. The latin subsets and licence texts live beside the font files, so the page makes no third-party font request at runtime.

- **Libre Caslon Display** — Copyright 2012 The Libre Caslon Display Authors (<https://github.com/impallari/Libre-Caslon-Display>); `assets/fonts/OFL-LibreCaslonDisplay.txt`.
- **Source Serif 4** — Copyright 2014 The Source Serif 4 Project Authors (<https://github.com/adobe-fonts/source-serif>); `assets/fonts/OFL-SourceSerif4.txt`.
- **IBM Plex Mono** — Copyright 2017 IBM Corp. with Reserved Font Name "Plex"; `assets/fonts/OFL-IBMPlexMono.txt`.

## Known placeholders

- School name: not supplied; Education shows the school marks under a generic **School** label.
- Repositories for **Molecular Quantum Layer** and **Tuition Agent**: not verified/public yet; both links currently open the GitHub profile.
