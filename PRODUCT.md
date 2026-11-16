# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Stack

Astro, building to plain static files that can be hosted anywhere. Plain CSS
with custom properties for design tokens, no CSS framework. Minimal
JavaScript, no UI framework at runtime. The Motion library (motion.dev) is
allowed only where sequenced or scroll-linked animation needs it. Full
technical rules are in `CLAUDE.md`.

## Users

Owners and managers of Swiss KMU (small and medium-sized businesses). They
are not technical and they are short on time. They arrive to find out
whether Falx can take process work off their hands and whether it is worth
a conversation.

## Product Purpose

Falx GmbH is a small, owner-led firm near Zürich that helps Swiss KMU
simplify and automate their processes. The website (falx.ch) is a fresh
build replacing a Framer site.

The site has one goal: the visitor books a call. A visitor should
understand the offer within about five seconds.

## Positioning

Confirmed: the method is the difference. Simplify first, then automate,
then scale. Falx removes and simplifies process steps before automating
anything. AI is a tool, not the headline.

Open: whether there is a further differentiator beyond the method. Not
decided. Do not invent one.

## Operating Context

- The visitor's next step is a booked call. The call to action is "book a
  call", linked to the placeholder `CAL_LINK` until the owner replaces it.
- Pages: one home page, plus the legal pages Impressum, Datenschutz and
  AGB. Legal pages carry clearly marked placeholders; the owner pastes in
  the legal text.
- Copy is written to `content/copy.md` and reviewed by the owner before
  pages are built.

## Capabilities and Constraints

- German only for now (`lang="de-CH"`), built so English can be added
  later without restructuring. All visible text lives in per-language
  content files. No language switcher until a second language exists.
- No tracking, no cookies, no third-party requests. All fonts self-hosted.
- Nothing may be fetched, copied or reused from the existing falx.ch.
- The contents of `brand/reference/` are never published or deployed.
- Animation stays subtle unless the owner asks for more, respects
  `prefers-reduced-motion`, and stays smooth on a mid-range phone. Video
  needs a still-image fallback.
- Fonts must allow commercial use and self-hosting, with the licence
  checked at the original source and reported to the owner.

## Brand Commitments

- Name: Falx GmbH. "Falx" is Latin for sickle or sword.
- Voice: German with Swiss spelling (ss, never ß), formal "Sie". Plain,
  concrete sentences. No buzzwords, no em dashes. Each screen makes one
  point and asks for one thing. The visitor's problem is named before the
  solution. Nothing the reader has to work to understand.
- Owner-led: the owner, Chris Kobler, is the face of the firm and may
  appear by name. No photo for now; it may be added later.
- Logo: not final. Current files are `brand/falx-logo-color.svg`,
  `brand/falx-header-logo-dark.svg` and `brand/falx-header-logo-light.svg`.
  `brand/alternatives/` holds redraws (notched and plain) as options, not
  a decision.
  - Fixed meaning: 12 petals and 7 heptagon cells with a larger centre
    cell (biblical number symbolism); the petals are blades; the flower is
    an edelweiss for Switzerland.
  - Open: how it is drawn (petal shape, notch or no notch, proportions,
    wordmark).
  - The logo is never changed without the owner's OK and never generated
    with an image model. Any proposed change is shown next to the current
    logo.
- Colour: blue, gold and white are fixed; they come from the Colerus von
  Geldern family arms. Given values: navy `#003566`, deep navy `#001d3d`,
  near-black `#000814`, yellow `#ffd60a`, off-white `#fbfbfd`. Exact
  shades and tints for text, borders and illustration are open.
- Volunteered visual preferences (the pixel-art and neo-classical feel,
  bright open space, an Alpine motif, quiet motion) are recorded in
  `BRIEF.md` and are input for the design phase, not settled here.

## Evidence on Hand

- Two testimonials exist as Upwork reviews, for a WhatsApp AI agent
  chatbot and a Twilio AI voice call automation. The owner considers them
  possibly not very relevant to the KMU offer. Decision: not used for now.
- No case study exists yet. The owner plans to deliver one project free or
  cheap and add it as a case study at a later point. The first version of
  the site ships without one.
- No named clients, client logos, result figures or press.
- Future work must not fabricate customers, quotes, numbers or outcomes.
  The site has to work without proof until real material is supplied.

## Product Principles

1. One goal per visit: everything leads to the booked call.
2. Understood in five seconds by a non-technical, busy reader.
3. Simplify before automating, in the offer and in the site itself.
4. AI is a tool, never the headline.
5. Only real claims: nothing is stated that Falx cannot back up today.

## Accessibility & Inclusion

Required standard: WCAG 2.1 Level AA. Semantic HTML, full keyboard
navigation, sufficient contrast. Yellow on a light background is a known
contrast problem that needs a solution. Reduced-motion preferences are
respected.
