---
name: Falx
description: One painted aqueduct in the hero on open off-white ground; navy type, square deep-navy buttons, a dark method band and a navy closing band, gold kept for wheat, marks and highlights.
colors:
  navy: "#003566"
  deep-navy: "#001d3d"
  ink: "#000814"
  gold: "#ffd60a"
  paper: "#fbfbfd"
  text-soft: "#2c4563"
  wash: "#eef2f8"
  rule: "rgb(0 29 61 / 0.2)"
  on-dark-soft: "#b9c8dc"
  on-dark-rule: "rgb(251 251 253 / 0.22)"
  scene-sky-top: "#0d4f8f"
  scene-sky-low: "#9cc7ea"
  scene-stone-shade: "#a9bbd3"
  scene-stone-light: "#eef3f9"
  scene-water-light: "#3aa4ff"
  scene-water: "#1279e0"
  scene-water-deep: "#0f6fd6"
  scene-water-surface: "#bfe3ff"
  scene-hill: "#f6d65a"
  scene-wheat-light: "#ffd60a"
  scene-wheat-deep: "#e0a800"
  scene-furrow: "#c99400"
typography:
  display-xl:
    fontFamily: "'Vollkorn Variable', Georgia, 'Times New Roman', serif"
    fontSize: "clamp(2.5rem, 1.4rem + 4.6vw, 5.25rem)"
    fontWeight: 500
    lineHeight: 1.1
    letterSpacing: "-0.012em"
  display:
    fontFamily: "'Vollkorn Variable', Georgia, 'Times New Roman', serif"
    fontSize: "clamp(2.25rem, 1.5rem + 3.2vw, 4rem)"
    fontWeight: 500
    lineHeight: 1.1
    letterSpacing: "-0.012em"
  headline:
    fontFamily: "'Vollkorn Variable', Georgia, 'Times New Roman', serif"
    fontSize: "clamp(1.75rem, 1.4rem + 1.6vw, 2.75rem)"
    fontWeight: 500
    lineHeight: 1.1
    letterSpacing: "-0.012em"
  title:
    fontFamily: "'Vollkorn Variable', Georgia, 'Times New Roman', serif"
    fontSize: "clamp(1.25rem, 1.15rem + 0.5vw, 1.5rem)"
    fontWeight: 500
    lineHeight: 1.2
    letterSpacing: "-0.012em"
  lede:
    fontFamily: "'Source Sans 3 Variable', system-ui, 'Segoe UI', sans-serif"
    fontSize: "clamp(1.25rem, 1.15rem + 0.5vw, 1.5rem)"
    fontWeight: 400
    lineHeight: 1.4
  body:
    fontFamily: "'Source Sans 3 Variable', system-ui, 'Segoe UI', sans-serif"
    fontSize: "clamp(1.0625rem, 1rem + 0.25vw, 1.1875rem)"
    fontWeight: 400
    lineHeight: 1.55
  label:
    fontFamily: "'Source Sans 3 Variable', system-ui, 'Segoe UI', sans-serif"
    fontSize: "0.9375rem"
    fontWeight: 550
    lineHeight: 1.3
rounded:
  none: "0px"
  focus: "2px"
spacing:
  "1": "0.5rem"
  "2": "1rem"
  "3": "1.5rem"
  "4": "2.5rem"
  "5": "clamp(3.5rem, 2.5rem + 4vw, 6rem)"
  "6": "clamp(5rem, 3rem + 8vw, 9rem)"
components:
  button-primary:
    backgroundColor: "{colors.deep-navy}"
    textColor: "{colors.paper}"
    typography: "{typography.title}"
    rounded: "{rounded.none}"
    padding: "0.75rem 1.6rem"
    height: "3.25rem"
  button-primary-hover:
    backgroundColor: "{colors.gold}"
    textColor: "{colors.ink}"
  button-small:
    backgroundColor: "{colors.deep-navy}"
    textColor: "{colors.paper}"
    typography: "{typography.body}"
    rounded: "{rounded.none}"
    padding: "0.5rem 1.1rem"
    height: "2.75rem"
  footer:
    backgroundColor: "{colors.deep-navy}"
    textColor: "{colors.paper}"
    padding: "2.5rem 0"
  button-on-dark:
    backgroundColor: "{colors.gold}"
    textColor: "{colors.ink}"
    typography: "{typography.title}"
    rounded: "{rounded.none}"
    padding: "0.75rem 1.6rem"
    height: "3.25rem"
  button-on-dark-hover:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.ink}"
  method-band:
    backgroundColor: "{colors.deep-navy}"
    textColor: "{colors.paper}"
    padding: "{spacing.6} 0"
  example-band:
    backgroundColor: "{colors.wash}"
    textColor: "{colors.deep-navy}"
  closing-band:
    backgroundColor: "{colors.navy}"
    textColor: "{colors.paper}"
    padding: "{spacing.6} 0"
  legal-placeholder:
    backgroundColor: "{colors.wash}"
    textColor: "{colors.deep-navy}"
    rounded: "{rounded.none}"
    padding: "1.5rem"
