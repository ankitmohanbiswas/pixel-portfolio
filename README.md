# Ankit Mohan Biswas — Pixel Portfolio

A small retro pixel-art notebook portfolio based on a hand-drawn sketch: a pixel capybara at top-left, **ANKIT'S PORTFOLIO / projects built.** in the header, a **Download CV** button at top-right, an **Education** panel on the left, and a large circular **Project chain** timeline at centre/right.

No frameworks, no build step, no npm. Plain HTML, CSS and vanilla JavaScript — it works from a local `file://` open (with the font caveat below), any static host, and GitHub Pages.

**Live site:** <https://ankitmohanbiswas.github.io/pixel-portfolio/>  
**Repository:** <https://github.com/ankitmohanbiswas/pixel-portfolio>

The type system pairs three deliberate roles rather than one novelty font everywhere:

- **Doto** (dot-matrix display) — masthead, panel titles, project titles.
- **Newsreader** (editorial serif, roman + italic) — body copy, descriptions, names, tagline, asides.
- **DM Mono** (functional monospace) — buttons, labels, dates, tags, numbers.

The dot-matrix gives the retro screen/notebook voice; the serif makes the writing feel authored and human; the mono handles machine-like metadata. Together they read as an editorial notebook with a pixel soul instead of a stock "AI pixel site".

## Files

```text
pixel-portfolio/
├── index.html                  All page content (edit text here)
├── style.css                   Layout, theme, type roles, animation, responsive rules
├── script.js                   Capybara reactions, scroll reveal, parallax
├── README.md                   This file
└── assets/
    ├── cv.pdf                  Download CV button target (replace with your latest PDF)
    └── fonts/
        ├── doto.woff2                Display: Doto (variable, latin)
        ├── newsreader-regular.woff2  Text: Newsreader roman (variable, latin)
        ├── newsreader-italic.woff2   Text: Newsreader italic (variable, latin)
        ├── dm-mono-400.woff2         Labels: DM Mono regular (latin)
        ├── dm-mono-500.woff2         Labels: DM Mono medium (latin)
        ├── OFL-Doto.txt              Doto licence (SIL OFL 1.1)
        ├── OFL-Newsreader.txt        Newsreader licence (SIL OFL 1.1)
        └── OFL-DMMono.txt            DM Mono licence (SIL OFL 1.1)
```

## Edit your content

All text lives in `index.html`; comments beginning with `EDIT:` mark the spots.

### Name, title and links

- **Header title / tagline:** in `<header class="site-header">`, edit `.site-title` (`ANKIT'S PORTFOLIO`) and `.tagline-text` (`projects built.`).
- **Page title / description:** in `<head>`, edit `<title>` and `<meta name="description">`.
- **Contact card:** in `<section class="contact-card">`, edit the email, GitHub and LinkedIn links.
- **Footer:** edit `.footer-note`, `.footer-also`, and the year.

### Education

In `<section class="edu-card">`:

- **1) School:** currently shows a generic `Higher Secondary` because the school name is not in the CV. Replace it with your school's name, e.g. `St. Xavier's School — Higher Secondary`, then keep or update the location line.
- **2) College:** `Dr. Sudhir Chandra Sur Institute of Technology`, then `B.Tech CSE (AI-ML)` and `Kolkata`. The orange square between them is CSS (`.edu-place::before`); when the card is narrow it opens the second line, so keep it on the place-name span if you edit that line. Then `Graduating 2027` and `CGPA 8.1 / 10` chips.
- **Now:** the short `Research Intern at Boise State University...` line. Update or remove it as things change.

### Projects (the chain inside the circle)

Each project is one `<li class="chain-item" data-parallax="...">` inside `<ol class="project-chain">`. To edit a project:

1. Change the number in `.chain-node` (`01`, `02`, …).
2. Change `.project-title`, the `.project-link` URL (or remove the link), `.project-desc`, and the `.tag-list` items.

To **add** a project, copy an existing `<li class="chain-item">…</li>` block (including its `.chain-connector` SVG) and paste it before the closing `</ol>`. To **remove** one, delete its whole `<li>` block. Renumber `.chain-node` so they stay sequential.

Parallax amount is the `data-parallax` value on each `.chain-item`: positive values drift one way while scrolling, negative values drift the other, `0` disables movement for that row. Smaller magnitudes (e.g. `0.4`) are subtler; very large values may look jittery. The decorative stars inside `.orbit` also use `data-parallax`.

Link notes:

- `MarketPulse` → `https://github.com/ankitmohanbiswas/MARKETPULSE`
- `SchemeShield` → `https://github.com/ankitmohanbiswas/SCHEME-SHIELD`
- `Tuition Agent` and `Molecular Quantum Layer` have no verified public repository link in the source material, so their GitHub links point to your GitHub profile. Replace them with the exact repository URLs once public.

### Colours and fonts

