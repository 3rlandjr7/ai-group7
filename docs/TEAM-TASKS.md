# Team tasks — what's done and where each piece goes

Six non-coding tasks the team split up. This page tracks which have arrived and **exactly where
each one goes on the site**, so dropping it in is a quick edit, not a redesign.

Placeholders on the site are marked **`[Task #N — coming soon]`**. To find them all:
`grep -rn "coming soon" sections/`

| # | Task | Status | What it produces | Where it goes |
|---|---|---|---|---|
| 1 | Brand designer | ✅ **Done** (2026-11-30) | Logo, app icon, mascot Scout, palette | `assets/brand/` (`logo.svg`, `mark.svg`, `favicon.svg`, `scout.svg`), shown in the header and the tab; Scout on `404.html` |
| 2 | Voice of the app | ✅ **Done** (2026-11-30) | Tagline, 8 loading lines, empty / error / 404 messages | `app/messages.js` (all wording in one place); tagline in the header; `404.html` |
| 3 | Story writer | ⏳ Waiting | Problem story (3 sentences), hero story (3 sentences), one sample quote | `sections/about.html` — "The problem", "How Shortlist helps", the quote block. The quote must stay labelled as a sample |
| 4 | Competitor spy + Privacy reader | ⏳ Waiting | 3 tools compared, 1 "how we're different" sentence; data 3 shopping sites collect, 2 things we won't collect | `sections/features.html` — "How we're different" and "Our privacy promise". The full comparison and privacy notes go in a doc, not on the page |
| 5 | Persona writer | ⏳ Waiting | 3 profiles: name, age, job, shopping habit, one frustration, what they want | `sections/about.html` — "Who it's for" list |
| 6 | Budget planner | ⏳ Waiting | Every tool we need, its cost and pricing link, which free options work | **Not on the site.** Goes in a doc (e.g. `docs/BUDGET.md`) for the team and the grader |

## Source of Tasks #1 and #2

The teammates' PDF, *Shortlist — Brand and App Messages*. The pictures were redrawn as SVG so
they stay sharp at any size; they are our own work (PLAN A6).

**Note for whoever builds the price table (F5):** the "no price found" line in
`app/messages.js` is friendly extra text. The row itself must still say
"price not shown — see at <store> →" (decision 0005).
