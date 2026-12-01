# 0008 — Card sections are ordered by what the reader needs, not by how the research was done

- **Date:** 2026-12-01
- **Status:** Accepted
- **Supersedes:** the section order in `docs/AVERY-WEB-DESIGN.md` §3 A–H (that document stands for
  everything else: brand, voice, accessibility, the card concept itself)
- **Decided by:** Rene (lead)

## Context

The card page implemented Avery's §3 spec faithfully, in order:

> A Header → B Requirements → **C Sources** → D Finalists → E What makes them different →
> F Today's price → G Shareable summary → H Notes

That spec has no section for **"Pick X if…"**. Those lines come from decision
[0005](0005-research-stores-judgment-not-verdicts.md), which introduced reader-fact discriminators
*after* §3 was written. With nowhere designed for them, they were appended as four unlabelled
bullets at the foot of section E.

Measured on the live site:

| | desktop (4,689px) | phone (8,630px) |
|---|---|---|
| Sources start | 11% | 8% |
| Finalists start | 24% | 21% |
| **First "Pick X if…"** | **59%** | **62%** |
| Today's price | 64% | 67% |

So a shopper on a phone scrolled roughly **5,300 px past a thin-evidence warning and five
citations** before the page told them what to buy — and when it did, it was under a heading about
something else. Sources, the comparison table and Notes took 45% of the page between them.

## Options considered

| Option | Verdict | Why |
|---|---|---|
| Leave it; the bullets are findable | **Rejected** | The page's single most important content had no heading and sat below the fold twice over. "Findable" is not the bar for the one thing the reader came for |
| Give the picks their own section, leave Avery's order otherwise | Considered, close call | Fixes the real defect — the missing section — without overriding a teammate. Would have put the answer at ~35% |
| **Give the picks their own section AND reorder by reader need** | **Accepted** | Rene's call: optimise for the shopper, not for the order the research happened in |
| Put the picks above "What I need" | Rejected | The requirements are two lines and frame what follows; dropping a verdict-shaped list before any context reads like an ad |

## Decision

> A Header → B Requirements → **C "Which one is for you?"** → D Finalists → **E Today's price** →
> F What makes them different → **G Sources** → H Notes → I Share

Three changes:

1. **"Which one is for you?" is its own section**, third. It holds the `choose_if` branches and
   `default_pick`.
2. **Price moves above the comparison table.** A shopper wants the number before the spec grid.
3. **Sources move below the fold**, after the comparison.

Result, measured after the change: the first "Pick X if…" moved from **59% → 12%** on desktop and
**62% → 8%** on phone. It is now one scroll from the title.

## What this does NOT change

- **It is still not a verdict** (0005). Every line is *"if this is true about you"* — answerable
  without knowing anything about the products — and `default_pick` remains the honest fallback for
  when the finalists do not differ in a way a reader can answer. No score, no ranking, no weights.
- **Sources are still on every card, in full**, with tier and date. They moved; they were not cut.
  The new section says in plain text: *"Based on what is true about you, not on a score. The
  evidence is further down."*

## The cost, stated plainly

Avery put Sources third on purpose — it is "the research trail", and the hero copy promises
*"Every pick shows its sources."* Demoting it to seventh serves the shopper and **weakens that
signal**: a reader who never scrolls past the comparison table now sees the picks without seeing
what backs them.

Rene accepted that trade deliberately. If it turns out to be wrong, the cheap correction is to move
Sources back to third and keep the new section where it is — that alone recovers most of the
benefit, and is a one-line change in `app/card.js`.
