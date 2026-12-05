# Assignment 8 — Written Submission

**Group 7 · Project: Shortlist — a purchase research and tracking app**

- **Repository:** https://github.com/3rlandjr7/ai-group7
- **Live site:** https://3rlandjr7.github.io/ai-group7/
- **Team:** Rene (lead), Camila (co-integrator), Avery (page-build plan), Bryce, Robert, Raul (research)
- **Submitted:** December 2026

This document contains the two things the assignment asks for: **the prompts we used to build the
app**, and a **write-up of the app and the lessons we learned**.

---

# Part 1 — The prompts we used

We did not prompt ad hoc. Every prompt lives in the repository as a file, so the prompts are
versioned alongside the code they produced and anyone can see exactly what the AI was told.

Prompting was organized in **seven layers**, and because four of our six members do not write
code, most of those layers are prompts written *for other people to run*:

| Layer | File(s) | Who ran it | What it does |
|---|---|---|---|
| 1. Standing rules | `AGENTS.md`, `CLAUDE.md` | Everyone, automatically | The contract the AI follows on *every* request |
| 2. Role prompts | `agents/planner.md`, `author.md`, `tester.md`, `docs-writer.md`, `reviewer.md` | Rene, Camila | Four separate passes per change |
| 3. Everyday prompts | `prompts/PROMPTS.md` | Everyone | 11 numbered question patterns for daily use |
| 4. Research template | `prompts/product-research.md` (v3) | Bryce, Rene — in free Claude | One shared research prompt for every purchase card |
| 5. Page-build brief | `docs/AVERY-WEB-DESIGN.md` (274 lines, verbatim) | Written by Avery, **run by Camila in Claude Code** | The whole front-end build: card page, tiles, brand, fonts |
| 6. Non-coder task briefs | `docs/TEAM-TASKS.md`, `TEAMMATE-GUIDE.md`, `docs/DESIGN-BRIEF.md` | The four non-coding members, in free Claude | Six side tasks: brand, voice, story, competitors, personas, budget |
| 7. Automation | `.claude/skills/*.md` (9 slash commands) | Everyone | `/start`, `/add-section`, `/preview`, `/save`, `/ship`, `/merge`, `/undo`, `/decide`, `/new-skill` |

## 1.1 The standing rules (`AGENTS.md`)

These seven rules were in force for every prompt we ever sent:

1. **Ask before you assume.** Ask one question instead of guessing; label guesses as *"Assumption: …"*.
2. **Smallest change that works.** No extra features "for later."
3. **Stay in your lane.** Only touch the files this change needs.
4. **Define "done" first** — as checks we can actually run or see.
5. **Stop if we drift** from what was agreed.
6. **Explain the code** — every function says *why* it exists.
7. **Prove it, don't claim it.** Never invent test results, file contents, or library functions.

Plus three hard prohibitions: no secrets in commits, no deleting files without showing what goes
first, and never say "all tests pass" unless they were just run and did.

`CLAUDE.md` adds the team-specific layer: who owns which files, the branch naming rule
(`<firstname>/<topic>`), "sync with merge, not rebase", and "never push to the default branch".

## 1.2 The four role prompts

Every change went through four passes, and **the Tester and Reviewer always ran in a fresh chat**
so that the AI judging the work had no memory of writing it. Key text from each:

**Planner** (`agents/planner.md`) — run once at the start:

> You are the **Planner**… You do **not** write any code in this role.
> 1. **Interview me first.** Ask me questions, **at most 3 at a time**… Start with the questions
>    where a wrong guess would cost the most. Don't move on until I've answered.
> 2. **List your assumptions.** … For each one, say how we could check it.
> 3. **Propose the smallest useful version.** … Push back if I'm asking for too much.
> 4. **Write a Definition of Done for each feature**: checks I could actually run or see.
> 5. **Name the out-of-scope items and risks.**

**Author** (`agents/author.md`):

> Build **one** feature from `docs/PLAN.md` (the one I name), and nothing else.
> Before you write code: restate the Definition of Done… list your **assumptions** and any
> **questions**… tell me which files you plan to touch and why.
> When you finish: run the app and the tests. Paste the **actual output**. Don't summarize it.
> Go through the DoD one item at a time: ✅ shown (with evidence) / ❌ failed / ⚠️ not checked.

**Tester** (`agents/tester.md`) — **fresh chat**:

> You didn't write this code, and your job is to find what's wrong with it. Assume nothing works
> until you have seen it work.
> **A. Run it** — run the tests and paste the real output; work through each DoD item yourself,
> don't trust the Author's evidence; try to break it with empty input, wrong types, edge values,
> realistic messy data.
> **B. Check the claims** — re-read every **sentence** the change adds and check it against the code.

