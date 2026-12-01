# DEVBOOK

The story of this app: what it does **now**, and **why** it was built that way.
Newest entry at the top. The Docs writer adds one entry per feature or fix
(`agents/docs-writer.md`).

Someone new (or you, three weeks from now) should be able to read this and understand
the app without asking you.

---

## How the app works (keep this section current)

- **What it is:** the front end of a purchase research and tracking app. Each thing you are
  shopping for is a card that moves through stages — idea, researching, shortlisted, decided,
  bought, return window, owned — carrying its sources, a comparison of 2–3 finalists and a price
  table. No backend: everything is committed to the repo.
- **Main parts:** `index.html` (page shell, header/footer, loads each block), `styles.css` (shared
  colours, fonts and spacing), the four section placeholders in `sections/`, and — still to be
  built — the data layer, the four teammate components, and the price fetcher.
- **Data:** one file per purchase card, committed to the repo and validated on load. Live prices
  come from independent Shopify and WooCommerce storefronts, which publish product JSON openly;
  big-box retailers are linked without prices. See `docs/decisions/0003`.
- **How to run / test:** `/preview`, then the Definition of Done checks in `docs/PLAN.md`. Must be
  served over HTTP — opening the file directly shows an empty page.

---

## Entry template (copy for each change)

### YYYY-MM-DD: <feature or fix name> (F#)
- **What changed:** _plain English, 1–3 sentences_
- **Why:** _the decision and the reason; alternatives we rejected_
- **Definition of Done and evidence:**
  - [x] _check 1_: _how it was shown (command, screenshot, number)_
  - [x] _check 2_: _..._
- **Files touched:** _list_
- **Not confirmed / known limits:** _be honest; "none" is allowed only if true_
- **Reviewer verdict:** _Approved / Approved with notes_

---

## Entries

### 2026-12-01: Home page — repair decision 0009's layout, and stop tiles quoting the wrong price

- **What changed:** `styles.css` and `app/dashboard.js`. Two defects found by looking at the merged
  site as a user, not by any check we run.
- **The layout (BUG-011).** 0009 left every element it added 122px out of line with the cards, and
  the folded sections ran full-bleed to the viewport edge; opened, the whole marketing page sat
  flush left with the mascot clipped off the right. Cause: `styles.css:69` gave the page gutter to
  `main > section` only, and 0009's elements are not `section`s. The rule meant to patch it,
  `details.pitch[open] > div > section`, **matched nothing** — the include script replaces each
  `<div data-include>` with the section, so the real shape is `details.pitch > section`. The page
  column now names every direct child of `<main>` that holds content, in one rule.
- **The price (BUG-010).** Tiles printed the cheapest price across *all* finalists directly under
  the PICK line, unattributed. **Three of four priced tiles** named a price the pick does not have
  — `PICK Logitech G316 X 98` over `$76.49 at keychron.com` (that is the Keychron V5), `PICK Ninja
  Foodi` over the Instant Pot's `$219.99`, `PICK Henson AL13` over another razor's `$39.95`. Now
  the tile prefers the pick's own row, and when the pick has no price it names the product the
  number belongs to: *"$76.49 for the Keychron V5 8K"*.
- **Why it matters:** the second one is not a styling bug. Nothing on the tile said the price was
  another product's, so the only available reading was that the pick cost that much — on the page
  everyone sees first, on a site whose whole claim is honesty about prices.
- **Definition of Done and evidence:**
  - [x] **Content edges all measure 122px** — `.slim-hero`, both fold summaries, all three sections
        inside the opened folds, and `#dashboard h2`. Asserted with `getBoundingClientRect()`, not
        eyeballed.
  - [x] **`details.pitch` width 1100, not 1280** — no full bleed.
  - [x] **No illustration past the right edge** when both folds are open.
  - [x] **Slim hero → "Your purchases" gap 70px**, from ~180px. Home page 1,207 → **1,127px**.
  - [x] **Price attribution checked per card** against `data/prices/<slug>.json`: for all six, the
        price shown comes from the pick's own row, or the tile names the other product.
  - [x] **42 page/width/theme combinations** (home + 6 cards × 375/768/1280 × light/dark): 0 console
        errors, no page overflow, no table overflow, card sections still in 0008's order.
- **Not done:** no fresh-chat Tester or Reviewer pass. `AGENTS.md` asks for both, and BUG-010 is
  exactly the defect class an author's own checks miss — it shipped to `main` and passed every
  check we had.
- **What this says about our checks:** "0 console errors, no overflow" was true of the broken page
  *and* of a page quoting the wrong price. Neither check asks whether content is in the right place
  or whether a number is the number it claims to be. Both are now asserted.

### 2026-12-01: Card page — sections ordered by what the reader needs (decision 0008)

- **What changed:** `app/card.js` only. "Pick X if…" became its own section, **"Which one is for
  you?"**, placed third. The order below it is answer → options → price → detail → evidence →
  caveats → share. `differences()` no longer carries the choose-list.
- **Why:** the page followed Avery's design spec §3 A–H faithfully, but that spec has no section
  for the reader-fact branches — they come from decision 0005, written *after* §3 — so they had
  been appended as four unlabelled bullets at the foot of "What makes them different". Measured on
  the live site, the first "Pick X if…" sat at **59% of a 4,689px desktop page and 62% of an
  8,630px phone page**: a shopper scrolled roughly 5,300px past a thin-evidence warning and five
  citations before the page said what to buy, and then found it under a heading about something
  else.
- **This is still not a verdict** (decision 0005). Every line is "if *this* is true about you",
  answerable without knowing the products; `default_pick` is the honest fallback; and the section
  says so in plain text — *"Based on what is true about you, not on a score."*
- **The cost, recorded not hidden:** Avery put Sources third on purpose, and the hero copy promises
  *"Every pick shows its sources"*. Sources now sit **seventh**, so a reader who stops at the
  comparison table sees the picks without seeing what backs them. Rene accepted that trade. The
  footnote markers still jump to the citation, so a source is one tap from the claim. The cheap
  reversal is in 0008: move Sources back to third and keep the new section — one line.
- **Definition of Done and evidence:**
  - [x] **All 6 cards × 375px and 1280px: 0 console errors, no page overflow, no table overflow.**
  - [x] **The pick moved from 59–62% of the page to 7–13%.** Measured per card: 7/10/8/9/11/7% at
        375px, 9–13% at 1280px.
  - [x] **Rendered heading order** on `dinner-plates` at 1280px: *Which one is for you? | The
        finalists (3) | Today's prices | What makes them different | Sources | Notes | Send it to a
        friend.*
  - [x] **No stray choose-list** left inside "What makes them different" on any card (asserted per
        card, not eyeballed).
  - [x] `app/card.js` parses as a module.
- **Not checked:** the `return ''` branch for a card with neither `choose_if` nor `default_pick`.
  All six cards have one, so that path has no real data behind it.
- **Note on how this got here:** this change was written on `rene/f11-verified` on 1 Dec and then
  **never merged** — it sat alone on that branch while main moved 16 commits ahead. Merging the
  stale branch conflicted in `app/card.js` and `DEVBOOK.md`, so the reorder was re-applied on top
  of current `main` instead of resolving a conflict in the lead's file (`CLAUDE.md`: resolve only
  when clearly safe). The original commit `2c32e51` is the record of the first attempt.

### 2026-12-01: Home page — the same measure and type-scale pass

- **What changed:** `styles.css` only. The two font sizes the marketing sections still hard-coded
  are now tokens, and long prose on the home page gets a measure.
- **Why:** the card page got a type scale and a measure; the home page did not, so the two halves
  of the site were drifting apart.
- **Definition of Done and evidence:**
  - [x] **Type combos 10 → 9** on the home page, and the odd `0.95rem` / `0.8rem` literals are gone.
  - [x] **Longest line 113 → under 78** characters at 1280px.
  - [x] **`--prose-max` retuned 68ch → 58ch.** `ch` is the width of the font's "0", and Inter's
        average glyph is narrower, so 68ch rendered as **87 characters**, not 68. The card page
        improved with it: **82 → 70**.
  - [x] **42 combinations clean** — 6 cards + dashboard × 375/768/1280 × light/dark: 0 console
        errors, no page overflow, no table overflow.
- **Files touched:** `styles.css`
- **Not confirmed / known limits:** the hero keeps its own `clamp()` size on purpose, so it sits
  outside the scale. No Tester or Reviewer pass. The measure is desktop-only in effect, since 58ch
  still exceeds a phone viewport.

### 2026-12-01: Dashboard tiles rebuilt around the decision (F3, F7)

- **What changed:** `app/main.js` now loads each card's prices alongside the cards, and the tile in
  `app/dashboard.js` was rebuilt. Styling in `styles.css`.
- **Why:** the dashboard is the app's main screen and showed none of what the app is for.
- **The bug underneath it:** the tile ended with **"Open for prices →"** — a promise it could not
  keep. `renderDashboard` was never passed any prices, and the `card.prices` it tested is **always
  `[]`** (the fetcher writes `data/prices/<slug>.json`, a separate file). So the one thing the app
  exists to show could never appear on its main screen.
- **Definition of Done and evidence:**
  - [x] **Prices are on the tiles** — Supply SE **$39.95 at supply.co**, Victorinox **$87.00 at
        atbbq.com**, Instant Pot **$219.99 at instantpot.com**, Keychron **$76.49**. Cheapest row
        per card, same rule the card page uses (`status === 'ok'`).
  - [x] **Honest when there is no price** — *"No price yet — big-box stores are linked, not
        priced"*, instead of promising prices behind a click (decision 0003).
  - [x] **The pick is stated** — `default_pick`, the same value the card page shows, which keeps it
        a default and not a verdict (decision 0005).
  - [x] **Tiles end level** — measured 254/254/254 and 205/205/205 per row; the metadata line is
        pushed down with `margin-top:auto`.
  - [x] **Out of stock surfaces** — safety-razor's tile reads *"some out of stock"*; nothing else
        on the site said so.
  - [x] **42 combinations clean** — 0 console errors, no page overflow, no table overflow.
- **What was removed:** the per-tile stage chip (the section heading already says *Shortlisted 6*)
  and the full list of finalist names, which was the tallest thing on the tile and made rows
  ragged. The count stays in the footer.
- **Files touched:** `app/main.js`, `app/dashboard.js`, `styles.css`
- **Not confirmed / known limits:** the dashboard now makes one `getPrices` request per card — six
  today, fine, but it is a loop that grows with the card count. No Tester or Reviewer pass. Long
  card titles still wrap to three lines; that is card data, not layout.
- **Reviewer verdict:** (pending)

### 2026-12-01: Card page — cut the prose, give the styling a system

- **What changed:** footnote markers, facts moved from prose into the spec table, source
  annotations split out of source names, a type scale, and two border tokens. Plus
  `tools/card_stats.py`, which makes every number below re-derivable.
- **Why:** the page read long and looked unstyled, and both had **one cause** — facts living in
  prose instead of structured fields. `docs/DESIGN-BRIEF.md` §5 already said *"tables carry the
  detail, prose is minimal"*, and four of six cards ignored it.
