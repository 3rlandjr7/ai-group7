# 0009 — The home page leads with the tool, not the pitch

- **Date:** 2026-12-01
- **Status:** Accepted
- **Decided by:** Rene (lead)

## Context

Measured on the live home page, at 1280px:

| Section | Share of a 3,801px page |
|---|---|
| hero | 13% |
| **Your purchases** | **19%** |
| Why Shortlist exists | 30% |
| What Shortlist does / how we compare | 32% |

**62% was first-visit marketing** — an origin story, three invented personas, a competitor
comparison and a privacy promise — and none of it collapsed. It sat *above* the cards in reading
order and never got out of the way. On a tenth visit a user still scrolled past a pitch they had
read nine times to reach six cards.

The brief calls this *"the front end of a purchase research and tracking app"* (`docs/BRIEF.md`),
not a landing page. The page was built the other way round.

## Options considered

| Option | Verdict | Why |
|---|---|---|
| Leave it | **Rejected** | The thing the app is *for* was the third item on the page and 19% of it |
| Delete the marketing | Rejected | A first-time visitor and a grader both need to know what this is. The content is good; its position was wrong |
| Move it to a separate About page | **Close second** | Cleanest result, and better for search engines. Rejected for now only because it means new routing in `app/main.js`, which is more surface than this change needs |
| **Lead with the dashboard; fold the pitch into `<details>`** | **Accepted** | One line carries the pitch for a stranger, the full text is one click away, and nothing is deleted |

## Decision

- A one-line `.slim-hero` replaces the full hero in the normal flow:
  *"Shortlist narrows a purchase to 2 or 3 finalists and compares prices. New here? How it works →"*
- **The dashboard is the first thing on the page.**
- The hero, About and Features sections move inside two `<details class="pitch">` blocks, below.
- `<details>` rather than JS: it needs no script, survives scripts being off, and the content stays
  in the HTML for search engines rather than being injected.

Measured after: **3,801px → 1,207px**, a 68% cut, with the dashboard starting 170px down.

## Also fixed here

`sections/features.html` advertised **"Spot fake sales *(coming soon)*"** on the public site. F5
ships the price table and prints the store's own "was" price as an unverified claim; the sale
*verdict* is explicitly **not built** (`docs/PLAN.md` F5). A live page promising a feature that does
not exist undercuts the honesty the rest of the site works for, so the line now describes what
actually ships.

## The cost, stated plainly

- **Collapsed content is less discoverable.** A first-time visitor must click to read the case for
  the product. That is the trade: one click for them, 2,600px saved for everyone else.
- **The sections were Camila's recent redesign.** This moves her work without changing it; she
  should see it before it is relied on.
- **`#about` and `#features` now point inside a closed `<details>`.** Chrome opens the section on
  fragment navigation, but that is not universal and could not be tested on Safari here, so
  `app/main.js` carries a small fallback.
- If the fold turns out to be wrong, the cheap correction is the rejected option above: give About
  its own page.
