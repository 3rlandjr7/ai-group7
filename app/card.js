// The purchase card page: one product you are shopping for, opened from the dashboard.
//
// This is Avery's design (docs/AVERY-WEB-DESIGN.md §3) built on the card data we already have.
// It covers PLAN F3–F6 in one place: header, sources, finalists, "what makes them different"
// (F4), today's prices (F5) and the copy-and-send message (F6). One module rather than four
// files because, under decision 0007, one person builds them and they share every helper.
//
// Two voices (Avery §7.4): this page is research content, so the words are plain. No jokes and
// no Scout here; the friendly lines only appear as supporting text under required wording.
// No verdicts either (decision 0005): "Lowest" is a fact about prices, and the only "pick" shown
// is the card's own choose_if / default_pick lines.

import { STAGE_LABELS, escapeHtml, rich, plain } from './dashboard.js';
import { icon } from './icons.js';
import { MESSAGES } from './messages.js';

const TIER_LABELS = { 'most-credible': 'Most credible', 'fair': 'Fair', 'low': 'Low (anecdotal)' };

const money = (n, cur = 'USD') => {
  try { return new Intl.NumberFormat('en-US', { style: 'currency', currency: cur }).format(n); }
  catch { return `$${Number(n).toFixed(2)}`; } // an unknown currency code must not blank the row
};

// Every price shows when it was checked (Avery §3F, BRIEF §4). Local time, because the reader
// wants "how long ago did someone look", not UTC.
const when = iso => {
  const d = new Date(iso);
  return isNaN(d) ? 'time not recorded' : d.toLocaleString('en-US', { dateStyle: 'medium', timeStyle: 'short' });
};

const hostOf = url => { try { return new URL(url).hostname.replace(/^www\./, ''); } catch { return ''; } };

// One icon per section heading (final-changes: graphics). Words carry the meaning; the icon is
// decoration, which is why icons.js marks it aria-hidden.
const SECTION_ICONS = { needs: 'target', which: 'check', sources: 'search', finalists: 'list', diff: 'scales', prices: 'tag', share: 'chat', notes: 'note' };

function section(id, title, body) {
  return `<section class="card-section" aria-labelledby="cs-${id}"><h3 id="cs-${id}"><span class="icon-badge">${icon(SECTION_ICONS[id])}</span>${title}</h3>${body}</section>`;
}

/* A — header */
function header(card, prices) {
  const checked = prices?.updated_at ? ` · prices checked ${escapeHtml(when(prices.updated_at))}` : '';
  return `
    <a class="back-link" href="#">← All purchases</a>
    <span class="stage-chip">${escapeHtml(STAGE_LABELS[card.stage] || card.stage)}</span>
    <h2 id="card-title">${escapeHtml(card.title)}</h2>
    <p class="card-meta">Researched ${escapeHtml(card.researched_on)}${card.owner ? ` by ${escapeHtml(card.owner)}` : ''}${checked}</p>`;
}

/* B — requirements. Only some cards record them; a card without any simply skips the section
   rather than showing invented content. */
function requirements(card) {
  if (!Array.isArray(card.requirements) || !card.requirements.length) return '';
  return section('needs', 'What I need', `<ul class="chip-list">${card.requirements.map(r => `<li>${rich(r)}</li>`).join('')}</ul>`);
}

/* C — sources. Numbered so other sections can point at them; tier label is text, not colour. */
/** The second line of a source: whether anyone read it, whether it discloses affiliate links, and
 *  any scope warning. These used to be written into `name`, which made the link text 163 characters
 *  on one card. Moving them out is only safe if they are still SHOWN - they are the honesty record,
 *  and `docs/DESIGN-BRIEF.md` §5 says these states need styling, not hiding. */
function sourceFlags(s) {
  const bits = [];
  if (s.read === false) bits.push('<span class="src-flag src-unread">not read</span>');
  else if (s.read_on) bits.push(`<span class="muted">read ${escapeHtml(s.read_on)}</span>`);
  if (s.affiliate) {
    // Say WHOSE links these are. The bare word "affiliate" on our own page reads as a disclosure
    // about us, and the hero four sections up promises "No ads, no affiliate links" - so the page
    // appeared to contradict itself. The flag describes the SOURCE, never Shortlist.
    const why = typeof s.affiliate === 'string' ? ` on ${s.affiliate}` : '';
    bits.push(`<span class="src-flag src-affiliate">this source earns commission${escapeHtml(why)}</span>`);
  }
  if (s.note) bits.push(`<span class="muted">${escapeHtml(s.note)}</span>`);
  return bits.length ? `<p class="src-flags">${bits.join(' ')}</p>` : '';
}

