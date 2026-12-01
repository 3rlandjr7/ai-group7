// The dashboard: every purchase card grouped under its stage (F7, brief section G).
//
// Why this replaces the F2 status line: F2 only had to prove cards load. The reader's actual
// question is "what am I shopping for, and where has each one got to" — which is a grouping, not
// a count. The count stays, inside each stage heading, because that is where it means something.
//
// Deliberately NOT a card tile. F3 is a teammate's component and owns how one card looks; this
// renders a plain entry per card and leaves room for that tile to drop in later. Building a
// handsome tile here would mean throwing one of them away.

import { STAGES } from './schema.js';
import { MESSAGES } from './messages.js';
import { icon } from './icons.js';

// Stage ids are kebab-case in the data; headings are for humans.
// Exported so the card page (app/card.js) uses the same words instead of a second copy.
export const STAGE_LABELS = {
  'idea': 'Idea',
  'researching': 'Researching',
  'shortlisted': 'Shortlisted',
  'decided': 'Decided',
  'watching': 'Watching the price',
  'bought': 'Bought',
  'return-window': 'In the return window',
  'owned': 'Owned',
  'closed': 'Closed',
};

// Card data is hand-written and may contain anything, so never interpolate it raw.
// Exported so main.js and card.js share this one copy.
export function escapeHtml(s) {
  return String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

/** Card text may mark key words as **bold** so long lines are easy to skim, and may cite a source
 *  as [2], which becomes a footnote marker linking to that entry in the card's source list
 *  (Avery §7.3: "provenance should feel native — source chips or footnote markers beside every
 *  claim"). It replaces writing the publication's name into the sentence, which was costing a
 *  dozen words a note.
 *
 *  Escape FIRST, then add markup: the other order would let card text inject HTML.
 *
 *  `sourceCount` is how many sources the card has. A marker above that count is left as plain
 *  text rather than linked, because a link to a source that is not on the page is worse than no
 *  link - the reader clicks and nothing happens. Callers that have no source list (the dashboard
 *  tiles) pass nothing, so every marker stays plain there. */
export function rich(s, sourceCount = 0) {
  return escapeHtml(s)
    .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
    .replace(/\[(\d{1,2})\]/g, (whole, n) =>
      Number(n) >= 1 && Number(n) <= sourceCount
        ? `<a class="fnote" href="#src-${n}" aria-label="source ${n}">${n}</a>`
        : whole);
}

/** The same text with ** and [n] markers removed, for places that must stay plain. The share
 *  message is copied into a text message, where a bare "[1]" refers to nothing. */
export function plain(s) {
  return String(s)
    .replace(/\*\*(.+?)\*\*/g, '$1')
    .replace(/\s*\[\d{1,2}\]/g, '');
}

/** "Your purchases" heading with the + button (opens the add panel, app/add.js). Shared by the
 *  normal and the empty dashboard so the button is always there. */
function heading() {
  return `<div class="dash-head"><h2>Your purchases</h2>
    <button type="button" class="add-btn" id="add-open" aria-expanded="false" aria-controls="add-panel">${icon('plus', 18)}<span>Add a purchase</span></button></div>
    <div id="add-panel" hidden></div>`;
}

/** One card's entry.
 *
 *  Rebuilt 2026-12-01. The old tile listed every finalist by full name, repeated the stage chip
 *  the section heading already carries, and ended with "Open for prices →" - a promise it could
 *  not keep, because the dashboard was never given any prices and `card.prices` is always [].
 *
 *  A tile now answers the three things a shopper opens this page for: what am I buying, which one
 *  is the pick, and what does it cost. Everything else is one muted line. */
function renderCard(card, prices) {
  const finalists = Array.isArray(card.finalists) ? card.finalists : [];
  const rows = (prices?.finalists?.rows || []).filter(r => r.status === 'ok' && typeof r.price === 'number');
  const cheapest = rows.sort((a, b) => a.price - b.price)[0];
  // The pick, stated the same way the card page states it (decision 0005: a default, not a verdict).
  const pick = card.default_pick || (finalists[0] && finalists[0].name) || '';
  const money = r => new Intl.NumberFormat('en-US', { style: 'currency', currency: r.currency || 'USD' }).format(r.price);
  const clip = (t, n) => (t.length > n ? t.slice(0, n - 1).replace(/[,\s]+$/, '') + '…' : t);
  const outOf = (prices?.finalists?.rows || []).some(r => r.status === 'out-of-stock');

  // BUG-010. This line used to print the cheapest row across ALL finalists directly under the
  // pick, with nothing saying which product it belonged to. On 2 of the 6 cards that was a
  // different product: "Pick Logitech G316 X 98" sat above "$76.49 at keychron.com" (the Keychron
  // V5), and "Pick Ninja Foodi" above "$219.99 at instantpot.com" (the Instant Pot). A reader can
  // only read that as the pick's price, so the tile stated a price the pick does not have.
  //
  // Prefer the pick's own row. When the pick has no price - usually because the fetcher could not
  // read its store URL - still show the cheapest, but NAME the product, so the number is never
  // silently attributed to the pick.
  const forPick = rows.find(r => r.finalist === pick);
  const shown = forPick || cheapest;
  const priceLine = !shown
    ? '<span class="muted">No price — linked only</span>'
    : forPick
      ? `<strong>${money(shown)}</strong> <span class="muted">at ${escapeHtml(shown.store)}</span>`
      // Finalist names run long ("Instant Pot Duo Crisp 6.5 qt, Ultimate Lid, 13-in-1"), and the
      // full name wrapped this line to three rows on the tile. Clip it and keep the whole thing in
      // the title attribute; the store is one tap away on the card page.
      : `<strong>${money(shown)}</strong> <span class="muted" title="${escapeHtml(shown.finalist)} at ${escapeHtml(shown.store)}">for the ${escapeHtml(clip(shown.finalist, 26))}</span>`;

  return `
    <li class="dash-card">
      <h4><a href="#card/${encodeURIComponent(card.slug)}">${escapeHtml(card.name || card.title)}</a></h4>
      ${card.subtitle || card.budget ? `<p class="dash-sub">${escapeHtml(card.subtitle || '')}${card.budget ? ` <span class="dash-budget">${escapeHtml(card.budget)}</span>` : ''}</p>` : ''}
      ${pick ? `<p class="dash-pick" title="${escapeHtml(pick)}"><span class="dash-pick-label">Pick</span> <span class="dash-pick-name">${escapeHtml(pick)}</span></p>` : ''}
      <p class="dash-price">${priceLine}</p>
      <p class="dash-cta">${shown ? 'Compare prices' : 'See the research'} &rarr;</p>
      <p class="dash-meta">
        ${finalists.length} finalist${finalists.length === 1 ? '' : 's'}${outOf ? ' · some out of stock' : ''}
        · ${escapeHtml(card.researched_on)}${card.owner ? ` · ${escapeHtml(card.owner)}` : ''}
      </p>
    </li>`;
}

/** One stage, heading plus its cards. Returns '' for an empty stage so it is skipped entirely. */
function renderStage(stage, cards, prices) {
  if (!cards.length) return '';
  return `
    <section class="dash-stage" aria-labelledby="stage-${stage}">
      <h3 id="stage-${stage}">${escapeHtml(STAGE_LABELS[stage] || stage)} <span class="dash-count">${cards.length}</span></h3>
      <ul class="dash-cards">${cards.map(c => renderCard(c, prices[c.slug])).join('')}</ul>
    </section>`;
}

/** Problems kept from F2 verbatim: a broken card must stay loud, not vanish into the dashboard. */
function renderProblems(problems) {
  if (!problems.length) return '';
  const blocks = problems.map(p =>
    `<p><code>${escapeHtml(p.path)}</code></p><ul>${p.errors.map(e => `<li>${escapeHtml(e)}</li>`).join('')}</ul>`
  ).join('');
  return `<div class="data-problems"><p><strong>Some cards could not be loaded:</strong></p>${blocks}<p>The rest of the page still works. Fix the file above and reload.</p></div>`;
}

export function renderDashboard(el, { cards, problems }, prices = {}) {
  if (!cards.length && !problems.length) {
    // Friendly line for visitors (Task #2), with the how-to kept underneath for the team.
    el.innerHTML = `${heading()}<p>${escapeHtml(MESSAGES.empty.noProducts)}</p>
      <p class="data-ok">To add one: put a file in <code>data/cards/</code> and name it in <code>index.json</code>.</p>`;
    return;
  }
  // Iterate STAGES, not the data, so the stages always read in life-cycle order regardless of
  // what order the manifest happens to list cards in.
  const byStage = cards.reduce((acc, c) => { (acc[c.stage] ||= []).push(c); return acc; }, {});
  const stages = STAGES.map(s => renderStage(s, byStage[s] || [], prices)).join('');
  el.innerHTML = `
    ${heading()}
    <p class="data-ok"><strong>${cards.length}</strong> thing${cards.length === 1 ? '' : 's'} we're shopping for. Tap one to see the research.</p>
    ${stageFilter(byStage)}
    ${stages}
    ${renderProblems(problems)}`;
  wireStageFilter(el);
}

/** F14. Only stages that actually have cards get a button - nine buttons where six are dead ends
 *  is worse than no filter. Hidden entirely below two stages, where filtering means nothing. */
function stageFilter(byStage) {
  const present = STAGES.filter(s => (byStage[s] || []).length);
  if (present.length < 2) return '';
  const btn = (val, label, on) =>
    `<li><button type="button" data-stage="${escapeHtml(val)}" aria-pressed="${on}">${escapeHtml(label)}</button></li>`;
  return `<ul class="stage-filter" aria-label="Filter by stage">
    ${btn('all', 'All', 'true')}
    ${present.map(s => btn(s, `${STAGE_LABELS[s] || s} (${byStage[s].length})`, 'false')).join('')}
  </ul>`;
}

/** Shows and hides whole stage sections. Deliberately NOT a re-render: the filter is a view of
 *  what is already on screen, so nothing is refetched and the card tiles keep their DOM. */
function wireStageFilter(el) {
  const bar = el.querySelector('.stage-filter');
  if (!bar) return;
  bar.addEventListener('click', e => {
    const hit = e.target.closest('button[data-stage]');
    if (!hit) return;
    const want = hit.dataset.stage;
    bar.querySelectorAll('button[data-stage]').forEach(b =>
      b.setAttribute('aria-pressed', String(b === hit)));
    el.querySelectorAll('.dash-stage').forEach(sec => {
      const id = (sec.getAttribute('aria-labelledby') || '').replace(/^stage-/, '');
      sec.hidden = want !== 'all' && id !== want;
    });
  });
}