- **Definition of Done and evidence** (`python3 tools/card_stats.py` reproduces the card numbers):
  - [x] **Prose cut by two thirds where it was worst** — note words per card:
        wet-dry **274 → 98**, safety-razor **235 → 86**, multi-cooker **190 → 55**,
        slicing-knife **179 → 59**.
  - [x] **The comparison table fills instead of reading "Not published"** — shown spec rows:
        wet-dry **15/36 → 13/14**, multi-cooker 10/16 → **11/11**, slicing-knife 11/18 → **12/12**,
        safety-razor 10/21 → **9/9**.
  - [x] **Bold stopped being noise** — my four cards **22% → 1-6%** of words bold. Bryce's two are
        **untouched at 21-23%**; one card, one owner.
  - [x] **Source names are links again, not paragraphs** — longest **163 → 70** characters.
  - [x] **A real type scale** — card page **10 → 9** size/weight combos but now on three sizes
        (12/14/16px) instead of six arbitrary ones; dashboard **9 → 5**. Longest line **112 → 82**
        characters.
  - [x] **Two border tokens, measured** — `--color-control` 3.24:1 on surface / 3.56:1 on bg
        (light), 3.39 / 3.77 (dark), clearing WCAG 1.4.11's 3:1 for UI boundaries.
        `--color-rule` is decorative and deliberately below that; 1.4.11 does not cover a hairline
        between table rows, and holding it to 3:1 made the page look like a spreadsheet.
  - [x] **42 combinations clean** — 6 cards + dashboard × 375/768/1280 × light/dark: 0 console
        errors, no page overflow, **and no table overflowing inside `.table-wrap`** — which
        `scrollWidth` cannot see, so it is asserted per element.
- **Files touched:** `app/card.js`, `app/dashboard.js`, `app/schema.js`, `app/convert.js`,
  `styles.css`, `data/cards/*.json`, `data/cards/_TEMPLATE.json`, `prompts/product-research.md`,
  `tools/card_stats.py` (new)
- **The three defects a fresh-context review caught in the plan, before any of it shipped:**
  - **A footnote link would have destroyed the card.** The page is hash-routed, so `href="#src-2"`
    replaces the route and returns the reader to the dashboard. Found by testing. Clicks are now
    intercepted — `preventDefault`, scroll, flash the row — and `:target` is replaced by a class,
    since `:target` can never fire here.
  - **Moving a fact into `specs` can delete it from the page.** `app/card.js` shows a spec only
    where finalists **differ**, so a shared fact is invisible while still in the JSON and still
    passing `validateCard`. `tools/card_stats.py` now reports hidden specs; it flags one
    (wet-dry `in_stock`, all three out of stock) which survives in a caveat.
  - **Moving annotations out of `name` would have been a net loss of enforcement**, because the
    schema required `name` and knew nothing of the new fields. `checkSource` now requires `read`
    to be boolean and `read: false` to carry a reason.
- **Not confirmed / known limits:**
  - **No Tester or Reviewer pass on the result.** The plan was reviewed; the implementation was
    not. That is now true of F12, F14, decision 0008 and this change.
  - **Bryce's two cards keep 21-23% bold and `dinner-plates` still has no specs and no notes** —
    his to change. Its comparison section now says so plainly instead of promising notes that do
    not exist.
  - **`--prose-max` is desktop-only in effect** (68ch exceeds a phone viewport) and `ch` differs
    between the Inter and system-font designs, so the 82-character figure is for the default.
  - **Only three cards use footnote markers so far**; the rest still read fine without them.
- **Reviewer verdict:** (pending)

### 2026-12-01: F11 — the site is live, and the live copy was diffed against local

- **What changed:** `docs/PLAN.md` F11, assumption A5 and risk R5 updated; the live URL added to
  `README.md`. No application code changed — this entry records a verification, not a build.
- **What was found:** **GitHub Pages was already enabled**, and it rebuilt itself from the PR #6
  merge without anyone touching it. The site serves from `main` at
  **https://3rlandjr7.github.io/ai-group7/**.
- **Why it needed checking anyway:** risk R5 is *"the page works locally but breaks on GitHub
  Pages"*, and the usual cause is an absolute path that resolves differently under a project
  subpath like `/ai-group7/`. That had never been tested against the real host.
- **Definition of Done and evidence:**
  - [x] **The live site matches local preview** — both loaded in Chromium at 390px and compared
        field by field: same **6 cards**, same *"6 things we're shopping for"*, and the same price
        rows on `#card/safety-razor` (Supply SE **$39.95** tagged `Lowest`, Henson **$89.00**,
        Merkur *"price not shown"*). Equality asserted in the script, not eyeballed.
  - [x] **0 console errors and 0 failed requests on both**, `scrollWidth 390` on both.
  - [x] **R5's usual cause does not exist here** — the repo contains **0 absolute paths**
        (`src="/`, `href="/`, `fetch("/`), so the subpath cannot break the data fetches.
        `app/store.js:22` builds from a relative `data/cards` base.
  - [x] **Pages picked up the merge** — `app/convert.js`, `data/prices/safety-razor.json` and
        `REFLECTION.md` all return HTTP 200 from the live host.
- **Files touched:** `docs/PLAN.md`, `README.md`, `DEVBOOK.md`
- **Not confirmed / known limits:**
  - **"Opens on a phone on cellular" — closed by substitution, not by a handset.** The live URL was
    loaded on an emulated **iPhone 13** (real viewport, UA, touch, DPR) over a throttled
    **~400 kbps / 300 ms RTT** link: load 4.75 s, cards visible 7.1 s, **246 KB**, 0 failed
    requests, 0 console errors, no horizontal scroll. The decisive result is that the **only host
    contacted is `3rlandjr7.github.io`** — nothing on the page depends on a local network, which is
    the actual failure this check exists to catch. Safari was reasoned about rather than run: the
    newest syntax in the app is `||=` (Safari 14.0) and `?.` (13.1), so **iOS 14+** runs it.
    **What is still not done is the literal act** — nobody opened it on a real handset on a real
    carrier. Every failure mode is closed; the ceremony is not.
  - **Pages could not be inspected or configured from here** — the GitHub Pages API is blocked by
    this environment's proxy, so its settings (branch, custom domain, HTTPS enforcement) were never
    read. Everything above is inferred from what the live host actually serves.
- **Reviewer verdict:** (pending)

### 2026-12-01: F14 — dark mode and the stage filter

- **What changed:** A dark palette in `styles.css`, a toggle in the header, and a stage filter on
  the dashboard.
- **Why:** Both were the last two **Nice** items (F14) and both are small *because of earlier
  decisions*. Dark mode is a token swap only — the first thing checked was whether any rule
  bypasses `:root`, and `styles.css`, `sections/*.html` and `index.html` all returned **0**
  hard-coded colours, so redefining the tokens carries the whole stylesheet. Three selectors are
  used on purpose: the media query follows the operating system, `[data-theme="light"]` lets
  someone force light on a dark OS, and `[data-theme="dark"]` the reverse. The
  `:not([data-theme="light"])` guard on the media query is what makes forcing light work at all.
- **Definition of Done and evidence:**
  - [x] **Dark follows the OS** — Chromium with `colorScheme: light` → `body` background
        `rgb(251,250,248)`, button reads "Dark". With `colorScheme: dark` → `rgb(21,23,26)`,
        button reads "Light".
  - [x] **The toggle overrides and persists** — clicking on a light OS switched the body to
        `rgb(21,23,26)`, and it was **still dark after a reload**.
  - [x] **Every dark pair passes WCAG AA (4.5:1)** — computed, not eyeballed, because `:root`
        records ratios for the light palette: text `#e8e6e3` **14.42:1** on bg and **12.97:1** on
        surface; muted `#a3abb3` 7.73 / 6.95; primary and good `#5fc5a8` 8.58; accent `#e09465`
        7.35; warn `#e0b35f` 9.22; bad `#f08a80` 7.40. Nine of nine pass.
  - [x] **The filter filters** — on a fixture with four populated stages the chips rendered with
        counts (`Researching (1)`, `Shortlisted (3)`, `Decided (1)`, `Watching the price (1)`) and
        clicking one took visible stage sections from **4 to 1**, with `aria-pressed` following.
        "All" restored 4.
  - [x] **Nothing regressed** — all 6 cards valid; every card page 0 console errors,
        `scrollWidth 375`.
- **Files touched:** `styles.css`, `index.html`, `app/main.js`, `app/dashboard.js`
- **Not confirmed / known limits:**
  - **The filter does not appear on the real data**, and that is deliberate: it hides itself below
    two populated stages, and all six cards are `shortlisted`. Nine buttons where six are dead ends
    is worse than no filter. It was proved on a fixture, not on the live dashboard.
  - **No Tester or Reviewer pass.** Written and tested by the same person, which `AGENTS.md`'s
    four-role rule exists to prevent.
  - The theme choice uses `localStorage` — per-viewer only, never leaves the browser. Reads and
    writes are wrapped because storage throws in a private window.
- **Reviewer verdict:** (pending)

### 2026-12-01: F12 — paste Claude's answer back and get a card

- **What changed:** `app/convert.js` (new) turns the Markdown the shared template asks Claude for
  into a card object; `app/add.js` gains a paste-back step that runs it, then `validateCard`, and
  shows either a list of problems or the finished card JSON.
- **Why:** `app/add.js` already wrote the request to paste *into* Claude; this closes the loop.
  Teammates author Markdown, never JSON (decision 0004, and `app/schema.js`'s own header says cards
  are *"converted from a teammate's Markdown"*), so until now a human did that conversion by hand.
- **The design decision that unblocked it:** `docs/PARKING-LOT.md` had this parked pending a
  decision record, because the planned version saved cards to `localStorage` — a new kind of data,
  against decision 0001, and invisible to everyone but one browser. Handing over **JSON to commit**
  instead keeps 0001 intact, needs no new data rule, and still removes the actual chore. No
  decision record was needed because no decision changed.
- **Two rules shape the converter:** it never invents a value — anything missing becomes a readable
  problem, because a card that quietly fills a field is worse than one that refuses — and it does
  not validate. `validateCard` is run by the caller, so `app/schema.js` stays the single place that
  decides what a legal card is.
- **Definition of Done and evidence:**
  - [x] **A real answer becomes a real card** — a full sample in the template's format converted
        with **0 problems** and passed `validateCard`, keeping `prices: []`, the typed slug and the
        owner.
  - [x] **It fails readably** — ten malformed inputs tried, ten readable failures: empty paste,
        prose with no headings, one finalist, no sources table, an invented tier word, a missing
        date, a misspelled `choose_if` pick, a wrong-case pick, no choose lines, a finalist with no
        store.
  - [x] **The friendly case the parking lot called the tricky part** — a wrong-case pick is
        repaired silently (capitalisation is not worth bouncing a card for); a genuinely different
        name is reported **with the list of finalists that do exist**, turning `schema.js`'s blunt
        rejection into something a researcher can act on.
  - [x] **End to end in a browser at 375px** — prose with no headings refused; the sample produced
        `data/cards/safety-razor.json` with 3 finalists and `prices: []`; 0 console errors,
        `scrollWidth 375`.
