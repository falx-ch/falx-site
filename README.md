# falx-site

The website of Falx GmbH (falx.ch). A static site built with
[Astro](https://astro.build): one home page and three legal pages.

## Requirements

- Node.js 22 or newer
- npm

## Build and preview

```sh
npm install        # once
npm run dev        # local development at http://localhost:4321
npm run build      # writes the finished site to dist/
npm run preview    # serves dist/ locally to check the build
```

## Deploy

`npm run build` produces plain static files in `dist/`. Upload the
contents of that folder to any static host. Nothing else is needed at
runtime: no server, no database, no third-party requests.

Never publish or deploy `brand/reference/`. It is ignored by git and is
not part of the build.

## Before going live

- **Booking link:** `CAL_LINK` in `src/config.ts`.
- **Legal text:** Impressum, Datenschutz and AGB show a marked
  placeholder. Put the text into `src/pages/impressum.astro`,
  `datenschutz.astro` and `agb.astro`, between the `<LegalPage>` tags.
- **Photo:** put the portrait into `public/` and set its path in
  `src/i18n/de.json` under `about.photo` (for example `/chris.jpg`).
  While that value is empty, the section shows text only.
- **Address:** `site` in `astro.config.mjs` is `https://falx.ch`.

## Where things are

| Path | Contents |
| --- | --- |
| `content/copy.md` | The reviewed copy. Source for the text below. |
| `src/i18n/de.json` | All visible text of the site, in German. |
| `src/pages/` | The pages: `index.astro` and the legal pages. |
| `src/layouts/Base.astro` | Page frame: head, header, footer. |
| `src/components/ScrollSequence.astro` | The pinned opening with the aqueduct model, and its still version. |
| `src/scripts/` | The scroll logic (`sequence.ts`) and the picture list (`frames.ts`). |
| `public/scroll/c1/` | The rendered pictures, 144 per set, AVIF and WebP. |
| `src/components/Aqueduct.astro` | The earlier painted aqueduct. No longer on a page. |
| `src/styles/global.css` | Design tokens and base styles. |
| `public/` | Logo files, favicon and the share image. |
| `PRODUCT.md`, `BRIEF.md` | Product and design context. |

## Adding English later

Text is never written into components. To add a language:

1. Copy `src/i18n/de.json` to `src/i18n/en.json` and translate it.
2. Register it in `src/i18n/index.ts` (`strings` and `htmlLang`).
3. Add `'en'` to `locales` in `astro.config.mjs`.
4. Create the pages under `src/pages/en/`.

German stays at the root; English is served under `/en/`.

## Fonts

Both typefaces are self-hosted through npm packages and bundled into the
build. Both are under the SIL Open Font License 1.1, which allows
commercial use and self-hosting.

- **Vollkorn** by Friedrich Althausen: headings.
- **Source Sans 3** by Paul D. Hunt (Adobe): text.
