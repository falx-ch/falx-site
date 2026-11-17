---
name: Falx
description: One painted aqueduct on open off-white ground; navy type, square deep-navy buttons, gold kept for water and marks.
colors:
  navy: "#003566"
  deep-navy: "#001d3d"
  ink: "#000814"
  gold: "#ffd60a"
  paper: "#fbfbfd"
  text-soft: "#2c4563"
  wash: "#eef2f8"
  rule: "rgb(0 29 61 / 0.2)"
  scene-sky-top: "#0d4f8f"
  scene-sky-low: "#9cc7ea"
  scene-hill: "#5f97cc"
  scene-stone-shade: "#a9bbd3"
  scene-stone-light: "#eef3f9"
  scene-gold-light: "#ffe45c"
  scene-gold-deep: "#f0bf00"
typography:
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
  example-band:
    backgroundColor: "{colors.wash}"
    textColor: "{colors.deep-navy}"
  legal-placeholder:
    backgroundColor: "{colors.wash}"
    textColor: "{colors.deep-navy}"
    rounded: "{rounded.none}"
    padding: "1.5rem"
---

# Design System: Falx

## Overview

**Creative North Star: "The Painted Aqueduct"**

The site is open off-white ground with one wide, grainy painting set into it: a Roman-style aqueduct in navy, blues, white and gold. The painting carries the argument. Water runs gold along the channel and, where one arch is broken, spills to the ground. The same drawing returns down the page in three states (damaged, under repair with a wooden crane, flowing again), so the visitor sees the bottleneck found and fixed instead of reading about it. Everything around the painting stays quiet: navy text, hairline navy rules, square deep-navy buttons, generous space.

Density is low. Each section is one heading, one short block of content and, where the page asks for something, one button. Structure comes from an asymmetric two-column split and hairline rules, never from cards or boxes. The type pairs an old-style serif (Vollkorn) for headings with a humanist sans (Source Sans 3) for everything read, which gives a classical, grounded voice without looking like a consultancy deck or a tech startup.

All imagery is drawn in code. The aqueduct is inline SVG with turbulence-displacement filters for rough painted edges and a noise filter for grain; no AI-generated or stock imagery is used. Motion is limited to slow birds crossing the sky and a shimmer on falling water.

**Key Characteristics:**
- Off-white open ground; one painted scene per state, at full content width.
- Navy and deep-navy text and controls; gold only in the scene, on dark ground, and as selection.
- Square corners everywhere; hairline rules instead of containers.
- Vollkorn 500 headings, Source Sans 3 body, all sizes fluid.
- One call to action, "Engpass finden", always with its hint beside or below it.

## Colors

Blue, gold and white are the owner's fixed colours (from the Colerus von Geldern family arms): a cool, sober navy family on near-white, with gold reserved as the single warm signal.

### Primary
- **Deep Navy** (`deep-navy`): the default text colour, the button fill, the footer ground and the 2px rule above the before/after pair. Most of the site's ink is this colour.
- **Falx Navy** (`navy`): focus outlines on light ground, step numerals in the method list, the dashed legal placeholder border, the scrollbar thumb. A slightly lighter blue that marks interaction and sequence.

### Secondary
- **Arms Gold** (`gold`): the button hover fill (with ink text), link hover and focus outline on the deep-navy footer, and text selection. In the painting it appears as the scene gold pair (`scene-gold-light` to `scene-gold-deep`) for the water.

### Neutral
- **Paper** (`paper`): page background, button text, footer text, and the birds and clouds in the scene.
- **Ink** (`ink`): text on gold (button hover, selection). Never used as a large surface.
- **Soft Navy Text** (`text-soft`): secondary text such as the method intro, the method note, the example subtitle and the "before" description. Still reads as navy, not grey.
- **Wash** (`wash`): the one tinted band (the example section) and the legal placeholder fill.
- **Hairline** (`rule`): 1px dividers between list rows, steps and FAQ items.

