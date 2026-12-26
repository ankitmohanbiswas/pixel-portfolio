# Ankit Mohan Biswas — Ankit's Magnum Opus

A cutesy pixel-notebook portfolio: a pixel capybara mascot at top-left, **ANKIT'S MAGNUM OPUS / projects built._** in a dot-matrix face, a filled, chunky **Download CV** button, an **Experience → Education → Contact** column of shadowed paper cards, and a **Project chain** that starts as a stack of index-card layers and unfolds into a vertical chain as you scroll.

No frameworks, no build step, no npm. Plain HTML, CSS and vanilla JavaScript — it runs on any static host, including GitHub Pages.

**Live site:** <https://ankitmohanbiswas.github.io/pixel-portfolio/>  
**Repository:** <https://github.com/ankitmohanbiswas/pixel-portfolio>

## What's in this version

The pixel-notebook look is back, with the content edits kept and a new stack-unfold project chain:

- **Masthead:** uppercase Doto dot-matrix **ANKIT'S MAGNUM OPUS**, italic Newsreader tagline `projects built.` with a blinking pixel caret, orange square marker, and a filled ink **Download CV** button with a pixel download icon and orange offset shadow.
- **Typography:** three local faces, each with one job:
  - **Doto** — dot-matrix display: masthead, panel titles, project titles and project descriptions (chunky, pixelated dialogue-style copy).
  - **Newsreader** (roman + italic) — body copy, roles, notes, tagline.
  - **DM Mono** (400/500) — labels, dates, buttons, tags, counters, footer.
- **Capybara:** inline pixel-art SVG; slow idle blink, happy eyes/ears/orange/hoof wiggle on hover and keyboard focus, plus a replayable happy burst on click/tap/Enter/Space.
- **Experience first:** Research Intern at Boise State University (Idaho, USA), Jun 2026 – Present, Supervisor Prof. Zhuang, with the QVIB paper and noisy-label-loss bullets. Education follows (college first, then Class 10 / Class 12 school marks); Contact is the third card with the single-word heading **Contact**.
- **Paper cards:** cream paper-grain background, chunky ink borders, offset shadows, orange accent tabs/icons, dashed and pixel-ruled dividers.
- **Orbit + stars:** a dashed circle with a dotted inner ring, four pixel stars, and a hand-drawn squiggle chain between numbered nodes. The stars and the ring drift on scroll (vertical/rotation only), and the ring keeps turning.
- **Project chain as a stack of layers:** at rest project 01 sits at the front, with 02–04 fanned out behind it, each layer peeking a little further right and down than the card in front. Scrolling takes the layers out of the pile one at a time and drops them straight down into a clean vertical chain: 02 comes down vertically to join 01, then 03 below 02, then 04 below 03, while the layers still waiting ride along in the pile. Numbered nodes stamp in, squiggles draw, the current card gets the orange shadow and node, and the header readout counts `01 / 04` → `04 / 04`. Only one layer moves at a time, it drops vertically (no sideways arc), settled cards never overlap, and scrolling back rewinds the stack.
- **Bigger desktop tiles, one-link cards:** at ≥ 1000px each card fills most of the orbit (roughly 690–812px wide), with Doto pixel descriptions on a three-line block and tags pinned to the bottom edge. The whole tile is a single link: click or tap anywhere on a card — title, description, tags, padding or border — to open that project's destination in a new tab. The ≤ 999px compact panel and phone layouts keep their own original card sizing.
- **Motion:** eased reveal transforms via `requestAnimationFrame`, scroll-linked parallax, orbit ring rotation, capybara reactions, blinking caret, nudging hint arrow.

## Files