**Docs writer** (`agents/docs-writer.md`):

> Add a `DEVBOOK.md` entry: what changed, **why** (including alternatives we rejected), the DoD
> with the evidence that proved each item, the files touched, and **what is not confirmed**…
> Recording what was **not** checked is as important as recording what was.

**Reviewer / Judge** (`agents/reviewer.md`) — **fresh chat**, verdict is APPROVE / APPROVE WITH
NOTES / SEND BACK. Its ten checks include *"Minimum diff: is there anything that wasn't asked for?"*,
*"Honesty: is anything claimed that wasn't checked?"* and *"Business sense: check one number by hand."*

## 1.3 The everyday prompts (`prompts/PROMPTS.md`)

Eleven reusable patterns. The ones we used most:

- *"Before writing anything, ask me up to 3 questions about `<feature>`. Start with the ones where a wrong guess would cost the most."*
- *"List every assumption you're making… For each one, tell me how we could check it, and what breaks if it's wrong."*
- *"Give me 2–3 ways to do `<thing>`, with the pros and cons of each, then recommend one and say why."*
- *"Run it and paste the actual output. Don't summarize."*
- *"Which parts of what you just told me have you **not** checked?"*
- *"Here's the error: `<paste whole error>`. Before fixing anything, tell me what you think the **root cause** is and how sure you are."*
- *"Explain `<function>` to me as if I'm a business student… If my instructor asked me why this works, what would I say?"*
- *"Stop. We've tried this 3 times. Summarize what we tried, what happened each time, and what we still don't know."*
- *"Read AGENTS.md, docs/PLAN.md, the latest DEVBOOK entry and the open BUGLOG items. Tell me where we are. Don't write code yet."*

The same file carries a **red-flags list** — stop and question the AI when it says "this should
work" without output, uses a library function you can't find in the docs, changes lots of files
for a small feature, or quietly changes a test so it passes.

## 1.4 The shared research prompt (`prompts/product-research.md`, v3)

This is the single most important prompt in the project, because four of our six members do not
write code — their contribution is research, produced in free Claude and pasted back.

We wrote **one** template instead of letting each person write their own. The reason is recorded
in `docs/decisions/0005`: eight prompts would mean eight different shapes of card and eight
different standards of evidence, and nothing could be compared with anything.

Its core instruction, which drove the whole product:

> **STEP 1 — SOURCES FIRST. Do this before you look at a single shop.**
> Find at least 3 sources about this product category. Give me a table:
> `| Source | What kind | Tier | Dated | Read? | Link |`
> - "Tier" must be exactly one of: `most-credible` / `fair` / `low`
> - NEVER use: eBay, affiliate "tested" pages, SEO listicles, fake storefronts.
> - "Read?" is the most important column… A "not read" source **may still be listed — but you may
>   NOT quote it, and you may NOT take a verdict, score or ranking from it.**
>
> **STEP 2 — FINALISTS, DRAWN FROM THOSE SOURCES.** Pick 2 or 3 finalists. They must come from the
> sources in Step 1 — NOT from browsing shops, and NOT from what happens to be on sale.

It also forces the AI to end with a **"What I could not check"** section, and requires every
*"choose X if…"* branch to key on a fact about the *reader* ("if you shave more than twice a week")
rather than product expertise.

The template reached **version 3**. v2 added the `Read?` column and the affiliate-disclosure rule
after a real failure (see Part 3). v3 added a spec table and moved annotations out of source names.

## 1.5 The page-build prompt (`docs/AVERY-WEB-DESIGN.md`)

This is the second-largest prompt in the project and the one that produced most of what you see
on screen. Decision `0007` split the work: **Avery writes the build prompt, Camila runs it in
Claude Code.** Avery's brief is saved in the repo **word for word, 274 lines**, so the team has one
copy to point at and nobody has to remember what was asked for.

Its opening instruction set the tone for the whole build:

> Before writing any code, read this whole brief, then reply with (1) a short plan, (2) any
> questions or conflicts you see, and (3) the milestone breakdown you propose. **Wait for my
> go-ahead before building.**

Its §0 constraints, which the prompt says *"override everything below"*:

> This is a class project with a **ZERO-dollar budget**. Use only free tiers… Do not add any
> dependency that requires payment or a credit card. If a feature can't be done for free, tell me
> and propose a cheaper alternative instead of building it.
> … Any sources attached to demo cards must be real, inspectable URLs I have actually checked, or
> clearly labeled sample data. **Never invent a publisher, review, or quote.**