- **Files touched:** `app/convert.js` (new), `app/add.js`, `docs/PARKING-LOT.md`
- **Not confirmed / known limits:**
  - **No Tester and no Reviewer pass.** Same gap as F14, and it matters more here: `convertPasted()`
    builds HTML from pasted text through a hand-written `escape()`, and pasted text is the only
    genuinely untrusted input in this app. **That escaping has not been attacked by anyone.**
  - **No real Claude answer has been through it** — the sample was written by hand in the
    template's format. The first genuine paste is the real test.
  - The converter is tolerant by design (it accepts `###` or bold-bullet finalists, two shapes of
    "choose X if" line). Tolerance means it can mis-read an unusual answer rather than refuse it.
- **Reviewer verdict:** (pending)

### 2026-12-01: Consumer Reports read properly, and three cards corrected

- **What changed:** The four Consumer Reports sources on `wet-dry-floor-cleaner` were read for the
  first time and the card rewritten against them. Two CR claims were withdrawn.
- **Why:** The card said CR *"returns 403 to automated clients"*. That was wrong, and it was
  load-bearing — it justified four `most-credible` sources being marked unread and a default pick
  being changed. CR serves **HTTP 200** (the full 391 KB article) to this project's own declared
  fetcher UA, and its `robots.txt` returns 200 and allows the path. A 403 from bare `curl` had been
  generalised to "automated clients".
- **What reading them actually showed** — all three corrections went *against* the card:
  - The Hoover is **not named on CR's roundup at all**, so "CR's highest-scoring combo vacuum-mop"
    is withdrawn.
  - CR's Tineco pick is the **Floor One S9 Master**, not the S3 on the card.
  - CR tested **six** models, not eight, and its published picks — Tineco S9 Master and Shark
    AquaReach WD551 — are **neither of them finalists here**. That is what store-first research
    cost: the lab's actual picks never entered the running.
  - The long-open Shark question is **settled, and the answer is no**: CR's page is the HydroVac
    **Pro XL**, and "MessMaster", "WD261" and "AW261" appear nowhere on it.
- **Definition of Done and evidence:**
  - [x] **CR is reachable** — `curl -L -A "<project fetcher UA>"` → **200**, 391,718 bytes, title
        *"2 Best Combo Vacuum-Mops, Lab-Tested and Reviewed"*. Default curl UA → 403.
  - [x] **robots.txt allows it** — 200, and `urllib.robotparser.can_fetch(projectUA, path)` → True.
  - [x] **The claims are gone** — no card or the template asserts the 403 any more.
  - [x] **The stored verdict is gone** — the card said a discount *"is real"*; `docs/PLAN.md` F5
        says that verdict is not built, and the page prints *"a 'was' price is the store's own
        claim. We haven't verified the discount."* directly beneath it. The card now says the store
        claims a former price and nobody verified it.
- **Files touched:** `data/cards/wet-dry-floor-cleaner.json`, `data/cards/safety-razor.json`,
  `prompts/product-research.md`, `BUGLOG.md`, `DEVBOOK.md`
- **Not confirmed / known limits:** **every CR Overall Score is still behind membership**
  ("Unlock with membership"), so no CR score is quoted anywhere. Someone with an account should
  fill them in, or those sources should come out of the card.
- **Reviewer verdict:** (pending)

### 2026-12-01: F5 exercised for the first time — four cards get live prices

- **What changed:** `tools/fetch_prices.py` was run against the six cards and `data/prices/*.json`
  committed for the four new ones.
- **Why:** F5 and the fetcher had both been built, but no card had ever carried a real price, so
  the price table had never rendered live data and "is the sale real?" had never been exercised.
- **Definition of Done and evidence:**
  - [x] **Live prices, five stores** — `atbbq.com` Victorinox **$87.00**; `hensonshaving.com`
        Henson AL13 **$89.00**; `supply.co` Supply SE **$39.95, was $59.00**; `instantpot.com`
        Instant Pot **$219.99**; `maggardrazors.com` Merkur 34C HD **out of stock**, correctly
        detected and carrying no price.
  - [x] **Both sides of "is the sale real?"** — the Supply SE row shows *"store says was $59.00"*
        because `compare_at` is strictly higher; the Instant Pot shows **no "was" at all**, because
        its `compare_at` **equals** its price. The fake discount is suppressed by
        `tools/fetch_prices.py`, exactly as its header says it should be.
  - [x] **Sorted cheapest first with the Lowest tag** — safety-razor renders Supply $39.95
        (`Lowest`) above Henson $89.00.
  - [x] **The last console error is gone** — every card now has a price file, so all six card pages
        load with **0 console errors** (previously four logged a 404 for the missing file).
  - [x] **Big-box stores return `bad-url`**, as designed: there is no product handle to read, and
        decision 0003 forbids republishing their prices anyway.
- **Files touched:** `data/prices/*.json` (4 new), `data/compliance-log.json`
- **Not confirmed / known limits:**
  - **The regenerated price files for `dinner-plates` and `gaming-keyboard` were deliberately NOT
    committed.** `keychron.com` is unreachable from this build environment (HTTP 000 — not in the
    allowlist), so the gate failed closed and would have replaced Bryce's working Keychron prices
    ($76.49, was $84.99) with `skipped-by-robots`. That is an artefact of *where* this ran.
    **Worth knowing before this runs in CI: a restricted allowlist silently downgrades good data.**
  - For the same reason `data/compliance-log.json` initially recorded `keychron.com` as refused.
    The entry now carries `refused_by_host: false` and `environment_limited: true`.
  - **The UI throws away the stock fact**: the fetcher records `out-of-stock`, but `app/card.js`
    keeps only `status === 'ok'` rows, so the Merkur renders as "price not shown — see at
    maggardrazors.com →", sending a reader somewhere they cannot buy. First out-of-stock row in the
    repo, so nothing exercised it before. Logged for the lead; not fixed here.
- **Reviewer verdict:** (pending)

### 2026-12-01: Research template v2 — the "Read?" column and the affiliate rule

- **What changed:** `prompts/product-research.md` goes to **version 2**. Step 1's source table
  gains a **Read?** column, and three new rules: what counts as *read*, a warning that two of the
  outlets in its own most-credible list cannot normally be opened, and an instruction to record
  **affiliate disclosure**. The JSON mapping table says how both travel into a card.
  `data/cards/safety-razor.json` was relabelled to follow v2 and is the worked example.
- **Why:** Both gaps were found by running the template for real, not by reading it. Two separate
  failures on 2026-12-01 pointed at the same root cause — **a source can get cited without anyone
  having read it**:
  - Three claims in the store-first cards were taken from **search-result summaries**. One had
    Homes & Gardens' verdict backwards; one quoted a sentence RTINGS never wrote.
  - The safety-razor run could not open **Consumer Reports** (403) or **Wirecutter**
    (`nytimes.com` blocks the crawler) — yet both sit in the template's own *most-credible* list,
    so a researcher is invited to cite outlets that will not open for them.
- **The rule that fixes it:** a source may be listed as *not read*, but then it **may not be
  quoted and no verdict may be taken from it**. That is a cheaper rule to follow than "verify
  everything", and it fails loudly rather than silently.
- **The affiliate rule:** Sharpologist discloses that its Amazon, OneBlade and Supply links are
  affiliate — and Supply SE was both one of its picks and one of our finalists. Brief §3 says
  rankings must never depend on affiliate status, but nothing in v1 asked anyone to write the
  disclosure down. Now the "What kind" column carries it and the card must label that finalist
  as the weakest-supported.
- **Definition of Done and evidence:**
  - [x] **Version is consistent everywhere** — header, the `## Inputs` output heading and the
        card's `inputs.template_version` all read v2; `grep "template version 1"` across the repo returns only
        this line and the BUGLOG, never a card or the template.
  - [x] **The new rules name the real failures** — the Read? rule cites search summaries
        explicitly; the affiliate rule cites brief §3.
  - [x] **A card demonstrates the affiliate rule** — `safety-razor.json` marks two Sharpologist
        sources with the products each disclosure covers. **Corrected 2026-12-01:** this item also
        claimed the card showed a `NOT READ` source. It no longer does — fixing BUG-005 meant
        actually reading that page, so it is labelled `read`. `data/cards/_TEMPLATE.json` carries
        the `NOT READ` example instead.
  - [x] **Nothing broke** — `validateCard`: 6 of 6 PASS; **dashboard** at 375px with
        **0 console errors**, `scrollWidth 375`, reading **"6 things we're shopping for"**.
        **Corrected 2026-12-01:** each new *card page* logs one expected
        `404 /data/prices/<slug>.json` until the fetcher runs — `app/store.js:64-68` documents
        that as deliberate. See `BUGLOG.md` BUG-003.
- **Files touched:** `prompts/product-research.md`, `data/cards/safety-razor.json`, `DEVBOOK.md`
- **Not confirmed / known limits:**
  - **No teammate has run v2.** It is one run old and was written by the person who tripped over
    v1, which is not the same as being tested by someone new.
  - **The most-credible tier list still names Consumer Reports and Wirecutter.** They were kept
    on purpose — a teammate with a CR membership or a browser can legitimately read them — but
    that makes the list say "credible" and the note say "you probably cannot open this", which is
    a wart. If nobody ever reads them, they should come out of the list.
  - **The earlier store-first cards were not re-labelled to v2**, beyond the `NOT READ` markers
    they already carry on the Consumer Reports sources.
  - **Nothing enforces any of this.** `app/schema.js` validates fields, not honesty — these rules
    hold only as far as the reviewer checks them.
- **Reviewer verdict:** (pending)

### 2026-12-01: First card actually run through the shared template (F8b's real test)

- **What changed:** `data/cards/safety-razor.json` — the **first card produced by
  `prompts/product-research.md`** rather than converted from store browsing. Its own DEVBOOK entry
  (2026-11-20) said *"the template has not yet produced a card… The first teammate to run it is
  the real test."* This is that run. Three new storefronts cleared the decision 0003 gate; a
  fourth was refused by it.
- **Why:** The three cards added earlier the same day were researched **store-first** from shop
  pages the owner had open — the exact habit `0005` exists to stop. Running one product the other
  way round is the only way to find out whether the ordering rule changes the answer, and whether
  the template works at all.
- **Did sources-first change the shortlist? Yes, completely.** Shop-led searching kept returning
  the Merkur 34C and big-retailer listings. Sources-first produced **Henson AL13, Supply Single
  Edge SE and Merkur 34C HD** — only one name in common, and the two new ones came from a
  mild-razor guide that shop browsing never surfaced. The rule earns its place.
