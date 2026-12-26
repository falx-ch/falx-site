---
name: Falx
description: One scale model of an aqueduct on open off-white ground, repaired as the visitor scrolls; navy type, square deep-navy buttons, gold kept for marks and dark ground.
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
  subhead:
    fontFamily: "'Vollkorn Variable', Georgia, 'Times New Roman', serif"
    fontSize: "clamp(1.375rem, 1.2rem + 0.9vw, 2rem)"
    fontWeight: 500
    lineHeight: 1.2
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
  button-on-dark:
    backgroundColor: "{colors.gold}"
    textColor: "{colors.ink}"
  closing-band:
    backgroundColor: "{colors.deep-navy}"
    textColor: "{colors.paper}"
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

**Creative North Star: "The Aqueduct, Repaired"**

The site is open off-white ground with one object on it: a rendered scale model of a Roman-style aqueduct. The model carries the argument. Water runs along the channel and falls where one arch is missing; as the visitor scrolls, the camera looks into the gap, the arch is rebuilt stone by stone and the water runs through. The visitor sees the bottleneck found and fixed instead of reading about it. Everything around the model stays quiet: navy text, hairline navy rules, square deep-navy buttons, generous space.

Density is low. Each section is one heading, one short block of content and, where the page asks for something, one button. Structure comes from an asymmetric two-column split and hairline rules, never from cards or boxes. The type pairs an old-style serif (Vollkorn) for headings with a humanist sans (Source Sans 3) for everything read, which gives a classical, grounded voice without looking like a consultancy deck or a tech startup.

### Three relaxations, approved by Chris on 25 December 2026

Earlier versions of this file allowed only imagery drawn in code, an aqueduct only in the static hero and separate scenes, and only slow ambient motion. Chris approved three changes:

1. **Rendered 3D imagery is allowed.** The aqueduct may be a scale model built and rendered in Blender. AI-generated images stay off the live site.
2. **The aqueduct may span the opening sequence.** It may leave the static hero and carry the whole pinned, scroll-driven opening.
3. **Scroll may drive the camera and the model.** Visitors who ask for reduced motion get a static version with still pictures and the same argument.

Everything else in this file still holds. Below the opening sequence the page does not move.

**Key Characteristics:**
- Off-white open ground; one rendered model, full width, pinned while the visitor scrolls through its repair.
- Below it a still page in alternating grounds: wash, paper, wash, paper, then deep navy to the end.
- Navy and deep-navy text and controls; gold only on dark ground, as button hover and as selection.
- Square corners everywhere; hairline rules instead of containers.
- Vollkorn 500 headings, Source Sans 3 body, all sizes fluid.
- One call to action, "Engpass finden", always with its hint beside or below it.

## Colors

Blue, gold and white are the owner's fixed colours (from the Colerus von Geldern family arms): a cool, sober navy family on near-white, with gold reserved as the single warm signal.

### Primary
- **Deep Navy** (`deep-navy`): the default text colour, the button fill, the closing band and footer ground, the day scale in the example and the 2px rule above the before/after pair. Most of the site's ink is this colour.
- **Falx Navy** (`navy`): focus outlines on light ground, step numerals in the arch, the dashed legal placeholder border, the scrollbar thumb. A slightly lighter blue that marks interaction and sequence.

### Secondary
- **Arms Gold** (`gold`): the button hover fill (with ink text), link hover and focus outline on the deep-navy footer, the one button on deep navy (closing band), and text selection. The rendered water is blue.

### Neutral
- **Paper** (`paper`): page background, button text, footer text. The pictures are rendered on the same tone, so the model stands directly on the page.
- **Ink** (`ink`): text on gold (button hover, selection). Never used as a large surface.
- **Soft Navy Text** (`text-soft`): secondary text such as the "before" description. Still reads as navy, not grey.
- **Wash** (`wash`): the tinted bands (example and Über uns) and the legal placeholder fill.
- **Hairline** (`rule`): 1px dividers between list rows, steps and FAQ items.

