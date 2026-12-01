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
  cardMount.innerHTML = `<p class="data-ok loading-line">${escapeHtml(loadingMessage())}</p>`;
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
  dashboard.innerHTML = `<p class="data-ok loading-line">${escapeHtml(loadingMessage())}</p>`;
  return store.listCards().then(result => renderDashboard(dashboard, result));
}

function route() {
  const m = location.hash.match(/^#card\/(.+)$/);
  const p = m ? showCard(decodeURIComponent(m[1])) : showDashboard();
  p.catch(err => showError(m ? cardMount : dashboard, err));
}

if (dashboard && cardMount) {
  addEventListener('hashchange', route);
  route();
}