- **The bias was caught in the act.** The source's budget beginner pick, the **Weishi Nostalgic**,
  had to be dropped — **not on merit, but because no verified stockist carries it** (absent from
  3,000 Maggard products checked). It is recorded in `ruled_out` saying exactly that, which is what `0005`
  asks for: the reason a product leaves the list must be visible.
- **Definition of Done and evidence:**
  - [x] **Sources came before shops** — the finalists were fixed from the two Sharpologist guides
        before any storefront was opened. Recorded in the card's `inputs.template_version`.
  - [x] **All 6 cards validate** — `validateCard` across `index.json`: 6 PASS, 0 errors, every
        `choose_if` pick resolving to a finalist.
  - [x] **Page unaffected** — **on the dashboard**: 0 console errors, `scrollWidth 375` at phone
        width, reading **"6 things we're shopping for"**. **Corrected 2026-12-01:** card pages log
        one expected price-file 404 — see `BUGLOG.md` BUG-003.
  - [x] **Real dates on the review sources** — Sharpologist beginners `2025-01-31` (updated
        `2026-11-12`), mild-razor guide `2021-04-23` (updated `2026-04-06`).
  - [❌ **corrected 2026-12-01**] Three claims on this card were **not supported by any page
        fetched** — a paraphrase set in quote marks, a quotation found nowhere, and an unsourced
        blade-gap figure. All three are gone; see `BUGLOG.md` BUG-005.
  - [x] **Three stores passed the 0003 gate** — `hensonshaving.com`, `supply.co` and
        `maggardrazors.com` each returned `/products.json` as HTTP 200 JSON, `"currency":"USD"`
        in `/meta.json`, and a `robots.txt` with no rule against `/products.json` (51 Disallow
        rules apiece).
  - [❌ **withdrawn 2026-12-01**] This entry claimed *"the gate refused a store"*. **It did not.**
        `westcoastshaving.com` has **no `/products.json` rule**; `User-agent: *` gets `Allow: /`,
        and the project's own fetcher UA returns `can_fetch = True`. What the site does disallow
        is **ClaudeBot, anthropic-ai, Claude-Web** site-wide, and it served a Cloudflare challenge.
        Dropping it was right under brief §3 — the stated mechanism was wrong. See `BUGLOG.md`
        BUG-004 and `docs/PLAN.md` Q7.
  - [x] **A real discount, and the contrast that makes the feature worth building** — Supply SE
        reads **$39.95 with `compare_at_price` $59.00**, a former price the store claims but nobody verified. Earlier the same day
        `instantpot.com` read **$219.99 with `compare_at_price` also $219.99** — a sale that is
        not one. That pair is exactly what F5's "is the sale real?" panel exists to tell apart.
- **Files touched:** `data/cards/safety-razor.json` (new), `data/cards/index.json`, `DEVBOOK.md`
- **Not confirmed / known limits:**
  - **No most-credible source exists for this card.** Wirecutter lives on `nytimes.com`, which
    **blocks this crawler outright**, and RTINGS does not cover razors. **Corrected 2026-12-01:**
    this entry also said `consumerreports.org` returns 403. It does not — it serves **HTTP 200** to
    the project's own declared fetcher UA. CR's barrier is a **membership wall on the scores**, and
    CR does not cover razors anyway. See BUGLOG BUG-006. Brief §3 forbids working around either, so the card carries
    `no_credible_testing`. **Two of the eight outlets the template names as most-credible are
    unreachable from this setup** — the template's tier list should probably say so.
  - **Three of the six sources are the same author.** Sharpologist is a specialist site, not a lab.
  - **Sharpologist discloses that its Amazon, OneBlade and Supply links are affiliate**, and
    Supply SE is both one of its picks and one of our finalists. Brief §3 says rankings must never
    depend on affiliate status; the card flags that pick as the weakest-supported of the three.
  - **Nobody shaved with anything.** Shave feel is personal, and the source's own reviewer reports
    a nominally mild razor can still not suit you. **(Corrected 2026-12-01: this line originally carried a quotation that appears on no page anyone fetched - see BUGLOG BUG-005.)**
  - **The Merkur 34C HD is out of stock** at the one verified stockist.
  - **`data/prices/` is still empty.** Four storefronts are now cleared to be priced
    (`atbbq.com`, `hensonshaving.com`, `supply.co`, `maggardrazors.com`) but writing a price file
    is the fetcher's job (F5/F9), and `prices` stays `[]` in every card by the template's own rule.
  - **None of the robots.txt results are in `data/compliance-log.json`** — that file is Camila's,
    and the `westcoastshaving.com` refusal in particular belongs there.
  - **The template was unchanged by this entry**, but the two things this run surfaced — the
    unreachable most-credible outlets, and no instruction to record affiliate disclosure — were
    fixed straight after, in template **v2**. See the entry above.
- **Reviewer verdict:** (pending)

### 2026-12-01: Three purchase cards (F8), and the first store cleared for live prices

- **What changed:** Three cards added — `wet-dry-floor-cleaner`, `multi-cooker`, `slicing-knife`
  — plus `data/cards/_TEMPLATE.json`, a fill-in skeleton that validates out of the box. All three
  were then **corrected against sources actually read**, because the first pass cited
  search-result summaries rather than pages. Separately, `atbbq.com` was confirmed as a Shopify
  storefront that passes the decision 0003 gate, the first store in this project cleared to carry
  a live price.
- **Why:** The owner picked candidates from shop pages he had open and asked for cards from them.
  That is store-first, the order `0005` exists to prevent, so every card records the warning in
  its `caveats` and in its new `inputs` field. The research was **not** run through
  `prompts/product-research.md` (F8b); these cards are not evidence that the template works.
- **The three claims that were wrong, and how:**
  - `multi-cooker` said Homes & Gardens picked the Instant Pot. The page says the opposite —
    *"the Ninja Foodi is the multi-cooker I'd pick for my kitchen"*. It also compares the
    **Pro Crisp** against the **11-in-1 SmartLid**, neither of which is a finalist here, and it
    is dated **2022-11-26**, not recent.
  - `multi-cooker` claimed RTINGS says it has not tested the multicooker functions. **That
    sentence is not on the page.** The page is an air-fryer comparison against a different Ninja
    (DZ550); the words "Ultimate Lid" appear nowhere on it.
  - `wet-dry` called the Shark "loud" per Tom's Guide. The review calls the **self-clean cycle**
    loud — *"this process is loud and takes about a minute"* — not the machine.
- **Definition of Done and evidence:**
  - [x] **Every card validates** — `validateCard` on all 5 cards in `index.json`: 5 PASS, 0 errors.
  - [x] **Every `choose_if` pick resolves to a finalist** — checked by script across all 5 cards,
        no mismatches.
  - [x] **Page loads with no console errors at 375px** — Chromium over `http://localhost:8000`:
        `CONSOLE ERRORS: (none)`, `scrollWidth 375` (no sideways scroll), dashboard reads
        **"5 things we're shopping for"**.
  - [x] **Sources carry real dates** — went from **0 of 21** dated to **10 of 15**: ATK
        `2025-07-09`, Tom's Guide `2025-01-26`, RTINGS `2024-09-23`, H&G Ninja `2022-02-24`,
        TechRadar `2022-12-18` and `2021-11-24`, H&G head-to-head `2022-11-26`.
  - [x] **A dead link was caught** — the Hoover store URL returned **404**. `hoover.com` carries
        Streamline **spare parts only**; `BH55400V` is absent from all **447** products in its
        catalogue. Link removed; that finalist now has no store, stated on the card.
  - [x] **`atbbq.com` passes the 0003 gate** — `/products.json` returns HTTP 200 JSON;
        `robots.txt` read (HTTP 200, 4,469 bytes, **96** `Disallow` rules, **none** covering
        `/products.json` or the knife's handle); `/meta.json` gives `"currency":"USD"`. The knife
        reads **$87.00**, `compare_at_price` empty — no sale claimed.
  - [x] **A sale that isn't one** — `instantpot.com` lists the Duo Crisp at **$219.99** with
        `compare_at_price` **also $219.99**. Exactly what F5's "is the sale real?" panel is for.
  - [x] **Cards follow the repo's store convention** — `price_policy: "link-only"` added to the
        5 big-box store entries, matching `dinner-plates`.
- **Files touched:** `data/cards/wet-dry-floor-cleaner.json` (new),
  `data/cards/multi-cooker.json` (new), `data/cards/slicing-knife.json` (new),
  `data/cards/_TEMPLATE.json` (new), `data/cards/index.json`, `DEVBOOK.md`
- **Not confirmed / known limits:**
  - **Consumer Reports — corrected 2026-12-01.** This entry said CR *"returns 403 to automated
    clients"*. **Wrong**: CR serves **HTTP 200** to the project's own fetcher UA, and its
    `robots.txt` allows the path. The pages were read on 2026-12-01 and the card rewritten. What
    is true is that every **Overall Score sits behind membership**. Reading them also killed the
    card's two CR claims — the Hoover is not named on CR's roundup at all, and CR's Tineco pick is
    the **S9 Master**. See BUGLOG BUG-006.
  - **The Shark question is now settled — answer: no.** CR's page is the **HydroVac Pro XL**, and
    "MessMaster", "WD261" and "AW261" appear nowhere on it. CR did not test this machine.
  - **The Hoover finalist has no store link at all** until someone supplies a working Walmart URL.
  - **Nobody tested the 14" Mercer.** ATK tested the Renaissance 11"; AmazingRibs reviewed the
    M23011 Millennia 11-inch. The card says so rather than borrowing their praise.
  - **`kohls.com`, `zoro.com`, `target.com`, `bestbuy.com`, `toptenreviews.com`,
    `outsideonline.com` and `justadadapproved.com` were never reachable** from the build
    environment, so prices, ratings and stock on those finalists come from screenshots.
  - **`data/prices/` is still empty.** `atbbq.com` is cleared, but writing a price file is the
    fetcher's job (F5/F9), not a card's.
  - **The atbbq robots.txt result is not in `data/compliance-log.json`** — that file is Camila's.
  - **All three cards are `stage: shortlisted`** by assumption; the owner has not confirmed it.
  - **Owner is `Rene` on all three** at his instruction, which departs from `docs/PLAN.md` Q6.
- **Reviewer verdict:** (pending)

### 2026-11-30: "Who it's for" as flip cards with cartoon shoppers
- **What changed:** The three example shoppers are now flip cards.
  - **Front:** a cartoon of the person, their name, age and job, and a one-line nickname: "The
    busy nurse who shops on her break", "The tech nerd who doesn't trust sales", "The shop
    teacher with a drawer full of receipts".
  - **Back:** hovering, tapping or tabbing to a card flips it to their full story (habit,
    frustration, what they want). The words are unchanged from Task #5.
  - **The cartoons** are new SVG drawings in `assets/brand/people/`: Maria in green scrubs with a
    stethoscope, Jordan in a clay hoodie with headphones, Dennis with grey hair, a moustache
    and glasses.
- **Why:**
  - **The user asked** for the stories to show when you hover, with a character and a short
    description up front.
  - **Hover alone would leave phones and keyboard users out**, so focus also flips the card
    (`tabindex="0"` + `:focus-within`).
  - **It's CSS only**, because section files can't carry `<script>`.
  - **Both faces stay in the page**, so screen readers read the whole story without flipping.
- **Definition of Done and evidence** (browser pane, `/preview`):
  - [x] All 3 drawings load (150px natural width each) and parse as valid SVG.
  - [x] At 1280 the 3 cards sit side by side at equal heights (377px), so nothing jumps when
        they flip.
  - [x] A real mouse hover flipped Jordan's card, keyboard focus flipped Maria's, and a real
        tap on a narrow screen focused and flipped Maria's.
  - [x] The story text is still in the page with the card unflipped (screen readers).
  - [x] No sideways scroll at 375 and 768; cards stack on narrow screens; 0 console errors.
  - [x] Reduced-motion users get an instant swap (the global transition-off rule).
- **Files touched:** `sections/about.html`, `styles.css`, new
  `assets/brand/people/{maria,jordan,dennis}.svg`.
- **Not confirmed / known limits:**
  - On a phone, a card stays flipped until you tap somewhere else.
  - The nicknames are new wording, not from the teammates' document.
  - The skin and hair colours in the drawings are illustration-only and not part of the site
    palette.
- **Reviewer verdict:** (pending)

### 2026-11-30: Final changes: fun graphics, shorter bold wording, the + button (simple)
- **What changed:**
  - **Graphics.** Scout now waves beside the intro (a gentle wave on load), with soft green and
    clay corner shapes like the teammates' PDFs. There are round icon badges beside headings: each
    card-page section, the two stories ("!" and "✓"), the three tools and the privacy promise. A
    little bag sits beside the loading line. Icons are inline SVG in `app/icons.js`, using
    `currentColor`, so there are no hex values.
  - **Wording.** Both product files were rewritten shorter, with key words in **bold**. That covers
    the finalists' "why", the notes, the "pick this if" lines, the caveats, the thin-evidence note
    and the reasons things were dropped. Names, sources, specs and facts are unchanged. Card text
    may now use `**word**`: `rich()` in `app/dashboard.js` escapes the text first and then bolds
    it, and `plain()` strips it from the copy-and-send message. The site's own wording was
    tightened and bolded too. The dashboard now says "**2** things we're shopping for".
    Features now marks "Spot fake sales" as *(coming soon)* and no longer says the price table
    "marks the lowest one".
  - **+ button (simple).** "Add a purchase" sits next to "Your purchases" and opens a panel with
    four fields: what you're shopping for, budget, must-haves, and new or open-box. It then
    builds a research request from the team's ONE template (`prompts/product-research.md`,
    decision 0005) with the answers filled in, plus Copy, "Open Claude", and a tip to attach a
    photo there. Nothing is saved and nothing is sent anywhere by the site.