```text
pixel-portfolio/
├── index.html                  All page content (edit text here)
├── style.css                   Design tokens, layout, type, project chain, responsive rules, deck CSS
├── script.js                   Capybara burst + parallax + stack-unfold deck controller
├── README.md                   This file
└── assets/
    ├── cv.pdf                  Download CV target (replace with your latest PDF)
    └── fonts/
        ├── doto.woff2                  Display: Doto (variable weight)
        ├── newsreader-regular.woff2    Text: Newsreader roman (variable weight)
        ├── newsreader-italic.woff2     Text: Newsreader italic (variable weight)
        ├── dm-mono-400.woff2           Labels: DM Mono regular
        ├── dm-mono-500.woff2           Labels: DM Mono medium
        ├── OFL-Doto.txt                Licence (SIL OFL 1.1)
        ├── OFL-Newsreader.txt          Licence (SIL OFL 1.1)
        └── OFL-DMMono.txt              Licence (SIL OFL 1.1)
```

## Edit your content

All text lives in `index.html`; comments beginning with `EDIT:` mark the spots.

### Header, CV and footer

- **Masthead / tagline:** in `<header class="site-header">`, edit `.site-title` (`Ankit&rsquo;s` + `Magnum Opus`) and `.tagline`. The uppercase look comes from CSS (`text-transform: uppercase`), so the name stays readable to screen readers.
- **Download CV:** replace `assets/cv.pdf`, keeping the filename and path. The link uses:
  ```html
  <a class="cv-button" href="assets/cv.pdf" download="Ankit_Mohan_Biswas_CV.pdf">
  ```
  If you rename the file, update both `href` and `download`.
- **Page title / description:** in `<head>`, edit `<title>` and `<meta name="description">`.
- **Footer:** edit `.footer-note` and `.footer-also`.

### Side column

- **Experience** (`.exp-card`): role, organisation, dates, supervisor and `.exp-points` bullets.
- **Education** (`.edu-card`): college name, degree, location, graduation/CGPA chips, then school marks. The school name is not in the source material, so the school item shows a generic **School** label with the supplied Class 10 and Class 12 marks. Add `<p class="edu-name">Your school's name</p>` above `.marks-list` when you want it shown.
- **Contact** (`.contact-card`): heading and the Email / GitHub / LinkedIn links. The `01`, `02`, `03` at the right of each panel are decorative section codes; remove `.panel-code` if you prefer.

### Projects

Each project is one `<li class="chain-item">` inside `<ol class="project-chain">` in `index.html`:

1. Update the number in `.chain-node` (`01`–`04`).
2. Update `.project-title`, the tile destination (see **Whole-tile links** below), `.project-desc` and the `.tag-list` items.
3. To **add** a project, copy an existing `<li class="chain-item">…</li>` block together with its `.chain-connector` SVG and paste it before the last item. The old last item now has a next item, so give it the same connector line right after its `.chain-node` span:
   ```html
   <svg class="chain-connector" viewBox="0 0 8 40" preserveAspectRatio="none" aria-hidden="true" focusable="false"><path d="M4 0 L1 5 L7 10 L1 15 L7 20 L1 25 L7 30 L1 35 L4 40" fill="none" stroke="currentColor" stroke-width="2" vector-effect="non-scaling-stroke"/></svg>
   ```
   To **remove** one, delete its whole `<li>` block; if it was the last item, remove the `.chain-connector` SVG from the new last item. Update the initial `#project-total` text as well — `script.js` rewrites it at runtime, counts the items itself and spreads the unfold windows across however many layers there are. Renumber `.chain-node` afterwards.
4. The deck is tuned for four projects inside the circle. With more projects or longer copy, check that the fully unfolded chain still fits inside `.orbit` at pinned desktop sizes (1000×880 and 1440×900 are the tightest); shorten copy or trim `.orbit` padding / spacing if needed.

Keep each description within roughly 100–130 characters so it stays inside the desktop card's three-line block (`min-height: 3.72em`) and remains a comfortable 6–10 lines on phones. Longer copy still displays, but it makes that card taller, so re-check the pinned desktop circle.