function sources(card) {
  const warn = card.no_credible_testing
    ? `<p class="honest-note"><strong>Thin evidence:</strong> ${rich(card.no_credible_testing, (card.sources || []).length)}</p>` : '';
  const rows = card.sources.map((s, i) => `
    <li id="src-${i + 1}">
      <span class="src-num">${i + 1}</span>
      <div>
        ${s.url ? `<a href="${escapeHtml(s.url)}" rel="noopener" target="_blank">${escapeHtml(s.name)}</a>` : escapeHtml(s.name)}
        <span class="tier-chip tier-${escapeHtml(s.tier)}">${escapeHtml(TIER_LABELS[s.tier] || s.tier)}</span>
        <span class="muted">· ${escapeHtml(s.dated)}</span>
        ${sourceFlags(s)}
      </div>
    </li>`).join('');
  return section('sources', 'Sources', `${warn}<ol class="source-list">${rows}</ol>`);
}

/* D — finalists */
function finalists(card) {
  const nSrc = (card.sources || []).length;
  const items = card.finalists.map(f => `
    <li class="finalist">
      <h4>${escapeHtml(f.name)}</h4>
      <p class="why">${rich(f.why, nSrc)}</p>
      ${Array.isArray(f.notes) && f.notes.length ? `<ul class="finalist-notes">${f.notes.map(n => `<li>${rich(n, nSrc)}</li>`).join('')}</ul>` : ''}
      <p class="store-links">${(f.stores || []).map(s => `<a href="${escapeHtml(s.url)}" rel="noopener" target="_blank">See at ${escapeHtml(s.host || hostOf(s.url))} →</a>`).join(' ')}</p>
    </li>`).join('');
  return section('finalists', `The finalists (${card.finalists.length})`, `<ul class="finalist-grid">${items}</ul>`);
}

/* E — what makes them different (F4). Only spec rows whose values differ; a spec one finalist
   lacks reads "Not published", never blank (BRIEF §4). */
function differences(card) {
  const fs = card.finalists;
  let table = '';
  if (fs.length < 2) {
    table = `<p class="empty-note"><strong>${MESSAGES.titles.notEnoughToCompare}.</strong> ${MESSAGES.empty.notEnoughToCompare}</p>`;
  } else if (fs.some(f => f.specs)) {
    const keys = [...new Set(fs.flatMap(f => Object.keys(f.specs || {})))];
    const val = (f, k) => (f.specs && f.specs[k] != null ? String(f.specs[k]) : 'Not published');
    const differing = keys.filter(k => new Set(fs.map(f => val(f, k))).size > 1);
    const label = k => k.replace(/_/g, ' ').replace(/^./, c => c.toUpperCase());
    table = differing.length ? `
      <div class="table-wrap"><table class="diff-table">
        <thead><tr><th scope="col">What differs</th>${fs.map(f => `<th scope="col">${escapeHtml(f.name)}</th>`).join('')}</tr></thead>
        <tbody>${differing.map(k => `<tr><th scope="row">${escapeHtml(label(k))}</th>${fs.map(f => `<td${val(f, k) === 'Not published' ? ' class="muted"' : ''}>${escapeHtml(val(f, k))}</td>`).join('')}</tr>`).join('')}</tbody>
      </table></div>` : '<p class="muted">The published specs are the same for every finalist.</p>';
  } else {
    // Only promise notes if there ARE notes. dinner-plates has neither specs nor notes, and this
    // line used to tell the reader the differences were "below" when nothing was.
    const anyNotes = fs.some(f => (f.notes || []).length);
    table = `<p class="empty-note">The sources for this card don't publish specs we can line up side by side${anyNotes ? ', so the differences below come from the research notes' : '. No one has added research notes for it either'}.</p>`;
  }
  return section('diff', 'What makes them different', `${table}
    <p class="muted small">A summary of the sources, not a ruling.</p>`);
}