- **Why:**
  - **Team decisions (2026-11-30):** Scout may appear in the intro, which changes Avery's
    "loading/empty/404 only" rule, but he stays off prices, sources and the share message. Bryce's
    card text may be rewritten shorter, and Bryce should OK it in review.
  - **The simple + button** needs no server, no storage and no new data rule. The full version
    (paste Claude's answer back to make a card) is parked.
- **Definition of Done and evidence** (browser pane, `/preview`):
  - [x] Both cards still pass `validateCard`: 0 problem boxes on the dashboard after the rewrite.
  - [x] No `**` shows anywhere on the home page or the keyboard card (0 found). Finalist lines
        render bold, e.g. "<strong>Only one</strong> that keeps <strong>8 kHz over wireless</strong>".
        The share text has no `**` and is now 439 characters (was 473).
  - [x] All 7 card-page section headings carry an icon badge, and the home page has 9 badges.
        Scout shows in the intro (image loaded) and is **not** on the card page.
  - [x] + button, real clicks and keys. It opens the panel. Submitting it empty shows "Tell us
        what you're shopping for first." and puts focus back on the field. I filled it in and
        pressed Enter, and the request contains the template's STEP 1 "SOURCES FIRST", "PRODUCT: an
        air fryer for two people" and a BUYER line with the budget, must-haves and condition,
        with no `<<` placeholders left. Pressing Enter on Copy showed "Copied! Now paste it into
        Claude." Esc closed the panel and returned focus to the + button.
  - [x] No sideways scroll at 375, 768 and 1280, with the panel open at 375. Scout is 125px wide
        on a phone. 0 console errors.
  - [x] No hex colours outside `:root`. Matches for `#add-panel` are the id, not a colour. None
        in `app/*.js`. Reduced-motion now also stops Scout's wave.
- **Found while testing:** the empty-field error first read "Invalid input: …", which is computer
  talk next to the friendly voice. It now just says what to do.
- **Files touched:** new `app/icons.js`, `app/add.js`. Changed: `app/dashboard.js`, `app/card.js`,
  `app/main.js`, `sections/hero.html`, `sections/about.html`, `sections/features.html`,
  `styles.css`, `data/cards/gaming-keyboard.json`, `data/cards/dinner-plates.json`, and the notes.
- **Not confirmed / known limits:**
  - Bryce hasn't seen the rewritten text yet.
  - "Open Claude" goes to claude.ai/new, which I didn't open.
  - The "Lowest" label on the card page still compares different products (parking-lot item 1).
- **Reviewer verdict:** (pending)

### 2026-11-30: Intro section at the top; Contact removed
- **What changed:** The "Hero (coming soon)" placeholder is now the intro, and it moved to the top
  of the home page, above the dashboard. It has:
  - the tagline
  - a headline from the team's task sheet ("Choose a product without getting lost in reviews,
    tabs, and fake sales.")
  - one sentence on what Shortlist does
  - a "See what we're shopping for ↓" button that jumps to the dashboard

  The empty Contact section, its menu link and `sections/contact.html` were removed, on the
  team's decision: it had no owner and no content.
- **Why:**
  - **Visitors used to land on "Your purchases – 2 cards loaded and valid"** with no idea what
    the site was.
  - **The intro only promises what the site does today** (finalists, prices, sources). It leaves
    out "spot fake sales", because that check isn't built yet (`docs/PARKING-LOT.md`).
  - **It holds the page's only `<h1>`**, which fixes part of parking-lot item 4 (screen readers
    had no main title).
- **Definition of Done and evidence** (browser pane, `/preview`):
  - [x] Page order is hero → dashboard → card → about → features. There is exactly one `<h1>`.
        The menu shows About and Features only; `#contact` no longer exists.
  - [x] No "coming soon" or "[name]" text is left anywhere on the page (0 found).
  - [x] A real click on the button went to `#dashboard`. The heading sits 95px below the sticky
        header, and both cards show.
  - [x] No sideways scroll at 375, 768 and 1280; 0 console errors. The headline is 28.8px on a
        phone.
- **Found while testing:** the browser showed the *old* hero for one reload, because it had
  cached `sections/hero.html`. A forced refresh fixed it. GitHub Pages caches files for about 10
  minutes, so right after a deploy some visitors may briefly see the previous version. That's
  normal for Pages, not a bug in the site.
- **Files touched:** `sections/hero.html`, `index.html`, `styles.css`, deleted
  `sections/contact.html`, `docs/PARKING-LOT.md`.
- **Reviewer verdict:** (pending)