---

# Design System: Falx

## Overview

**Creative North Star: "The Painted Aqueduct"**

The site is open off-white ground with one wide, grainy painting set into the hero: a Roman-style aqueduct of pale stone with dark cypresses, standing in golden wheat under a blue sky. The painting states the problem. Clear blue water runs along the channel and, where one arch is broken, spills into the field. It appears once, in the hero only; it is not repeated down the page.

Below the hero the page carries the argument through layout instead of pictures. Each section has its own shape, so scrolling feels like moving through a sequence of rooms: a two-column grid of pains with the painful half marked in gold, a deep-navy band where the three method steps sit on a gold channel line, a wash band with a before/after pair and a three-point timeline, three promises stepped down like a stair, an about section that ends on a serif statement, a FAQ whose heading stays in view, and a navy closing band with the largest type on the page and the gold button.

Density stays low. Each section is one heading, one short block of content and, where the page asks for something, one button. Structure comes from grids, hairline rules and changes of ground, never from cards or boxes. The type pairs an old-style serif (Vollkorn) for headings with a humanist sans (Source Sans 3) for everything read, which gives a classical, grounded voice without looking like a consultancy deck or a tech startup.

All imagery is drawn in code. The aqueduct is inline SVG with turbulence-displacement filters for rough painted edges and a noise filter for grain; no AI-generated or stock imagery is used. Motion is limited to slow birds crossing the sky, a shimmer on the falling water and, where the browser supports scroll-driven animation, content rising gently into view and the gold highlight drawing in.

**Key Characteristics:**
- Off-white open ground; one painted scene, in the hero only, at full content width.
- Navy and deep-navy text and controls; gold in the scene's wheat, on dark ground, as highlight fill behind text, and as selection.
- Square corners everywhere; hairline rules and changes of ground instead of containers.
- Vollkorn 500 headings, Source Sans 3 body, all sizes fluid.
- One call to action, "Engpass finden", always with its hint beside or below it.

## Colors

Blue, gold and white are the owner's fixed colours (from the Colerus von Geldern family arms): a cool, sober navy family on near-white, with gold reserved as the single warm signal.

### Primary
- **Deep Navy** (`deep-navy`): the default text colour, the button fill, the method band and footer ground, and the 2px rules above the before/after pair, the work promises and the problem closing line. Most of the site's ink is this colour.
- **Falx Navy** (`navy`): the closing band ground, focus outlines on light ground, the example timeline track, the dashed legal placeholder border, the scrollbar thumb.

### Secondary
- **Arms Gold** (`gold`): the button hover fill (with ink text), the on-dark button fill, the highlight fill behind the pain clauses in the problem section, the method step numerals, channel line and markers on the deep-navy band, link hover and focus outline on dark ground, and text selection. In the painting it is the wheat (`scene-wheat-light` to `scene-wheat-deep`).

### Neutral
- **Paper** (`paper`): page background, button text, footer text, and the birds and clouds in the scene.
- **Ink** (`ink`): text on gold (button hover, selection). Never used as a large surface.
- **Soft Navy Text** (`text-soft`): secondary text such as the example subtitle and the "before" description. Still reads as navy, not grey.
- **Wash** (`wash`): the one light tinted band (the example section) and the legal placeholder fill.
- **Hairline** (`rule`): 1px dividers between list rows, pains, FAQ items and the paper sections after the work section.
- **On-dark soft** (`on-dark-soft`): secondary text on the deep-navy method band (intro, step text). **On-dark rule** (`on-dark-rule`): the hairline above the method note.

