---
name: Le Grain des Mots
description: La table des nouveautés d'une librairie indépendante de Montpellier, vue d'en haut.
colors:
  vermilion: "#e4572e"
  saffron: "#f3b61f"
  ultramarine: "#2e4bc6"
  mint: "#8fd3b6"
  wood: "#2b211b"
  wood-deep: "#1f1813"
  wood-line: "rgb(239 230 207 / 0.16)"
  stucco: "#efe6cf"
  stucco-shade: "#e2d6b8"
  ink: "#15120f"
  ink-soft: "#4b4237"
  on-wood: "#efe6cf"
  on-wood-soft: "#c9bea8"
  bristol: "#fbe26a"
  paper: "#f7f2e7"
typography:
  display:
    fontFamily: "Chakra Petch, Bahnschrift, system-ui, sans-serif"
    fontSize: "clamp(4rem, min(6.2vw, 9.8vh), 6rem)"
    fontWeight: 500
    lineHeight: 0.92
    letterSpacing: "-0.015em"
  headline:
    fontFamily: "Chakra Petch, Bahnschrift, system-ui, sans-serif"
    fontSize: "clamp(2.6rem, 6vw, 4.8rem)"
    fontWeight: 500
    lineHeight: 0.98
    letterSpacing: "-0.01em"
  title:
    fontFamily: "Chakra Petch, Bahnschrift, system-ui, sans-serif"
    fontSize: "clamp(2rem, 4.2vw, 3.4rem)"
    fontWeight: 500
    lineHeight: 1.05
    letterSpacing: "-0.01em"
  title-item:
    fontFamily: "Chakra Petch, Bahnschrift, system-ui, sans-serif"
    fontSize: "clamp(1.3rem, 2.1vw, 1.65rem)"
    fontWeight: 500
    lineHeight: 1.12
    letterSpacing: "-0.01em"
  body:
    fontFamily: "Spectral, Georgia, serif"
    fontSize: "1.0625rem"
    fontWeight: 400
    lineHeight: 1.6
  body-reading:
    fontFamily: "Spectral, Georgia, serif"
    fontSize: "1.2rem"
    fontWeight: 400
    lineHeight: 1.65
  ui:
    fontFamily: "Chakra Petch, Bahnschrift, system-ui, sans-serif"
    fontSize: "1rem"
    fontWeight: 500
    lineHeight: 1.2
    letterSpacing: "0.01em"
  label:
    fontFamily: "Chakra Petch, Bahnschrift, system-ui, sans-serif"
    fontSize: "0.82rem"
    fontWeight: 600
    lineHeight: 1
    letterSpacing: "0.05em"
rounded:
  none: "0px"
  bevel: "0.55rem"
spacing:
  gutter: "clamp(1.25rem, 4.2vw, 5rem)"
  max: "88rem"
  section: "clamp(4.5rem, 10vw, 9rem)"
  column-gap: "clamp(2.5rem, 6vw, 6rem)"
  row: "1.4rem"
components:
  button-primary:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.stucco}"
    typography: "{typography.ui}"
    rounded: "{rounded.bevel}"
    padding: "0.7rem 1.15rem 0.7rem 1.25rem"
    height: "3rem"
  button-primary-hover:
    backgroundColor: "#2f2822"
  button-stucco:
    backgroundColor: "{colors.stucco}"
    textColor: "{colors.ink}"
    typography: "{typography.ui}"
    rounded: "{rounded.bevel}"
    padding: "0.7rem 1.15rem 0.7rem 1.25rem"
    height: "3rem"
  button-stucco-hover:
    backgroundColor: "#fff8e6"
  chip:
    textColor: "{colors.on-wood}"
    rounded: "{rounded.none}"
    padding: "0.35rem 0.65rem"
  chip-current:
    backgroundColor: "{colors.stucco}"
    textColor: "{colors.ink}"
  status-open:
    backgroundColor: "{colors.vermilion}"
    textColor: "{colors.ink}"
    padding: "0.5rem 0.95rem 0.5rem 0.8rem"
  status-opens-later:
    backgroundColor: "{colors.saffron}"
    textColor: "{colors.ink}"
  status-closed:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.stucco}"
  easel:
    backgroundColor: "{colors.stucco}"
    textColor: "{colors.ink}"
    rounded: "{rounded.bevel}"
    padding: "clamp(1.5rem, 2.6vw, 2.5rem)"
  slip:
    backgroundColor: "{colors.bristol}"
    textColor: "{colors.ink}"
    typography: "{typography.body}"
    padding: "0.9rem 1rem 0.85rem"
  jacket:
    backgroundColor: "{colors.stucco}"
    textColor: "{colors.ink}"
    rounded: "{rounded.none}"
