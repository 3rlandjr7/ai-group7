// Every user-facing sentence the app says on its own — Task #2, "Voice of the app".
//
// Why one file: the voice should sound like one person. If each component wrote its own
// "something went wrong", the site would read like six authors. To change wording, edit it
// here, not inside a component.
//
// Some of these are for parts of the app that don't exist yet (price table, comparison, search).
// They live here now so whoever builds that part uses the same words instead of inventing new ones.
//
// GOTCHA — `empty.noPrice`: PLAN F5 and decision 0005 fix the wording of an unpriced row as
// "price not shown — see at <store> →". That required wording stays on the row; this friendlier
// line may sit beside it as supporting text, never in place of it.
//
// GOTCHA — `notFound`: 404.html is plain HTML with no script, so it carries its own copy of
// these lines. Change both together.

export const MESSAGES = {
  tagline: 'Big decisions. Short lists.',
  taglineAlt: 'Find the deal. Skip the spiel.',

  // Shown one at a time, picked at random, while cards load.
  loading: [
    'Good things come to those who compare.',
    'Giving your browser tabs a well-deserved break…',
    'Separating the contenders from the pretenders…',
    'Your wallet has entered the chat.',
    'Less scrolling, more finding…',
    'The shortlist is getting shorter…',
    'Because twenty open tabs is not a shopping strategy.',
    'Getting the details ready. No detective work required.',
  ],

  empty: {
    noProducts: 'Your shortlist is looking a little too short. Add a product to get started!',
    noPrice: 'This price is playing hide-and-seek. Check the retailer directly for its latest price.',
    noResults: "Well, that's awkward. Try a different search.",
    notEnoughToCompare: 'It takes two to compare. Add another product!',
    saleUnknown: "The deal is still a mystery. We don't have enough information to verify this discount.",
  },

  errors: {
    connection: 'Looks like the internet needs a coffee break. Check your connection and try again.',
    priceUpdate: "We couldn't refresh this price. Give it another try or check the retailer directly.",
    unexpected: "Oops! That wasn't on our shortlist. Please try again.",
    invalidInput: "Something doesn't look quite right. Double-check what you entered.",
    pageLoad: 'A little hiccup on our end. Try refreshing the page.',
    retailerUnavailable: "This retailer isn't sharing its price with us. You can still visit its website directly.",
  },

  // Short headings for the empty and error states above (Avery's design brief §7.5 pairs each
  // message with a title). Keys match `empty` and `errors`.
  titles: {
    noProducts: 'No products yet',
    noPrice: 'No price found',
    noResults: 'No search results',
    notEnoughToCompare: 'No products to compare',
    saleUnknown: 'Sale information unavailable',
    connection: 'Connection error',
    priceUpdate: 'Price update failed',
    unexpected: 'Unexpected error',
    invalidInput: 'Invalid input',
    pageLoad: 'Page failed to load',
    retailerUnavailable: 'Retailer data unavailable',
  },

  // DRAFT, awaiting Avery's approval (brief §7.6 asks for these to be shown before use).
  // Plain on purpose: they sit next to prices, where accuracy beats jokes (§7.4).
  drafts: {
    stalePrice: "Heads up: this is the last price we could read. We couldn't check it again since.",
    demoSnapshot: 'You are looking at saved demo data, not a live check.',
  },

  // Share box (F6). Labels only; the message itself is built from card data in app/card.js.
  share: {
    copy: 'Copy message',
    copied: 'Copied! Paste it anywhere.',
    copyFailed: 'Select the text and copy it by hand.',
    limit: 600,
  },

  notFound: {
    title: "Well, that didn't make the list.",
    body: "We couldn't find the page you're looking for. Even good shoppers get lost sometimes.",
    cta: 'Back to Shortlist',
  },
};

/** A random loading line. Random rather than rotating: a load usually takes under a second, so
 *  a visitor sees one line per visit and gets a different one next time. */
export function loadingMessage() {
  return MESSAGES.loading[Math.floor(Math.random() * MESSAGES.loading.length)];
}
