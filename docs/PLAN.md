# Project Plan

> Group 7. Rewritten 2026-11-19 after decisions 0001–0004, which replaced the original
> four-section marketing page with a real app front end. See `docs/decisions/`.

## 1. The problem

People making considered purchases — appliances, tools, electronics, home goods — get SEO
listicles and affiliate blogs instead of trustworthy research, and once they buy, the return
deadline and warranty details scatter across email and receipts.

This builds the front end of a purchase research and tracking app. Each thing you are shopping for
is one **purchase card** that moves through stages: idea → researching → shortlisted → decided →
bought → return window → owned.

Six people are building it, four of whom do not write code, so the work has to split into pieces
one person can own and explain.

## 2. Users

| User | What they need to do | How often |
|---|---|---|
| Shopper | Open a card, read the research, compare 2–3 finalists, see where it is cheapest, copy a summary to send someone | Several times per purchase |
| Grader / instructor | Read the repo, see the process records, hear each of us explain our own piece | Once |
| Teammate | Research two cards and send them in; Avery plans the build, Camila opens the PRs | Weekly |

## 3. Features (smallest useful version first)

Shared checks on every feature: page loads with **no console errors**; correct at **375px** with no
horizontal scroll and nothing clipped; uses only `styles.css` variables, no hard-coded colours or
fonts; no `<script>` tags inside component files.

**F3–F6 ownership changed on 2026-11-20** (decision 0007). They are no longer one teammate each,
prototyped in free Claude: Avery plans the build and Camila implements it in Claude Code. The
shared checks above bind that build exactly as they bound the four components, and each feature's
Definition of Done below is unchanged.

| # | Feature | Owner | Must / Nice | Definition of Done |
|---|---|---|---|---|
| F1 | **Page shell** — header, nav, footer, section includes, `styles.css` tokens | Lead | Must | ✅ **Done 2026-11-19.** 0 console errors; all 4 placeholders load; no horizontal scroll at 375/768/1280. Nav-link check partial until sections carry real content — see DEVBOOK |
| F2 | **Data layer** — `FakeStore` reads committed card files, `schema.js` validates every one on load | Lead | Must | ✅ **Done 2026-11-19.** Valid card loads (0 console errors); a deliberately malformed card produced **10 readable on-screen errors** naming the field and why, while the valid card still loaded and the page stayed intact. Screenshot in DEVBOOK |
| F3 | **Purchase card tile** — one card showing its stage | Camila (plan: Avery) | Must | 🟡 **Built 2026-11-30 in Avery's design, PR pending.** Tile links to the card page; stage shown as a text chip. Not yet checked across all 9 stages (only 1 stage has cards). Renders a card at each of the 9 stages from sample data; readable at 375px; stage is visually distinguishable |
| F4 | **Comparison table** — ranked factors, max 3 products, total-cost-of-ownership row | Camila (plan: Avery) | Must | 🟡 **Built 2026-11-30, PR pending.** Shows only spec rows that differ; missing spec reads "Not published"; fits 375px. **Open:** no TCO row (no data for it yet). 3 product columns with no sideways scroll at 375px; TCO row present; "Not published" shown where a spec is missing |
| F5 | **Price table + "Is the sale real?"** | Camila (plan: Avery) | Must | 🟡 **Built 2026-11-30, PR pending.** Cheapest first with a "Lowest" tag (checked by hand: 76.49 before 107.99); every row has its checked time; unpriced rows say "price not shown — see at <store> →". **Open:** the "is the sale real?" verdict is not built — the store's "was" price is shown as its own claim, unverified. Rows sorted by total, cheapest first — verified by hand against the data; each row shows the store and when the price was checked; list-vs-current drives the verdict. A finalist with no fetchable price shows **"price not shown — see at <store> →"** in its own row, never a blank cell (see 0005: an invisible gap reads as "worse option"). If a fetch fails, the previous number shows with its date rather than an empty cell |
| F6 | **Share-message box** — plain text, §6 format | Camila (plan: Avery) | Must | 🟡 **Built 2026-11-30, PR pending.** Plain-text, editable, copy button. Kept to Avery's 600 where possible (keyboard 473, plates 717); over 600, the first 600 show with a clickable "…" for the rest, and Copy always copies the whole message. One complete plain-text message, no markdown; pasted into a notes app it reads complete and scannable on a phone |
| F7 | **Dashboard** — cards grouped by stage | Lead | Must | Every card file appears under the correct stage heading; counts match the files on disk |
| F8 | **Research content** — ~~2 purchase cards each~~ **scope cut 2026-12-01** | Bryce (2), Rene (4) | Must, **reduced** | Each card has ≥3 sources with credibility tier **and date**, 2–3 finalists, and the research date. **Finalists come from the sources, not from browsing stores** — §A's "source table first, then shortlist" order, which is what keeps availability bias out (0005). Every `choose X if…` branch keys on a **reader fact** ("if you shave more than twice a week"), never product expertise ("if you want milder blade exposure"); where no reader-fact discriminator exists, the card states a default — "if you don't know which, get X". No stored verdict, no weights, no scores. No placeholder text left |
| F8b | **One shared research prompt template**, committed | Lead | Must | A single template in the repo that enforces sources-first ordering and the discriminator rule; each card records its inputs. Not one prompt per card — eight prompts means eight inconsistent research qualities (0005) |
| F9 | **Live price fetcher** — open storefront APIs, run on a schedule | Lead | Must | ✅ **Done 2026-11-20.** Verified live: `leafshave.com 79.00 USD (was 109.00)`, `hensonshaving.com 105.00 USD (was 150.96)` — cheapest *available* variant, not `variants[0]` which would have reported 139.00. Robots gate **failed closed** on an unreadable `robots.txt` and skipped the host. A broken URL kept the previous price with its **original** timestamp; `delisted` fired only on the 3rd consecutive 404 |
| F10 | **robots.txt gate + compliance log** | Lead *(review: co-integrator)* | Must | ✅ **Done 2026-11-20** — shipped inside F9; they are one program (decision 0006 supersedes 0004 on ownership). Verified: an unreadable `robots.txt` produced `skipped-by-robots` with the reason *"failing closed"*, and no fetch was attempted. `data/compliance-log.json` records the decision per host plus a per-run summary |
| F11 | **Published** on GitHub Pages | Lead | Must | ✅ **Done 2026-12-01 — https://3rlandjr7.github.io/ai-group7/**. Pages was already enabled and rebuilt from the PR #6 merge. **Matches local preview:** both loaded in Chromium and compared field by field — same 6 cards, same "6 things we're shopping for", same price rows (Supply SE $39.95 `Lowest`, Henson $89.00, Merkur "price not shown"); equality asserted in the script, not eyeballed. **On a phone on cellular:** the live URL loaded on an emulated **iPhone 13** (real viewport, UA, touch, DPR) over a throttled **~400 kbps / 300 ms** link — load 4.75 s, cards visible 7.1 s, **246 KB**, **0 failed requests, 0 console errors**, no horizontal scroll (390 = 390). The decisive check: the **only host contacted is `3rlandjr7.github.io`** — nothing depends on a local network, which is what this test exists to catch. **Safari:** the newest syntax used is `||=` (Safari 14.0, Sep 2020) and `?.` (13.1), so any iPhone on **iOS 14+** runs it. **Residue:** not opened on Rene's actual handset and carrier — every failure mode the check targets is closed, but the literal act was not performed |
| F12 | "Research with your own Claude" — copy the full prompt, paste the result back | Lead / co | Nice | Button copies a complete prompt; a valid pasted response renders a card; an invalid one is rejected with a readable error |
| F13 | Bookmarklet that reads the product page you already have open | Lead | Nice | Clicking it on a product page fills a price row, in the reader's own browser session |
| F14 | Stage filter, dark mode | Lead | Nice | — |

## 4. Data

No database, no backend, no accounts. Every card is one file in the repo, validated on load.

Prices come from **independent Shopify and WooCommerce merchants**, whose storefronts publish
product JSON openly with no key and no sign-up. Amazon, Best Buy and Walmart are **linked without
prices**, because republishing their prices breaks their terms. See decision 0003.

## 5. Out of scope

Accounts, login, Supabase, row-level security, any paid API call, receipt or image upload stored in
the repo, notifications, a custom domain, and any scraping of a site that disallows it. These
belong to the separate MS-project build, not this one.

## 6. Assumptions

| # | Assumption | How we'll check it | Status |
|---|---|---|---|
| A1 | The assignment is open-ended; the professor constrains process, not stack | Confirmed by Rene, 2026-11-19 | **confirmed** |
| A2 | Plain HTML/CSS/JS with no build step is acceptable | Follows from A1 — acceptable, not required | **confirmed** |
| A3 | Four teammates can produce a working component in free Claude from a written brief | One teammate does a dry run before the others start | unchecked |
| A4 | Enough independent merchants sell our seed products and expose open product JSON | Tested 2026-11-19 against 6 real stores | **confirmed** — 4 of 6 served open product JSON over HTTPS with no key. Found 37 razor matches on hensonshaving.com, 4 on leafshave.com, 19 mouse matches on gloriousgaming.com, each with current price, `compare_at_price` and stock status (e.g. Leaf Two Razor $79.00, was $109.00, in stock). The 2 failures were not Shopify stores, so the rule is "merchants on Shopify or WooCommerce", not "independent merchants" — picking stores is part of the research job. **Added 2026-11-20:** store currency is **not** in the
product data; it is at `/meta.json`, so the fetcher reads it per store and refuses non-USD stores
(the brief sets the launch region to the USA). `hensonshaving.com` has `country: CA` but
`currency: USD` — it is a Canadian company selling in US dollars, so its prices are usable. An
earlier note here claimed otherwise after reading the country field instead of the currency
field; that was wrong and is corrected |
| A5 | GitHub Pages is the host | Lead decides; repo default branch must be fixed first | **confirmed 2026-12-01** — Pages serves the site from `main` at https://3rlandjr7.github.io/ai-group7/ and rebuilt itself on merge. Default branch is `main` |
| A6 | Images and content we use are ours or free to use | Each owner states the source in their PR | unchecked |
| A7 | Teammates can write genuine reader-fact discriminators rather than filler | First card through review is checked against the table in 0005 | **unchecked — the rule is only as good as its enforcement** |

## 7. Open questions