**Whole-tile links (the card's destination):**

- Each card has one real link: the `.project-link` anchor in its header. The CSS pseudo-element `.project-link::after` stretches over the whole card — border included — so a click or tap anywhere on the tile (title, description, tags or blank padding) opens the same destination in a new tab. It is CSS-only and works with JavaScript disabled. Waiting layers in the stack have `pointer-events: none`, so their peeking edges and the gaps between cards do not navigate.
- The visible label must describe the destination. Keep the label inside `<span class="project-link-face">…</span>`, keep `↗` marked `aria-hidden="true"`, and keep the `.sr-only` “(opens in a new tab)” note. Use `target="_blank" rel="noopener noreferrer"` for external pages.
- Current destinations are placeholders:
  - **Molecular Quantum Layer** → `https://github.com/ankitmohanbiswas` (GitHub profile; no verified public project URL yet)
  - **Tuition Agent** → `https://github.com/ankitmohanbiswas` (GitHub profile; no verified public project URL yet)
  - **MarketPulse** → `https://github.com/ankitmohanbiswas/MARKETPULSE` (repository)
  - **SchemeShield** → `https://github.com/ankitmohanbiswas/SCHEME-SHIELD` (repository)
- All four labels currently read **GitHub ↗** because all four destinations are GitHub pages. When a live site or exact repository is ready, change that card's `href` and update its visible label so it matches, for example:
  ```html
  <a class="project-link" href="https://your-live-site.example" target="_blank" rel="noopener noreferrer"><span class="project-link-face">Live site <span aria-hidden="true">↗</span><span class="sr-only"> (opens in a new tab)</span></span></a>
  ```
  The whole tile follows the new destination automatically because the stretched hit area belongs to whichever `.project-link` sits in the card. If you ever remove the anchor entirely, remove `.project`'s `cursor: pointer` fallback too (the tile then stops being clickable).

### Colours, fonts and grain

- **Colours:** edit the custom properties in `:root` at the top of `style.css` (`--paper`, `--paper-light`, `--ink`, `--ink-soft`, `--muted`, `--accent`, `--accent-deep`, `--gold`, `--moss`, `--focus`). `--accent` is for shapes, the active node, the current-card shadow and highlights; `--accent-deep` keeps small text AA-readable; `--focus` is the 3px keyboard outline.
- **Fonts:** local files in `assets/fonts/`. The three roles are `--font-display` (Doto), `--font-body` (Newsreader) and `--font-mono` (DM Mono) in `:root`. Doto also sets `.project-desc` at weight 800 with `font-variation-settings: "ROND" 0, "wght" 800` for the blocky pixel look. If a file fails to load, fallback stacks (Lucida Console / Courier New for display, Georgia / Times New Roman for text, Lucida Console / Courier New for labels) keep the page readable. If you swap a family, update its `@font-face` rules in `style.css` and the matching token in `:root`.
- **Film grain:** inline `<svg class="grain">` in `index.html`; adjust opacity in `.grain` in `style.css`.
- **Capybara:** inline SVG inside `<button class="pet">` in `index.html`; poses, blink timing and colours live in the header section of `style.css`. `script.js` adds a replayable `.is-happy` burst on click/tap/Enter/Space. Hover and focus-visible poses are pure CSS.

## How the project chain behaves

The HTML is a plain ordered list first. With JavaScript enabled, `script.js` adds `html.has-deck` plus one mode class and drives the stack unfold from scroll. With JavaScript disabled/blocked, every project stays a flat card in the vertical chain with visible nodes and connectors.

### Starting stack

- All layer positions come from the real DOM layout (natural slots) plus three CSS custom properties on `.project-chain`, which `script.js` reads so the CSS breakpoints stay in charge of the pile size:
  - desktop ≥ 1000px: `--stack-dx: 14px; --stack-dy: 17px; --stack-rot: 1.8deg;`
  - compact panel ≤ 999px: `6px / 10px / 1.3deg`
  - phones ≤ 640px: `3px / 10px / 1deg`
- Every waiting layer (`02`, `03`, `04`) is bottom- and right-aligned behind the card in front of it: it peeks `dx` further to the right and `dy` further down than that card, with a small alternating rotation (the fan) and a 1.6%-per-layer shrink (`STACK_SHRINK`). The cascade of right and bottom edges is what makes the pile readable, and the offsets are sized to stay inside `.orbit`'s clipped padding at every width. Waiting layers show only their paper, border and shadow: their text, link and node stay hidden (`visibility: hidden`, `opacity: 0`, no pointer events, removed from the tab order and accessibility tree).
- Card 01 stays fixed at the front of the stack (z-index 30); waiting layers sit behind it in order (`10 − index`).

### Unfold, one layer at a time

- Progress `p` runs 0 → 1. Each waiting layer gets its own window inside the middle 86% of that range: a short lead-in (`STEP_LEAD = 0.08`), then one window per layer (72% moving, 28% settle beat, `STEP_DUTY = 0.72`), then a tail hold (`STEP_TAIL = 0.06`).
- A moving layer is eased with `easeInOutCubic` and drops vertically with monotonic downward travel. Its right and bottom tuck offsets shrink monotonically to zero, so the only sideways movement is the few pixels needed to un-tuck from behind the layer above and line up flush with it — no sideways arc, no outward bulge, no overshoot. Its shrink and stack rotation return to none, and it lands with a 1.2° wobble (`LANDING_WOBBLE`) exactly on its natural layout slot. Only one layer is ever in motion; the layers still in the pile ride along behind it, so `02` drops out below `01` with `03`–`04` still stacked behind, then `03` drops out with `04` behind, then `04` drops last.
- The dropping layer slides **behind** already-settled cards and above the still-waiting stack. Its copy is already printed on the card and fades in over the first third of the move, so it emerges from under the card above (no blank card) rather than popping in after landing.
- The layer's node stamps in just before the handover. Once its top edge has cleared the card above (and at 86% of its drop at the earliest), it becomes `.is-current`: its node turns orange, its card gets the orange offset shadow, and the header readout advances (`01 / 04` → `04 / 04`). The squiggle connector for the layer below draws in as that layer lands.
- Fully landed layers have identity transforms and sit in their natural layout slots with the CSS `--chain-gap` between them (`clamp(14px, 1.7vh, 18px)` on desktop ≥ 1000px, 14px in the compact panel). They never overlap each other. Scrolling back up runs the sequence in reverse and the cards tuck behind 01 again.
- Scroll progress is smoothed with a `requestAnimationFrame` follow (it catches up in a fraction of a second), so big jumps such as PageDown, Home/End or a quick wheel flick still play as an unfold. The page snaps to exact progress when the difference is negligible.
- **Keyboard tabbing into a folded chain:** when the Tab key moves focus onto a project link, `script.js` immediately snaps the deck to fully open (`p = 1`) and holds it open while focus stays inside the chain, even as the browser scrolls the focused link into view. That makes all four links visible and reachable in order instead of skipping the hidden waiting layers. Leaving the chain (Tab/Shift+Tab) or pressing the pointer releases the hold, and the deck returns to following scroll. Script focus and ordinary mouse clicks do not trigger the hold.

### Two deck modes

`script.js` chooses a mode from the viewport and re-checks it on resize and font load:

- **Pin** — wide desktops with room for the whole circle: viewport at least **1000 × 880 px**; and tall tablets where the compact panel fits whole (height **≥ 860 px** and panel height ≤ viewport height − 24 px, in practice widths around 699–999 px such as 768×1024). `#projects-pin` becomes `position: sticky` inside `#projects-runway`, which gets a runway height of orbit height + **1.9 × viewport height** (`PIN_TRAVEL_VH`). The pinned top sits at 8–28px from the top, and the circle/panel is width-clamped to `min(…, 100vh − 24px)` so the whole orbit fits on screen. Scrolling through the runway drives `p` from 0 to 1 in place; once the runway ends, normal scrolling resumes to the footer.
- **Scrub** — phones, short windows and anything else. The orbit scrolls normally: `p` is 0 once its top reaches the middle of the viewport (`SCRUB_START_VH = 0.5`) and 1 once its bottom rises to 88% down the viewport (`SCRUB_END_VH = 0.88`). Short pages get at least 0.9 × viewport height of scroll (`SCRUB_MIN_TRAVEL_VH`) so the three layers still play at a readable pace, bounded by the document end. `html.deck-pin .orbit`'s width clamp does not apply here.
- The rounded compact panel is used below 1000px: no circle, rounded ink border, dashed inner outline, background tint, stars hidden. Phones hide the "scroll to unfold" hint; the `01 / 04` readout stays.
- Mode classes and inline measurements are removed and rebuilt when resizing crosses a threshold. Both modes produce the same stack at `p = 0` and the same vertical chain at `p = 1`.

### Reduced motion, no script, print

- With `prefers-reduced-motion: reduce`, ambient and automatic motion is switched off: no parallax or orbit-ring drift, no blinking caret, pet or arrow animations, no smooth scrolling, no landing wobble, no transitions, and no catch-up smoothing (the deck follows scroll 1:1 and jumps straight to the new progress on PageDown/Home/End instead of easing there). The stack unfold itself **stays on**, because the visitor drives every step by scrolling — the layers still drop out of the pile into the vertical chain, just without the flourishes. The preference is watched live, so toggling it turns parallax/wobble off or on without losing the current unfold position.
- With JavaScript disabled/blocked, no deck is created: all four projects render from HTML/CSS alone as a plain visible vertical chain, nodes and squiggles shown, no counter or hint. Whole-tile links are CSS-only, so clicking any card still opens its destination; Download CV, mailto and social links still work.
- Print hides grain, skip link, pet, CV button, stars and project status bits, and unwraps the deck into a flat list.

Tuning lives near the top of section 3 in `script.js` (mode thresholds and timings) and in sections 7, 9 and 10 of `style.css` (stack offsets, gaps, orbit padding, card sizing).

## Preview locally

**Recommended — local web server** (matches GitHub Pages and loads the woff2 files cleanly):

```powershell
# from the pixel-portfolio folder, if Python is installed
python -m http.server 8080
# then open http://localhost:8080
```

**Double-clicking `index.html`** also shows the whole site and works without JavaScript. The local fonts load through `@font-face` in `style.css`, with no preload hints and no console noise; the deck runs from `file://` too. The only `file://` quirk is the CV link: Chrome may open the PDF in a tab instead of downloading it because it ignores `download` on `file://`. Use the local server above for the production-identical experience.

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

- **≥ 1600px:** two columns; the shell widens to 1440px and the orbit to 1000px (further clamped by viewport height while pinned, `min(1000px, 100vh − 24px)`), giving project tiles about 812px width at 1920×1080 or 1600×765.
- **1360–1599px:** two columns — Experience / Education / Contact cards on the left, the orbit and project chain on the right (workspace max 1360px, shell gutters up to 48px). The orbit's column width is capped at 926–940px depending on the scrollbar; while pinned it is further clamped to `min(940px, 100vh − 24px)`.
- **1000–1359px:** one workspace column: Experience spans the top, Education and Contact share the next row, and the orbit runs full-width underneath (up to 920px). The deck scrubs unless the window is at least 880px tall, in which case it pins.
- **Desktop tiles (≥ 1000px):** the orbit padding is trimmed to `clamp(34px, 4vh, 52px) clamp(52px, 4.4vw, 64px)` and the node gutter widened so cards can be much larger (for example 689×179 at 1440×900, 750×175 at 1366×768, 812×204 at 1920×1080). Titles are 27–34px Doto, descriptions 20–24px Doto on a fixed three-line block (`min-height: 3.72em`, line-height 1.24), link faces and tags are 19px, nodes are 42px, and `--chain-gap` is `clamp(14px, 1.7vh, 18px)`. Each card is a column flex box so the tag row pins to the bottom edge and all four cards share one height at a given desktop size.
- **≤ 999px:** mobile/tablet layout is kept separate and unchanged: the orbit switches to a compact rounded panel (max 680px wide) with tighter stack offsets; pins only when the panel fits whole (≥ 860px tall); otherwise scrubs. Descriptions use the same Doto face (20px / 1.32 here, 19px / 1.3 on phones ≤ 640px).
- **≤ 699px:** the side column and project area stack in one column (max 560px).
- **≤ 640px:** phone header sizes, one project row rhythm (title → GitHub button → description → tags), full-width cards, tighter orbit padding, hint hidden.
- **≤ 420px:** CV icon hidden, title 22px, 50px pet, slightly tighter orbit/panel gutters and school-mark rows.
- **320–1920px:** checked for horizontal overflow at 33 viewports between 320×568 and 1920×1080, at the start, middle and end of the page. No horizontal scroll; visible text stays at 18px or larger. `orbit { overflow: hidden; overflow: clip; }` keeps the rotated ring's square corners from widening 1000–1359px layouts.

## Accessibility and motion

- Semantic landmarks (`header`, `main`, `aside`, `section`, `footer`), one `h1`, logical heading levels; project titles are `h3` inside an ordered list of `<article>` index cards.
- Skip link first in the tab order; it becomes visible on focus and moves focus straight to `<main>` (`tabindex="-1"`, outline suppressed on the wrapper only). The next Tab lands on the first control inside main (the email link). Every interactive control has a visible 3px `--focus` outline with offset.
- The capybara is a real `<button>` with an `aria-label`: click/tap, Enter and Space replay the happy burst; hover and keyboard focus trigger it in CSS. Its ear, eye and orange pieces are decorative SVG.
- Decorative SVG (grain, icons, stars, connectors, nodes), panel codes, the `01 / 04` readout and the scroll hint are hidden from assistive tech. New-tab links carry hidden “(opens in a new tab)” text. The 3D/layer transforms happen on real DOM cards so every card's content is real, styled, screen-reader-readable text.
- Waiting layers in the stack use `visibility: hidden` and `pointer-events: none`, so keyboard users cannot tab into hidden project links and clicks on their peeking edges do nothing. When Tab moves focus onto a project link while the stack is folded, `script.js` snaps the deck fully open and holds it open while focus remains in the chain, so all four links become visible, scroll into view and stay in the Tab order; leaving the chain or pressing the pointer releases the hold.
- Each project card is one link target for everyone: the `.project-link` anchor carries the destination and its transparent `::after` overlays the whole card above the copy. Pointer/touch users can click anywhere on the tile, hovering lights the card and inverts the GitHub face, keyboard focus shows the 3px `--focus` outline around the button, and Enter opens the destination in a new tab. Gaps between cards and the ring background are not links.
- `prefers-reduced-motion: reduce` stops the blink, pet/arrow/caret animations, smooth scrolling, parallax, ring drift, transitions, landing wobble and catch-up smoothing; the project chain stays a directly scroll-driven unfold (see above).
- Without the script, all content is visible in the plain chain, whole-tile links still work, and Download CV still works.
- Tested with keyboard-only navigation (pin and scrub modes), touch taps, reduced-motion (fresh and toggled live), script blocked, `file://`, and across the viewport matrix; no console errors or failed requests.

## Font licences

All three families are distributed under the **SIL Open Font License, Version 1.1**. The woff2 files and licence texts live in `assets/fonts/`, so the page makes no third-party request at runtime.

- **Doto** — Copyright 2024 The Doto Project Authors (<https://github.com/oliverlalan/Doto>); `assets/fonts/OFL-Doto.txt`.
- **Newsreader** — Copyright 2020 The Newsreader Project Authors (<http://github.com/productiontype/Newsreader>); `assets/fonts/OFL-Newsreader.txt`.
- **DM Mono** — Copyright 2020 The DM Mono Project Authors (<https://www.github.com/googlefonts/dm-mono>); `assets/fonts/OFL-DMMono.txt`.

## Known placeholders

- School name: not supplied; Education shows the school marks under a generic **School** label.
- Hosted project destinations: none supplied yet. **Molecular Quantum Layer** and **Tuition Agent** currently open the GitHub profile; **MarketPulse** and **SchemeShield** open their GitHub repositories. All four labels read **GitHub ↗** because those destinations are GitHub pages. When live sites or exact public repositories exist, update each card's `href` and `.project-link-face` label (see Projects → Whole-tile links).