---

# Design System: Le Grain des Mots

## Overview

**Creative North Star: "La table des nouveautés"**

Every surface is a dark walnut tabletop seen from above, lit by one lamp high and to the left. Things are laid on it: flat-colour book jackets set as typographic covers, the pale stucco easel that carries the shop's painted sign, yellow bristol slips the readers tuck into books, a sheet of paper to read from. The page is not a page with cards on it; it is a table with objects on it, and each object keeps its own material, its own slight angle, and its own shadow falling down and to the right.

Two voices share the table. Chakra Petch, a chamfered monoline sans, is the sign painter: it sets the lowercase stacked wordmark, headings, navigation, dates, hours and every control. Spectral is the reader: running text, quotations, slips and the article sheet. The density is generous on the wood and tight on the objects; the 45° cut corner of the sign's letters recurs as the only corner shape, in buttons, the easel, octagonal bullets and status markers.

Saturated colour lives on the jackets. Interface colour is narrow: vermilion and saffron for state, focus and hover, stucco and ink for the sign and its controls. The world explicitly rejects the bookshop default of cream page, serif headline, shelf photo and a row of equal cards.

**Key Characteristics:**
- Full-bleed procedural walnut grain (`src/app/plateau.svg`, 1200×800 tile) under every page, dark colour scheme.
- Objects, not cards: easel, jackets, slips, bulletin, date block, each slightly rotated (between -7deg and 12deg).
- One overhead light: all shadows offset down-right, soft, in three steps.
- Corners are square or cut at 45°, never rounded.
- The wordmark is lowercase, stacked on four lines, black on stucco (or stucco on wood in the footer).
- A 3D book (three.js) rises and opens once on the home; a static SVG fallback carries the same information, and reduced motion skips the sequence.

## Colors

A dark wood table with pale plaster and black sign-paint as the working pair, and four saturated jacket colours that stay on the books.

### Primary
- **Sign Vermilion** (`vermilion`): the "open" state tag, upcoming-event marker, association bullets, the phone icon, and the hover underline for links on stucco. It means "live, now, act".

### Secondary
- **Saffron Lamp** (`saffron`): the focus outline (2px, 3px offset), hover underlines and the sliding 2px nav/title underline on wood, text selection, caret, "opens later" state, octagonal bullets on wood, the blog type label. It is the light's colour on the table.

