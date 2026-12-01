#!/usr/bin/env python3
"""Measure the things we keep claiming about cards, so a reviewer can re-derive them.

Read-only. Standard library only, like tools/fetch_prices.py.

Why this exists: DEVBOOK entries quote numbers like "274 words of prose notes" and "22% of words
are bold", and until now nobody could reproduce them. Worse, one of those numbers was wrong in a
commit message. If a number is worth putting in the record it is worth being able to re-run.

The check that matters most is HIDDEN SPECS. `app/card.js` renders `specs` in exactly one place -
the differences table - and only for keys whose values DIFFER between finalists:

    const differing = keys.filter(k => new Set(fs.map(f => val(f, k))).size > 1);

So a fact moved out of `notes` into `specs` where every finalist agrees is still in the JSON and
still passes validateCard, but is INVISIBLE to the reader. That is a silent honesty regression and
it is the normal case for shared attributes. This script lists those keys and says whether the
fact survives anywhere else in the card's text.

    python3 tools/card_stats.py            # all cards
    python3 tools/card_stats.py safety-razon  # one card
"""

import json
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
CARDS = ROOT / "data" / "cards"


def strings(x, out=None):
    """Every string value anywhere in the card, so counts cover notes, caveats, specs alike."""
    if out is None:
        out = []
    if isinstance(x, dict):
        for v in x.values():
            strings(v, out)
    elif isinstance(x, list):
        for v in x:
            strings(v, out)
    elif isinstance(x, str):
        out.append(x)
    return out


def card_stats(path):
    card = json.loads(path.read_text(encoding="utf-8"))
    blob = " ".join(strings(card))
    words = len(blob.split())
    bold = sum(len(s.split()) for s in re.findall(r"\*\*(.+?)\*\*", blob))

    finalists = card.get("finalists", [])
    note_words = sum(len(" ".join(f.get("notes") or []).split()) for f in finalists)
    note_counts = [len(f.get("notes") or []) for f in finalists]
    longest_note = max(
        (len(n.split()) for f in finalists for n in (f.get("notes") or [])), default=0
    )

    # spec visibility, mirroring app/card.js
    keys = []
    for f in finalists:
        keys += [k for k in (f.get("specs") or {}) if k not in keys]
    hidden, shown = [], 0
    for k in keys:
        vals = [(f.get("specs") or {}).get(k, "Not published") for f in finalists]
        if len(set(vals)) > 1:
            shown += 1
        else:
            # does the fact survive anywhere the reader can see? crude but honest: look for the
            # value's distinctive words elsewhere in the card's prose.
            val = str(vals[0])
            elsewhere = any(
                w.lower() in blob.lower()
                for w in re.findall(r"[A-Za-z]{5,}", val)[:3]
            ) if val != "Not published" else True
            hidden.append((k, val, elsewhere))

    srcs = card.get("sources", [])
    name_lens = [len(s.get("name", "")) for s in srcs]

    return {
        "slug": card.get("slug", path.stem),
        "words": words,
        "bold_pct": round(bold * 100 / words) if words else 0,
        "note_words": note_words,
        "notes_per_finalist": note_counts,
        "longest_note_words": longest_note,
        "spec_keys": len(keys),
        "spec_shown": shown,
        "spec_hidden": hidden,
        "sources": len(srcs),
        "max_name": max(name_lens, default=0),
        "over60": sum(1 for n in name_lens if n > 60),
    }


def main(argv):
    only = argv[0] if argv else None
    paths = sorted(
        p for p in CARDS.glob("*.json")
        if p.name != "index.json" and not p.name.startswith("_")
        and (only is None or p.stem == only)
    )
    if not paths:
        print(f"no card matched {only!r}")
        return 1

    print(f"{'card':24} {'words':>6} {'bold':>5} {'notes':>6} {'longest':>8} "
          f"{'specs':>11} {'srcs':>5} {'maxname':>8}")
    tw = tb = 0
    problems = []
    for p in paths:
        s = card_stats(p)
        tw += s["words"]
        tb += s["words"] * s["bold_pct"] / 100
        notes = "/".join(str(n) for n in s["notes_per_finalist"])
        print(f"{s['slug']:24} {s['words']:>6} {str(s['bold_pct'])+'%':>5} "
              f"{s['note_words']:>4}w {notes:<6} {str(s['longest_note_words'])+'w':>7} "
              f"{str(s['spec_shown'])+'/'+str(s['spec_keys']):>11} {s['sources']:>5} "
              f"{s['max_name']:>8}")
        for k, val, elsewhere in s["spec_hidden"]:
            problems.append(
                f"  {s['slug']}: spec '{k}' is the same for every finalist, so the differences "
                f"table HIDES it"
                + ("" if elsewhere else "  <-- AND THE FACT APPEARS NOWHERE ELSE ON THE CARD")
            )
        if s["over60"]:
            problems.append(f"  {s['slug']}: {s['over60']} source name(s) over 60 chars "
                            f"(longest {s['max_name']})")

    print(f"\n{'ALL':24} {tw:>6} {round(tb*100/tw) if tw else 0:>4}%")
    if problems:
        print("\nworth a look:")
        for line in problems:
            print(line)
    else:
        print("\nno hidden specs, no over-long source names.")
    return 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