And its §8, *How I want you to work*:

> Plan first, then build in small milestones, running the app and tests after each…
> **PAUSE before this milestone** and show me the provider's terms and free-tier limits…
> Ask me before any decision that affects data sources, legal exposure, or cost.
> **If a requirement here conflicts with another, flag it rather than silently picking one.**

That last line turned out to matter more than any other sentence in the brief — see Lesson 7.

## 1.6 The six non-coding task briefs

The four members who write no code were each given a short prompt-and-deliverable brief rather than
a vague "help out". All six came back and all six shipped (`docs/TEAM-TASKS.md`):

| # | Task | What the prompt asked for | Where it landed |
|---|---|---|---|
| 1 | Brand designer | Logo, app icon, mascot "Scout", palette | `assets/brand/`, header, tab icon, `404.html` |
| 2 | Voice of the app | Tagline, 8 loading lines, empty / error / 404 messages | `app/messages.js` — all wording in one file |
| 3 | Story writer | Problem story and hero story, 3 sentences each, one sample quote | `sections/about.html` |
| 4 | Competitor spy + privacy reader | 3 tools compared; what 3 shopping sites collect; 2 things we won't | `sections/features.html`, `docs/COMPETITORS-AND-PRIVACY.md` |
| 5 | Persona writer | 3 profiles: name, age, job, shopping habit, a frustration, what they want | `sections/about.html` — Maria, Jordan, Dennis, labelled as made-up |
| 6 | Budget planner | Every tool we need, its cost, which free options work | `docs/BUDGET.md` — total **$0** |

`TEAMMATE-GUIDE.md` is the prompt-running instructions for the research job itself — open a **new**
Claude chat, paste the whole template, do the steps in this order and here is *why* the order
matters — written for someone who has never used GitHub and does not need to.

---

# Part 2 — The app

## 2.1 What it is

**Shortlist** is the front end of a purchase research and tracking app, for people buying
considered things — appliances, tools, electronics, home goods — who want trustworthy research
instead of SEO listicles and affiliate blogs.

Each thing you are shopping for is one **purchase card** that moves through stages: *idea →
researching → shortlisted → decided → bought → return window → owned*. A card carries three things:

1. **Where the information came from**, and how much to trust it (each source tiered and dated,
   and marked read or not read).
2. **The 2–3 finalists worth considering**, with a comparison table and a "choose X if… / choose Y
   if…" split.
3. **A live price table** — cheapest first, each row stamped with when it was checked.

## 2.2 How it is built

Plain HTML, CSS and a little JavaScript. **No framework, no build step, no backend, no database,
no accounts.** `index.html` is an 87-line shell that fetches each block from its own file; a small
JS layer reads purchase cards from committed JSON and validates every one on load.

| Piece | File(s) | Size |
|---|---|---|
| Page shell | `index.html` | 87 lines |
| Shared design tokens | `styles.css` | 514 lines |
| App logic (store, schema, dashboard, card page, share box, paste-back) | `app/*.js` | ~1,440 lines |
| Price fetcher + stats tool | `tools/*.py` | 486 lines |
| Purchase cards (data) | `data/cards/*.json` | 6 cards |

Everything a component draws uses the variables in `styles.css` — no hard-coded colours or fonts —
which is what keeps six people's work from looking like six different websites.

## 2.3 Where the prices come from

This was the hardest design constraint, and it is the part we are proudest of.

The app promises current prices. Amazon, Best Buy and Walmart do not permit republishing theirs.
So (`docs/decisions/0003`) we take live prices **only from independent Shopify and WooCommerce
merchants**, whose storefronts publish product JSON openly with no key and no sign-up. Big-box
retailers are **linked without a price** rather than scraped.

`tools/fetch_prices.py` (342 lines, Python standard library only — nothing to install, nothing to
pin) runs daily in GitHub Actions. Before touching any host it reads that host's `robots.txt` and
**fails closed**: if `robots.txt` cannot be read, the host is skipped, exactly as if it had said no.
Every decision is written to `data/compliance-log.json` with its reason and timestamp — for example:

```
"www.obdlink.com": { "allowed": false,
  "reason": "robots.txt unreadable (URLError) - failing closed" }
```

Fourteen of the repository's commits are the bot's own price refreshes.

## 2.4 Who built which part

Six people, and the division is visible in the commit history rather than asserted here.

