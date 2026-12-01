// Small line icons for section headings (final-changes: "make it look fun").
//
// Inline SVG rather than image files because inline SVG can use `currentColor`: each icon takes
// the colour of the text around it, so there are no hex values here (styles.css rule) and the
// icons follow whatever colour the badge sets. 24×24 grid, 2px round strokes, to sit with the
// brand drawings in assets/brand/. aria-hidden because the heading next to it already says the
// same thing in words.

const PATHS = {
  search: '<circle cx="11" cy="11" r="6"/><path d="M20 20l-4.5-4.5"/>',
  list:   '<path d="M9 6h11M9 12h11M9 18h11"/><circle cx="4.5" cy="6" r="1"/><circle cx="4.5" cy="12" r="1"/><circle cx="4.5" cy="18" r="1"/>',
  scales: '<path d="M12 4v16M7 20h10M5 7h14"/><path d="M5 7l-3 6a3 3 0 0 0 6 0zM19 7l-3 6a3 3 0 0 0 6 0z"/>',
  tag:    '<path d="M3 12V4h8l10 10-8 8z"/><circle cx="7.5" cy="8.5" r="1.5"/>',
  chat:   '<path d="M4 5h16v11H9l-5 4z"/>',
  note:   '<path d="M6 3h9l4 4v14H6z"/><path d="M14 3v5h5M9 13h7M9 17h5"/>',
  shield: '<path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z"/><path d="M8.5 12l2.5 2.5 4.5-5"/>',
  alert:  '<path d="M12 7v6"/><circle cx="12" cy="17" r="0.6"/>',
  check:  '<path d="M6 12.5l4 4 8-9"/>',
  plus:   '<path d="M12 5v14M5 12h14"/>',
  target: '<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="4"/><circle cx="12" cy="12" r="0.6"/>',
  chart:  '<path d="M4 20V4M4 20h16"/><path d="M7 15l4-5 3 3 5-7"/>',
  coupon: '<path d="M3 7h18v3a2 2 0 0 0 0 4v3H3v-3a2 2 0 0 0 0-4z"/><path d="M10 7v10" stroke-dasharray="2 2"/>',
};

/** Returns an inline SVG icon as an HTML string. Unknown names return '' rather than throwing,
 *  so a typo hides one icon instead of breaking the page. */
export function icon(name, size = 20) {
  const p = PATHS[name];
  if (!p) return '';
  return `<svg class="icon" aria-hidden="true" focusable="false" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${p}</svg>`;
}