### Scene palette
Used only inside the aqueduct painting: sky gradient (`scene-sky-top` to `scene-sky-low`), distant hills (`scene-hill`, also the scene's loading background), stone shadow and highlight (`scene-stone-shade`, `scene-stone-light`), plus navy and deep navy for trees and foreground. These values do not appear in page chrome.

### Named Rules
**The Gold Never Writes Rule.** Gold is never text or an outline on light ground. On paper or wash it fails contrast; it appears there only as a fill behind ink text (button hover, selection) or inside the painting. On deep-navy ground it may be text and focus colour.

**The One Warm Thing Rule.** Gold is the only warm colour in the system. No orange, red or green states are introduced; the eye should find the gold water first.

## Typography

**Display Font:** Vollkorn Variable (with Georgia, Times New Roman, serif)
**Body Font:** Source Sans 3 Variable (with system-ui, Segoe UI, sans-serif)

**Character:** An old-style book serif at medium weight over a plain humanist sans. Upright and calm, classical without ornament. Both are SIL OFL 1.1, self-hosted through `@fontsource-variable`, with the Latin woff2 files preloaded.

### Hierarchy
- **Display** (500, `display` clamp 36 to 64px, 1.1): the page h1 and the closing h2. The hero heading is set as short lines, one per array entry in the strings file.
- **Headline** (500, `headline` clamp 28 to 44px, 1.1): section h2, held to about 18ch in split layouts; also the serif closing statement under the problem list (line height 1.3, max 30ch).
- **Title** (500, `title` clamp 20 to 24px, 1.2): h3 for steps, rows and the example title; the serif "after" statement in the example.
- **Lede** (400, same fluid size as Title, 1.4, max 34ch): the hero text and section intros; also the size of the problem list items and FAQ questions (600).
- **Body** (400, `body` clamp 17 to 19px, 1.55): running text, held to 48 to 62ch.
- **Label** (550, 15px): nav links on narrow screens. On wide screens nav links are body size at 550.

Headings use `text-wrap: balance`, paragraphs `text-wrap: pretty`. Below 30rem, paragraphs, list items and definitions hyphenate (`hyphens: auto`, relying on `lang="de-CH"`).

### Named Rules
**The Upright Serif Rule.** Headings are Vollkorn at weight 500, upright. No italic serif headlines, no heavy weights, no all-caps.

**The No Kicker Rule.** Headings stand alone. No small label, eyebrow or category tag sits above a heading.

## Layout

A single centred column, `min(100% - 2.5rem, 78rem)` wide, giving a 20px gutter at phone width. Sections are separated by fluid vertical padding (spacing step 5, 56 to 96px); the closing section and legal pages end with step 6 (80 to 144px).

The working grid is the **5 : 7 split**: heading in the narrower left column, content in the wider right column, gap 2.5rem by step 5. It is used for the problem, method, about and FAQ sections, the before/after pair and each row in the work list. The hero uses a 1.45 : 1 split (heading left, lede and button right, aligned to the bottom), with the painting spanning both columns below.

Below 56rem every split collapses to one column. In the hero the order becomes heading, painting, then lede and button. Below 44rem the header keeps logo and button on one line and drops the two nav links to a right-aligned second row. Below 40rem the painting changes from 1600:720 to a 4:5 crop centred on the broken arch (`preserveAspectRatio="xMidYMid slice"`).

Spacing steps: 0.5, 1, 1.5, 2.5rem, then the two fluid steps. List rows use 1.5rem vertical padding between hairlines.

## Elevation & Depth

The page is flat. There are no box shadows anywhere in the page chrome. Depth is carried by tone (the one wash band, the deep-navy footer) and, above all, by the painting, which has its own internal depth: layered hills, trees, a stone wall with an offset shadow copy, grain and a light speckle overlay.

### Named Rules
**The Flat Page Rule.** Interface elements cast no shadows. If something needs separation, use a hairline rule or a change of ground, not elevation.

## Shapes

Square corners throughout: buttons, the wash band, the painting frame and the legal placeholder all have no radius. The only rounding is a 2px radius on focus outlines. Lines are thin and straight: 1px hairlines between rows, a 2px deep-navy rule over the before/after pair, a 2px dashed navy border on legal placeholders. The FAQ toggle is a plus drawn from two 2px bars that rotates 45 degrees to a cross when open. Organic, rough edges belong only to the painting.

## Components

### Buttons
Square, solid, confident; one per screen.
- **Shape:** square corners (`rounded.none`), 2px border in the fill colour.
- **Primary:** deep navy fill, paper text, Source Sans 3 at 650, title size, min height 3.25rem, padding 0.75rem by 1.6rem.
- **Hover / Active / Focus:** fill turns gold with ink text (0.2s, ease-out `cubic-bezier(0.16, 1, 0.3, 1)`); active nudges down 1px; focus is a 3px navy outline offset 3px.
- **Small:** the header button, min height 2.75rem, body size.
- **On dark (defined, not yet used):** gold fill and border with ink text, paper on hover, gold focus outline. Intended for a button on deep-navy ground.

### Call to action group
The button is always followed by its hint (cost and duration: "Kostenloses Gespräch, 30 Minuten.") in body text, deep navy, line height 1.3. Button and hint sit in a wrapping row with a 1 by 1.5rem gap. The label is always "Engpass finden"; every instance links to `CAL_LINK`.

### Navigation
Logo left (2.75rem tall, 2.25rem on narrow screens), two text links and the small button right. Links are body text at 550 with no underline at rest; on hover a 1.5px underline grows from the left (background-size transition, 0.3s). No language switcher until a second language exists.

### Ruled lists
The system's substitute for cards. Problem lines, method steps, work rows and FAQ items are stacked rows separated by 1px hairlines, with 1.5rem vertical padding. Method steps carry a large Vollkorn numeral in navy in a 3.5rem column. Work rows repeat the 5 : 7 split inside each row.

### FAQ disclosure
Native `details`/`summary`. Question at lede size, weight 600, with the plus/cross toggle on the right; on hover the question text underlines. Answer max 62ch.

### Before/after pair
A two-column definition list on the wash band. Each side has a 2px deep-navy top rule; the label is bold body, "before" text is soft navy, "after" text is Vollkorn at title size.

### Footer
Deep-navy ground, paper text, light logo with the company name, and links to Impressum, Datenschutz and AGB. Links turn gold on hover; focus outlines are gold. Links have at least 2.75rem hit size.

### Legal page shell
A single column with a headline-size h1 (not display), a prose block (max 62ch) and a plain back link. Until the owner supplies text, the prose holds a placeholder box: wash fill, 2px dashed navy border, weight 600.

### The Aqueduct (signature)
One inline SVG component in three states: `damaged` (gap in the wall, gold spill and puddles, fallen stones), `repair` (scaffold, wooden treadwheel crane, stone block, stacked blocks), `flowing` (water along the full length, a pale patch where the arch was mended). It is exposed as one `role="img"` with a descriptive label from the strings file. Painted look comes from `feTurbulence` plus `feDisplacementMap` (rough, leaf, edge) and two noise overlays (grain at 0.5, light speck at 0.3). Each instance takes a unique id prefix so filters do not collide. A second SVG layer holds motion: birds crossing (46s and 64s, linear) in every state and, in the damaged state, dashed shimmer strokes on the falling water. Under reduced motion all animation stops and the birds rest mid-sky.

## Do's and Don'ts

### Do:
- **Do** keep every visible string in `src/i18n/<locale>.json` and read it through `getStrings`; components hold no copy.
- **Do** use the 5 : 7 split and hairline rules to structure content.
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
