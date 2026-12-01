// The + button ("Add a purchase"), simple version.
//
// Tap +, say what you're shopping for, answer 3 optional follow-ups, and the site writes a
// research request to paste into your own Claude. That's all: nothing is saved and nothing is
// sent anywhere by this site, so it needs no server, no key and no new data rule (decision 0001).
// Paste Claude's answer back and it becomes card JSON you commit. The parked version saved cards
// to localStorage, which needed a decision of its own: decision 0001 says data lives in the repo,
// and a browser-only card exists on one device and is invisible to everyone else. Handing over
// JSON to commit keeps 0001 intact, needs no new data rule, and still removes the real chore,
// which was converting Markdown to a card by hand.
//
// The request is built from the team's ONE shared template, prompts/product-research.md, read
// at click time. Decision 0005 says every card uses the same template so research quality matches;
// a second, hand-written prompt here would quietly break that.

import { MESSAGES } from './messages.js';
import { markdownToCard } from './convert.js';
import { validateCard } from './schema.js';

const TEMPLATE_URL = 'prompts/product-research.md';

const CONDITION = {
  new: 'new only',
  open: 'open-box or refurbished is OK',
  unsure: 'not decided on new vs open-box (ask me)',
};

function panelHtml() {
  return `
    <h3 id="add-title">Add a purchase</h3>
    <p class="hint">Answer what you can. We'll write a research request for <strong>Claude</strong> to do the digging.</p>
    <form id="add-form" novalidate>
      <label for="add-what">What are you shopping for? <span class="hint">e.g. an air fryer for two people</span></label>
      <input type="text" id="add-what" autocomplete="off" required aria-describedby="add-error">
      <p id="add-error" class="add-error" role="alert" hidden></p>

      <label for="add-budget">Budget <span class="hint">optional, e.g. under $150</span></label>
      <input type="text" id="add-budget" autocomplete="off">

      <label for="add-must">Must-haves <span class="hint">optional, e.g. quiet, fits a small counter</span></label>
      <input type="text" id="add-must" autocomplete="off">

      <fieldset>
        <legend>New or open-box?</legend>
        <label><input type="radio" name="add-cond" value="new"> New only</label>
        <label><input type="radio" name="add-cond" value="open"> Open-box OK</label>
        <label><input type="radio" name="add-cond" value="unsure" checked> Not sure</label>
      </fieldset>

      <div class="add-actions">
        <button type="submit" class="button">Make my research request</button>
        <button type="button" class="link-button" id="add-cancel">Cancel</button>
      </div>
    </form>
    <div id="add-result" hidden>
      <label for="add-prompt">Your research request <span class="hint">copy it, then paste it into a new Claude chat</span></label>
      <textarea id="add-prompt" rows="10"></textarea>
      <div class="add-actions">
        <button type="button" class="button" id="add-copy">Copy</button>
        <a class="button" href="https://claude.ai/new" target="_blank" rel="noopener">Open Claude <span class="visually-hidden">(opens in a new tab)</span>→</a>
        <span id="add-status" class="hint" aria-live="polite"></span>
      </div>
      <p class="tip"><strong>Got a photo?</strong> Attach it in Claude too.</p>

      <hr>
      <h4>When Claude answers, paste it back</h4>
      <label for="add-owner">Your first name <span class="hint">goes on the card as its owner</span></label>
      <input type="text" id="add-owner" autocomplete="given-name">
      <label for="add-slug">File name <span class="hint">optional — short, lowercase, e.g. safety-razor</span></label>
      <input type="text" id="add-slug" autocomplete="off" placeholder="made from the title if you leave it blank">
      <label for="add-paste">Claude's whole answer</label>
      <textarea id="add-paste" rows="8" placeholder="Paste everything, starting at ## Title"></textarea>
      <div class="add-actions">
        <button type="button" class="button" id="add-convert">Turn it into a card</button>
      </div>
      <div id="add-card-out" aria-live="polite"></div>
    </div>`;
}

/** Fills the template's PRODUCT and BUYER lines with the shopper's answers. If the template
 *  can't be read (offline, moved), falls back to a short request with the same core rules,
 *  rather than leaving the shopper with nothing. */
async function buildPrompt({ what, budget, must, cond }) {
  const buyer = ['US shopper', budget && `budget ${budget}`, must && `must have: ${must}`, CONDITION[cond]]
    .filter(Boolean).join('; ');
  try {
    const res = await fetch(TEMPLATE_URL);
    if (!res.ok) throw new Error(res.status);
    const md = await res.text();
    const block = md.split('```')[1];            // the grey box: the only fenced block that matters
    if (!block || !block.includes('PRODUCT:')) throw new Error('template changed');
    return block.trim()
      .replace(/^PRODUCT:.*$/m, `PRODUCT: ${what}`)
      .replace(/^BUYER:.*$/m, `BUYER:   ${buyer}`);
  } catch {
    return [
      `Help me research one purchase. PRODUCT: ${what}. BUYER: ${buyer}.`,
      'Before you start, ask me up to 3 questions where a wrong guess would cost the most.',
      '1. Find 3+ trustworthy sources FIRST (name, link, date shown or "not stated", trust: most-credible / fair / low). Never eBay, affiliate "tested" pages or SEO listicles.',
      '2. Using only those sources, pick 2 or 3 finalists, one line each on why.',
      '3. Where to buy each one (store names + links).',
      '4. "Choose X if..." lines about ME (e.g. "if you\'re over 6 ft"), not expert jargon. If there is no real difference, say "If you don\'t know, get X."',
      'Never guess. If a spec isn\'t published, write "Not published."',
    ].join('\n');
  }
}