/* C - which one is for YOU (decision 0005's reader-fact branches, promoted by 0008).
 *
 * This is the one thing a shopper came for, so it sits near the top. It used to be four unlabelled
 * bullets at the foot of "What makes them different", which put the page's answer 59% of the way
 * down a 4,689px desktop page and 62% down an 8,630px phone one - the reader scrolled past every
 * citation to reach it.
 *
 * Still not a verdict (0005): every line is "if THIS is true about you", answerable without
 * knowing anything about the products, and `default_pick` is the honest fallback for when the
 * finalists genuinely do not differ in a way a reader can answer. Returns '' rather than an empty
 * heading when a card has neither, so a card still being researched does not grow a blank section.
 * (All six cards today do have one, so that branch is untested against real data.) */
function whichOne(card) {
  const nSrc = (card.sources || []).length;
  const branches = (card.choose_if || []).map(b => `<li>Pick <strong>${escapeHtml(b.pick)}</strong> if ${rich(b.condition, nSrc)}.</li>`).join('');
  const fallback = card.default_pick ? `<li>Not sure? Get <strong>${escapeHtml(card.default_pick)}</strong>.</li>` : '';
  if (!branches && !fallback) return '';
  return section('which', 'Which one is for you?', `
    <ul class="choose-list">${branches}${fallback}</ul>
    <p class="muted small">Based on what is true about you, not on a score. The evidence is further down.</p>`);
}

/** Price rows split into priced (sorted cheapest first) and unpriced. Kept separate from the
 *  HTML so the share message (G) uses exactly the same numbers as the table (F). */
function priceRows(card, prices) {
  const rows = prices?.finalists?.rows || [];
  const priced = rows.filter(r => r.status === 'ok' && typeof r.price === 'number').sort((a, b) => a.price - b.price);
  // A finalist store with no usable row still gets its own line: a missing row reads as "worse
  // option", which is a lie (decision 0005). Link comes from the card, since a failed row may not
  // carry a URL.
  const unpriced = [];
  for (const f of card.finalists) {
    let hasRow = priced.some(p => p.finalist === f.name);
    for (const s of f.stores || []) {
      const host = s.host || hostOf(s.url);
      if (!priced.some(p => p.finalist === f.name && p.store === host)) { unpriced.push({ finalist: f.name, store: host, url: s.url }); hasRow = true; }
    }
    // A finalist with NO store at all used to emit no row and disappear from the table, which is
    // worse than the blank cell 0005 forbids: the reader never learns the product exists. Give it
    // a row that says plainly there is nowhere to buy it yet. `store: null` marks that case.
    if (!hasRow) unpriced.push({ finalist: f.name, store: null, url: null });
  }
  return { priced, unpriced };
}

/* F — today's price at each store (F5) */
function pricesSection(card, prices) {
  const { priced, unpriced } = priceRows(card, prices);
  const pricedHtml = priced.map((r, i) => {
    const stale = r.price_checked_at && r.checked_at && r.price_checked_at < r.checked_at;
    return `
    <tr>
      <td data-label="Product">${escapeHtml(r.finalist)}${i === 0 ? ' <span class="lowest-tag">Lowest</span>' : ''}</td>
      <td data-label="Store"><a href="${escapeHtml(r.url || '#')}" rel="noopener" target="_blank">${escapeHtml(r.store)}</a></td>
      <td data-label="Price" class="num">${r.from_price ? 'from ' : ''}${money(r.price, r.currency)}${r.was ? `<br><span class="muted small">store says was <s>${money(r.was, r.currency)}</s></span>` : ''}</td>
      <td data-label="Checked" class="muted small">${escapeHtml(when(r.price_checked_at || r.checked_at))}${stale ? `<br><span class="stale">${MESSAGES.drafts.stalePrice}</span>` : ''}</td>
    </tr>`;
  }).join('');
  const unpricedHtml = unpriced.map(u => `
    <tr class="unpriced">
      <td data-label="Product">${escapeHtml(u.finalist)}</td>
      <td data-label="Price" colspan="3">${u.store
        ? `price not shown — <a href="${escapeHtml(u.url)}" rel="noopener" target="_blank">see at ${escapeHtml(u.store)} →</a>`
        : 'price not shown — no store link for this one yet'}</td>
    </tr>`).join('');
  const notes = [];
  if (unpriced.length) notes.push(`<strong>${MESSAGES.titles.noPrice}:</strong> ${MESSAGES.empty.noPrice} We only show prices from stores that publish them openly; others are linked instead.`);
  if (priced.some(r => r.was)) notes.push(`<strong>${MESSAGES.titles.saleUnknown}:</strong> a "was" price is the store's own claim. We haven't verified the discount.`);
  if (!prices) notes.push(`No prices have been checked for this card yet.`);
  return section('prices', "Today's prices", `
    <div class="table-wrap"><table class="price-table">
      <thead><tr><th scope="col">Product</th><th scope="col">Store</th><th scope="col">Price</th><th scope="col">Checked</th></tr></thead>
      <tbody>${pricedHtml}${unpricedHtml}</tbody>
    </table></div>
    ${notes.map(n => `<p class="muted small">${n}</p>`).join('')}`);
}

