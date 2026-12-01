// Boots the data layer and draws the dashboard.
//
// F2 proved cards load and that a malformed card fails loudly. F7 replaces that bare count with
// the dashboard (brief section G): every card under its stage heading. The error path is
// unchanged on purpose — it is the behaviour F2 exists to guarantee.

import { FakeStore } from './store.js';
import { renderDashboard } from './dashboard.js';
import { MESSAGES, loadingMessage } from './messages.js';

const store = new FakeStore();

function escapeHtml(s) {
  return String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

const mount = document.getElementById('dashboard');
if (mount) {
  // Something to read while cards load (Task #2), instead of an empty space that looks broken.
  // renderDashboard replaces it; on a fast connection it is only on screen for a moment.
  mount.innerHTML = `<p class="data-ok loading-line">${escapeHtml(loadingMessage())}</p>`;
  store.listCards()
    .then(result => renderDashboard(mount, result))
    // A failure here means the manifest itself is missing or broken. Say so on screen: a silent
    // catch is what produces the blank page this feature exists to prevent. The visitor gets the
    // friendly line; the exact error stays one click away so the team can still fix it.
    .catch(err => {
      mount.innerHTML = `<div class="data-problems"><p><strong>${escapeHtml(MESSAGES.errors.connection)}</strong></p>
        <details><summary>Details for the team</summary><p>Could not load any cards.</p><p><code>${escapeHtml(err.message)}</code></p></details></div>`;
    });
}
