---
name: Falx
description: One walk around a scale model of an aqueduct in real-time 3D; ten stops, one scroll each; navy type, slabs of cut stone, square deep-navy buttons, golden hour and dusk at the end.
colors:
  navy: "#003566"
  deep-navy: "#001d3d"
  ink: "#000814"
  gold: "#ffd60a"
  paper: "#fbfbfd"
  text-soft: "#2c4563"
  wash: "#eef2f8"
  parchment: "#faf5eb"
  sky-low: "#ecdfc9"
  slab: "#c9beaa"
  slab-light: "#d7cebd"
  dusk-top: "#071c38"
  dusk-glow: "#c9804f"
  dusk-low: "#001428"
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
  footer:
    backgroundColor: "{colors.deep-navy}"
    textColor: "{colors.paper}"
    padding: "2.5rem 0"
  statement-slab:
    backgroundColor: "{colors.slab}"
    textColor: "{colors.deep-navy}"
    typography: "{typography.title}"
    rounded: "{rounded.none}"
  question-sheet:
    backgroundColor: "{colors.parchment}"
    textColor: "{colors.deep-navy}"
    rounded: "{rounded.none}"
  legal-placeholder:
    backgroundColor: "{colors.wash}"
    textColor: "{colors.deep-navy}"
    rounded: "{rounded.none}"
    padding: "1.5rem"
---

# Design System: Falx

## Overview

**Creative North Star: "The Aqueduct, Repaired"**

The home page is one place: a sunlit scale model of a Roman-style aqueduct on open ground. The visitor does not scroll past it but walks around it. One scroll, one glide, one stop. At every stop the model shows what the copy says: water falls where one arch is missing; the water is shut off and the stones lie in order; they fly into the arch; the water runs on to the dry field; the channel becomes the time line of the example. At the end the light turns golden, then dusk falls, and the questions stand in front of the works in the last warm light.

Everything around the model stays quiet: navy text, square deep-navy buttons, generous space, a few parchment surfaces cut like the stones. The type pairs an old-style serif (Vollkorn) for headings with a humanist sans (Source Sans 3) for everything read, which gives a classical, grounded voice without looking like a consultancy deck or a tech startup.

### Decisions by the owner

- **25 December 2026:** rendered 3D imagery is allowed; the aqueduct may leave the static hero; scroll may drive the camera. AI-generated images stay off the live site.
- **26 December 2026:** the whole home page is one real-time 3D tour. This replaces the pinned picture sequence and the still page below it. The owner asked for smooth stops instead of 1:1 scrubbing, for warm parchment or frosted surfaces, for typographic cards instead of thin lines around the problem statements, and for a dimmed backdrop behind the questions.
- **26 December 2026, second round:** the view from above stays; the water has to look rich and crisp from there and close up. No photo in Über uns, the stop is carried by type. "KI-Agenten" in the plural, never "KI-Mitarbeiter".

**Key Characteristics:**
- One model, ten stops, no cut: the camera is always somewhere on the same ground.
- Copy stands on open ground beside, above or below the model, never on undimmed stone.
- Navy and deep-navy text and controls; gold only on dark ground, as button hover and as selection.
- Square corners everywhere.
- Vollkorn 500 headings, Source Sans 3 body, all sizes fluid.
- One call to action, "Engpass finden", with its hint beside or below it (without it only in the header, and at the questions on phones and in very low windows).
- A complete plain page with still pictures for reduced motion, without WebGL and without JavaScript.

## Colors

Blue, gold and white are the owner's fixed colours (from the Colerus von Geldern family arms): a cool, sober navy family on near-white, with gold reserved as the single signal colour. The ground under the model is warm, like the light on the stone.

### Primary
- **Deep Navy** (`deep-navy`): the default text colour, the button fill, the day marks, the rail, the footer and the ground of the questions. Most of the site's ink is this colour.
- **Falx Navy** (`navy`): focus outlines on light ground, step numerals, the dashed legal placeholder border, the scrollbar thumb. A slightly lighter blue that marks interaction and sequence.

### Secondary
- **Arms Gold** (`gold`): the button hover fill (with ink text), link hover and focus outline on the deep-navy footer, the button of the questions at dusk, and text selection. The rendered water is blue.

