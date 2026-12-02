/**
 * Small HTML-building helpers shared by the views. Everything inserted is escaped.
 */
import { placeSearchUrl } from './lib/geo.js';

const ESCAPES = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };

/** Escapes text for safe use inside HTML content and attributes. */
export function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, (char) => ESCAPES[char]);
}

/** Renders a row of filter chips. The active chip gets aria-pressed="true". */
export function filterChips(labels, activeType) {
  const options = [['all', 'All'], ...Object.entries(labels)];
  const chips = options.map(([type, label]) => {
    const pressed = type === activeType;
    return `<button class="chip" data-type="${escapeHtml(type)}" aria-pressed="${pressed}">
      ${escapeHtml(label)}</button>`;
  });
  return `<div class="chips" role="toolbar" aria-label="Filter">${chips.join('')}</div>`;
}

/** Renders one place as a card with its type, area, blurb and a Maps link. */
export function placeCard(place, typeLabel) {
  const price = place.price ? ` · ${escapeHtml(place.price)}` : '';
  return `<article class="card">
    <div class="card-head">
      <h3>${escapeHtml(place.name)}</h3>
      <span class="tag tag-${escapeHtml(place.type)}">${escapeHtml(typeLabel)}</span>
    </div>
    <p class="meta">${escapeHtml(place.area)}${price}</p>
    <p>${escapeHtml(place.blurb)}</p>
    <div class="card-foot">
      <span class="address">${escapeHtml(place.address)}</span>
      ${mapsLink(placeSearchUrl(place), 'Maps')}
    </div>
  </article>`;
}

/** Renders an external Google Maps link that opens in a new tab. */
export function mapsLink(url, label) {
  return `<a class="link-button" href="${escapeHtml(url)}" target="_blank" rel="noopener">
    ${escapeHtml(label)} ↗</a>`;
}

/** The reminder shown on every list that venue details can go out of date. */
export const CHECK_FIRST_NOTE = `<p class="note">Venues change hours, close or move.
  Check Google Maps or Instagram before you head out.</p>`;