### Scene palette
Used only inside the aqueduct painting. These values do not appear in page chrome.
- **Sky:** gradient `scene-sky-top` to `scene-sky-low`, with paper clouds.
- **Stone:** pale, white to `#cfdaea`, with `scene-stone-shade` as the offset shadow copy and `scene-stone-light` for fallen stones. The stone must stay the lightest large shape in the scene.
- **Water:** crisp blue. The channel is solid `scene-water` with a 3px `scene-water-surface` highlight on top; the spill and the main pool use the gradient `scene-water-light` to `scene-water-deep`; puddles are `scene-water` at reduced opacity. Shimmer strokes on the falling water are a pale blue-white (`#e3f3ff`).
- **Wheat:** the distant rolling hills are `scene-hill`; the foreground field is the gradient `scene-wheat-light` to `scene-wheat-deep`, with a few `scene-furrow` strokes at 55% opacity.
- **Trees and foreground:** navy (`#0b4a80`, `navy`) round trees, deep-navy cypresses and the deep-navy foreground corners. No tree stands directly behind the waterfall, so the blue water falls against gold.
- **Loading background:** `#5f97cc`, a mid-sky blue shown before the SVG paints.

### Named Rules
**The Gold Never Writes Rule.** Gold is never text, an outline or a rule on light ground. On paper or wash it fails contrast; it appears there only as a fill behind deep-navy or ink text (button hover, the problem highlight, selection) or inside the painting. On deep-navy or navy ground it may be text, rule, marker and focus colour.

**The One Warm Thing Rule.** Gold is the only warm colour in the system. No orange, red or green states are introduced. In the painting the warm gold is the land and the cool blue is the water, so the broken channel reads as blue against gold.

**The Clear Water Rule.** The scene's grain overlay never covers the water: the grain layer is masked out over the channel, the spill, the pool and the puddles, and softened (about 55%) over the wheat field so it stays golden instead of turning mustard. Light speckle may still fall on everything.

## Typography

**Display Font:** Vollkorn Variable (with Georgia, Times New Roman, serif)
**Body Font:** Source Sans 3 Variable (with system-ui, Segoe UI, sans-serif)

**Character:** An old-style book serif at medium weight over a plain humanist sans. Upright and calm, classical without ornament. Both are SIL OFL 1.1, self-hosted through `@fontsource-variable`, with the Latin woff2 files preloaded.

### Hierarchy
- **Display XL** (500, `display-xl` clamp 40 to 84px, 1.1, max 12ch): the closing h2 only, the largest type on the page.
- **Display** (500, `display` clamp 36 to 64px, 1.1): the page h1, the problem and method h2, the method step numerals. The hero heading is set as short lines, one per array entry in the strings file.
- **Headline** (500, `headline` clamp 28 to 44px, 1.1): section h2, held to about 18ch; the method step titles; the example timeline days; the serif closing statement under the problem grid (line height 1.25, max 40ch, aligned left) and the closing line of the about text (1.2, max 26ch).
- **Title** (500, `title` clamp 20 to 24px, 1.2): h3 for the work promises and the example title; the serif "after" statement in the example.
- **Lede** (400, same fluid size as Title, 1.4, max 34ch): the hero text, the method intro, the first about paragraph and the method note; also the size of the problem items and FAQ questions (600).
- **Body** (400, `body` clamp 17 to 19px, 1.55): running text, held to 48 to 62ch.
- **Label** (550, 15px): nav links on narrow screens. On wide screens nav links are body size at 550.

Headings use `text-wrap: balance`, paragraphs `text-wrap: pretty`. Below 30rem, paragraphs, list items and definitions hyphenate (`hyphens: auto`, relying on `lang="de-CH"`).

### Named Rules
**The Upright Serif Rule.** Headings are Vollkorn at weight 500, upright. No italic serif headlines, no heavy weights, no all-caps.

**The No Kicker Rule.** Headings stand alone. No small label, eyebrow or category tag sits above a heading.

## Layout

A single centred column, `min(100% - 2.5rem, 78rem)` wide, giving a 20px gutter at phone width. Sections use fluid vertical padding: step 5 (56 to 96px) by default, step 6 (80 to 144px) above the problem and work sections and on both sides of the method and closing bands.

**Sequence of grounds:** hero (paper), problem (paper), method (deep navy, full bleed), example (wash, full bleed), work (paper), about and FAQ (paper, each with a hairline on top), closing (navy, full bleed), footer (deep navy). No two neighbouring sections share both ground and layout.

