# Falx website: project rules

A new static website for Falx GmbH (falx.ch). It is a fresh build that
replaces a site currently made with the website builder Framer.

Do not fetch, copy or reuse anything from the existing falx.ch: no markup,
scripts, styles, images or video.

Design context lives in Impeccable's files, `PRODUCT.md` and `DESIGN.md`.
`BRIEF.md` is my original input for those files. If they disagree,
`PRODUCT.md` and `DESIGN.md` win, unless they are missing or empty, in
which case use `BRIEF.md`.

## Design workflow

Design work goes through the Impeccable plugin.

- Setup: `/impeccable init` (called `teach` in older versions) writes
  `PRODUCT.md` and `DESIGN.md` from `BRIEF.md`.
- Shape and build each page with `shape` and `craft`.
- Once the home page is approved, run `document` to update `DESIGN.md`
  from the real code, then `extract` to move reusable components and
  tokens into the design system. Build all later pages from that system.
- After each page: run `critique`, fix the serious findings with `polish`,
  then run `audit`. Show me the critique score.
- If the plugin is not available, stop and tell me.

## Language and copy

- German, Swiss spelling (ss, never ß), formal "Sie".
- Plain, concrete sentences. No buzzwords, no em dashes.
- Each screen makes one point and asks for one thing.
- Name the visitor's problem before the solution.
- Nothing the reader has to work to understand.
- Write the copy to `content/copy.md` first and let me review it before
  building pages.
- The call to action is "book a call". Use the placeholder link `CAL_LINK`,
  which I will replace.

## Pages

- One home page.
- Legal pages: Impressum, Datenschutz, AGB. Create them with clearly marked
  placeholders. Do not write legal text yourself; I will paste it in.

## Technical

- Astro, building to plain static files that can be hosted anywhere.
- Minimal JavaScript, no UI framework at runtime.
- Languages: German only for now, but build so that English can be added
  later without restructuring. Set `lang="de-CH"`. Keep all visible text
  in content files per language, never hard-coded in components. Use
  Astro's built-in i18n routing with German as the default at the root.
  Do not add a language switcher until a second language exists.
- Styling: plain CSS with custom properties for the design tokens. No
  Tailwind or other CSS framework.
- Animation: keep it subtle unless I ask for more. Use CSS where it is
  enough. If sequenced or scroll-linked animation is needed, use the
  Motion library (motion.dev, plain JavaScript API). Motion was formerly
  called Framer Motion; it is an independent open-source library and is
  fine to use.
- Respect `prefers-reduced-motion`, and keep animation smooth on a
  mid-range phone.
- If a scene uses video, provide a still image as fallback for reduced
  motion and for phones that block autoplay.
- Self-host all fonts.
- No tracking, no cookies, no third-party requests.
- Accessible: semantic HTML, keyboard navigation, sufficient contrast.
- Favicon, page titles, descriptions and a share image.
- A README explaining how to build, preview and deploy.
- Never publish or deploy the contents of `brand/reference/`.