### Neutral
- **Paper** (`paper`): page background, button text, footer text. In the tour it is the top of the sky, which runs down to a warm sand (`sky-low`) at the bottom of the window.
- **Parchment** (`parchment`): the sheet with the questions, the plate behind the rail. Solid, never see-through where text stands on it.
- **Cut stone** (`slab-light` to `slab`): the statement slabs, at least 1.3:1 darker than the page around them.
- **Dusk** (`dusk-top` over `dusk-glow` to `dusk-low`): the sky at the last stop. On the way there it passes through a golden hour. The warm band belongs to the light, not to the interface.
- **Ink** (`ink`): text on gold (button hover, selection). Never used as a large surface.
- **Soft Navy Text** (`text-soft`): secondary text such as the "before" description. Still reads as navy, not grey.
- **Wash** (`wash`): the legal placeholder fill.
- **Hairline** (`rule`): 1px dividers on the legal pages; between the questions a lighter one.

### Scene palette
Used only by the older painting drawn in code (`Aqueduct.astro`, kept in the repository but no longer on a page): sky gradient (`scene-sky-top` to `scene-sky-low`), distant hills (`scene-hill`, also the scene's loading background), stone shadow and highlight (`scene-stone-shade`, `scene-stone-light`), plus navy and deep navy for trees and foreground. These values do not appear in page chrome.

### Named Rules
**The Gold Never Writes Rule.** Gold is never text or an outline on light ground. On paper or wash it fails contrast; it appears there only as a fill behind ink text (button hover, selection) or as the button fill on deep navy. On deep-navy ground it may be text and focus colour.

**The One Warm Thing Rule.** Gold is the only warm colour in the interface. No orange, red or green states are introduced. The stone and wheat of the rendered model belong to the model and are never picked up by text or controls. Only the ground and the parchment surfaces take their warmth from the light.

## Typography

**Display Font:** Vollkorn Variable (with Georgia, Times New Roman, serif)
**Body Font:** Source Sans 3 Variable (with system-ui, Segoe UI, sans-serif)

**Character:** An old-style book serif at medium weight over a plain humanist sans. Upright and calm, classical without ornament. Both are SIL OFL 1.1, self-hosted through `@fontsource-variable`, with the Latin woff2 files preloaded.

### Hierarchy
- **Display** (500): h1 and the closing h2. In the tour the sizes follow the window's width and height (h1 40 to 76px, closing 40 to 84px); on the plain page `display`. The hero stands in three lines on every window.
- **Headline** (500): section h2, 32 to 56px in the tour, on one line in wide windows.
- **Subhead** (500, `subhead` clamp 22 to 32px, 1.2): the example title, the step titles, and the day names. The heading of Über uns is the sentence that says who "wir" is.
- **Title** (500, `title` clamp 20 to 24px, 1.2): the four statements, the before and after text, the four terms in Zusammenarbeit.
- **Lede** (400, same fluid size as Title, 1.4, max 34ch): the hero sentence; also the size of the questions (600).
- **Body** (400, `body` clamp 17 to 19px, 1.55): running text, held to 34 to 62ch. In low windows it shrinks with the height, never below 15px.
- **Label** (550, 15px): small print on legal pages. Nav links are body size at 550.

Headings use `text-wrap: balance`, paragraphs `text-wrap: pretty`. Below 30rem, paragraphs, list items and definitions hyphenate (`hyphens: auto`, relying on `lang="de-CH"`).

### Named Rules
**The Upright Serif Rule.** Headings are Vollkorn at weight 500, upright. No italic serif headlines, no heavy weights, no all-caps.

**The No Kicker Rule.** Headings stand alone. No small label, eyebrow or category tag sits above a heading.

## Layout

**The tour.** The page is exactly one window high and does not scroll. All ten stops lie on top of each other; the camera and the class `on` decide which copy stands. Copy keeps to the edge `--edge` (44px, 4vw, or the rest beside 82rem, whichever is largest). Copy beside the model starts at one common height (`--top`); the example, the closing call and the questions start directly below the header. On large screens the root size grows with the window (up to 0.94vw or 1.67vh), so the page fills a big monitor instead of standing small in its middle.

**Picture and copy are fitted to each other.** Every stop has a camera place, a point it looks at, an angle and a shift that leaves open ground for the copy. `compose()` in `tour.ts` measures where the words really end and moves the model by the difference, so the distance holds in every window. The example is scaled into the room below its copy, and its day marks are projected from the channel itself.

**Upright windows** (up to 1:1) have their own camera places: model above, copy below (start, example and closing the other way round). The rail becomes a row of ten marks at the bottom edge.

**The plain page** is a single centred column, `min(100% - 2.5rem, 78rem)` wide, in two equal columns with copy and picture changing sides, one column below 56rem. The legal pages use the same column.

Spacing steps: 0.5, 1, 1.5, 2.5rem, then two fluid steps (56 to 96px and 80 to 144px).

## Elevation & Depth

Depth belongs to the model, which has its own light and shadow. In the interface only one thing casts a shadow: the four statement slabs, because they stand in the scene like cut stones. Text over the scene is kept readable by haze (the model fades towards the copy, in the shader), by a light veil behind the header and by solid parchment, not by blur or glass.

### Named Rules
**The One Shadow Rule.** Only the statement slabs cast a shadow, soft and close, with a fine light line along the upper edge. Everything else is flat.

## Shapes

Square corners throughout: buttons, slabs, the sheet, the marks on the channel, the rail and the legal placeholder all have no radius. The only rounding is a 2px radius on focus outlines. Lines are rare: a light 1px divider between questions, a 2px dashed navy border on legal placeholders. No lines around or between the problem statements. The FAQ toggle is a plus drawn from two 2px bars that rotates 45 degrees to a cross when open. Organic, rough edges belong only to the model.

## Components

### Buttons
Square, solid, confident; one per screen.
- **Shape:** square corners (`rounded.none`), 2px border in the fill colour.
- **Primary:** deep navy fill, paper text, Source Sans 3 at 650, title size, min height 3.25rem, padding 0.75rem by 1.6rem.
- **Hover / Active / Focus:** fill turns gold with ink text (0.2s, ease-out `cubic-bezier(0.16, 1, 0.3, 1)`); active nudges down 1px; focus is a 3px navy outline offset 3px.
- **Small:** the header button, min height 2.75rem, body size.
- **On dark:** gold fill and border with ink text, paper on hover, gold focus outline. In the tour it is the button of the questions; the header button leaves at that stop.

### Call to action group
The button is always followed by its hint (cost and duration: "Kostenloses Gespräch, 30 Minuten." or "30 Minuten, kostenlos und unverbindlich.") in body text, line height 1.3. It stands without the hint only in the header, and at the questions on phones and in very low windows. Button and hint sit in a wrapping row with a 1 by 1.5rem gap. The label is always "Engpass finden"; every instance links to `CAL_LINK`.

### Navigation
A bar 4.5rem high (4rem on narrow screens). On the plain and legal pages it is sticky on paper with a hairline below; in the tour it stands on the scene without a line, over a light veil, and changes to light logo and text when the dusk is half in. Links glide to their stop. Logo left (2.5rem tall, 2.25rem on narrow screens), two text links and the small button right. Links are body text at 550 with no underline at rest; on hover a 1.5px underline grows from the left (background-size transition, 0.3s). No language switcher until a second language exists.

### Stop rail
Ten square marks on a parchment plate at the right edge; the current one is a tall bar. Pointing at the rail shows all names, and a click glides there. Below the marks a navy square with an arrow leads to the next stop; at the first stop it nods a few times. On upright windows the marks are ten short bars at the bottom with the name of the current stop beside them, and the arrow only stands at the first stop.

### Statement slabs
The four problem statements as four equal slabs of 24rem, every second one set in by 2.5rem, clear of the first pier. Cut stone, serif, a light upper edge, one soft shadow. The same on upright windows. They arrive one after the other.

### Steps
The heading stays through three stops. All three titles are visible; only the current step is open.

### Day marks
Tag 0, 3 and 7 stand on the water of the channel at true distances, each with a hairline to its words, like the measures in an architect's drawing. On upright windows the camera looks straight down, the dry end of the works runs out below the window so the channel can be large, and the words stand beside the marks.

### Terms
Four short agreements in two columns, heading beside heading and text beside text. Every title fits on one line. No rules, no cards. On upright windows without the button, which stands in the header.

### Question sheet
Native `details`/`summary` on one parchment sheet. The plus turns to a cross. In wide windows the first answer is open; on phones all are closed, so all nine questions can be seen. If the list is longer than the window, it runs out softly at that edge. The gold button stands under the heading, on upright windows below the list.

### Footer
Light text on deep navy: the copyright line left, page links and Impressum, Datenschutz, AGB right. No logo: it stands in the header. In the tour it lies on the dusk ground of the last stop, below the model and never on it.

**Everything once at the questions.** Header and footer are both in view there, so they share the work: the header keeps the logo and the two page links, the gold button stands only beside the questions, and the footer holds only the copyright line and the legal links. Links turn gold on hover and have at least 2.75rem hit size.

### Legal page shell
A single column with a headline-size h1 (not display), a prose block (max 62ch) and a plain back link. Until the owner supplies text, the prose holds a placeholder box: wash fill, 2px dashed navy border, weight 600.

### The tour (signature)
Code in `src/tour/`: `glide.ts` (stop controller), `stops.ts` (route and story), `world.ts` with `shaders.ts` (scene), `tour.ts` (joins them with the copy). Styles in `src/styles/tour.css`.

- **Controller:** wheel deltas are normalised; one gesture is one wish; at most two stops wait; a change of direction drops everything pending and starts from the visible place with no old speed. Wheel, trackpad, swipe, arrow and page keys, Home, End, rail, header links, browser back and keyboard focus all use it. The address always names the stop on show. Two fingers enlarge the page; while it is enlarged, scrolling moves the enlarged page and not the tour.
- **Glide:** one eased curve per stop, 2 to 3.4 seconds up to the finished repair, 1.8 to 2 seconds after it. The old copy leaves in a quarter of a second, the new one arrives piece by piece when the camera is nearly there. Jumps over several stops fly over the model.
- **Model:** `public/models/`, one file for desktops and a lighter one for phones. Light and shade are baked in Blender (Cycles) for the broken and the repaired state; the repair blends between them. The twelve moving pieces are separate meshes on a path taken from the Blender animation. Water, plants and haze are drawn live, with the same tone response as the baked surfaces.
- **Order:** at the start the seven arch stones lie about where they fell. They run through the whole depth, like every stone of the standing arches; all other courses, standing or stacked beside the gap, are three blocks deep with alternating joints. On the way to "Vereinfachen" they are picked up one after the other and set down in a row.
- **Water surface:** four layers of ripples that move at different speeds, quick in the middle and held back by the walls; deep blue in the middle, clear over the stone at the sides; a net of light on the ground, soft gleams on the crests (no white dots), a wet dark joint and wet stone at the walls. Every layer fades out before it would become finer than the picture, so nothing flickers from far away.
- **Field:** the new wheat comes up green as soon as the water passes and ripens to gold on the way to the example.
- **Evening:** golden hour first, then blue. The low sun stands to the right and catches edges, the sides of the piers and the crests of the water.
- **Water keeps its own time:** it drains, breaks off and comes back by itself, so a stop is reached first and the water follows.
- **Plain page:** the same markup without the class `live`, with one picture per section from `public/stills/`. Used with reduced motion, without WebGL, without JavaScript, when the model does not load, and in windows lower than 560px.

## Do's and Don'ts

### Do:
- **Do** keep every visible string in `src/i18n/<locale>.json` and read it through `getStrings`; components hold no copy.
- **Do** give every new section its own place on the route, with a camera place and a point it looks at, for wide and upright windows.
- **Do** pair every "Engpass finden" button with its hint, except in the header and at the questions on phones and in very low windows.
- **Do** use the navy 3px focus outline on light ground and the gold one on deep-navy ground.
- **Do** render new imagery from the same Blender scale model, and bake its light; live surfaces use the shared `finish()` in the shaders.
- **Do** put copy on open ground or parchment, never over undimmed stone, water or wheat.
- **Do** give `prefers-reduced-motion` the plain page, and keep it complete.

### Don't:
- **Don't** set gold text, gold outlines or gold rules on paper or wash.
- **Don't** put a kicker, eyebrow or small label above a heading.
- **Don't** use italic or heavy serif headlines, or let a display heading grow past about three short lines (the hero sets three).
- **Don't** add rounded corners, glass, blur or further shadows.
- **Don't** tie the camera 1:1 to the scroll position, and don't let copy change without its transition.
- **Don't** use AI-generated or stock images on the live site, and do not reference a real aqueduct or place.
- **Don't** introduce a second call to action label or a second warm colour.