### Scene palette
Used only by the older painting drawn in code (`Aqueduct.astro`, kept in the repository but no longer on a page): sky gradient (`scene-sky-top` to `scene-sky-low`), distant hills (`scene-hill`, also the scene's loading background), stone shadow and highlight (`scene-stone-shade`, `scene-stone-light`), plus navy and deep navy for trees and foreground. These values do not appear in page chrome.

### Named Rules
**The Gold Never Writes Rule.** Gold is never text or an outline on light ground. On paper or wash it fails contrast; it appears there only as a fill behind ink text (button hover, selection) or as the button fill on deep navy. On deep-navy ground it may be text and focus colour.

**The One Warm Thing Rule.** Gold is the only warm colour in the interface. No orange, red or green states are introduced. The stone and wheat of the rendered model are the subject of a picture, not interface colours, and are never picked up by text, rules or fills.

## Typography

**Display Font:** Vollkorn Variable (with Georgia, Times New Roman, serif)
**Body Font:** Source Sans 3 Variable (with system-ui, Segoe UI, sans-serif)

**Character:** An old-style book serif at medium weight over a plain humanist sans. Upright and calm, classical without ornament. Both are SIL OFL 1.1, self-hosted through `@fontsource-variable`, with the Latin woff2 files preloaded.

### Hierarchy
- **Display** (500, `display` clamp 36 to 64px, 1.1): the closing h2. Inside the pinned stage h1 and h2 are sized from the window's width and height, because they are composed with the picture (h1 24 to 68px, sized from the empty ground above the model; step titles, numerals and texts scale with the arch; in low windows the buttons shrink to a height of 2.75rem and the hero sentence gives way). The hero heading is set as two lines, one per array entry in the strings file.
- **Headline** (500, `headline` clamp 28 to 44px, 1.1): section h2, held to about 18ch in split layouts.
- **Subhead** (500, `subhead` clamp 22 to 32px, 1.2): the example title, the row titles in Zusammenarbeit and the lead sentence in Über uns.
- **Title** (500, `title` clamp 20 to 24px, 1.2): the serif "after" statement and the day names in the example. The h3 of a step scales with the arch it stands in.
- **Lede** (400, same fluid size as Title, 1.4, max 34ch): the closing text and row texts; also the size of FAQ questions (600).
- **Body** (400, `body` clamp 17 to 19px, 1.55): running text, held to 48 to 62ch.
- **Label** (550, 15px): small print on legal pages. Nav links are body size at 550.

Headings use `text-wrap: balance`, paragraphs `text-wrap: pretty`. Below 30rem, paragraphs, list items and definitions hyphenate (`hyphens: auto`, relying on `lang="de-CH"`).

### Named Rules
**The Upright Serif Rule.** Headings are Vollkorn at weight 500, upright. No italic serif headlines, no heavy weights, no all-caps.

**The No Kicker Rule.** Headings stand alone. No small label, eyebrow or category tag sits above a heading.

## Layout

A single centred column, `min(100% - 2.5rem, 78rem)` wide, giving a 20px gutter at phone width. Sections are separated by fluid vertical padding (spacing step 5, 56 to 96px); the closing section and legal pages end with step 6 (80 to 144px).

The working grid is the **5 : 7 split**: heading in the narrower left column, content in the wider right column, gap 2.5rem by step 5. It is used for the example, the before/after pair, each row in Zusammenarbeit, Über uns and the FAQ. The closing band uses a 1.45 : 1 split (heading left, text and button right, aligned to the bottom).

The page opens with the pinned stage: the full window below the sticky header (`--stage`). Copy sits only on empty ground: centred above the model, left of it, inside the arch, centred below it.

Below 56rem every split collapses to one column. Below 44rem the header keeps logo and button; the two page links stand in the footer. Windows of 4:5 or narrower use the upright pictures and the upright copy layout; the style sheet and the script ask the same media query (`max-aspect-ratio: 4/5`). On a phone held sideways (up to 480px high) the header scrolls away.

Spacing steps: 0.5, 1, 1.5, 2.5rem, then the two fluid steps. List rows use 1.5rem vertical padding between hairlines.

## Elevation & Depth

The page is flat. There are no box shadows anywhere in the page chrome. Depth is carried by tone (the wash bands, the deep-navy end of the page) and, above all, by the model, which has its own light and shadow. At the end of the opening sequence the next section slides up over the last picture; that is one sheet over another, without a shadow.

### Named Rules
**The Flat Page Rule.** Interface elements cast no shadows. If something needs separation, use a hairline rule or a change of ground, not elevation.

## Shapes

Square corners throughout: buttons, bands, the marks on the day scale and the legal placeholder all have no radius. The only rounding is a 2px radius on focus outlines. Lines are thin and straight: 1px hairlines between rows, a 2px deep-navy rule over the before/after pair, a 2px dashed navy border on legal placeholders. The FAQ toggle is a plus drawn from two 2px bars that rotates 45 degrees to a cross when open. Organic, rough edges belong only to the model.

## Components

### Buttons
Square, solid, confident; one per screen.
- **Shape:** square corners (`rounded.none`), 2px border in the fill colour.
- **Primary:** deep navy fill, paper text, Source Sans 3 at 650, title size, min height 3.25rem, padding 0.75rem by 1.6rem.
- **Hover / Active / Focus:** fill turns gold with ink text (0.2s, ease-out `cubic-bezier(0.16, 1, 0.3, 1)`); active nudges down 1px; focus is a 3px navy outline offset 3px.
- **Small:** the header button, min height 2.75rem, body size.
- **On dark:** gold fill and border with ink text, paper on hover, gold focus outline. Used once, in the closing band.

### Call to action group
The button is always followed by its hint (cost and duration: "Kostenloses Gespräch, 30 Minuten." or "30 Minuten, kostenlos und unverbindlich.") in body text, line height 1.3. Only the small button in the header stands without it. Button and hint sit in a wrapping row with a 1 by 1.5rem gap. The label is always "Engpass finden"; every instance links to `CAL_LINK`.

### Navigation
A sticky bar on paper, 4.5rem high (4rem on narrow screens) with a hairline below. Logo left (2.5rem tall, 2.25rem on narrow screens), two text links and the small button right. Links are body text at 550 with no underline at rest; on hover a 1.5px underline grows from the left (background-size transition, 0.3s). No language switcher until a second language exists.

### Ruled lists
The system's substitute for cards. Problem lines, work rows and FAQ items are stacked rows separated by 1px hairlines. Work rows repeat the 5 : 7 split inside each row. On phones and in small windows the problem lines show two of four at a time, one pair after the other; on upright ones they also drop their rules.

### FAQ disclosure
Native `details`/`summary`. Question at lede size, weight 600, with the plus/cross toggle on the right; on hover the question text underlines. Answer max 62ch. The first answer is open, because it says what happens in the call.

### Before/after pair
A two-column definition list on the wash band. Each side has a 2px deep-navy top rule; the label is bold body, "before" text is soft navy, "after" text is Vollkorn at title size.

### Day scale
Under the before/after pair: a true scale with one tick per day and a 1rem deep-navy square on the days when something happens (0, 3, 7). On narrow screens it stands upright and keeps the distances in proportion.

### Closing band
Deep navy, running into the footer with only a hairline between them. Display heading left, one sentence, the gold button and its hint right.

### Footer
Deep-navy ground, paper text, light logo with the company name, the two page links, and links to Impressum, Datenschutz and AGB. Links turn gold on hover; focus outlines are gold. Links have at least 2.75rem hit size.

### Legal page shell
A single column with a headline-size h1 (not display), a prose block (max 62ch) and a plain back link. Until the owner supplies text, the prose holds a placeholder box: wash fill, 2px dashed navy border, weight 600.

### The Aqueduct sequence (signature)
`ScrollSequence.astro` with `src/scripts/sequence.ts`. A stage pinned below the header shows one of 144 rendered pictures per scroll position on a canvas; two sets (1920 by 1080, and 780 by 1560 for upright windows), AVIF with WebP as fallback, in `public/scroll/c1/`.

- **Story:** hero with the missing arch, view from above while the water drains, the arch closing around the three steps, the whole model with running water.
- **Copy follows the picture that is really shown,** never the scroll position alone, so text and picture agree on a slow line too.
- **Exit:** the last picture stays pinned while the example section slides up over it. No empty stretch, no jump.
- **Still version:** the same markup without the class `live`: heading, text and one still picture per beat (0, 50, 110, 143). Used for reduced motion, without JavaScript, when the script does not arrive, and when the window is too small for the pinned copy (strong zoom, large text); `LIVE` in `src/scripts/frames.ts` holds the limits. The browser picks the still pictures itself.
- **Status:** the pictures are placeholders. 144 are too few for the camera path, so the movement looks stepped. A calmer camera with more pictures and light motion blur follows; the new set gets its own folder.

## Do's and Don'ts

### Do:
- **Do** keep every visible string in `src/i18n/<locale>.json` and read it through `getStrings`; components hold no copy.
- **Do** use the 5 : 7 split and hairline rules to structure content.
- **Do** pair every "Engpass finden" button with its hint.
- **Do** use the navy 3px focus outline on light ground and the gold one on deep-navy ground.
- **Do** render new imagery from the same Blender scale model, on the page's paper tone.
- **Do** put copy only on empty ground in the picture, never over stone, water or wheat.
- **Do** keep scroll-driven motion to the opening sequence, and give `prefers-reduced-motion` the still version.

### Don't:
- **Don't** set gold text, gold outlines or gold rules on paper or wash.
- **Don't** put a kicker, eyebrow or small label above a heading.
- **Don't** use italic or heavy serif headlines, or let a display heading grow past about three short lines (the hero sets two on wide windows, three on phones).
- **Don't** add rounded corners, cards or box shadows to page chrome.
- **Don't** use AI-generated or stock images on the live site, and do not reference a real aqueduct or place.
- **Don't** animate the sections below the opening sequence.
- **Don't** introduce a second call to action label or a second warm colour.
