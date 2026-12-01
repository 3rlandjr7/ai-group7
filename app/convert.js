// Turns the Markdown that `prompts/product-research.md` asks Claude for into a card object.
//
// Why this exists: teammates author Markdown, never JSON (decision 0004, and app/schema.js's own
// header: "converted from a teammate's Markdown"). Until now a human did that conversion by hand.
// This is the other half of F12 — paste Claude's answer back and get a card.
//
// Two rules shape every decision in here:
//
//   * NEVER invent a value. A card that quietly fills in a missing field is worse than one that
//     refuses, because the reader cannot tell which parts a human stood behind. Anything missing
//     becomes a readable problem, not a default.
//   * `stage`, `owner` and `prices` are NOT parsed. The template does not ask for them: stage and
//     owner belong to whoever saves the card, and `prices` is always [] because the fetcher writes
//     it and never a human (the template's own mapping table says so).
//
// The output is deliberately NOT validated here. Callers run `validateCard` on it, so there is one
// place that decides what a legal card is, and this file only decides what the Markdown said.

/** Headings the template promises, lowercased. `choose x if` is matched loosely: Claude tends to
 *  write "Choose X if…", "Choose x if", or the literal product name in place of X. */
const HEADINGS = [
  ['title', /^title$/],
  ['researched_on', /^researched\s*on$/],
  ['inputs', /^inputs$/],
  ['sources', /^sources$/],
  ['finalists', /^finalists$/],
  ['choose_if', /^choose\b.*\bif\b/],
  ['caveats', /^what i (could not|couldn'?t) check$/],
];

/** Splits on `## ` headings. Returns { key: linesArray }, keeping unknown sections out of the way
 *  rather than guessing at them. */
function splitSections(md) {
  const out = {}, unknown = [];
  let current = null;
  for (const raw of md.split(/\r?\n/)) {
    // Only `#`/`##` start a section. `###` and deeper stay in the body on purpose: the template
    // tells Claude to head each finalist with one, and treating those as sections swallowed every
    // finalist (found by running a real pasted answer through this).
    const h = raw.match(/^\s{0,3}#{1,2}\s+(.+?)\s*$/);
    if (h) {
      // Strip any parenthetical the template shows as guidance, e.g. "Title (one line: …)", and
      // any emphasis around the heading text: Claude writes "## **Title**" often enough that not
      // matching it threw the whole section away and reported "No title" on a perfectly good answer.
      const name = h[1].replace(/\s*\(.*$/, '').replace(/[*_`]/g, '').trim().toLowerCase();
      const hit = HEADINGS.find(([, re]) => re.test(name));
      current = hit ? hit[0] : null;
      if (!hit) unknown.push(h[1].trim());
      if (current && !out[current]) out[current] = [];
      continue;
    }
    if (current) out[current].push(raw);
  }
  return { sections: out, unknown };
}

const text = lines => (lines || []).join('\n').trim();
const bullets = lines => (lines || [])
  .map(l => l.replace(/^\s*(?:[-*•]|\d+[.)])\s+/, '').trim())
  .filter(Boolean);

/** Markdown table rows, minus the header and the `|---|` separator. */
function tableRows(lines) {
  const rows = [];
  for (const l of lines || []) {
    const t = l.trim();
    if (!t.startsWith('|')) continue;
    const cells = t.replace(/^\||\|$/g, '').split('|').map(c => c.trim());
    if (cells.every(c => /^:?-{2,}:?$/.test(c))) continue;      // separator
    if (/^source$/i.test(cells[0] || '')) continue;             // header
    rows.push(cells);
  }
  return rows;
}

const firstUrl = s => (String(s || '').match(/https?:\/\/[^\s)<>\]]+/) || [])[0];
/** `[label](url)` → label, so a linked source name does not carry Markdown into the page. */
const unlink = s => String(s || '').replace(/\[([^\]]+)\]\((?:[^)]+)\)/g, '$1').trim();

const TIERS = ['most-credible', 'fair', 'low'];

/** Sources table → sources[]. The Read? and affiliate columns are v2 additions; the template's
 *  mapping table says both must stay VISIBLE to the reader, so they are folded into `name`
 *  rather than dropped into a field nothing renders. */
function parseSources(lines, problems) {
  const out = [];
  for (const cells of tableRows(lines)) {
    if (cells.length < 2) continue;
    const [nameCell, kind = '', tierCell = '', dated = '', ...rest] = cells;
    const name = unlink(nameCell);
    if (!name) continue;
    const tier = tierCell.toLowerCase().replace(/\s+/g, '-');
    if (!TIERS.includes(tier)) {
      problems.push(`Source "${name}": tier is "${tierCell || 'blank'}". It has to be one of ${TIERS.join(', ')}.`);
    }
    // Read? may be its own column, or missing on older output.
    const readCell = rest.length > 1 ? rest[0] : '';
    const notRead = /not\s*read/i.test(readCell) || /not\s*read/i.test(kind);
    const affiliate = /affiliate/i.test(kind);
    // These were folded into `name` because nothing rendered them. The card now shows them on
    // the source's second line (app/card.js sourceFlags), so they go in their own fields - one
    // card had a 163-character link because the annotations lived in the link text.
    const row = {
      name,
      tier: TIERS.includes(tier) ? tier : tierCell.trim(),
      dated: dated.trim() || 'not stated',
      url: firstUrl(cells.join(' ')) || '',
      read: !notRead,
    };
    if (affiliate) row.affiliate = true;
    // schema.js refuses `read: false` with no reason, so carry whatever the table said.
    if (notRead) row.note = (readCell.replace(/not\s*read/i, '').replace(/^[\s,:-]+/, '').trim())
      || 'no reason given';
    out.push(row);
  }
  if (!out.length) problems.push('No sources found. The Sources section should be the table from Step 1.');
  return out;
}

/** Finalists. Accepts `### Name` blocks or `- **Name** — why` bullets, because Claude writes both.
 *  Store links are any URLs under the finalist; the host is read from the URL so a card never
 *  carries a hostname that disagrees with its own link. */
function parseFinalists(lines, problems) {
  const out = [];
  let cur = null;
  const push = () => { if (cur) out.push(cur); cur = null; };
  for (const raw of lines || []) {
    const sub = raw.match(/^\s{0,3}#{3,4}\s+(.+?)\s*$/);
    const bold = raw.match(/^\s*(?:[-*•]|\d+[.)])\s*\*\*(.+?)\*\*\s*[—–:-]?\s*(.*)$/);
    if (sub || bold) {
      push();
      const name = unlink(sub ? sub[1] : bold[1]).replace(/\*\*/g, '').trim();
      cur = { name, why: bold && bold[2] ? unlink(bold[2]).trim() : '', stores: [] };
      continue;
    }
    if (!cur) continue;
    const url = firstUrl(raw);
    if (url) {
      let host = '';
      try { host = new URL(url).hostname.replace(/^www\./, ''); } catch { /* keep blank */ }
      if (!cur.stores.some(s => s.url === url)) cur.stores.push({ host, url });
      continue;
    }
    const line = raw.trim();
    // First prose line after the name is the "one line on what put it on the shortlist".
    if (line && !cur.why) cur.why = unlink(line.replace(/^\s*(?:[-*•])\s+/, ''));
  }
  push();
  for (const f of out) {
    if (!f.why) problems.push(`Finalist "${f.name}" has no "why" line — one line on what put it on the shortlist.`);
    if (!f.stores.length) problems.push(`Finalist "${f.name}" has no store link. Step 3 asks for where to buy it.`);
  }
  if (out.length < 2 || out.length > 3) {
    problems.push(`Found ${out.length} finalist(s). Step 2 asks for 2 or 3 — not 1, not 4.`);
  }
  return out;
}

/** "Choose X if…" lines → { condition, pick }. Handles the two shapes the template produces:
 *  "Get <pick> if <condition>" and "<condition> → <pick>". A default line becomes default_pick. */
function parseChoose(lines, finalistNames, problems) {
  const branches = [];
  let fallback = null;
  for (const line of bullets(lines)) {
    const plain = unlink(line).replace(/\*\*/g, '').trim();
    const dflt = plain.match(/^(?:if you (?:don'?t|do not) know(?:\s+which)?|not sure)[,:]?\s*(?:get|buy|choose)\s+(.+?)\.?$/i);
    if (dflt) { fallback = dflt[1].trim(); continue; }
    let m = plain.match(/^(?:get|buy|choose)\s+(.+?)\s+if\s+(.+?)\.?$/i);
    if (m) { branches.push({ condition: m[2].trim(), pick: m[1].trim() }); continue; }
    m = plain.match(/^(?:if\s+)?(.+?)\s*(?:→|->|:)\s*(.+?)\.?$/);
    if (m) { branches.push({ condition: m[1].replace(/^if\s+/i, '').trim(), pick: m[2].trim() }); continue; }
    if (plain) problems.push(`Could not read this "choose X if" line: "${plain}". Expected "Get <product> if <something true about you>".`);
  }
  // A pick must name a finalist exactly or app/schema.js rejects the whole card. Matching
  // case-insensitively here turns a capitalisation slip into a working card instead of an error,
  // but anything beyond that is the researcher's to fix, not ours to guess.
  const fix = v => finalistNames.find(n => n.toLowerCase() === String(v || '').toLowerCase()) || v;
  branches.forEach(b => { b.pick = fix(b.pick); });
  const resolved = fallback ? fix(fallback) : null;
  // A pick that still does not match is a typo the researcher has to settle, not one to guess at.
  // Saying which names ARE available turns schema.js's blunt rejection into something actionable —
  // this is the "friendly try again" the feature lives or dies on.
  if (finalistNames.length) {
    for (const v of [...branches.map(b => b.pick), resolved].filter(Boolean)) {
      if (!finalistNames.includes(v)) {
        problems.push(`"${v}" is not one of the finalists, so the card would be rejected. The finalists are: ${finalistNames.join(', ')}. Fix the name so it matches exactly.`);
      }
    }
  }
  return { branches, fallback: resolved };
}

/**
 * Convert the template's Markdown into a card.
 * Returns { card, problems } — `problems` are reader-facing sentences, never stack traces.
 * The caller decides what to do with a card that has problems; nothing here throws.
 */
export function markdownToCard(md, { slug = '', stage = 'researching', owner = '' } = {}) {
  const problems = [];
  if (!String(md || '').trim()) return { card: null, problems: ['Nothing was pasted.'] };

  const { sections, unknown } = splitSections(md);
  const found = Object.keys(sections);
  if (!found.length) {
    return {
      card: null,
      problems: ['None of the expected headings were found. Paste the whole answer, including the "## Title" line.'
        + (unknown.length ? ` Found instead: ${unknown.slice(0, 4).join(', ')}.` : '')],
    };
  }

  const finalists = parseFinalists(sections.finalists, problems);
  const { branches, fallback } = parseChoose(sections.choose_if, finalists.map(f => f.name), problems);

  const card = {
    slug: slug || (text(sections.title).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 40)),
    title: unlink(text(sections.title).split('\n')[0]) || '',
    stage,
    researched_on: (text(sections.researched_on).match(/\d{4}-\d{2}-\d{2}/) || [''])[0],
    owner,
    inputs: text(sections.inputs) || undefined,
    sources: parseSources(sections.sources, problems),
    finalists,
    choose_if: branches,
    caveats: bullets(sections.caveats),
    prices: [],                      // the fetcher writes this, never a human
  };
  if (fallback) card.default_pick = fallback;

  if (!card.title) problems.push('No title. The "## Title" section should hold one line saying what this card is about.');
  if (!card.researched_on) problems.push('No research date. "## Researched on" should hold a date like 2026-12-01.');
  // schema.js needs one or the other; saying so here is friendlier than a validator message.
  if (!branches.length && !fallback) {
    problems.push('No "choose X if" lines and no default. Step 4 asks for one line per finalist, or "if you don\'t know which, get X".');
  }
  for (const k of Object.keys(card)) if (card[k] === undefined) delete card[k];
  return { card, problems };
}
