# Parking lot — ideas saved for later

Things we agreed are worth doing but are **not** being built now. Pick from here when there's
time. Newest group at the top.

## Design review of Avery's design — 2026-11-30

Found by going through every page at phone and computer sizes after the card page was built.
Nothing here is broken, but each would make the site clearer or kinder to use.

### Should fix (could confuse or mislead)
1. **"Lowest" marks the cheapest *product*, not the cheapest *store*.** On the keyboard card it
   tags Keychron V5 8K ($76.49) against a different keyboard, which reads like "best deal".
   Avery §3F means lowest price *per finalist*. Fix: group price rows under each finalist; show
   "Lowest" only when one finalist has 2+ stores. (`app/card.js` `pricesSection`)
2. ~~**Unfinished placeholders show on the home page.**~~ **Done 2026-11-30:** all task placeholders
   were filled, the Hero placeholder became the intro, and Contact was removed. *(Original: "Hero
   (coming soon) – Owner: [name]…" and the `[Task #N — coming soon]` blocks were visible to visitors.)* Fix: hide empty placeholders until
   the teammates' content arrives (`index.html` includes, `sections/*.html`).
3. ~~**Developer wording shown to shoppers.**~~ **Done 2026-11-30:** now "**2** things we're shopping for". *(Was "2 cards loaded and valid.")* Fix: e.g. "2 things you're
   shopping for" (`app/dashboard.js`).
4. **Screen reader problems:**
   - `aria-live` on `#card` and `#dashboard` reads the whole page aloud on every change.
   - The page has no `<h1>`.
   - Focus stays on `<body>` after opening a card.
   - Links that open a new tab don't say so.

   Fix: drop `aria-live` from the big regions, move focus to the card title, add an `<h1>`, and
   add "(opens in new tab)" for screen readers.

### Quick polish
5. **Each tile says "Shortlisted" twice:** once in the group heading and again in the chip. Use the
   tile space for the cheapest price instead ("from $76.49 at keychron.com").
6. **Two date styles:** "2026-11-19" vs "Nov 30, 2026, 4:30 PM". Use one friendly style everywhere.
7. **Tall sticky header on phones** (logo, tagline and menu on separate rows). Make it one row so
   there's more room for content.
8. **"not stated" repeats 8 times** in the keyboard's source list. Show it once in lighter text, or
   leave the date out when there isn't one.
9. **The long "Thin evidence" paragraph** pushes sources down on phones. Show the first line with
   "Read more".

### Bigger ideas
10. **Jump links on the card page** (Sources · Finalists · Prices · Share) for phones.
11. **Footnote numbers beside each claim, linking to its source** (Avery §7.3). Needs card
    authors to record which source backs each note, so the research template changes first, not
    just the design.
12. **Keep your place:** coming back from a card jumps to the top of the dashboard.

## From Tasks #3 and #4 — 2026-11-30

- **The "How Shortlist helps" story describes features that aren't built yet**: answering a few
  questions about budget and use first, and checking whether a sale is real. It's fine as a story
  about where we're headed. When the parked platform work or the "is the sale real?" verdict lands,
  the story becomes literally true. Until then, don't quote it as a feature list.
- **Re-check the privacy findings** in `docs/COMPETITORS-AND-PRIVACY.md` against the live
  Amazon, Walmart and Best Buy policies before using them outside the class project.

## Product cards still owed — 2026-11-30

**Closed 2026-12-01 — Rene cut the scope.** Six cards exist (Bryce 2, Rene 4). The six owed by
Avery, Robert and Raul are **not being written**; nobody is waiting on them. See `docs/PLAN.md` Q6.
The notes below are kept only in case the scope is ever reopened.
- **Good picks:** Avery's 4 demo products (`docs/AVERY-WEB-DESIGN.md` §0): LG WM4000HWA washer,
  Ninja AF101 air fryer, TCL 55QM6K TV, Roborock Q7 M5+ vacuum. Research them the free way, with
  the shared template `prompts/product-research.md`, not SerpApi.
- **Prefer finalists sold by stores that publish prices openly** (Shopify / WooCommerce;
  decision 0003). Otherwise the price table shows only "price not shown" rows, which is honest
  but thin for a demo.
- Each new card is one file in `data/cards/` plus its slug in `data/cards/index.json`.

## From Tasks #5 and #6 — 2026-11-30

- **Two of the example shoppers want features that aren't built yet:** Jordan's price alert
  when a target price is hit (Avery §6.6, parked), and Dennis's one place for receipts, return
  deadlines and warranties (BRIEF §F "After purchase", the bought / return-window / owned stages).
  The cards describe who the app is *for*, not what it does today.
- **The budget assumes the repo stays public** (`docs/BUDGET.md`). Making it private would end
  free Pages hosting and the free Actions minutes the price fetcher uses.

## + button, full version — 2026-11-30

**UNPARKED and built, 2026-12-01.** Paste-back ships in `app/convert.js` + `app/add.js`: paste
Claude's answer, `validateCard` checks it, and you get card JSON.

It hands over JSON to commit **instead of saving to `localStorage`**, which is what removed the
blocker — decision 0001 says data lives in the repo, and a browser-only card exists on one device
and is invisible to everyone else. So no new data rule and no decision record were needed.
The "friendly try again" messages this entry called the tricky part are the bulk of the work:
ten malformed inputs were tried and all ten fail readably.

## Avery's platform ideas

Next.js, database, Vercel, SerpApi price search, typing in products, editing cards, demo
snapshots. See the **⏸ PARKED** table at the top of `docs/AVERY-WEB-DESIGN.md`. They need a team
decision with Rene first (they conflict with decisions 0001 and 0003).