**Section shapes:**
- **Hero:** 1.45 : 1 split (heading left, lede and button right, aligned to the bottom), painting spanning both columns below.
- **Problem:** display-size heading (max 14ch) on its own, then a two-column grid of pains (each max 26ch, hairline on top), then the closing statement pushed to the right edge under a 2px rule.
- **Method:** 7 : 5 head (heading left, intro right, aligned to the bottom), then three equal columns of steps.
- **Example:** 4 : 8 grid, heading and title left, the before/after pair (itself 5 : 7) right; the timeline spans the full width below.
- **Work:** heading, then three promises in equal columns stepped down by 2.5rem each, then the call to action.
- **About and FAQ:** the **5 : 7 split**, heading left, content right. The FAQ heading is sticky (top 2.5rem) while the questions scroll.
- **Closing:** 7 : 5 split, display-XL heading left, button and hint right, aligned to the bottom.

Below 56rem every grid collapses to one column, the work stair flattens, the FAQ heading stops being sticky, and the timeline turns vertical along the left edge. In the hero the order becomes heading, painting, then lede and button. Below 44rem the header keeps logo and button on one line and drops the two nav links to a right-aligned second row. Below 40rem the painting changes from 1600:720 to a 4:5 crop centred on the broken arch (`preserveAspectRatio="xMidYMid slice"`).

Spacing steps: 0.5, 1, 1.5, 2.5rem, then the two fluid steps. Rows and grid items use 1.5rem padding below their top rule; pains use 2.5rem below.

## Elevation & Depth

The page is flat. There are no box shadows anywhere in the page chrome. Depth is carried by tone (the deep-navy method band, the wash example band, the navy closing band, the deep-navy footer) and, in the hero, by the painting, which has its own internal depth: layered hills, trees, a stone wall with an offset shadow copy, grain and a light speckle overlay.

### Named Rules
**The Flat Page Rule.** Interface elements cast no shadows. If something needs separation, use a hairline rule or a change of ground, not elevation.

## Shapes

Square corners throughout: buttons, bands, the painting frame, the method and timeline markers and the legal placeholder all have no radius. The only rounding is a 2px radius on focus outlines. Lines are thin and straight: 1px hairlines between rows, 2px deep-navy rules over the before/after pair, the work promises and the problem closing line, a 2px deep-navy left rule on the about closing line, a 1px gold channel line on the method band, a 2px navy timeline track, a 2px dashed navy border on legal placeholders. The FAQ toggle is a plus drawn from two 2px bars that rotates 45 degrees to a cross when open. Organic, rough edges belong only to the painting.

## Components

### Buttons
Square, solid, confident; one per screen.
- **Shape:** square corners (`rounded.none`), 2px border in the fill colour.
- **Primary:** deep navy fill, paper text, Source Sans 3 at 650, title size, min height 3.25rem, padding 0.75rem by 1.6rem.
- **Hover / Active / Focus:** fill turns gold with ink text (0.2s, ease-out `cubic-bezier(0.16, 1, 0.3, 1)`); active nudges down 1px; focus is a 3px navy outline offset 3px.
- **Small:** the header button, min height 2.75rem, body size.
- **On dark:** gold fill and border with ink text, paper on hover, gold focus outline. Used in the navy closing band.

### Call to action group
The button is always followed by its hint (cost and duration: "Kostenloses Gespräch, 30 Minuten.") in body text, deep navy, line height 1.3. Button and hint sit in a wrapping row with a 1 by 1.5rem gap. The label is always "Engpass finden"; every instance links to `CAL_LINK`.

### Navigation
Logo left (2.75rem tall, 2.25rem on narrow screens), two text links and the small button right. Links are body text at 550 with no underline at rest; on hover a 1.5px underline grows from the left (background-size transition, 0.3s). No language switcher until a second language exists.

### Problem grid and highlight
Four pains in two columns, each under a 1px hairline at lede size. Each pain is split in the strings file into `lead` (soft navy) and `pain` (deep navy, 600). The pain clause carries a gold highlight: a gold band 0.42em tall behind the lower part of the text (`box-decoration-break: clone` so it follows line breaks). Where scroll-driven animation is supported and motion is welcome, the band draws in from the left as the line scrolls into view; otherwise it is simply there.

### Method band
Deep-navy full-bleed band. Three steps in equal columns, each under a 1px gold channel line (60% opacity) with a 0.75rem solid gold square marker at its start. Each step shows a display-size gold Vollkorn numeral, a headline-size paper title and on-dark-soft text (max 34ch). The note sits below under an on-dark hairline at lede size.

### Ruled promises
The work section's three promises sit in equal columns under 2px deep-navy rules, stepped down by 2.5rem per column so they read as a stair. Title at title size, text max 34ch.

