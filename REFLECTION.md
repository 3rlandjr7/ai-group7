# Reflection — where the AI was wrong, and how the process caught it

*Required hand-in (`GUIDE.md`): one place where the AI was wrong, and how your process caught it.*

---

## The short version

The AI **put quotation marks around a sentence that no source had written**, on the one card built
to demonstrate the rule against citing sources nobody read — a rule the same AI had written into
the research template earlier the same day.

It was caught by a reviewer in a **fresh chat**, who did the one thing the author had not: grepped
every quoted phrase against the saved copies of the pages they were attributed to.

---

## What happened

`data/cards/safety-razor.json` was the first card produced by the shared research template
(`prompts/product-research.md`). It quoted Sharpologist as warning that blade gap

> *"should not be taken as the sole indication of aggressiveness"*

That sentence does not exist. The page says:

> *"Do not rely on a single specification (like blade gap) as the only way to determine a razor's
> aggressiveness."*

The quoted wording came from a **search-engine result summary**. The search engine had paraphrased
the page; the paraphrase was copied into the card inside quotation marks, which turned a summary of
a summary into what looks like direct evidence.

Two more claims on the same card had the same origin: a quotation — *"too aggressive for my skin"* —
that appears on **none** of the twelve pages that were fetched, and a `blade_gap: "0.68 mm"` figure
that appears on none of them either.

The sharpest part: the card had **itself labelled that source `NOT READ`**, and template v2 —
written in the same branch, hours earlier — says plainly that a not-read source *"may still be
listed — but you may NOT quote it."* The rule was written and broken on the same day, in the
artefact meant to prove the rule worked.

## How the process caught it

`AGENTS.md` requires four separate passes, and specifies a **fresh chat** for the Tester and the
Reviewer, *"so whoever wrote the code defends it; someone new looks for problems."* That is the
control that worked.

The reviewer had no memory of writing the card and therefore no reason to trust it. Instead of
reading it, they **ran a check the author never thought to run**: they took the twelve source pages
that had been saved during research and grepped each quoted phrase against them. Three quotations
did not appear in any page. Normalising smart quotes and trying looser substrings did not find them
either.

Nothing else would have caught it. `app/schema.js` validates *fields*, not honesty — the card
passed validation before and after. The author had run every check they could think of, and all of
them passed, because the defect was invisible to all of them.

## What changed as a result

- The three claims were removed. The page had in fact been fetched, so it is now **read** and
  quoted **verbatim** (`BUGLOG.md` BUG-005).
- The same reviewer pass found the same class of defect three more times — a publication's verdict
  reported backwards, a sentence attributed to RTINGS that the page never contained, and a
  "robots.txt refused us" story built on a `grep` that had matched the wrong block of the file
  (BUG-002 … BUG-009).
- `prompts/product-research.md` went to **v2**: Step 1's source table gained a **Read?** column and
  the rule that a not-read source *may not be quoted and no verdict may be taken from it*.

## What we would actually take from this

**The failure was not "the AI hallucinated."** Every individual step was reasonable: search, read
the summaries, write the card, check the schema. The defect was introduced at the join between two
reasonable steps — where a paraphrase silently became a quotation.

Three things follow, and only the second is about AI at all:

1. **A quotation is a factual claim about a specific string existing in a specific place**, and it
   is cheap to verify mechanically. Nobody verified them until someone thought to.
2. **Being the author is a disqualification.** The author had already written the rule that forbade
   this and still could not see the violation, because they remembered *meaning* to follow it. The
   fresh chat was not bureaucracy; it was the only thing that worked.
3. **A check that was never run is worse than no check.** BUG-006's own "proof of fix" line claimed
   a `grep` returned 0. When someone finally ran it, it returned 2 — the retracted claim was still
   live in two other files. A written-but-unrun proof reads exactly like a passed one.

The most uncomfortable detail is in the timing. The rule against citing unread sources was written
first, by the same AI, with a clear explanation of why it mattered — and then broken within hours.
Writing a rule down does not make you follow it. Someone checking does.