### Tertiary
- **Cover Ultramarine** (`ultramarine`) and **Cover Mint** (`mint`): jacket fields only (plus the 3D book's cloth, which is ultramarine with a deeper `#22389a` shade). They never appear in interface chrome.

### Neutral
- **Walnut** (`wood`): the body background under the grain texture.
- **Walnut Deep** (`wood-deep`): html background, footer band, scrollbar track.
- **Grain Line** (`wood-line`): every hairline on wood: list separators, chip outlines, footer and pager rules, wide day units.
- **Facade Stucco** (`stucco`): the easel, header plaque, menu, facade drawing card, date tiles, current chip, the light button, and text on wood (`on-wood` shares its value).
- **Stucco Shade** (`stucco-shade`): hover fill inside stucco menus and tags, the article's source box.
- **Sign Ink** (`ink`): text on every light object, the primary button, today's day unit and the "closed" tag.
- **Ink Soft** (`ink-soft`): secondary text on stucco and paper.
- **On-Wood Soft** (`on-wood-soft`): secondary text, meta lines and labels on wood.
- **Bristol** (`bristol`): readers' slips only.
- **Paper** (`paper`): the membership bulletin sheet.

### Named Rules
**The Jackets Keep Their Colours Rule.** Ultramarine and mint exist only as book-jacket fields; vermilion, saffron and stucco may also be jackets, but a jacket carries only its own cover typography, never UI text or controls.

**The Lamp and Sign Rule.** On wood, saffron marks focus, hover and selection; on stucco, hover underlines turn vermilion and focus and selection turn ink. Never swap them.

## Typography

**Display Font:** Chakra Petch (with Bahnschrift, system-ui)
**Body Font:** Spectral (with Georgia)

**Character:** Chakra Petch's cut corners echo the painted shop sign and the bevel geometry; Spectral is a quiet French text face that does all the reading. Headings and controls are always the sign; paragraphs, quotations and slips are always the reader.

### Hierarchy
- **Display** (500, clamp(4rem, min(6.2vw, 9.8vh), 6rem), 0.92): the stacked lowercase wordmark on the easel. Footer variant 2.6rem; header plaque 1.35rem.
- **Headline** (500, clamp(2.6rem, 6vw, 4.8rem), 0.98): inner page h1. The article title runs clamp(2.2rem, 5vw, 3.8rem) at line-height 1.
- **Title** (500, clamp(2rem, 4.2vw, 3.4rem), 1.05): section h2 on home and panel headings.
- **Title item** (500, clamp(1.3rem, 2.1vw, 1.65rem), 1.12): coup de cœur, event and post titles in lists (posts go to clamp(1.35rem, 2.3vw, 1.8rem)).
- **Body** (Spectral 400, 1.0625rem, 1.6): running text on wood. Section intros 1.125rem in on-wood-soft, max 38rem.
- **Body reading** (Spectral 400, 1.2rem, 1.65, max 65ch): the article sheet. Quotations are Spectral italic at clamp(1.35rem, 2.4vw, 1.85rem), line-height 1.3.
- **UI** (Chakra Petch 500, 1rem, 0.01em): buttons, nav (1.02rem), meta, addresses, phone.
- **Label** (Chakra Petch 600, 0.78–0.85rem, 0.04–0.06em, uppercase): weekday names, day units, event "à venir / passée" tags, footer column labels. Labels name data they sit on; they never sit above a heading as a kicker.

### Named Rules
**The Sign and the Reader Rule.** Chakra Petch for anything you would paint on a sign or press; Spectral for anything you would read. Headings are weight 500, never bold display.

**The Lowercase Sign Rule.** The wordmark is always lowercase, stacked le / grain / des / mots, at line-height 0.92 in its stacked form. "LIBRAIRIE" in caps (0.05em) is the only capitalised word on the sign. In forced colours (Windows contrast themes) the stacked sign opts out of the system's text backplate, which at 0.92 would cover the descender of the "g", and takes CanvasText itself (LinkText in the header plaque).

**The French Setting Rule.** Text is set in French typography: a narrow no-break space (U+202F) before ; ! ?, a no-break space before : and inside « », and the typographic apostrophe ’. The browser can then never start a line with a mark or leave a « at a line's end. Posts get it on reading (`typo` in `src/lib/typo.ts`, applied by `src/lib/posts.ts` to the front matter and to the Markdown text, never to code or link addresses), so what the booksellers type in the CMS is set right; text written in the code carries its own `&nbsp;` and `&#8239;`.

## Layout

A centred column `min(100% - 2 × gutter, 88rem)` on full-bleed wood. The gutter is clamp(1.25rem, 4.2vw, 5rem). Sections open with clamp(4.5rem, 10vw, 9rem) of wood above them; the two-column splits (coups de cœur 1.45fr / 1fr, rencontres 0.85fr / 1.5fr, visit 1.15fr / 1fr, blog list + 18rem filters, article 17rem object + 48rem sheet) all share the column gap clamp(2.5rem, 6vw, 6rem). The home hero is a 12-column grid with the easel in columns 1–5 (1–6 below 75rem) and the book stage absolutely placed from 38% to the right edge; jacket piles are positioned in percentages and cropped by the viewport. Only the easel and the 3D book stop the pointer, so every visible part of a pile is its link. A pile reached by keyboard rises above the book, the slip and the easel while it has focus; hover lifts it in place, since the mouse only finds what already shows. The posts fill them (`src/lib/table.ts`): the 3D book is the latest coup de cœur, the front pile the next one with a quote and a signature (its slip lies on it), the other piles the latest posts with a book, the newest in the piles that stay on mobile. The colours of the books underneath are drawn from the jacket palette, each different from the cover and from each other.

Lists on wood are ruled, not boxed: rows of 1.35–1.6rem block padding separated by `wood-line` hairlines drawn with box-shadow. Sticky side columns sit at top 2rem.

Breakpoints: 75rem (easel widens), 60rem (blog and visit go single-column), 56rem (mobile: easel first, then book, then piles; rotations removed from large panels), 52rem (nav becomes a stucco menu), 40rem / 34rem / 30rem (list and type tightening). Short desktop screens (max-height 50rem) compress the easel.

Print: ink on white, wood and shadows dropped (`on-wood` tokens become ink, `shadow-*` tokens none, transitions off). The sheet keeps what a visitor takes away: the week of hours (no live state, no highlighted today), address, phone, the event facts, the post with its source URL, the map with the shop marker in colour, and the concept notice. Navigation, buttons, filters, tags, neighbour links, calendar links and the objects laid beside an article (they repeat the sheet) are hidden. The map is never larger on paper than on screen, and shifted by half the size difference so what was centred stays centred (Leaflet keeps its top-left corner). One-sided hairlines drawn as inset shadows print as faint boxes, so on paper they become borders.

## Elevation & Depth

Depth is physical: objects lie on the table and cast shadows from one light above-left, so every shadow offsets down and to the right in warm near-black (`rgb(8 5 3)`). Three steps only. Stacked books beneath a jacket show as offset, rotated colour edges (0.45rem / 0.55rem and -1.6deg per layer). Hairlines on surfaces are drawn with inset box-shadow, not borders. The 3D book uses the same light (warm directional key, hemisphere fill grounded in walnut, shadow catcher at 0.42 opacity).

### Shadow Vocabulary
- **Low** (`1px 2px 2px rgb(8 5 3 / 0.32), 4px 8px 16px rgb(8 5 3 / 0.26)`): objects lying flat: jackets, slips, under-books, date tiles, header plaque, bulletin.
- **High** (`2px 4px 6px rgb(8 5 3 / 0.3), 10px 22px 44px rgb(8 5 3 / 0.42)`): raised surfaces: the stucco easel and panels, facade card, menus, article jacket and date block, plaque hover.
- **Lift** (`3px 6px 8px rgb(8 5 3 / 0.3), 16px 32px 56px rgb(8 5 3 / 0.46)`): a book picked up on hover or focus, paired with a 6–8px upward translate.

### Named Rules
**The One Lamp Rule.** Every shadow falls down-right from the same light; no centred glows, no upward shadows, no coloured shadows.

**The Pick-Up Rule.** Hover on an object lifts it (translate -4 to -8px, shadow steps up one level, 0.45s ease-out); it never scales or glows.

## Shapes

Corners are either square (0) or cut at 45°: `.bevel` applies a 0.55rem `corner-shape: bevel` where supported and falls back to square, never to round. The octagon (`polygon(29% 0, 71% 0, 100% 29%, 100% 71%, 71% 100%, 29% 100%, 0 71%, 0 29%)`) is the recurring mark: list bullets, status markers, a jacket device. Icons are drawn in-house on a 24 grid with a 1.75 stroke, square caps and bevel joins. Objects carry a slight rotation; panels holding text stay within ±1.6deg and lose it on mobile. Jackets are 2:3 with a soft spine shadow on the left edge.

## Components

### Buttons
Painted sign plates: square-ended, cut corners, a trailing arrow that slides.
- **Shape:** 45° bevel (0.55rem), square fallback.
- **Primary (ink):** ink fill, stucco text, Chakra Petch 500 1rem, min-height 3rem, padding 0.7rem 1.15rem 0.7rem 1.25rem, gap 0.65rem to a 1.05rem arrow icon. Used on stucco.
- **Stucco:** stucco fill, ink text. Used on wood.
- **Hover / Focus:** fill lightens (ink to #2f2822, stucco to #fff8e6), the arrow moves 3px right (0.3s ease-out); active presses 1px down; focus is the global 2px saffron outline (ink on stucco).
- **Forced colours:** the fill is dropped by the system, so the button keeps a 1px frame.
- **Quiet link:** Chakra Petch 500 with a 0.35-alpha underline at 0.3em offset and a sliding arrow; the underline turns saffron on wood, vermilion on stucco.

### Chips
- **Style:** square, inset 1px `wood-line` outline, Chakra Petch 500 0.95rem, padding 0.35rem 0.65rem, a small count at 0.78rem / 0.75 opacity.
- **State:** hover adds a 0.08 stucco wash; the current filter (`aria-current`) is solid stucco with ink text and no outline. On the article sheet, tags use an ink 0.3 outline and stucco-shade hover.

### Cards / Containers
There are no cards. Containers are table objects:
- **Easel / stucco panel:** stucco, ink text, shadow High, bevelled, rotated about -0.6 to -0.7deg, padding up to 2.5rem (association panel up to 4.5rem).
- **Bulletin:** paper sheet, shadow Low, rotated 1.6deg, a dashed 1.5px "cut here" line across the top.
- **Article sheet:** stucco panel with Spectral at 1.2rem / 1.65, 65ch.

### Navigation
Chakra Petch 500 at 1.02rem on wood, set at top right on the home. Hover and current page draw a 2px saffron underline that grows from the left (0.35s). Inner pages carry a stucco plaque with the one-line wordmark at left. Below 52rem the list becomes a stucco `details` menu with an ink menu icon and a High-shadow dropdown.

### Shop Status (signature)
Live open/closed state in four shapes, never colour alone: **open** (solid vermilion tag, solid ink octagon), **closing soon** (tag 62% filled, half-filled octagon), **opens later** (saffron tag, outline octagon), **closed** (ink tag, struck octagon); and on a public holiday before the usual closing time, **holiday** (no fill, dashed currentColor outline, outline octagon), because the shop has not published its holiday hours. Below it, seven identical day units in a 7-column grid with inset hairlines; today is filled ink on stucco (stucco on wood in the wide board variant). Vocabulary is fixed: Ouvert, Ferme bientôt, Ouvre à 14h, Fermé (with a "réouvre …" detail, or "demain férié, à confirmer" when the next opening day is a holiday), Jour férié (with "appelez avant de venir"). Holidays are the eleven national ones, Easter-based ones computed. The state is only known once the page has loaded, so the line keeps one height: below 19em of its own width (container query on the line), tag and detail always stack on two lines, placeholder included; above, they always sit on one line (the longest everyday state, "Ouvre à 14h" with its detail, needs 18.6em). Every state text, holidays included, is sized to that rule: at most 18.6em for tag and detail, 11em for the detail alone (it must not wrap when stacked on a 320px phone). Hours stay on one line while their unit allows; otherwise they break after the dash ("10–" / "19") and "fermé" at its soft hyphen, never into the next unit (320px phones, or text spacing enlarged by the reader, WCAG 1.4.12). On phones the units give up their side padding, and the wide board shrinks its hours to 0.9rem below 30rem. In forced colours the system drops fills and shadows: the tag keeps a CanvasText frame (dashed on a holiday), its octagon keeps its shape painted in system colours, each day unit keeps a hairline, and today takes Highlight / HighlightText.

### Jacket (signature)
A typographic cover in one flat field (vermilion, saffron, ultramarine, mint or stucco) with paired foreground and accent, sized in container units: author 6.4cqi, title 13.5cqi at line-height 0.95, publisher 5cqi uppercase. Four layouts: a (title at head, ink bar at two-thirds), b (centred title in a bevelled frame), c (title set vertically along the spine), d (large author, accent octagon). Jackets are drawn, never publisher artwork. Long titles shrink to stay in their frame: above the bar in a (from 13.5cqi), along the spine in c (17cqi down to 8cqi, then a second column). In every layout the title is also sized so that its longest word fits the line (from per-letter advances of Chakra Petch 500 in `src/lib/jacket.ts`), and a jacket never hyphenates: Firefox, Safari and Chrome on Android would otherwise set "La der-nière des Wilberforce". The vertical title in c carries no `cqi` unit: in vertical writing mode `cqi` resolves on the wrong axis and falls back to the viewport, so its size is inherited from the face and its position set in percentages.

### Slip (signature)
A bristol card, Spectral 1rem / 1.4, padding 0.9rem 1rem 0.85rem, shadow Low, rotated 4–6deg, signed in Chakra Petch 500 at about 0.9rem. It always attaches to its own book, never to a caption.

### Ruled List (events, posts, legend)
Rows separated by `wood-line` hairlines; a date column (weekday label, day at 2.6rem 500, month in on-wood-soft) or a 2:3 stucco date tile; titles with the saffron grow-underline; the whole row is the hit area, the title the only link.
- **Event order:** the next upcoming event first, then past ones, most recent first. The static HTML carries the order and the "à venir / passée" tags as of the build, so no row shifts on load; the browser sets both again at the visitor's time, because the site is static and can go weeks without a build.
- **Nothing announced:** above the list, one Chakra Petch 500 line (1.05rem) led by a saffron outline octagon, the "not now" shape of "Ouvre à 14h": "Aucune rencontre n'est annoncée pour l'instant." On the home it adds "Voici les dernières." in on-wood-soft.
- **Add to calendar:** on an event article, under the date in the facts list, a quiet link "Ajouter à mon agenda" with an in-house calendar icon that does not slide (it is not an arrow). It shows only while the event is upcoming and links to an `.ics` file written at build.
- **Order the book:** on every article with a book, under "Le livre" in the facts list, the same quiet link with the mail icon, which does not slide: "Le commander par e-mail", then "ou au 04 67 60 82 38" (phone link, underlined the same way). The `mailto:` is written by `orderMailto` in `src/lib/shop.ts`: subject "Commande : <titre>, <auteur>", a short body naming the book and publisher, a "Nom :" line. No price or availability. Under 34rem these links drop to the single column, under their fact.
- **Subscribe:** under "Être prévenu" on `/rencontres` and the home, a native `details` whose summary is a quiet link, "S'abonner à l'agenda", with an in-house calendar-and-feed icon that does not slide and a chevron that turns half a turn when open. Open, one Spectral line in on-wood-soft says what subscribing does, then three outline chips (inset 1px `wood-line`, Chakra Petch 500 0.95rem, min-height 2.5rem): "Google Agenda" with the external arrow, "Apple ou Outlook", "Copier l'adresse". Copying turns the chip label into "Adresse copiée" for 2.4s and leaves a polite live message below it. The calendar's own name carries "(concept)".

### Cover Try-out (`/admin/couvertures/`)
An Operate page beside the CMS, linked from the "Couverture" field hint. The book fields sit in a sticky 17rem column (stacked above the jackets below 60rem); the four layouts follow as rows of five jackets drawn by the site's own Jacket, the row headed by the layout's form label and each jacket captioned with its colour's form label (Vermillon, Safran, Outremer, Menthe, Enduit), so the page speaks like the form. Empty fields show their placeholders on the jackets. Below 48rem each row scrolls sideways with snap and bleeds to the screen edge.
- **Text field:** inset 1px `wood-line` outline on a 0.06 stucco wash, square, Spectral 1.05rem in on-wood with a saffron caret; italic placeholder at 0.75 on-wood-soft; hover brightens the outline to 0.34 stucco, focus deepens the wash to 0.1 under the global saffron ring. Labels in Chakra Petch 500 0.95rem above the field.

### Book Stage (signature)
A three.js scene in a masked canvas that fades in at 0.6s; the book rises and opens once (rise, cover, flyleaf, title page), pauses off-screen, and is skipped under reduced motion. A static SVG fallback with a down-right drop shadow stands in when WebGL is unavailable. Only the book itself stops the pointer: a layer clipped to its silhouette, over every pose of the idle float and the tilt toward the mouse, keeps a click on it from opening the pile hidden underneath; the cast shadow and the rest of the frame let clicks through to the table. The fallback does the same with its painted shapes.

### Share Images and Icons
Written at build by `src/og/draw.tsx` (Satori, with Chakra Petch TTF files in `src/og/fonts/`). Every share image is 1200×630 on the walnut grain. The site image is the easel with the stacked wordmark, "LIBRAIRIE" and the address, beside the table's latest jackets cropped by the edge. A post image is its drawn jacket on a pile (or, without a book, a 2:3 stucco date tile), then a saffron type label, the title in stucco, details in on-wood-soft, and at the foot the stucco plaque with the stacked wordmark beside "Concept de refonte non officiel · projet portfolio". Panels are square in the images: a clip-path would also cut their shadow. The tab icon is the sign's lowercase "g" in ink on a stucco plate with 45° corners; the home-screen icon is the stacked wordmark on stucco.

### Shop Map (`/venir`)
Leaflet on OpenStreetMap tiles, loaded when the map nears the viewport, inside a beveled stucco sheet with `shadow-high`. The tile pane is pulled to the stucco tones (`grayscale(1) sepia(.24)`) so the only colour on the plan is the marker: the ink-and-vermilion octagon with a beveled ink label "le grain des mots" in the sign face. Ink zoom buttons, French titles. Wheel zoom only after a click; one finger scrolls the page on touch, two fingers move the plan. A stucco-shade fallback with the address and an OSM link covers the map before tiles arrive and when they fail. Tiles use `mix-blend-mode: normal` with a half-pixel overlap: Leaflet's default `plus-lighter` draws white seams here.

## Do's and Don'ts

### Do:
- **Do** set every page on the walnut grain and treat content blocks as objects on it, each with one of the three down-right shadows.
- **Do** use the 45° bevel (0.55rem) or a square corner; use the octagon for bullets and markers.
- **Do** set headings, controls, dates and hours in Chakra Petch 500 and all reading text in Spectral.
- **Do** mark focus with the 2px saffron outline at 3px offset (ink on stucco), and hover with the 2px grow-underline.
- **Do** carry state with shape as well as colour, as the shop status does.
- **Do** keep the wordmark lowercase and stacked on four lines when it is the sign.
- **Do** draw icons in-house on a 24 grid at 1.75 stroke with square caps and bevel joins.

### Don't:
- **Don't** use rounded corners, pill shapes or circular markers.
- **Don't** put UI text, controls or labels on a jacket; a jacket carries only its own cover typography.
- **Don't** use ultramarine or mint outside jackets and the 3D book.
- **Don't** cast shadows in any direction other than down-right, and don't use glows or coloured shadows.
- **Don't** box lists into equal cards; rule them with hairlines.
- **Don't** set an uppercase tracked label above a heading as a kicker; labels only name the data they sit on.
- **Don't** use photographs of the shop or publisher cover art; covers are drawn as type.