- **Colours:** edit the custom properties in the `:root` block at the top of `style.css` (`--paper`, `--ink`, `--accent`, etc.).
- **Fonts:** local files in `assets/fonts/`. The three roles are set by `--font-display`, `--font-body` and `--font-mono` in the `:root` block of `style.css`. If the local files cannot load, the CSS falls back to `Lucida Console` / `Courier New` for display and mono labels, and `Georgia` / `Times New Roman` for body text — the page stays fully readable. If you swap a family, update its `@font-face` rules, the token, and the two `<link rel="preload">` hints in `index.html`.
- **Film grain:** inline `<svg class="grain">` in `index.html`; adjust its opacity in `.grain` in `style.css` if you want it stronger or subtler.
- **Capybara:** inline SVG inside `<button class="pet">` in `index.html`; animation and colours are in the "Capybara pet" section of `style.css`.

## Replace the CV

Replace `assets/cv.pdf` with your latest PDF, keeping the same filename and path. The button uses:

```html
<a class="cv-button" href="assets/cv.pdf" download="Ankit_Mohan_Biswas_CV.pdf">
```

If you rename the file, update both `href` and `download` in `index.html`. The button is a normal link, so it works with JavaScript disabled.

## Preview locally

**Recommended — local web server** (closest to production, and loads the local fonts):

```powershell
# from the pixel-portfolio folder, if Python is installed
python -m http.server 8080
# then open http://localhost:8080
```

**Double-clicking `index.html`** also opens the site: all content, scroll reveal, hover/tap pet reactions, local fonts and the CV link work. Two browser caveats apply on `file://` only in Chrome/Chromium:

- The two `<link rel="preload">` font hints use `crossorigin`, which Chrome blocks on `file://` with CORS messages in the console. The stylesheet's `@font-face` rules still loaded and rendered Doto + Newsreader + DM Mono in testing; if another browser blocks them, the fallback stacks (Lucida Console / Georgia) keep the page readable.
- Clicking **Download CV** opens the PDF in the tab instead of saving it, because Chrome ignores the `download` attribute on `file://`.

The local server above avoids both and matches GitHub Pages, with zero browser console messages.

## Deployment (GitHub Pages)

The site is live at <https://ankitmohanbiswas.github.io/pixel-portfolio/> from the public repository `ankitmohanbiswas/pixel-portfolio`, branch **main**, folder **/ (root)**.

**To update it:** edit the files, then commit and push:

```powershell
git add .
git commit -m "Update portfolio"
git push
```

GitHub Pages redeploys automatically, usually within a minute or two. All paths are relative (`style.css`, `script.js`, `assets/...`), so the site works from the `/pixel-portfolio/` subpath without changes. No build workflow or Actions file is required.

**Recreating from scratch:** create a public repository named `pixel-portfolio`, push this folder to `main`, then in **Settings → Pages → Build and deployment** choose **Deploy from a branch**, branch **main**, folder **/ (root)**, and **Save**. From this folder:

```powershell
git init -b main
git add .
git commit -m "Add pixel notebook portfolio"
git remote add origin https://github.com/ankitmohanbiswas/pixel-portfolio.git
git push -u origin main
```

If you prefer a user site (`https://ankitmohanbiswas.github.io/`), push these files to a repository named `ankitmohanbiswas.github.io` instead (or to a `docs/` folder with Pages configured accordingly).

## Responsive layout

- **1360px and wider:** education/contact cards on the left, the large circular project chain on the right.
- **1000–1359px:** the two cards sit side by side above the full 920px circle.
- **999px and narrower:** the chain switches to a compact rounded timeline so rows stay inside the frame; the two cards stack into one column at 699px and below.
- **640px and narrower:** compact phone header — stacked two-line title, single-line italic tagline, condensed labels; at 420px and below the CV icon and decorative tagline caret step aside so the header stays tidy.
- **320–1920px:** the header wraps cleanly (the CV button moves to its own right-aligned row only when needed) with no horizontal scroll, and no readable text drops below 18px.

## Accessibility and motion

- Semantic landmarks (`header`, `main`, `aside`, `section`, `footer`), a skip link, visible focus outlines, and screen-reader text for icon-only / new-tab cues.
- The capybara is a real `<button>`: it reacts to hover, keyboard focus, Enter/Space, click and touch.
- `prefers-reduced-motion: reduce` turns off the blink, caret, ear/orange animations, scroll reveal and parallax; all content stays visible.
- With JavaScript disabled, everything is still readable and the CV link still works; only the scroll reveal/parallax and tap-to-repeat pet burst are skipped.

## Font licences

All three families are distributed under the **SIL Open Font License, Version 1.1**. The licence texts are stored beside the font files; the font files are latin subsets kept locally so the page does not depend on a third-party font CDN at runtime.

- **Doto** — Copyright 2024 The Doto Project Authors (https://github.com/oliverlalan/Doto); `assets/fonts/OFL-Doto.txt`.
- **Newsreader** — Copyright 2020 The Newsreader Project Authors (http://github.com/productiontype/Newsreader); `assets/fonts/OFL-Newsreader.txt`.
- **DM Mono** — Copyright 2020 The DM Mono Project Authors (https://github.com/googlefonts/dm-mono); `assets/fonts/OFL-DMMono.txt`.