| Person | Role | What they actually produced |
|---|---|---|
| **Rene** | Lead | Page shell, `styles.css`, the data layer and schema validator, the price fetcher and robots gate, the dashboard, dark mode and the stage filter, the paste-back feature. Reviews and merges every PR |
| **Camila** | Co-integrator | **7 commits of her own, plus 4 merged PRs.** Built Avery's design in Claude Code — the card page and clickable tiles (F3–F6), the font switch, brand and voice (`app/messages.js`), the "who it's for" flip cards, the story / competitors / privacy sections, the QR code. Also converts teammates' research into card files and owns the robots.txt gate review and the compliance log |
| **Avery** | Page-build plan | The 274-line build brief in `docs/AVERY-WEB-DESIGN.md` that Camila ran |
| **Bryce** | Research | 2 purchase cards (dinner plates, gaming keyboard — 4 and 9 sources) |
| **Robert, Raul** | Research | Cards not delivered; scope cut on the record (see 2.6) |
| *(the four non-coders)* | Side tasks | The six briefs in §1.6 — brand, voice, story, competitors, personas, budget |

Claude authored 60 of the 96 commits, but always **under one of the six people's direction and
through one of the prompt files in Part 1** — which is the point of keeping those files in the
repository. Fourteen more commits are the price bot's.

## 2.5 What was actually built

| # | Feature | Status |
|---|---|---|
| F1 | Page shell, section includes, design tokens | ✅ Done |
| F2 | Data layer — cards validated on load (a malformed card produced 10 readable on-screen errors while the page stayed intact) | ✅ Done |
| F3 | Purchase-card tiles grouped by stage | ✅ Done |
| F4 | Comparison table (shows only rows that differ; missing spec reads "Not published") | ✅ Done — no total-cost-of-ownership row yet |
| F5 | Price table, cheapest first, each row timestamped | ✅ Done — the "is the sale real?" verdict is **not** built |
| F6 | Share box — one plain-text message, copyable | ✅ Done |
| F7 | Dashboard | ✅ Done |
| F8 | Research content — purchase cards | ⚠️ **6 cards, not 12. Scope cut on purpose** |
| F9/F10 | Live price fetcher + robots.txt gate and compliance log | ✅ Done, verified live |
| F11 | Published on GitHub Pages | ✅ Done — live copy diffed field-by-field against local, and load-tested on an emulated iPhone 13 over a throttled ~400 kbps link (4.75 s load, 246 KB, 0 console errors) |
| F12 | "Research with your own Claude" — copy the prompt, paste the answer back, get a card | ✅ Done |
| F13 | Bookmarklet | ❌ Not started (Nice-to-have) |
| F14 | Dark mode and stage filter | ✅ Done |

**By the numbers:** 96 commits on `main` · 6 purchase cards (3–9 sources each) · 9 decision records
· 11 logged bugs · a DEVBOOK of ~1,200 lines.

## 2.6 What is honestly not finished

Stating this is part of the process, not an apology for it:

- **Six cards instead of twelve.** Three teammates never started theirs; on 2026-12-01 the lead cut
  the outstanding work rather than let the deadline absorb it. The six that exist stand.
- **Three open questions** (`docs/PLAN.md` §7): should the price fetcher honour AI-crawler rules in
  `robots.txt` and not just its own user agent; must a "most-credible" source have actually been
  *read* for the validator to count it; and should the card show the reader what research inputs
  it was given.
- **Two features (F12, F14) did not get the fresh-chat Tester and Reviewer passes** our own rules
  require. They were written and tested by the same person. This is logged in
  `docs/COURSE-REQUIREMENTS.md` as still owed.
- The "is this sale real?" verdict and the total-cost-of-ownership row are specified in the brief
  but not built.

---

# Part 3 — Lessons learned

## 1. The AI's most dangerous output is not a crash — it is a confident sentence

Our headline failure (`REFLECTION.md`, BUG-005): the AI put **quotation marks around a sentence
that no source had ever written**. The real page said *"Do not rely on a single specification (like
blade gap) as the only way to determine a razor's aggressiveness."* The card quoted
*"should not be taken as the sole indication of aggressiveness"* — wording that came from a
search-engine summary. A paraphrase of a paraphrase had silently become direct evidence.

Nothing in our tooling could see it. The schema validator checks *fields*, not *honesty*; the card
passed validation before and after. Every check the author thought to run, passed.

The worst detail: it happened on the one card built to demonstrate the rule against citing unread
sources — a rule the same AI had written into our template hours earlier. **Writing a rule down
does not make you follow it.**

## 2. Being the author is a disqualification

The fresh-chat Reviewer caught it, and caught it because it had no memory of writing the card and
therefore no reason to trust it. Instead of *reading* the quotes, it **grepped every quoted phrase
against the saved copies of the pages they were attributed to**. Three quotations appeared in none
of them.

