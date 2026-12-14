---
version: 1
slug: "src-app-page-tsx"
primary_target: "src/app/page.tsx"
related_targets: ["src/app/layout.tsx"]
---

# Surface brief: home (/)

Scope: the home page of the unified Le Grain des Mots site. Visitor mode: Persuade. Inner pages (rencontres, blog index and articles in Read mode, les Amis, venir) inherit this world.

Audience and job: Montpellier readers who want to know whether the shop is open, where it is, how to come or order a book; then the latest rencontres, the readers' coups de cœur, and the association. Primary action: come to the shop (today's state and hours, address, tram, itinerary link, phone for orders). Proof/content: real hours, address, recent rencontres and coups de cœur from the old blog (see PRODUCT.md). Constraints: 3D book floating right of the hero text (user-pinned); avoid "gadget" and "start-up"; the facade's black lowercase stacked wordmark is preserved; nothing invented.

Memorable moment: the book rising above the new-releases table and opening once, while the easel beside it says whether the shop is open right now.

Unresolved: newsletter (not built), contact form (mailto only).

## Direction contract

THESIS: The home is the new-releases table seen from above: piles of flat-colour jackets, the readers' slips laid on them, and the book of the moment rising and opening at right. It refuses the category default of cream page, serif headline, shelf photo and a row of equal cards.

OWN-WORLD: A dark walnut tabletop owns every surface. Jackets are saturated flat fields (vermilion, saffron, ultramarine, mint, stucco) set as typographic covers. A pale stucco easel carries the facade's black lowercase stacked wordmark in a chamfered monoline sans. Readers' slips are yellow bristol. Spectral sets reading text. One overhead light casts every soft shadow.

STORY: The visitor reads the shop's sign, sees at once whether it is open and where, and can leave for the shop or call to order. Then they browse the table: readers' coups de cœur, recent rencontres, the association, how to come.

FIRST VIEWPORT: The table is full-bleed, with nav set at top right on the wood. The left five columns hold the stucco easel: the wordmark at display scale, a live state line, a row of seven identical day units with today lit, the address and tram, and the primary "Venir à la librairie" with the phone beside it. The three.js book floats above the piles at right. Jackets are cropped by the viewport edges, a slip sits on a pile, and the next section starts on the same wood. Signature: the opening plays once as a numbered sequence (rise, cover, flyleaf, title page) under live open/closed state. Its vocabulary is open, closing soon, opens at 14h, closed. UI text and controls never sit on a jacket; a jacket carries only its own cover typography.

FORM: La table des nouveautés, position 5 on my ordered list; seed:4e652dbe5347ade1.

FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance
