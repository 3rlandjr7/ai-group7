# BUGLOG

Every bug we find goes here, even small ones, and even ones the AI caused.
Newest at the top. A bug isn't closed until the **Proof of fix** is filled in.

---

## Template

### BUG-### : <short name>
- **Found:** YYYY-MM-DD, by _(me / Tester / Reviewer / user)_
- **What happened:** _what you saw vs. what you expected; paste the exact error_
- **How to reproduce:** _numbered steps, with the data used_
- **Root cause:** _why it happened (not just where)_
- **Fix:** _what changed, which file(s)_
- **Proof of fix:** _the test or check that failed before and passes now_
- **Test added so it can't come back:** _test name, or "none, because ..."_
- **Status:** open / fixed / won't fix (why)

---

## Bugs

### BUG-009 : A finalist with no store link vanished from the price table
- **Found:** 2026-12-01, by Tester (fresh-context pass on `rene/update-products`)
- **Severity:** high — it is the exact failure F5's Definition of Done and decision 0005 forbid,
  and it was shipping, not hypothetical.
- **What happened:** `wet-dry-floor-cleaner` showed **"The finalists (3)"** while *Today's prices*
  listed only **2 rows**. The Hoover ONEPWR Streamline — whose dead `hoover.com` link had been
  correctly removed, leaving `stores: []` — had no row at all, not even an empty one. Meanwhile a
  `choose_if` branch points the reader straight at it. The copied share message also ended
  `- price not shown, see ` with nothing after it, so it read as truncated (against F6).
- **How to reproduce:** serve the repo, open `#card/wet-dry-floor-cleaner`, count rows under
  *Today's prices* against the finalist count in the heading.
- **Root cause:** `app/card.js` built unpriced rows with `for (const f of card.finalists) for (const
  s of f.stores || [])`. The inner loop is the only thing that emits a row, so **zero stores meant
  zero rows**. The comment directly above it already stated the right intent — *"a missing row
  reads as 'worse option', which is a lie (decision 0005)"* — but the loop was written per-store
  rather than per-finalist.
- **Fix:** `app/card.js` — track whether a finalist produced any row and, if not, emit one with
  `store: null`, rendered as *"price not shown — no store link for this one yet"*. The share
  message gets the same guard.
- **Proof of fix:** before — heading "The finalists (3)", 2 rows, Hoover absent. After — 3 rows,
  the Hoover present with the no-store wording, and no dangling line in the share text.
- **Test added so it can't come back:** none automated. A fixture card with every finalist at
  `stores: []` renders headers plus three explicit rows instead of an empty body.
- **Status:** fixed

### BUG-008 : `default_pick` was never checked against the finalists
- **Found:** 2026-12-01, by Tester
- **Severity:** medium — latent; no card in the repo trips it.
- **What happened:** a card whose `default_pick` names a product that is not a finalist validated
  clean and rendered **"Not sure? Get A Product That Does Not Exist."** on the page and in the
  copied share message.
- **How to reproduce:** set `default_pick` on any card to a string matching no finalist and
  validate it — it passed.
- **Root cause:** `app/schema.js` checked only that `default_pick` was *present*. The sibling
  check for `choose_if.pick` has existed since the start, so the gap was asymmetric — and
  `prompts/product-research.md` v2 tells researchers the match **is** enforced, which was untrue
  for this field.
- **Fix:** `app/schema.js` — `default_pick` now gets the same membership check as a `choose_if`
  pick, with the same error wording.
- **Proof of fix:** real card → still valid. Same card with `default_pick` set to a non-finalist →
  rejected: *`default_pick "A Product That Does Not Exist" is not one of the finalists`*.
- **Test added so it can't come back:** the validator itself is the test.
- **Status:** fixed

### BUG-007 : Single-asterisk italics and backticks rendered as literal punctuation
- **Found:** 2026-12-01, by Tester
- **Severity:** medium — readability. Readers saw punctuation around every quotation.
- **What happened:** the four new cards wrapped quotations in `*"…"*` and hostnames in backticks.
  `rich()` (`app/dashboard.js`) handles `**bold**` only, so the rest reached the page raw:
  *Tom's Guide: \*"it works well on all hard floor types with minimal effort"\**. The two older
  cards were unaffected, so this arrived with this branch.
- **How to reproduce:** open `#card/wet-dry-floor-cleaner` and read the sources bullets.
- **Root cause:** `rich()` implements one markdown rule. BUG-002 fixed `**` inside `specs` and
  stopped there; the same class of defect in `why`, `notes` and `caveats` was never looked for.
- **Fix:** markers the renderer cannot handle removed from all card text (20 strings). No code
  change — extending `rich()` is a larger change to the lead's file, and the cards do not need
  italics. `data/cards/_TEMPLATE.json` now warns which markup works where.
- **Proof of fix:** rendering all six cards and testing `body.innerText` for `*` or a backtick →
  none; it was present on four cards before.
- **Test added so it can't come back:** none automated; worth a lint over card text if more
  cards are written.
- **Status:** fixed

### BUG-011 : Decision 0009's new page elements never got the page gutter, so the home page rendered unstyled

- **Found:** 2026-12-01, by Rene, looking at the live site after the merge — *"the new changes look
  bad"*. No automated check caught it, because every check asked about console errors and overflow,
  and none asked whether the content was in the right place.
- **What happened:** On `main`, measured at 1280px with `getBoundingClientRect()`:

  | Element | Left edge | Width |
  |---|---|---|
  | `#dashboard` content | 122px | 1100 |
  | `.slim-hero` | **0px** | 512 |
  | `details.pitch` | **0px** | **1280 (full bleed)** |

  Everything decision 0009 added sat 122px out of line with the cards. Opening a fold was worse:
  the headline, the problem/helps cards, the three personas and the comparison grid were all flush
  against the left edge and the mascot illustration was clipped off the right.
- **Root cause:** `styles.css:69` put the page's gutter, max-width and centering on **`main >
  section`** alone. 0009 added `main > p.slim-hero` and `main > details.pitch`, and moved
  About/Features out of `main > section` into the folds, so none of them matched the selector any
  more. A second mistake hid the first: the rule written to patch it,
  `details.pitch[open] > div > section`, **matched nothing at all** — the include script in
  `index.html` *replaces* each `<div data-include>` with the section itself, so the real shape is
  `details.pitch > section`. The patch silently did nothing, which is why the fold looked broken
  even though CSS had been written for it.
- **Fix:** `styles.css` — the page column now names every direct child of `<main>` that holds
  content, in one rule, with `details.pitch > section` supplying vertical rhythm only (horizontal
  comes from the `<details>`, or the content would be inset twice). Vertical padding trimmed on the
  slim hero and the collapsed folds, which `--space-xl` had turned into ~210px and ~150px of dead
  air. `.slim-hero` lost its `max-width`, which had made its `border-bottom` stop at 512px of a
  1280px page — a rule crossing two-fifths of the page and stopping.
- **Proof of fix:** asserted, not eyeballed — the content edge of `.slim-hero`, both
  `details.pitch > summary`, all three `details.pitch > section` and `#dashboard h2` all measure
  **122px**; `details.pitch` width 1100, not 1280; no illustration past the viewport; slim-hero to
  "Your purchases" gap **70px**, was ~180. 42 page/width/theme combinations clean.
- **Lesson:** a selector that matches nothing fails silently. The CSS written for the fold was never
  checked against the live DOM, only against the markup in `index.html` — and the include script
  changes that markup before the browser sees it.

### BUG-010 : Dashboard tiles printed one product's price under a different product's name

- **Found:** 2026-12-01, while reviewing the home page as a user. Shipped to `main` in PR #11 and
  survived every check we ran, because no check compared the price to the pick.
- **What happened:** A tile showed **`PICK Logitech G316 X 98`** and, on the line directly beneath
  it, **`$76.49 at keychron.com`**. That $76.49 is the **Keychron V5 8K**, a different finalist; the
  Logitech row is `bad-url` and has no price at all. Same on the pressure cooker: `PICK Ninja Foodi
  SmartLid XL` above `$219.99 at instantpot.com`, which is the **Instant Pot Duo Crisp**. And on the
  razor: `PICK Henson AL13` above `$39.95 at supply.co`, another razor entirely. **Three of the four
  priced tiles** stated a price the recommended product does not have.