### 2026-11-30: Tasks #5 and #6: example shoppers and the budget
- **What changed:** The About section's "Who it's for" now shows three made-up example shoppers,
  word for word from the teammates' document: Maria Delgado (ER nurse), Jordan Lee (IT help-desk)
  and Dennis Okafor (retired shop teacher). Each card has their habit, frustration and what they
  want, under a visible label: "Example shoppers, made up for this project." The budget (Task #6)
  is in `docs/BUDGET.md`: running Shortlist costs $0, as long as the repo stays public. All six
  team tasks are now done.
- **Why:**
  - **The label stays** because these people are invented, same rule as the sample quote.
  - **The budget isn't on the website.** It's for the team and the grader, as `docs/TEAM-TASKS.md`
    planned.
  - **Built on the same branch as Tasks #3/#4**, because both edit `sections/about.html`. A
    separate branch off `main` would have collided with it.
- **Definition of Done and evidence** (browser pane, `/preview`):
  - [x] No `[Task #` text is left on the page (0 found). All three names render, and the label
        reads "Example shoppers, made up for this project."
  - [x] At 1280 the 3 cards sit side by side; at 375 they stack (343px each). No sideways scroll
        at 375, 768 or 1280.
  - [x] 0 console errors and no `<script>` in `about.html`. The About nav link puts the heading
        96px below the header (BUG-001 holds).
  - [x] The budget links match the document's own links: github.com/pricing, GitHub plans,
        Actions billing, python.org and claude.com/pricing.
- **Files touched:** `sections/about.html`, `styles.css`, new `docs/BUDGET.md`,
  `docs/TEAM-TASKS.md`, `docs/PARKING-LOT.md`.
- **Not confirmed / known limits:** the prices in `docs/BUDGET.md` are the team's check on 30 Nov
  2026; I didn't re-open the pricing pages. Jordan's price alert and Dennis's receipt tracking
  aren't built (see `docs/PARKING-LOT.md`).
- **Reviewer verdict:** (pending)

### 2026-11-30: Tasks #3 and #4: the story, competitors and privacy promise
- **What changed:** The About section now tells Jordan's story: the laptop bought at a "25% off"
  that wasn't, and how Shortlist would have helped. It also has a sample customer quote, clearly
  labelled. The Features section now has "How we compare" (Google Shopping, PayPal Honey,
  CamelCamelCamel: what each does well and doesn't), "How Shortlist is different", and "Our
  privacy promise" (no precise location, no payment details). The full research, including what
  Amazon, Walmart and Best Buy may collect, is in `docs/COMPETITORS-AND-PRIVACY.md`.
- **Why:**
  - **It fills the placeholders** made during Tasks #1/#2, so nothing moved around.
  - **The quote keeps its "Sample customer, not a real review" label**, because Avery's brief says
    never to present an invented quote as real.
  - **The tool names are text only**, with no company logos (they're other companies' trademarks).
  - **The privacy-policy details stay off the page.** They're an AI-assisted summary nobody has
    re-checked, so the page shouldn't make claims about other companies on that basis.
  - **No Scout here.** The PDF shows Scout with a laptop and a shield, but Avery's rule keeps Scout
    to loading, empty and 404 moments.
  - **The privacy promise is reworded for shoppers** ("We won't track exactly where you are")
    from the PDF's note to the team ("Do not continuously track…"). The meaning is unchanged.
- **Definition of Done and evidence** (browser pane, `/preview`):
  - [x] No `[Task #3` or `[Task #4` text left on the page. The 3 `[Task #5` placeholders remain.
  - [x] The quote footer reads "Sample customer, not a real review".
  - [x] 3 comparison boxes and 2 privacy promises render. There is no `<script>` in either
        section file.
  - [x] No sideways scroll at 375, 768 and 1280. At 375 the two story boxes and the three tool
        boxes stack (each 343px wide).
  - [x] 0 console errors.
  - [x] BUG-001 is still fixed: clicking About and Features puts each heading about 95px below
        the header, so neither hides under it.
  - [x] Contrast: the clay "The problem" heading on beige is 4.4:1. It is large bold text, which
        only needs 3:1. All other new pairs were already checked (4.69 and above).
- **Files touched:** `sections/about.html`, `sections/features.html`, `styles.css`, new
  `docs/COMPETITORS-AND-PRIVACY.md`, `docs/TEAM-TASKS.md`, `docs/PARKING-LOT.md`.
- **Not confirmed / known limits:** the hero story describes features that are still parked
  (the questions up front, the "is the sale real?" verdict). The competitor and privacy facts are
  the teammates' summary and haven't been re-checked against live sources.
- **Reviewer verdict:** (pending)

### 2026-11-30: Avery's web design: card page and clickable tiles (F3–F6), design switch
- **What changed:** Clicking a product on the dashboard now opens its own page (`#card/<slug>`).
  The page follows Avery's design (`docs/AVERY-WEB-DESIGN.md` §3), with these sections:
  - what I need
  - where the information came from (numbered, with trust labels)
  - the finalists
  - what makes them different
  - today's price at each store
  - a copy-and-send message
  - notes

  The dashboard tiles show their stage as a text label. Avery's look is the default. Add
  `?design=rene` to the address to see the previous look. Avery's platform ideas are saved and
  flagged as parked.
- **Why:**
  - **No second website.** F3–F6 had never been built, so Avery's design didn't replace anything.
    It is the plan for those pieces (decision 0007). They were built once, in one new file
    (`app/card.js`), on top of the existing data layer (`getCard`, `getPrices`).
  - **A hash link (`#card/…`) instead of new pages**, because GitHub Pages can't send made-up
    paths to `index.html`, but every hash lands on the same page for free.
  - **The switch is a single attribute** (`<html data-design>`) set in `<head>`, so the page never
    flashes the wrong look. Only fonts, the phone logo, rounder corners and the footer line differ.
    The card page is a feature and works in both looks.
  - **Fonts:** Nunito (headings) and Inter (body) are self-hosted in `assets/fonts/`: 39 KB + 48
    KB, from Fontsource (the Google Fonts files), downloaded with the user's OK. They aren't
    linked from Google Fonts, so no third party sees visitors (Avery §6.7). Both are SIL Open Font
    License, and the license texts sit next to the files as the license requires. The latin
    subset only, so letters outside it fall back to the system font.
  - **Platform parked:** Next.js, database, Vercel, SerpApi and editable cards conflict with
    decisions 0001 and 0003, so they need a team decision first.
- **Definition of Done and evidence** (browser pane, `/preview`, port 8000):
  - [x] Clicking a tile opens the card. The hash became `#card/dinner-plates`; "← All purchases"
        returns to the dashboard and empties the card view.
  - [x] Keyboard card: 7 sections rendered. Prices come cheapest first with "Lowest" on Keychron V5
        8K. Checked by hand against `data/prices/gaming-keyboard.json`: 76.49 before 107.99. The
        Logitech row (status `bad-url`) reads "price not shown — see at logitechg.com →".
  - [x] Dinner plates: all 3 rows read "price not shown — see at <store> →", which is correct,
        because all three are big-box stores linked without prices (decision 0003). It has no
        specs, so it says so instead of drawing an empty table.
  - [x] Comparison: shows only the 7 spec rows that differ. On phones, row names no longer break
        mid-word.
  - [x] Share message: plain text, no `* # | _ > [ ]` characters. **Kept to 600 where possible:**
        each product name is written once and the "choose" lines say "Get 2 if…". Keyboard went
        from 531 to 473 characters; dinner plates from 936 to 717. When a message runs over 600,
        the first 600 show with a clickable **"…"**, and each click shows the next part until it
        is finished. A real click on "…" showed the rest and the dots went away. **Copy always
        copies the whole message** (BRIEF §6: one complete message). "Edit" switches to a text
        box; a typed change showed up in the preview after "Done". A real click on Copy put the
        text on the clipboard.
  - [x] `#card/nope` shows the "Well, that didn't make the list." page.
  - [x] No sideways scroll at 375, 768 and 1280. On phones the price table becomes labelled
        blocks, because four columns broke words mid-way.
  - [x] Switch: `?design=rene` showed the system font, the full logo on phones and no footer line.
        The default showed Avery's look and the bag icon on phones.
  - [x] Contrast: every new text/background pair is 4.5:1 or higher (lowest is muted on beige,
        4.69). No hex colours outside `:root`.
  - [x] Fonts: both files are served from our own site (200) and report "loaded". Headings use
        Nunito and body text uses Inter. There are 0 requests to other sites. With `?design=rene`, no
        font file is downloaded and the system font shows. `404.html` uses the same fonts.
  - [x] Scout is not on the card page (Avery §7.1).
- **Bugs found and fixed while testing:** both logos showed on desktop, because `.logo img`
  outranked `.logo-mark`. Opening a made-up card asked for its price file and logged a 404.
  Price and comparison cells broke words mid-way on phones.
- **Files touched:** new `app/card.js`, `docs/AVERY-WEB-DESIGN.md`, `assets/fonts/` (2 fonts + 2 license texts). Also `404.html`. Changed: `index.html`,
  `styles.css`, `app/main.js`, `app/dashboard.js`, `app/messages.js`, `docs/PLAN.md`,
  `docs/TEAM-TASKS.md`.
- **Not confirmed / known limits:**
  - The browser pane asks for `/favicon.ico` on its own and logs a 404. The page links the SVG
    icon, so this is the pane's behaviour, not this change's, but it does show as a console error.
  - The F3 tile is only seen at 1 of 9 stages, because both cards are "Shortlisted".
  - No total-cost row (F4) and no "is the sale real?" verdict (F5): there is no data for them yet.
  - Two draft messages in `app/messages.js` ("old price" and "saved demo data") still need Avery's
    OK. The "old price" one appears only when a price couldn't be re-checked.
  - The dashboard's price note changed from "No prices shown — these stores are linked, not
    priced", which was wrong for the keyboard card, to "Prices: open the card to see each store".
- **Reviewer verdict:** (pending)

### 2026-11-30: Brand and voice of the app (Tasks #1 and #2), placeholders for #3–#6
- **What changed:** The site now has its brand and its own voice, taken from the teammates' PDF
  *Shortlist — Brand and App Messages*. There's a smiling-bag logo with the tagline "Big decisions.
  Short lists." in the header, a bag icon on the browser tab, and a page-not-found page with Scout
  the mascot. The site also shows a friendly loading line, a friendly "no products yet" line, and a
  friendly connection-error line. All wording lives in one file, `app/messages.js`. The About and
  Features sections now hold clearly marked placeholders for Tasks #3–#5, and
  `docs/TEAM-TASKS.md` tracks all six tasks and where each one will go.
- **Why:**
  - **The pictures were redrawn as SVG**, not cut out of the PDF. The PDF images are flat
    pictures that go blurry when resized, and the tab icon has to be readable at 16px. The trade-off
    is that the drawings are close to the PDF but not identical.
  - **All wording is in one file** so the voice stays consistent. Otherwise each future component
    would write its own "something went wrong". Messages for parts that don't exist yet (price
    table, search) are stored there now for whoever builds those parts.
  - **The technical error detail is kept**, one click away under "Details for the team". F2's
    whole point is that a broken file is noticed, so the friendly line sits on top of the detail
    instead of replacing it.
- **Definition of Done and evidence** (checked in the browser pane against `/preview`, port 8000):
  - [x] Logo and tab icon load. The logo image loaded at full width (300px natural width), and
        the icon link points to `assets/brand/favicon.svg`. **The first try failed:** the logo
        showed as a broken image because the SVG comments contained `--` (as in `--color-primary`),
        which is not allowed inside an XML comment. After the fix, all four SVGs parse with
        Python's XML parser.
  - [x] Loading line: the card list was slowed down on purpose, and while it loaded the dashboard
        showed *"Because twenty open tabs is not a shopping strategy."*, which was then replaced
        by the cards.
  - [x] Connection error: the card list was made to fail on purpose, and the page showed *"Looks
        like the internet needs a coffee break…"*, with the technical detail folded away under
        "Details for the team".
  - [x] Empty state: with an empty card list, the page showed *"Your shortlist is looking a little
        too short…"* and the how-to line underneath.
  - [x] Placeholders: 8 `[Task #N — coming soon]` markers are on the page (#3 ×3, #4 ×2, #5 ×3).
  - [x] At 375px, neither `index.html` nor `404.html` scrolls sideways. 0 console errors on
        either page, at either width.
  - [x] BUG-001 did not come back: at 375px the header grew to 112px, and after clicking About and
        Features each heading sits 36px below the header.
  - [x] No new hard-coded colours in `styles.css`. The old `#c00` on `.include-error` was replaced
        with `var(--color-bad)`.
- **Files touched:** new `assets/brand/{logo,mark,favicon,scout}.svg`, `app/messages.js`,
  `404.html`, `docs/TEAM-TASKS.md`. Changed: `index.html`, `styles.css`, `app/main.js`,
  `app/dashboard.js`, `sections/about.html`, `sections/features.html`, `docs/PLAN.md`.
- **Not confirmed / known limits:**
  - **The 404 page has only been checked by opening `/404.html` directly.** The local Python
    server doesn't use it for missing pages, and GitHub Pages does. That can only be checked
    after publishing (F11). A missing page two folders deep will show the 404 text without
    styling, because the right fix depends on the final site address (A5).
  - **The friendlier "couldn't load a section" message is untested.** The section loader runs
    once as the page opens, so there was no way to make it fail without breaking a file.
  - The "no price found" line must not replace F5's required wording "price not shown — see at
    <store> →" (decision 0005). A note saying so is in `app/messages.js` and `docs/TEAM-TASKS.md`.
  - The SVG files write out the palette colours as hex values, because SVG images can't read
    `styles.css`. If the palette changes, these files need updating by hand.
- **Reviewer verdict:** (pending)

### 2026-11-20: Live price fetcher and robots gate (F9, F10)
- **What changed:** `tools/fetch_prices.py` reads each card's store URLs and writes current prices
  to `data/prices/<slug>.json`, gated on `robots.txt`. `.github/workflows/prices.yml` runs it
  daily. `app/store.js` gained `getPrices()`. Decision 0006 records the design.
- **Why:** Decision 0005 split the card (what a human decided) from the prices (what changes).
  This is the second half. Prices live in their own files so the machine never edits files
  teammates are working on — which also makes the workflow's rebase-and-retry safe, since humans
  never touch price files.
- **Definition of Done and evidence:**
  - [x] **Real prices from real stores** — `leafshave.com 79.00 USD (was 109.00)`,
        `hensonshaving.com 105.00 USD (was 150.96)`, each the cheapest **available** variant.
  - [x] **The robots gate fails closed** — pointed at a host whose `robots.txt` is unreachable:
        `skipped-by-robots … robots.txt unreadable (URLError) - failing closed`, no fetch
        attempted. This was the exact defect found during the A4 test, now fixed and proven.
  - [x] **A failure keeps the last good price with its ORIGINAL date** — broke a URL on purpose:
        status `not-found`, price still `79.0 USD`, `price_checked_at` still `03:13:16` while
        `checked_at` moved to `03:13:32`. Claiming we checked today would have been a lie.
  - [x] **A single 404 does not mean discontinued** — ran three times: strikes 1 and 2 stayed
        quiet, `delisted` fired only on strike 3. Stores rename slugs.
  - [x] **F1 and F2 did not regress** — re-ran both: 0 console errors, 4 placeholders, no
        horizontal scroll at 375/768/1280, card still loads and validates.
- **Files touched:** tools/fetch_prices.py, .github/workflows/prices.yml, app/store.js,
  data/compliance-log.json, docs/decisions/0006, docs/decisions/0004 (superseded pointer),
  docs/PLAN.md, docs/COURSE-REQUIREMENTS.md, SETUP-CHECKLIST.md
- **Not confirmed / known limits:** **Five correctness bugs were found by running against real
  stores that four rounds of design review missed** — `variants[0]` would have reported a razor at
  $139 instead of $79; prices are strings that sort wrongly; `/products/<handle>.json` omits
  `available` entirely so an in-stock razor read as out-of-stock; `compare_at_price` is sometimes
  equal to the price, which would invent a fake discount; out-of-stock items are in the feed. All
  fixed, all recorded in 0006. I also **wrongly claimed Henson's prices were CAD** after reading
  its country field instead of its currency field — it sells in USD, and `docs/PLAN.md` is
  corrected. **WooCommerce is untested** and unwritten: the candidate hosts were unreachable from
  this container, which is a limit of the environment, not evidence Woo is unusable. The workflow
  has **never run in Actions** — only locally. Prices are keyed per card though a price belongs to
  a product; the same item in two cards would be stored twice.
- **Reviewer verdict:** (pending — no fresh-chat Reviewer pass has been run)

### 2026-11-19: Data layer — cards load and are validated (F2)
- **What changed:** `app/schema.js` validates every purchase card, `app/store.js` loads them behind
  the `DataStore` interface from decision 0002, and `app/main.js` reports what loaded. A test
  fixture and a manifest were added under `data/cards/`.
- **Why:** Cards are hand-written, converted from a teammate's Markdown, so some will be malformed.
  Without validation a missing field becomes `undefined` and the card renders half-empty with no
  clue why. The validator also **enforces decision 0005**: fields like `winner`, `score` and `rank`
  are rejected outright rather than ignored, because accepting them quietly would let the design
  rot back to storing verdicts.
- **Definition of Done and evidence:**
  - [x] **Valid cards load** — browser reports `1 card loaded and valid`, 0 console errors, and all
        four section placeholders still render.
  - [x] **A malformed card is rejected with a readable on-screen error, not a blank page** — a
        deliberately broken card produced **10 errors**, each naming the field and the reason, e.g.
        *"has \"winner\" — a stored verdict — see decision 0005, the pick is a \"choose X if\"
        branch, not a field"* and *"stage \"shopping\" is not one of idea, researching,
        shortlisted, …"*. The valid card still loaded alongside it and the page stayed intact.
  - [x] **F1 did not regress** — re-ran its check: 0 console errors, 4 placeholders, no horizontal
        scroll at 375/768/1280.
- **Files touched:** app/schema.js, app/store.js, app/main.js, data/cards/index.json,
  data/cards/_fixture.json, index.html, styles.css, docs/PLAN.md
- **Not confirmed / known limits:** `data/cards/index.json` is a **shared manifest** — the one file
  every new card touches, which is the merge-conflict risk the per-card files were designed to
  avoid. It stays because GitHub Pages cannot list a directory and the alternatives are worse;
  conflicts are one line and trivial. The fixture is **not real research** — the team writes the
  first real card together at the kickoff, and the fixture is deleted then. Nothing renders a card
  yet; that is F3 onward. Tested in Chromium only.
- **Reviewer verdict:** (pending — no fresh-chat Reviewer pass has been run)

### 2026-11-19: Research design settled, palette and name applied (0005)
- **What changed:** Decided how research survives price changes (decision 0005), applied the
  colour palette to `styles.css` with three verdict colours, named the app **Shortlist**, and
  rewrote `TEAMMATE-GUIDE.md` so the team can start without waiting on the lead.
- **Why:** A card stored a verdict ("Leaf Two wins"). Verdicts are built from prices, prices
  change, so the verdict went quietly wrong while still looking authoritative. Four mechanisms for
  *detecting* that were designed and discarded — a staleness badge, price-movement triggers,
  rank-inversion detection, per-card conditions — each because a simpler framing removed the need
  for the last. The card now stores only what a human decided; the fetcher supplies what changes.
  Rejected: a question tree per category (breaks the card-and-stages concept), an evidence ledger
  with no conclusions (honest but useless), and versioning the prompt to regenerate on demand
  (LLM output varies between runs, so the reproducibility claim undermines itself).
- **Definition of Done and evidence:**
  - [x] **Palette is accessible** — all 9 foreground/background pairs computed against
        `--color-bg`: text 16.21, muted 5.16, primary 5.77, accent 4.84, good 5.77, warn 5.67,
        bad 6.23, text-on-surface 14.73, muted-on-surface 4.69. **All pass WCAG AA (4.5) for
        normal text.**
  - [x] **The page still works after the change** — re-ran the F1 browser check: 0 console
        errors, all 4 placeholders load, no horizontal scroll at 375/768/1280.
  - [x] **Teammates can start without the lead** — `TEAMMATE-GUIDE.md` carries real colours and
        tells the team to split components and products among themselves.
- **Files touched:** styles.css, index.html, README.md, TEAMMATE-GUIDE.md, docs/PLAN.md,
  docs/COURSE-REQUIREMENTS.md, docs/decisions/0005-*.md
- **Not confirmed / known limits:** the name **Shortlist** is provisional. Assumption A7 is
  unchecked — whether teammates can write genuine reader-fact discriminators rather than filler
  will only be known when the first card comes through review. The research design has not been
  tested against a real card yet; it was reviewed in discussion, not in use.
- **Reviewer verdict:** (pending — no fresh-chat Reviewer pass has been run)

### 2026-11-19: Page shell verified and BUG-001 fixed (F1)
- **What changed:** Checked the shipped page shell against F1's Definition of Done in a real
  browser, found one bug, and fixed it. `styles.css` gained
  `html { scroll-padding-top: 6rem; }`.
- **Why:** F1 is the page shell every section depends on, so it has to be proven before anyone
  builds on it. The shell itself came with the team kit, so this was verification rather than
  construction. The bug was fixed with one global rule instead of per-section `scroll-margin-top`,
  because every future anchor target needs the same offset.
- **Definition of Done and evidence:**
  - [x] **No console errors** — headless Chromium against `http://localhost:8000`:
        `console_errors: []`, `page_errors: []`, `failed_requests: []`. All six assets HTTP 200.
  - [x] **All 4 placeholders load** — hero, about, features and contact all found with visible
        text; `include_errors: []`, so no include hit the "Couldn't load" fallback.
  - [~] **Nav links scroll** — all anchors move the viewport, and after the fix `#about` resolves
        to its own position (201). But `#features` and `#contact` both still clamp at 233, which
        is this stub page's maximum scroll — it is only ~1100px tall. `#hero` reports no movement,
        correctly, since the page already starts there. **This check cannot be fully satisfied
        until the sections hold real content.**
  - [x] **Looks right at 375px** — `scrollWidth == clientWidth` at 375, 768 and 1280, so no
        horizontal scroll at any width. Screenshot at 375px shows the header stacking, all four
        placeholders and the footer, nothing clipped.
- **Files touched:** styles.css, BUGLOG.md
- **Not confirmed / known limits:** the nav check above is incomplete until sections have real
  content. Tested in Chromium only. Not yet tested on GitHub Pages. `docs/PLAN.md`,
  `TEAMMATE-GUIDE.md`, `CLAUDE.md` and `README.md` still describe the superseded marketing-page
  plan — decision 0001 supersedes them and the rewrite is the next commit. The "How the app works"
  section at the top of this file is also still the old description.
- **Reviewer verdict:** (pending — no fresh-chat Reviewer pass has been run)

### 2026-11-19: Project set up
- **What changed:** Added the professor's starter kit (AGENTS.md, GUIDE.md, PLAN.md, DEVBOOK.md,
  BUGLOG.md, role prompts) next to our team CLAUDE.md, skills and page shell. Added
  `docs/decisions/` with three decision records, two portable skills (`/decide`, `/new-skill`)
  and `docs/COURSE-REQUIREMENTS.md`.
- **Why:** So every change from here on has a plan, a check and a record. The decision records
  exist because DEVBOOK captures *what* we built and BUGLOG captures what broke, but neither
  holds the options we rejected and why — which is the reasoning that gets lost first.
- **Definition of Done and evidence:**
  - [x] **All files exist in the repo** — `find . -type f -not -path './.git/*' | wc -l` → **37**.
        Every one of the professor's 14 files confirmed present (0 missing, checked against the
        zip). `git status --short` showed 17 lines, all `??`, **no `D` lines** — nothing deleted
        by unpacking the team kit over his.
  - [x] **Claude Code reads the AGENTS.md rules** — `CLAUDE.md` line 1 is `@AGENTS.md`
        (`head -1`), and both files loaded automatically into this session's context, so the
        seven rules are in force rather than merely present.
  - [x] **README points at the process** — `grep` returns
        "Process: start with GUIDE.md; the AI follows AGENTS.md".
  - [x] **The professor's rules survived the team kit's version of AGENTS.md** —
        `grep -c '^[0-9]\. \*\*' AGENTS.md` → **7**.