/** Paste -> card JSON. Problems are shown as a list the shopper can act on; nothing is saved and
 *  nothing is sent anywhere, so a bad paste costs nothing but another try. The card is run through
 *  `validateCard` as well as the converter, because the converter only reports what the Markdown
 *  said - schema.js is the one place that decides whether a card is legal. */
function convertPasted() {
  const out = document.getElementById('add-card-out');
  const md = document.getElementById('add-paste')?.value || '';
  const owner = document.getElementById('add-owner')?.value.trim() || '';
  // A slug made from the title reads like "safety-razor-for-a-beginner-single-blade"; every card
  // in the repo uses a short name, and this is the file's name forever, so let it be typed.
  const slug = (document.getElementById('add-slug')?.value.trim() || '')
    .toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  const { card, problems } = markdownToCard(md, { owner, slug });
  const all = [...problems];
  if (card) {
    const v = validateCard(card, 'pasted card');
    // Strip schema.js's "pasted card: " prefix - the shopper is not debugging our field names.
    for (const e of v.errors) if (!all.some(p => p.includes(e.split(': ').pop()))) all.push(e.replace(/^pasted card: /, ''));
  }
  if (all.length) {
    out.innerHTML = `<p class="add-error"><strong>Not a card yet.</strong> Fix these and paste again:</p>
      <ul class="add-problems">${all.map(p => `<li>${escape(p)}</li>`).join('')}</ul>`;
    return;
  }
  const name = `${card.slug || 'your-card'}.json`;
  out.innerHTML = `<p class="data-ok"><strong>That's a valid card.</strong> Two steps to put it on the site:</p>
    <ol class="add-steps">
      <li>Save this as <code>data/cards/${escape(name)}</code></li>
      <li>Add <code>"${escape(card.slug)}"</code> to the list in <code>data/cards/index.json</code></li>
    </ol>
    <label for="add-json">The card</label>
    <textarea id="add-json" rows="10" readonly>${escape(JSON.stringify(card, null, 2))}</textarea>
    <div class="add-actions"><button type="button" class="button" id="add-copy-json">Copy the card</button></div>`;
}

/** Minimal escaper: this file builds HTML from pasted text, which is the one place in the app
 *  where the input is genuinely untrusted. */
function escape(s) {
  return String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

/** Opens/closes the panel. The + button is redrawn whenever the dashboard renders, so listeners
 *  are delegated from the document instead of attached to the button itself. */
export function wireAddPanel() {
  const open = () => {
    const panel = document.getElementById('add-panel');
    const btn = document.getElementById('add-open');
    if (!panel || !btn) return;
    panel.innerHTML = panelHtml();
    panel.setAttribute('role', 'region');
    panel.setAttribute('aria-labelledby', 'add-title');
    panel.hidden = false;
    btn.setAttribute('aria-expanded', 'true');
    panel.querySelector('#add-what').focus();
  };
  const close = () => {
    const panel = document.getElementById('add-panel');
    const btn = document.getElementById('add-open');
    if (!panel || panel.hidden) return;
    panel.hidden = true;
    panel.innerHTML = '';
    btn?.setAttribute('aria-expanded', 'false');
    btn?.focus();   // keyboard users land back where they started
  };

  document.addEventListener('click', e => {
    if (e.target.closest('#add-open')) {
      document.getElementById('add-panel')?.hidden ? open() : close();
    } else if (e.target.closest('#add-cancel')) {
      close();
    } else if (e.target.closest('#add-convert')) {
      convertPasted();
    } else if (e.target.closest('#add-copy-json')) {
      const box = document.getElementById('add-json');
      navigator.clipboard.writeText(box.value).catch(() => box.select());
    } else if (e.target.closest('#add-copy')) {
      const box = document.getElementById('add-prompt');
      const status = document.getElementById('add-status');
      navigator.clipboard.writeText(box.value)
        .then(() => { status.textContent = 'Copied! Now paste it into Claude.'; })
        // Clipboard needs https or localhost; select the text so it's one Ctrl+C away instead.
        .catch(() => { box.select(); status.textContent = MESSAGES.share.copyFailed; });
    }
  });

  document.addEventListener('keydown', e => { if (e.key === 'Escape') close(); });

  document.addEventListener('submit', async e => {
    if (e.target.id !== 'add-form') return;
    e.preventDefault();
    const f = e.target;
    const what = f.querySelector('#add-what').value.trim();
    const err = f.querySelector('#add-error');
    if (!what) {
      err.textContent = "Tell us what you're shopping for first.";
      err.hidden = false;
      f.querySelector('#add-what').setAttribute('aria-invalid', 'true');
      f.querySelector('#add-what').focus();
      return;
    }
    err.hidden = true;
    f.querySelector('#add-what').removeAttribute('aria-invalid');
    const prompt = await buildPrompt({
      what,
      budget: f.querySelector('#add-budget').value.trim(),
      must: f.querySelector('#add-must').value.trim(),
      cond: f.querySelector('input[name="add-cond"]:checked')?.value || 'unsure',
    });
    const result = document.getElementById('add-result');
    document.getElementById('add-prompt').value = prompt;
    result.hidden = false;
    document.getElementById('add-copy').focus();
  });
}