That one pass went on to find the same class of defect three more times: a publication's verdict
reported backwards, a sentence attributed to RTINGS the page never contained, and a
"robots.txt refused us" story built on a `grep` that had matched the wrong block of the file.

The "fresh chat" rule looked like bureaucracy when we started. It was the single highest-value
thing in the whole process.

## 3. A check that was never run is worse than no check

BUG-006's own *proof of fix* line claimed a `grep` returned 0 matches. When someone finally ran it,
it returned 2 — the retracted claim was still live in two other files. **A written-but-unrun proof
reads exactly like a passed one.** This is why "paste the actual output, don't summarize" became
the prompt we used more than any other.

## 4. "Zero console errors" is only true somewhere

BUG-003: we certified "0 console errors" and meant it — but had only ever loaded the dashboard. The
card pages were logging a 404 the whole time. A pass/fail claim is worthless without the scope it
was measured on.

## 5. Define "done" as a number you can check by hand

The checks that actually caught things were the concrete ones: *"cheapest row first — verified by
hand, 76.49 before 107.99"*; *"a deliberately malformed card produces readable on-screen errors
naming the field, while a valid card still loads"*; *"the only host the live page contacts is
`3rlandjr7.github.io`"*. Vague criteria ("works well", "looks right") never caught anything.

## 6. Ask the AI for options, then overrule it

`docs/decisions/0003` records a case where our own research overturned Claude's recommendation
before a line of code existed. Prompting for *"2–3 ways with pros and cons, then a recommendation"*
rather than *"the best way"* is what made that visible. Nine decision records exist because we kept
asking for the rejected option, not just the chosen one.

## 7. A prompt does not override a decision you already recorded

Avery's build brief asked for Next.js, TypeScript and Tailwind, a hosted database, deployment on
Vercel, and prices from a Google Shopping API. Every one of those contradicts a decision already
written down: `0001` (plain HTML/CSS/JS, no build step, no server) and `0003` (Google Shopping
scrapers rejected; big-box prices linked, never republished).

There were two easy wrong answers — build it because the prompt said so, or quietly ignore it. We
did neither. The brief's own instruction — *"if a requirement here conflicts with another, flag it
rather than silently picking one"* — was followed literally: the **design half was built**, and the
**platform half was parked with a written table naming each item and the decision it conflicts
with**, waiting on a new decision record and a conversation with the lead.

That table in `docs/AVERY-WEB-DESIGN.md` is the single most useful artifact for defending the
project, because it shows a disagreement being handled in the open instead of resolved by whoever
typed last.

## 8. A six-person team needs file ownership more than it needs talent

One file per purchase card, one owner each; component styles scoped under their own id; nobody but
the lead touches `index.html` or `styles.css`. That rule is why two people were never editing
the same file, and why a non-coder's contribution could never break someone else's. We also
changed the plan when it stopped fitting — the original
"one UI component per teammate" split was dropped at the kickoff and replaced with "Avery plans,
Camila implements" (`docs/decisions/0007`), written up as a record rather than quietly abandoned.

## 9. Cut scope out loud

Three teammates' cards never arrived. The choice was to let the deadline absorb it silently or to
cut it on the record. We cut it on the record, in `docs/PLAN.md`, with the date and who decided.
The project is smaller and honest about why, and that is a better artifact than twelve cards of
unknown provenance.

## 10. What we would do differently

- **Verify quotations mechanically from day one**, not after the first fabrication. It is a `grep`.
- **Save every source page at the moment it is read.** We could only check the quotes because
  someone had saved the pages; that was luck, not design.
- **Make the validator know what the rules know.** `app/schema.js` still counts a source toward the
  "most-credible" requirement even when its own name says `NOT READ`. A social rule the tooling
  cannot see will eventually be broken.
- **Hold the four-role loop even when tired.** The two features that skipped it are precisely the
  two we are least able to defend.

---

## Closing

The assignment's real subject is not the app — it is whether we can **explain and defend** work an
AI largely typed. The artifacts that make that possible are not the code: they are `DEVBOOK.md`
(what we built and why, including what we did *not* confirm), `BUGLOG.md` (eleven failures with
root causes and proofs), `docs/decisions/` (nine choices with their rejected alternatives), and the
prompt files in Part 1 that show exactly what the AI was told.

The AI was fast and frequently wrong in ways that looked right. The process — four roles, a fresh
chat for the two that judge, a definition of done written before the code, and a demand for real
output instead of claims — is what turned that into something we can stand behind.
