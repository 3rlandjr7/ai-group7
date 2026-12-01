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