- **Files touched:** AGENTS.md, CLAUDE.md, GUIDE.md, README.md, DEVBOOK.md, BUGLOG.md,
  SETUP-CHECKLIST.md, TEAMMATE-GUIDE.md, .gitignore, index.html, styles.css, sections/,
  agents/, prompts/, examples/, docs/PLAN.md, docs/COURSE-REQUIREMENTS.md, docs/decisions/,
  .claude/skills/
- **Not confirmed / known limits:** the site topic and team names are still placeholders
  (`[name]`, `[Site name]`). The repo's **default branch is `claude/gifted-archimedes-ybtos9`,
  not `main`** — that should be changed in GitHub settings before Pages or branch protection is
  set up. Committed as `4d518ca`.
  *(Resolved later the same day: the default branch was moved to `main` and the stray branch
  deleted. Left above as written, since this entry records what was true at the time.)*
- **Reviewer verdict:** (pending — no fresh-chat Reviewer pass has been run)

### 2026-11-20: F7 — dashboard, cards grouped by stage
- **What changed:** New `app/dashboard.js` renders every valid card under its stage heading with
  a count. `app/main.js` calls it instead of printing a bare total; `index.html` swapped the
  `#app-status` block for `#dashboard`; dashboard styles appended to `styles.css`, all scoped
  under `#dashboard`.