/** Plain-text message (F6, BRIEF §6, Avery §3G). No markdown, numbered items, short dash lines.
 *  Built from card data with a template: the same input always gives the same text. */
export function shareText(card, prices) {
  const { priced } = priceRows(card, prices);
  // Avery's target is 600 characters. Product names are the long part, so each one is written
  // once and the "choose" lines refer back to it by number ("Get 2 if…").
  const num = name => card.finalists.findIndex(f => f.name === name) + 1;
  // Everything that reaches the clipboard goes through plain(): a ** or a [n] in a title or a
  // finalist name would otherwise land verbatim in someone's text message.
  const lines = [`Shortlist: ${plain(card.title)}`, ''];
  card.finalists.forEach((f, i) => {
    const best = priced.find(p => p.finalist === f.name);
    lines.push(`${i + 1}. ${plain(f.name)}`);
    const where = (f.stores || []).map(s => s.host || hostOf(s.url)).join(' / ');
    // Without the `where` guard this read "- price not shown, see " with nothing after it, so a
    // pasted message looked truncated (F6 requires it to read complete).
    lines.push(best ? `- ${best.from_price ? 'from ' : ''}${money(best.price, best.currency)} at ${best.store}` : (where ? `- price not shown, see ${where}` : `- price not shown, no store link yet`));
  });
  const picks = (card.choose_if || []).map(b => `Get ${num(b.pick) || b.pick} if ${plain(b.condition)}.`);
  if (card.default_pick) picks.push(`Not sure? Get ${num(card.default_pick) || card.default_pick}.`);
  if (picks.length) lines.push('', ...picks);
  lines.push('', prices?.updated_at ? `Prices checked ${when(prices.updated_at)}. Prices may change.` : 'Prices may change.');
  return lines.join('\n');
}

/** Splits text into pieces of at most `size` characters, breaking at a space or line break so
 *  no word is cut in half. Used to show a long message 600 characters at a time. */
function pieces(text, size) {
  const out = [];
  let rest = text;
  while (rest.length > size) {
    let cut = Math.max(rest.lastIndexOf(' ', size), rest.lastIndexOf('\n', size));
    if (cut <= 0) cut = size; // one enormous word: cut it rather than loop forever
    out.push(rest.slice(0, cut));
    rest = rest.slice(cut);
  }
  out.push(rest);
  return out;
}

/* G — the share box. Shows the first 600 characters (Avery's target); if the message is longer,
   a "…" button reveals the next 600 each click until it's all shown. Copy always copies the
   WHOLE message — BRIEF §6 says one complete message, never split. "Edit" swaps the preview for
   a text box so the reader can change it before copying (Avery §3G). */
function share(card, prices) {
  const text = shareText(card, prices);
  return section('share', 'Send it to a friend', `
    <p class="muted small">Plain text, ready to paste into a message.</p>
    <div class="share-preview" id="share-preview"></div>
    <label for="share-text" class="visually-hidden">Edit the message</label>
    <textarea id="share-text" rows="10" hidden>${escapeHtml(text)}</textarea>
    <div class="share-actions">
      <button type="button" class="button" id="share-copy">${MESSAGES.share.copy}</button>
      <button type="button" class="link-button" id="share-edit">Edit</button>
      <span id="share-count" class="muted small" aria-live="polite"></span>
      <span id="share-status" class="muted small" aria-live="polite"></span>
    </div>`);
}

/* H — notes: what is uncertain, and what was considered and dropped. */
function notes(card) {
  const nSrc = (card.sources || []).length;
  const caveats = Array.isArray(card.caveats) ? card.caveats : card.caveats ? [card.caveats] : [];
  const dropped = Array.isArray(card.ruled_out) ? card.ruled_out : [];
  if (!caveats.length && !dropped.length) return '';
  return section('notes', 'Notes', `
    ${caveats.length ? `<p class="muted small">Good to know</p><ul class="notes-list">${caveats.map(c => `<li>${rich(c, nSrc)}</li>`).join('')}</ul>` : ''}
    ${dropped.length ? `<p class="muted small">Dropped, and why</p><ul class="notes-list">${dropped.map(d => `<li><strong>${escapeHtml(d.name)}</strong>: ${rich(d.why, nSrc)}</li>`).join('')}</ul>` : ''}`);
}

