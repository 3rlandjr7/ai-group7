# Team tasks — what's done and where each piece goes

Six non-coding tasks the team split up. This page tracks which have arrived and **exactly where
each one goes on the site**, so dropping it in is a quick edit, not a redesign.

**All six tasks are done.** No `[Task #N — coming soon]` placeholders are left. The Hero placeholder became the intro at the top of the page, and the empty Contact section was removed (2026-11-30).

| # | Task | Status | What it produces | Where it goes |
|---|---|---|---|---|
| 1 | Brand designer | ✅ **Done** (2026-11-30) | Logo, app icon, mascot Scout, palette | `assets/brand/` (`logo.svg`, `mark.svg`, `favicon.svg`, `scout.svg`), shown in the header and the tab; Scout on `404.html` |
| 2 | Voice of the app | ✅ **Done** (2026-11-30) | Tagline, 8 loading lines, empty / error / 404 messages | `app/messages.js` (all wording in one place); tagline in the header; `404.html` |
| 3 | Story writer | ✅ **Done** (2026-11-30) | Problem story (3 sentences), hero story (3 sentences), one sample quote | `sections/about.html` — "The problem", "How Shortlist helps", the quote block. The quote must stay labelled as a sample |
| 4 | Competitor spy + Privacy reader | ✅ **Done** (2026-11-30) | 3 tools compared, 1 "how we're different" sentence; data 3 shopping sites collect, 2 things we won't collect | `sections/features.html` — "How we compare" (3 tools), "How Shortlist is different", "Our privacy promise". What Amazon / Walmart / Best Buy collect is in `docs/COMPETITORS-AND-PRIVACY.md`, not on the page |
| 5 | Persona writer | ✅ **Done** (2026-11-30) | 3 profiles: name, age, job, shopping habit, one frustration, what they want | `sections/about.html` — "Who it's for": 3 cards (Maria, Jordan, Dennis), labelled as made-up example shoppers |
| 6 | Budget planner | ✅ **Done** (2026-11-30) | Every tool we need, its cost and pricing link, which free options work | **Not on the site.** `docs/BUDGET.md`: total $0; keep the repo public |

## Avery's web design

Avery's full prompt is in `docs/AVERY-WEB-DESIGN.md`. The **design** part is built (the card page,
clickable tiles, Avery's look). The **platform** part is flagged **⏸ PARKED — build later**. See
the table at the top of that file. Add `?design=rene` to the address to see the old look.

Ideas saved for later (design review findings and the parked platform): `docs/PARKING-LOT.md`.

## Source of Tasks #1 and #2

The teammates' PDF, *Shortlist — Brand and App Messages*. The pictures were redrawn as SVG so
they stay sharp at any size; they are our own work (PLAN A6).

**Note for whoever builds the price table (F5):** the "no price found" line in
`app/messages.js` is friendly extra text. The row itself must still say
"price not shown — see at <store> →" (decision 0005).