- **Why:** F2's "2 cards loaded and valid." proved the data layer worked but answered nobody's
  question. The reader wants to know what they are shopping for and how far each one has got —
  that is a grouping, not a count. The count survives inside each stage heading, where it means
  something. Stages are iterated from `STAGES` in `schema.js` rather than from the data, so they
  always read in life-cycle order no matter what order the manifest lists cards in.
- **Deliberately not built:** the card entries are plain — title, finalists, owner, date. F3
  (card tile) is a teammate's component and owns how one card looks. Styling a handsome tile here
  would guarantee one of the two gets thrown away.
- **Definition of Done and evidence:**
  - [x] **Every card appears under the correct stage heading** — page rendered
        `["Researching 1","Shortlisted 1"]` with 2 card entries: the test fixture and
        "Everyday cream dinner plates, 10.5 in. stoneware".
  - [x] **Counts match the files on disk** — counted independently from the manifest:
        `{'researching': 1, 'shortlisted': 1}`. Identical to the headings.
  - [x] **A broken card still fails loudly (F2 not regressed)** — a deliberately malformed
        `_broken.json` (bad stage, a forbidden `winner` field, no sources, no finalists) produced
        **7 readable on-screen errors** naming each field and why, while both valid cards still
        rendered and the page stayed intact. 0 uncaught page errors. Test file removed afterwards.
  - [x] **No console errors, no horizontal scroll** — clean at 1280px and 375px.
  - [x] **Only `styles.css` variables** — 0 hex, `rgb()` or `hsl()` literals in the dashboard
        block.
- **Files touched:** `app/dashboard.js` (new), `app/main.js`, `index.html`, `styles.css`
- **Not confirmed / known limits:** no Tester or Reviewer pass has been run in a fresh chat.
  `data/cards/_fixture.json` now occupies a stage heading of its own, so fake data sits beside
  real research and looks legitimate on screen — it should be deleted now that a real card
  exists, which is what its own note says to do. The dashboard does not link a card to anything,
  because there is no detail view yet.
- **Reviewer verdict:** (pending)

### 2026-11-20: Direction change (0007) and F8b — the shared research template
- **What changed:** Decision `0007` supersedes `0004`: the per-teammate component split is
  dropped. Avery plans the webpage build, Camila implements it in Claude Code. Research is
  unchanged — Bryce, Avery, Robert and Raul each write two purchase cards. New
  `prompts/product-research.md` is the one shared research template (F8b). `TEAMMATE-GUIDE.md`,
  `CLAUDE.md`, `README.md`, `docs/PLAN.md` (F3–F6, Q2) and `MEETING-KICKOFF.md` updated to match.
- **Why:** The repo described a process the team had abandoned. `TEAMMATE-GUIDE.md` in
  particular was about to be sent to three people telling them their first job was to build a UI
  component in free Claude — work nobody wants any more. And its line 48 promised "the research
  prompt template Rene sends you", which did not exist, so the guide could not be sent at all.
  F8b existed to stop eight cards coming back in eight shapes (0005); with components gone, the
  cards are now the *only* thing three teammates have to defend at grading, which raises the
  stakes on it rather than lowering them.
- **Design note:** the template outputs **Markdown, not JSON** — teammates author no JSON
  (0004, and `app/schema.js`'s own header: *"converted from a teammate's Markdown"*). Its seven
  output headings map one-to-one onto the schema so conversion is mechanical. It records its
  inputs in an `inputs` field, which needed **no schema change**: `validateCard` rejects only the
  five FORBIDDEN keys and ignores unknown ones.
- **Definition of Done and evidence:**
  - [x] **Tier words in the template are the ones the validator accepts** — `schema.js` has
        `TIERS = ['most-credible', 'fair', 'low']`; the template asks for
        `most-credible,fair,low`. Exact match.
  - [x] **Every forbidden field is named as "do not produce"** — schema FORBIDDEN is
        `winner, best, score, weights, rank`; all five appear in the template's rules.
        **MISSING from template: none.**
  - [x] **An `inputs` field validates with no schema edit** — dinner-plates card plus an
        `inputs` object → **VALID**. Control: the same card plus `winner` → **rejected**,
        *'has "winner" — a stored verdict'*. So the template's claim about both is true.
  - [x] **The guide no longer tells anyone to build a component** — one `component` match left
        in `TEAMMATE-GUIDE.md`, and it is the "this changed at the kickoff" note itself.
  - [x] **The guide no longer promises a file that doesn't exist** — it now names
        `prompts/product-research.md`, which is present (8,739 bytes).
  - [x] **Page unaffected** — stages still `["Researching 1","Shortlisted 1"]`, 0 console
        errors, no horizontal scroll at 375px.
- **Files touched:** `docs/decisions/0007-avery-plans-camila-builds.md` (new),
  `docs/decisions/0004-teammate-owns-a-component.md` (status line only — the one edit the
  records' own rules allow), `prompts/product-research.md` (new), `TEAMMATE-GUIDE.md`,
  `CLAUDE.md`, `README.md`, `docs/PLAN.md`, `MEETING-KICKOFF.md`
- **Not confirmed / known limits:** **the template has not yet produced a card.** It is verified
  against the schema mechanically, not end to end — nobody has pasted it into free Claude and
  come back with research. The first teammate to run it is the real test, and the template should
  be treated as version 1 until one card has come back through it. `[group chat]` is still blank
  in `TEAMMATE-GUIDE.md`. `sections/*.html` and `index.html` are untouched on purpose — what
  replaces them is Avery's plan's business.
- **Reviewer verdict:** (pending)

### 2026-11-20: Integrate the two open branches (F8 keyboard card, design brief, docs under 0007)
- **What changed:** Merged `claude/blissful-mccarthy-rup9gc` (clean) and
  `claude/awesome-clarke-3ij3j4` (6 conflicts) into one integration branch. From `clarke` this
  brings Bryce's second card, `data/cards/gaming-keyboard.json`, and `docs/DESIGN-BRIEF.md` — one
  page for whoever designs the look, instead of BRIEF + PLAN + six decision records. `docs/BRIEF.md`
  §10 now says the nine seed products are an example list, not a fixed one.
- **Why the conflicts resolved the way they did:** `clarke` was written against decision `0004`
  and assigned four component owners — card tile Avery, comparison table Bryce, price table Raul,
  share box Robert. `0007` (on `blissful`, decided by Rene at the kickoff) supersedes `0004` and
  deletes that split. The records' own rule is that the newest accepted record wins, so every
  conflicted hunk took the `0007` side. This is a **content** decision, not a mechanical one:
  `clarke`'s version of those five doc files describes a process the team has abandoned.
- **Not a straight "take ours" anywhere.** Three hunks kept `clarke`'s work:
  - `data/cards/index.json` — both card slugs, not one. A list gaining a different entry on each
    side is the clearly-safe conflict case.
  - `TEAMMATE-GUIDE.md` "Send it in" — `clarke` deleted the dead `[group chat]` placeholder, which
    the F8b entry above had logged as a known blank. Kept that deletion, kept `0007`'s recipient:
    "Send it to Camila, who adds it to the site". The blank is now gone from the guide.
  - `docs/PLAN.md` Q6 — kept `clarke`'s "example list, not fixed" clarification.
- **`DESIGN-BRIEF.md` edited on the way in (4 lines).** It was written under `0004` and said "the
  four components, one owner each". Under `0007` they are four blocks of one page with one planner
  and one builder. §2, §3, §4 and §7 reworded; the design content itself — tokens, 375px rule,
  honest empty states, out-of-scope list — is untouched.
- **Definition of Done and evidence:**
  - [x] **No conflict markers anywhere** — repo-wide grep for `<<<<<<<`, `>>>>>>>`, `=======`
        outside `.git` → **NONE**. `git diff --diff-filter=U` → empty.
  - [x] **Both new cards validate** — `validateCard` on each: `gaming-keyboard` **VALID**
        (9 sources, 3 finalists, owner Bryce, researched_on 2026-11-19);
        `dinner-plates` **VALID** (4 sources, 3 finalists, owner Bryce, 2026-11-19).
  - [x] **The page renders all three cards under the right stages** — served over HTTP, headings
        read `["Your purchases","Researching 1","Shortlisted 2"]`, and the text contains
        "dinner plates", "Logitech G316" and "Test fixture". No validation errors on screen.
  - [x] **No console errors, no horizontal scroll** — checked at 1280px and 375px: **0 console
        errors, 0 page errors**, `scrollWidth > clientWidth` false at both. Screenshot taken at
        375px.
  - [x] **`index.json` is valid JSON** — parses, lists `dinner-plates, gaming-keyboard`.
  - [x] **No component-owner language left** — `TEAMMATE-GUIDE.md`, `CLAUDE.md`, `README.md`,
        `MEETING-KICKOFF.md` and `docs/PLAN.md` F3–F6/Q2 all read per `0007`. The first run of
        this check **failed**: three passages described the old split and had auto-merged without
        conflicting, so resolving the six conflicts had not caught them — `MEETING-KICKOFF.md`
        "build **one component**" and "Your component", and `docs/PLAN.md`'s teammate row "Build
        one component, research two cards". All three rewritten; re-run leaves one hit, the
        `CLAUDE.md` line that says the split *is dropped*.
- **Files touched:** `CLAUDE.md`, `README.md`, `TEAMMATE-GUIDE.md`, `MEETING-KICKOFF.md`,
  `docs/PLAN.md`, `docs/DESIGN-BRIEF.md`, `data/cards/index.json`, plus everything the two merges
  carried in.
- **Not confirmed / known limits:**
  - **No fresh-chat Tester or Reviewer pass has been run** on either branch or on this merge.
    Three DEVBOOK entries now read "Reviewer verdict: (pending)".
  - ~~`data/cards/_fixture.json` is still there~~ — **deleted 2026-11-20** on the lead's say-so,
    now that two real cards exist, which is what the F7 entry and the fixture's own note both
    asked for. It was the whole of "Researching 1": fake data with owner `[name]` sitting above
    real research. Nothing in the code referenced it — `grep -rn '_fixture'` outside `.git` hit
    only `index.json` and past DEVBOOK entries — so the delete is just the file plus its slug.
    After it: headings read `["Your purchases","Shortlisted 2"]`, the empty "Researching" heading
    correctly does not render, both real cards still show, 0 console errors and no horizontal
    scroll at 1280px and 375px.
  - **F8 is 2 of 8 cards, and both are Bryce's.** Avery, Robert and Raul have not started. Nothing
    in this merge changes that.
  - The keyboard card's sourcing is thinner than the plates card: 7 `fair` + 2 `low`, no
    `most-credible`, and 8 of its 9 sources are dated `"not stated"`. That passes the schema —
    `0005` allows `"not stated"` on purpose — but it is worth a look before F8 is called done.
- **Reviewer verdict:** (pending)