### Example timeline
Below the before/after pair, a three-point timeline taken from the "after" text (day 0, 3, 7). A 2px navy track with 1rem square markers: the first is hollow (wash fill, deep-navy border), the reminders are solid deep navy. Day in Vollkorn at headline size, label in body text. It is an ordered list with an `aria-label` from the strings file. Below 56rem it runs vertically along the left edge.

### Scroll reveal
Elements marked `.reveal` (pains, method steps, timeline points, work promises, the problem and about closing lines) rise 1.25rem and fade in as they enter the viewport, using CSS scroll-driven animation (`animation-timeline: view()`) inside `@supports` and `prefers-reduced-motion: no-preference`. No JavaScript. Browsers without support, and reduced-motion users, see the content in place.

### About
The first paragraph is set at lede size; the middle paragraphs are body text (max 62ch); the last paragraph becomes a Vollkorn headline-size statement with a 2px deep-navy rule on its left. A photo, when supplied, sits in a 14rem column before the text.

### FAQ disclosure
Native `details`/`summary` beside a sticky heading. Question at lede size, weight 600, with the plus/cross toggle on the right; on hover the question text underlines. Answer max 62ch.

### Closing band
Navy full-bleed band directly above the deep-navy footer. Display-XL paper heading (max 12ch) left; the on-dark gold button and its paper hint right, aligned to the bottom. Focus outlines are gold.

### Before/after pair
A two-column definition list on the wash band, in the right-hand column of the example grid. Each side has a 2px deep-navy top rule; the label is bold body, "before" text is soft navy, "after" text is Vollkorn at title size.

### Footer
Deep-navy ground, paper text, light logo with the company name, and links to Impressum, Datenschutz and AGB. Links turn gold on hover; focus outlines are gold. Links have at least 2.75rem hit size.

### Legal page shell
A single column with a headline-size h1 (not display), a prose block (max 62ch) and a plain back link. Until the owner supplies text, the prose holds a placeholder box: wash fill, 2px dashed navy border, weight 600.

### The Aqueduct (signature)
One inline SVG component, used once, in the hero. It shows the broken arch: a gap in the wall, blue water running along the channel up to the gap, spilling down into a blue pool and puddles in the wheat field, and fallen stones. The earlier repair and flowing states, and the bands that repeated the drawing in the method and closing sections, were removed: the scene appears in the hero only, and the sections below carry the story through layout.

It is exposed as one `role="img"` with a descriptive label from the strings file. Painted look comes from `feTurbulence` plus `feDisplacementMap` (rough, leaf, edge) and two noise overlays: grain at 0.5 (masked off the water and softened on the wheat, see the Clear Water Rule) and light speck at 0.3. The component takes a unique id prefix so filters do not collide. A second SVG layer holds motion: birds crossing (46s and 64s, linear) and dashed pale-blue shimmer strokes on the falling water. Under reduced motion all animation stops and the birds rest mid-sky.

**Placement rule.** The aqueduct belongs to the hero, at full content width under the heading and lede (between heading and lede below 56rem). Do not repeat it, crop it into bands, or use it as a section divider elsewhere on the page.

## Do's and Don'ts

### Do:
- **Do** keep every visible string in `src/i18n/<locale>.json` and read it through `getStrings`; components hold no copy.
- **Do** give each section its own shape (grid, band, stair, timeline, sticky split) while keeping the hairline rules and square geometry.
- **Do** keep the water in the scene blue and clear of grain, and the land golden.
- **Do** pair every "Engpass finden" button with its hint.
- **Do** use the navy 3px focus outline on light ground and the gold one on deep-navy ground.
- **Do** draw new imagery in code in the aqueduct's manner (flat fills, displacement roughness, grain) and keep its palette.
- **Do** stop all animation under `prefers-reduced-motion` and keep motion to slow ambient movement.

### Don't:
- **Don't** set gold text, gold outlines or gold rules on paper or wash.
- **Don't** put a kicker, eyebrow or small label above a heading.
- **Don't** use italic or heavy serif headlines, or let a display heading grow past about three short lines (the hero sets three at desktop width).
- **Don't** add rounded corners, cards or box shadows to page chrome.
- **Don't** use AI-generated, stock or photographic illustration in place of the drawn scene, and do not reference a real aqueduct or place.
- **Don't** introduce a second call to action label or a second warm colour.
- **Don't** repeat the aqueduct outside the hero.
- **Don't** fill layout with invented figures, quotes, testimonials or client logos. Diagrams may only restate what the copy already says (as the timeline restates "after 3 and 7 days").