- **Why it matters:** nothing on the tile said the price belonged to a different product, so the
  only available reading is that the pick costs that much. On a site whose whole claim is honesty
  about prices and sources, this is the worst kind of defect — confidently wrong, and on the page
  everyone sees first.
- **Root cause:** `app/dashboard.js` sorted *all* priced rows and took `[0]`, then rendered it under
  the pick with no attribution. The tile rebuild asked "what does it cost" and answered with the
  cheapest number available, never checking whose it was.
- **Fix:** prefer the pick's own priced row. When the pick has no price — usually because the
  fetcher could not read its store URL — still show the cheapest, but **name the product**:
  *"$76.49 for the Keychron V5 8K"*. Long finalist names are clipped to 26 characters with the full
  name in the `title` attribute, because the untruncated version wrapped the tile to three lines.
- **Proof of fix:** asserted per card against `data/prices/<slug>.json` — for all six, the price
  shown either comes from a row whose `finalist` equals the pick, or the tile names the other
  product. `gaming-keyboard` now reads *"$76.49 for the Keychron V5 8K"*; `multi-cooker` reads
  *"$219.99 for the Instant Pot Duo Crisp 6.5…"*; `safety-razor` now shows the Henson's own
  **$89.00 at hensonshaving.com** instead of another razor's $39.95.
- **Lesson:** "0 console errors, no overflow" says nothing about whether the page is telling the
  truth. Every number on screen needs a check that ties it back to the data it claims to come from.

### BUG-006 : "Consumer Reports returns 403 to automated clients" — wrong, and it shaped a whole card
- **Found:** 2026-12-01, by Tester
- **Severity:** high — it was the stated reason four `most-credible` sources were marked unread,
  three CR placings were called unverified, and a card's `default_pick` was changed.
- **What happened:** the cards and DEVBOOK said `consumerreports.org` *"returns 403 to automated
  clients"*. It does not. It serves **HTTP 200** — the full 391 KB article — to the project's own
  declared fetcher UA, and its `robots.txt` also returns 200 and **allows** the path.
- **How to reproduce:**
  `curl -sIL -A "ai-group7-shortlist/1.0 (student project; +https://github.com/3rlandjr7/ai-group7)" <any CR url>`
  → `200`. Default `curl` UA → `403`.
- **Root cause:** a 403 was seen from **one client** — bare `curl` with its default UA — and
  generalised to "automated clients". No second UA was tried, and the project's own fetcher
  identity was never used, even though `tools/fetch_prices.py` defines it.
- **Fix:** all four CR pages read on 2026-12-01 and `data/cards/wet-dry-floor-cleaner.json`
  rewritten against them; DEVBOOK corrected. **Reading them disproved the card's two CR claims:**
  the Hoover is **not named on CR's roundup at all**, and CR's Tineco pick is the **S9 Master**,
  not the S3. It also settled the long-open Shark question — CR's page is the **HydroVac Pro XL**
  and never mentions MessMaster, WD261 or AW261, so **CR did not test the finalist**.
- **What is actually true:** CR's **Overall Scores sit behind membership** ("Unlock with
  membership"), which is a real limit and is what the card now says.
