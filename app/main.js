// Boots the data layer and decides which view to draw: the dashboard, or one purchase card.
//
// F2 proved cards load and that a malformed card fails loudly. F7 added the dashboard. The card
// page (Avery's design, F3–F6) is reached by a hash link, `#card/<slug>`. A hash and not a real
// path because GitHub Pages is static: it can't rewrite /card/x to index.html, but every hash
// lands on the same page for free. The error path is unchanged on purpose — it is the behaviour
// F2 exists to guarantee.

import { FakeStore } from './store.js';
import { renderDashboard, escapeHtml } from './dashboard.js';
import { renderCardPage } from './card.js';
import { MESSAGES, loadingMessage } from './messages.js';
import { wireAddPanel } from './add.js';

// Loading line with the little bag beside it (final-changes: graphics). alt="" because the
// words already say what's happening.
const loadingHtml = () => `<p class="data-ok loading-line"><img src="assets/brand/mark.svg" alt="" width="28" height="28">${escapeHtml(loadingMessage())}</p>`;

const store = new FakeStore();
const dashboard = document.getElementById('dashboard');
const cardMount = document.getElementById('card');

// The visitor gets the friendly line; the exact error stays one click away for the team.
function showError(el, err) {
  el.innerHTML = `<div class="data-problems"><p><strong>${escapeHtml(MESSAGES.errors.connection)}</strong></p>
    <details><summary>Details for the team</summary><p>Could not load any cards.</p><p><code>${escapeHtml(err.message)}</code></p></details></div>`;
}

async function showCard(slug) {
  // data-view hides the dashboard and sections via CSS, so they keep their state underneath.
  document.body.dataset.view = 'card';
  cardMount.innerHTML = loadingHtml();
  // Card first, prices only if it exists: asking for prices of a made-up slug logs a 404 in the
  // console, which the "0 console errors" check would rightly flag.
  const card = await store.getCard(slug);
  const prices = card ? await store.getPrices(slug) : null;
  if (!card) {
    cardMount.innerHTML = `<h2>${escapeHtml(MESSAGES.notFound.title)}</h2><p>${escapeHtml(MESSAGES.notFound.body)}</p>
      <a class="button" href="#">${escapeHtml(MESSAGES.notFound.cta)}</a>`;
  } else {
    renderCardPage(cardMount, card, prices);
  }
  window.scrollTo(0, 0);
}

function showDashboard() {
  delete document.body.dataset.view;
  cardMount.innerHTML = '';
  // Something to read while cards load (Task #2). listCards caches, so returning from a card is instant.
  dashboard.innerHTML = loadingHtml();
  // Fetch each card's prices alongside the cards. The tile's whole job is to answer "which one,
  // and what does it cost" - without this it could only ever say "Open for prices", promising
  // something it had no way to show. getPrices already returns null for a card the fetcher has
  // not reached, so a missing file is not an error.
  return store.listCards().then(async result => {
    const prices = {};
    await Promise.all((result.cards || []).map(async c => { prices[c.slug] = await store.getPrices(c.slug); }));
    renderDashboard(dashboard, result, prices);
  });
}

function route() {
  const m = location.hash.match(/^#card\/(.+)$/);
  const p = m ? showCard(decodeURIComponent(m[1])) : showDashboard();
  p.catch(err => showError(m ? cardMount : dashboard, err));
}

if (dashboard && cardMount) {
  wireAddPanel();   // the + button; listeners are delegated, so once is enough
  wireThemeToggle();
  addEventListener('hashchange', route);
  route();
}

/* Dark mode (F14). The stylesheet already follows the OS through a media query, so this only
 * handles the override: a viewer on a light OS who wants dark, or the reverse. The choice is a
 * per-viewer convenience, so localStorage is the right home for it - it never needs to reach
 * another device or the repo. Wrapped because storage throws in a private window, and the page
 * must still work when it does. */
export function wireThemeToggle() {
  const btn = document.getElementById('theme-toggle');
  if (!btn) return;
  const root = document.documentElement;
  const osDark = () => window.matchMedia?.('(prefers-color-scheme: dark)').matches;
  let saved = null;
  try { saved = localStorage.getItem('theme'); } catch { /* private window: carry on */ }
  if (saved === 'dark' || saved === 'light') root.setAttribute('data-theme', saved);
  const paint = () => {
    const dark = root.getAttribute('data-theme') === 'dark'
      || (!root.hasAttribute('data-theme') && osDark());
    btn.setAttribute('aria-pressed', String(dark));
    btn.textContent = dark ? 'Light' : 'Dark';
  };
  paint();
  btn.addEventListener('click', () => {
    const next = btn.getAttribute('aria-pressed') === 'true' ? 'light' : 'dark';
    root.setAttribute('data-theme', next);
    try { localStorage.setItem('theme', next); } catch { /* not worth failing the click over */ }
    paint();
  });
}

/* A link to #about or #features now points INSIDE a collapsed <details> (decision 0009). Chrome
 * opens the section automatically when you navigate to a fragment inside it, but that behaviour is
 * not universal and could not be tested here on Safari. Three lines of insurance beat a nav link
 * that silently does nothing on someone's phone. */
function openPitchForHash() {
  const id = location.hash.slice(1);
  if (!id) return;
  const target = document.getElementById(id);
  const wrap = target?.closest('details.pitch');
  if (wrap && !wrap.open) {
    wrap.open = true;
    target.scrollIntoView({ block: 'start' });
  }
}
addEventListener('hashchange', openPitchForHash);
addEventListener('load', openPitchForHash);