/** Wires the copy button and live counter. Done here in JS because included HTML can't carry
 *  its own <script> (CLAUDE.md). */
/** Footnote markers scroll to their source instead of following the href.
 *
 *  The href is real so the link is keyboard-reachable and shows a target on hover, but this page
 *  is hash-routed (`#card/<slug>`), so letting the browser follow `#src-1` replaces the route and
 *  throws the reader back to the dashboard - which is exactly what happened the first time this
 *  was tested. preventDefault, scroll, and flash the row instead. */
function wireFootnotes(el) {
  el.addEventListener('click', e => {
    const a = e.target.closest('.fnote');
    if (!a) return;
    e.preventDefault();
    const row = el.querySelector(a.getAttribute('href').replace('#', '#'));
    if (!row) return;
    row.scrollIntoView({ behavior: 'smooth', block: 'center' });
    row.classList.add('src-flash');
    setTimeout(() => row.classList.remove('src-flash'), 1600);
  });
}

function wireShare(el) {
  const box = el.querySelector('#share-text');
  const btn = el.querySelector('#share-copy');
  const edit = el.querySelector('#share-edit');
  const preview = el.querySelector('#share-preview');
  const count = el.querySelector('#share-count');
  const status = el.querySelector('#share-status');
  if (!box || !btn) return;
  const limit = MESSAGES.share.limit;

  // Preview: show `shown` pieces of the text, plus a "…" button while any are left.
  let shown = 1;
  function drawPreview() {
    const parts = pieces(box.value, limit);
    preview.textContent = parts.slice(0, shown).join('');
    if (shown < parts.length) {
      const more = document.createElement('button');
      more.type = 'button';
      more.className = 'more-dots';
      more.textContent = '…';
      more.setAttribute('aria-label', `Show more of the message (part ${shown + 1} of ${parts.length})`);
      more.addEventListener('click', () => { shown++; drawPreview(); preview.querySelector('.more-dots')?.focus(); });
      preview.append(more);
    }
    count.textContent = `${box.value.length} characters${box.value.length > limit ? ` (over ${limit}; tap … to read the rest)` : ''}`;
  }
  box.addEventListener('input', () => { shown = 1; drawPreview(); });
  drawPreview();

  // Edit swaps the preview for the full text box; Done swaps back.
  edit.addEventListener('click', () => {
    const editing = box.hidden;
    box.hidden = !editing;
    preview.hidden = editing;
    edit.textContent = editing ? 'Done' : 'Edit';
    if (editing) box.focus(); else drawPreview();
  });

  btn.addEventListener('click', async () => {
    try { await navigator.clipboard.writeText(box.value); status.textContent = MESSAGES.share.copied; }
    // Clipboard needs https or localhost; fall back to selecting the text so it's one Ctrl+C away.
    catch { box.hidden = false; preview.hidden = true; edit.textContent = 'Done'; box.select(); status.textContent = MESSAGES.share.copyFailed; }
  });
}

/** Draws one card. `prices` is data/prices/<slug>.json, or null if never fetched. */
/* Section order is by what the reader needs first, not by the order the research was done in
 * (decision 0008, which supersedes Avery's design spec SS3 A-H): the answer, then the options,
 * then the price, then the detail, then the evidence. Sources moved below the fold deliberately -
 * they are what makes a pick trustworthy, but a reader who already trusts the card should not
 * scroll past five citations to find out what to buy. The footnote markers in the prose still
 * jump to them (wireFootnotes), so a citation is one tap away from the claim it backs. */
export function renderCardPage(el, card, prices) {
  el.innerHTML = `<article aria-labelledby="card-title">
    ${header(card, prices)}
    ${requirements(card)}
    ${whichOne(card)}
    ${finalists(card)}
    ${pricesSection(card, prices)}
    ${differences(card)}
    ${sources(card)}
    ${notes(card)}
    ${share(card, prices)}
  </article>`;
  wireShare(el);
  wireFootnotes(el);
}
