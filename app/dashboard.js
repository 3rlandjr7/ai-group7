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

/** One card's entry. Kept plain on purpose — see the note at the top about F3. */
function renderCard(card) {
  const finalists = Array.isArray(card.finalists) ? card.finalists : [];
  // A card with no fetchable price is the normal case for big-box-only shortlists (decision
  // 0003), so the dashboard says so plainly rather than leaving an empty-looking entry.
  const priced = Array.isArray(card.prices) && card.prices.length;
  // F3 tile (Avery's design): the title is the link to the card page, and the stage is written
  // out as a chip so it never relies on colour alone (WCAG). encodeURIComponent because a slug
  // is hand-written too.
  return `
    <li class="dash-card">
      <span class="stage-chip">${escapeHtml(STAGE_LABELS[card.stage] || card.stage)}</span>
      <h4><a href="#card/${encodeURIComponent(card.slug)}">${escapeHtml(card.title)}</a></h4>
      <p class="dash-meta">
        ${finalists.length} finalist${finalists.length === 1 ? '' : 's'}
        · researched ${escapeHtml(card.researched_on)}
        ${card.owner ? `· ${escapeHtml(card.owner)}` : ''}
      </p>
      <ul class="dash-finalists">
        ${finalists.map(f => `<li>${escapeHtml(f.name)}</li>`).join('')}
      </ul>
      <p class="dash-price-note">${priced ? `${card.prices.length} price row${card.prices.length === 1 ? '' : 's'}` : 'Open for <strong>prices</strong> →'}</p>
    </li>`;
}

/** One stage, heading plus its cards. Returns '' for an empty stage so it is skipped entirely. */
function renderStage(stage, cards) {
  if (!cards.length) return '';
  return `
    <section class="dash-stage" aria-labelledby="stage-${stage}">
      <h3 id="stage-${stage}">${escapeHtml(STAGE_LABELS[stage] || stage)} <span class="dash-count">${cards.length}</span></h3>
      <ul class="dash-cards">${cards.map(renderCard).join('')}</ul>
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

export function renderDashboard(el, { cards, problems }) {
  if (!cards.length && !problems.length) {
    // Friendly line for visitors (Task #2), with the how-to kept underneath for the team.
    el.innerHTML = `${heading()}<p>${escapeHtml(MESSAGES.empty.noProducts)}</p>
      <p class="data-ok">To add one: put a file in <code>data/cards/</code> and name it in <code>index.json</code>.</p>`;
    return;
  }
  // Iterate STAGES, not the data, so the stages always read in life-cycle order regardless of
  // what order the manifest happens to list cards in.
  const byStage = cards.reduce((acc, c) => { (acc[c.stage] ||= []).push(c); return acc; }, {});
  const stages = STAGES.map(s => renderStage(s, byStage[s] || [])).join('');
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