- **Proof of fix:** the four CR pages are labelled `read 2026-12-01` with real dates, and the card
  now states what was observed per client (403 to default curl, 200 to this project's fetcher UA).
  **Corrected 2026-12-01:** this line previously claimed `grep -c "returns 403" …` → 0. It returned
  **2** — the claim was still live in the card and the template when the "fix" was written. Both are
  now corrected. A proof-of-fix line that was never run is the same defect this bug is about.
- **Test added so it can't come back:** none automated. The lesson is procedural: a block seen
  from one client is not a property of the site. Try the project's own UA before recording a wall.
- **Status:** fixed

### BUG-005 : Quotation marks put around a paraphrase that no source ever wrote
- **Found:** 2026-12-01, by Reviewer (fresh-context pass on `rene/update-products`)
- **What happened:** `data/cards/safety-razor.json` quoted Sharpologist as warning that blade gap
  *"should not be taken as the sole indication of aggressiveness"*. **That sentence exists on no
  page anyone fetched.** Grepping all 12 saved source pages for `sole indication` returns nothing.
  The page actually says: *"Do not rely on a single specification (like blade gap) as the only way
  to determine a razor's aggressiveness."* Two more claims on the same card had the same problem:
  a quote *"too aggressive for my skin"* (in none of the 12 pages) and `blade_gap: "0.68 mm"`
  (likewise absent).
- **How to reproduce:** Fetch the card's sources to a folder, then
  `grep -ri "sole indication" pages/` → no match, while the card presents it as a quotation.
- **Root cause:** The wording came from a **search-engine result summary**, not from the page. The
  summary paraphrased the source and the paraphrase was copied into the card inside quote marks.
  The card had even labelled that source `NOT READ`, and template v2 — written in the same branch —
  says a not-read source *"may not be quoted"*. The rule was written and then broken on the same day.
- **Fix:** The source was genuinely fetched, so it is now read and quoted **verbatim**; the
  `NOT READ` label is removed because it no longer applies. The unsupported quote and the
  `0.68 mm` spec are deleted rather than re-sourced. `data/cards/safety-razor.json`.
- **Proof of fix:** `grep -c "sole indication\|too aggressive for my skin\|0.68" data/cards/safety-razor.json`
  → **0**. The replacement note is a verbatim match for text in the fetched page.
- **Test added so it can't come back:** none automated — `app/schema.js` validates fields, not
  honesty. The guard is template v2's **Read?** rule plus a reviewer who greps quotes against
  fetched pages, which is how this was caught.
- **Status:** fixed

### BUG-004 : robots.txt check matched the wrong block, inventing a "gate refused a store" story
- **Found:** 2026-12-01, by Reviewer
- **What happened:** The card and DEVBOOK claimed `westcoastshaving.com` **disallows
  `/products.json`**, and promoted it to a Definition of Done item: *"the gate refused a store —
  first time the robots gate has actually rejected anything."* It does not. For `User-agent: *`
  the file says `Allow: /`, and there is **no `/products.json` rule anywhere in it**.
- **How to reproduce:** `curl -s https://www.westcoastshaving.com/robots.txt | grep -n "products.json"`
  → no output. `urllib.robotparser` with the project's own fetcher UA
  (`tools/fetch_prices.py:39`) returns `can_fetch(/products.json) = True`.
- **Root cause:** The check was `grep -iE "^Disallow: /products\.json|^Disallow: /$"`. The second
  alternative matched `Disallow: /` lines belonging to the **ClaudeBot / GPTBot / anthropic-ai**
  blocks further down the file. A per-user-agent file was tested as if it were flat, so a rule
  aimed at AI crawlers was read as a sitewide ban on the path.
- **Fix:** The claim is corrected in `data/cards/safety-razor.json` and the DEVBOOK entry. What is
  true is recorded instead: the site disallows Claude's crawlers by name and served a Cloudflare
  challenge, so reading it would go against brief §3 — but **the 0003 robots gate did not refuse
  it**. Walking away was right; the stated reason was wrong.
- **Test added so it can't come back:** none yet. A robots check must parse per-user-agent groups —
  `urllib.robotparser`, which `tools/fetch_prices.py` already uses — never a flat grep. Whether the
  fetcher should also honour AI-crawler rules is a **separate decision record**, not a card edit.
- **Status:** fixed (the false claim); the underlying policy question is open — see `docs/PLAN.md`

### BUG-003 : "0 console errors" measured on the dashboard only; card pages log a 404
- **Found:** 2026-12-01, by Reviewer
- **What happened:** Three DEVBOOK entries claim *"0 console errors"*. True of the dashboard, but
  every new card's own page logs `404 /data/prices/<slug>.json`. `dinner-plates` logs none,
  because a price file exists for it.
- **How to reproduce:** Serve the repo, open `#card/safety-razor` at 375px in headless Chromium and
  collect console errors → **1**, a 404 for the price file. `#card/dinner-plates` → **0**.
- **Root cause:** Only the dashboard was ever measured, and the dashboard never requests a price
  file. The 404 itself is **expected behaviour, not a code defect**: `app/store.js:64-68` catches
  it deliberately — *"A missing file is NOT an error — every new card has one until the next
  scheduled run"* — and the browser logs the failed request regardless of the catch.
- **Fix:** No code change. Writing `data/prices/*.json` by hand would be wrong — the fetcher owns
  those files, and the template says `prices` is *"always []. The fetcher writes this, never a
  human"*. The **claim** is corrected in `DEVBOOK.md` to say what was measured and where.
- **Proof of fix:** The DEVBOOK now states 0 console errors **on the dashboard**, and records the
  one expected 404 on card pages with the `app/store.js` line that documents it.
- **Test added so it can't come back:** none automated; the check script now opens a card page
  rather than only the dashboard.
- **Status:** fixed (the claim); no bug in the code

### BUG-002 : Markdown written into spec values renders literally
- **Found:** 2026-12-01, by Reviewer
- **What happened:** The comparison table on the wet-dry card showed the characters
  `**and area rugs**` instead of bold text.
- **How to reproduce:** Open `#card/wet-dry-floor-cleaner`; the body text contains a literal `**`.
- **Root cause:** `app/card.js:95,101` passes spec values through `escapeHtml()`, not the `rich()`
  markdown helper used for `why` and `notes`. Specs are deliberately plain text; the card author
  assumed `**` worked everywhere on a card.
- **Fix:** `**` removed from spec values across all cards (one occurrence).
- **Proof of fix:** Rendering the card and testing the body text for `**` → **false**; it was
  **true** before.
- **Test added so it can't come back:** none automated. Worth a lint over `finalists[].specs` for
  `**` if more cards are written — logged as a follow-up rather than built here.
- **Status:** fixed

### BUG-001 : Clicking a nav link hides the section heading behind the sticky header (phone width)
- **Found:** 2026-11-19, by Tester (F1 Definition of Done check)
- **What happened:** At 375px wide, clicking **About** in the nav scrolls the page so that the
  `About (coming soon)` heading sits *underneath* the sticky header. Only the body text below it is
  visible. Measured: header bottom at y=92, heading top at y=52 — a 40px overlap.
  At desktop width (1280px) the same click is fine, so the bug is phone-only.
- **How to reproduce:** 1) Serve the repo (`/preview`) 2) Open at 375px wide with a viewport short
  enough that `#about` is reachable by scrolling (e.g. 375x400) 3) Click **About** in the nav
  4) The heading is not visible; the text under it is.
- **Root cause:** `.site-header` is `position: sticky`, so it covers the top of the viewport, but
  nothing offsets the scroll target for it. An anchor jump puts the section's top edge at y=0,
  underneath the header. At desktop it survives by luck: `main > section` has `padding: 4rem` top
  (64px) against a 59px header, so the heading clears it by 5px. The 600px media query drops that
  padding to `2rem` (32px) while the stacked header grows to 92px, so the margin disappears and
  becomes a 40px overlap. `styles.css` defines no `scroll-margin-top` or `scroll-padding-top`
  anywhere — confirmed by grep.
- **Fix:** `styles.css` — added `html { scroll-padding-top: 6rem; }` with a comment explaining why.
  One rule covers every anchor target, rather than patching each section.
- **Proof of fix:** re-ran the same check. At **375x400** the overlap went from **+40px to -56px**
  and `heading_hidden_behind_header` flipped `true` -> `false`. At **1280x800** it stayed clear
  (-121px), so the fix did not regress desktop. Confirmed visually: the `About (coming soon)`
  heading is now fully below the header instead of hidden by it.
- **Test added so it can't come back:** the F1 check script asserts `heading_hidden_behind_header`
  at both 1280px and 375px.
- **Status:** fixed

---