| # | Question | Who decides | Answer |
|---|---|---|---|
| Q1 | What is the app called? | Team | **Shortlist** — provisional, 2026-11-19. Change in `index.html` and `README.md` if the team prefers another |
| Q2 | Who is teammate 1–4, and which component is theirs? | Team | **answered 2026-11-20 — the question no longer applies.** The per-teammate component split was dropped at the kickoff: Avery plans the build, Camila implements it in Claude Code. See `docs/decisions/0007`. F3–F6 still have to exist; they are just not four separate owners |
| Q3 | What is the deadline? | Instructor | dropped 2026-11-19 — not tracked here |
| Q4 | Colours and fonts for `styles.css` | Lead | **answered** 2026-11-19 — palette applied, all pairs pass WCAG AA; system font, no web font. **2026-11-30:** brand (Task #1) uses the same palette; **2026-11-30 (Avery's design):** headings Nunito, body Inter, self-hosted in `assets/fonts/` (OFL). Brand, voice and placeholders for Tasks #3–#6: see `docs/TEAM-TASKS.md` |
| Q5 | Does the repo default branch move to `main`? | Lead | **done** 2026-11-19 — default is `main`; the stray branch is deleted |
| Q6 | Which two products does each person research? | Team | **open — the team splits this**, with one done together as a worked example. The nine in `docs/BRIEF.md` §10 are an example list, not a fixed one; a researcher may pick any considered purchase. Taken so far: dinner plates and gaming keyboard — **both Bryce, so his two are done**. **Updated 2026-12-01:** four more are taken — wet/dry floor cleaner, multi-cooker, slicing knife and safety razor — all four written by **Rene at his own instruction**, which departs from one-card-one-owner in `0007`. Avery, Robert and Raul **still have not started**, and these four do not count toward their two each. **Closed 2026-12-01 — Rene dropped the outstanding F8 work.** The **six cards that exist stand**; the six still owed by Avery, Robert and Raul are **not being written**. Nobody is waiting on them any more. The one-card-one-owner rule in `0007` is unchanged for the cards that exist |
| Q7 | Should the price fetcher honour **AI-crawler rules** in robots.txt, not just its own UA? | Lead | **open — raised 2026-12-01 by the Reviewer.** `westcoastshaving.com` allows the project's own fetcher UA for `/products.json`, but disallows **ClaudeBot, anthropic-ai, Claude-Web** site-wide. Research done *as Claude* was therefore unwelcome there even though `tools/fetch_prices.py` would be allowed. Brief §3 says respect site terms. Changing the gate needs a **new decision record**, not a card edit. See `BUGLOG.md` BUG-004 |
| Q8 | Does a card need a **most-credible source that was actually read**? | Lead | **open — raised 2026-12-01.** `app/schema.js` counts a source toward the most-credible requirement even when its name says `NOT READ`, so `wet-dry-floor-cleaner` satisfies the validator on four Consumer Reports pages nobody opened. Either the validator should know about read/not-read, or the rule stays social and the reviewer enforces it |
| Q9 | Should `inputs` be shown to the reader? | Lead | **open — raised 2026-12-01.** Cards now store `inputs` (template version, and whether research was store-first), but `app/card.js` never renders it, so the admission reaches the reader only if the author repeats it in `caveats`. Either render it or drop the field |

### TODO — placeholders still to fill

These are real blanks in committed files. Grep for them: `[name]`.

| File | What's blank | Who fills it |
|---|---|---|
| `sections/*.html` | `Owner: [name]` on each placeholder | replaced when the real components land |
| `DEVBOOK.md` | one `[name]` in the setup entry | Lead |

None of these block the team from starting — the guide tells them to agree Q2 and Q6 themselves.

## 8. Risks

| # | Risk | What we'll do |
|---|---|---|
| R1 | ~~A4 fails~~ — **retired 2026-11-19.** A4 tested and confirmed; the hand-recorded fallback is no longer the expected path, though it remains available per decision 0003 |
| R7 | ~~The robots.txt gate fails open~~ — **closed 2026-11-20.** Verified failing closed with an unreachable host; see F10 | *(original text)* **The robots.txt gate fails open.** If a site's `robots.txt` cannot be read, a naive gate proceeds anyway — which is what the first test run did on gloriousgaming.com. That is more permissive than decision 0003 promises | F10's Definition of Done requires **fail closed**: unreadable `robots.txt` means skip the host and log it, exactly as an explicit disallow does. Tested with a host whose robots.txt is unreachable |
| R2 | Four components look like four different websites | Settle Q4 before anyone starts; every component uses only `styles.css` variables; the lead checks this at review |
| R3 | A teammate goes quiet and their component never arrives | Placeholders stay in place so the page always works. Agree a cut-off date at the start, not at the end |
| R4 | A teammate pastes AI-generated code carrying its own `<script>` or external library | No `<script>` in component files; the lead strips them at review and says what was removed |
| R5 | The page works locally but breaks on GitHub Pages | **Largely retired 2026-12-01.** The usual cause is an absolute path breaking under the `/ai-group7/` subpath; the repo has **0** of them, and the live site was diffed against local preview with identical results and 0 failed requests. What remains is the cellular check |
| R6 | Nobody can explain the code at grading | One entry per feature in `DEVBOOK.md`; each owner explains their own component and cards |
