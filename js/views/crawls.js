/**
 * Bar crawl views: the list of routes and a single route with map and stops.
 */
import { CRAWLS, findCrawl, crawlStops } from '../lib/catalog.js';
import {
  distanceMeters, walkMinutes, routeMeters, formatDistance, walkingDirectionsUrl,
} from '../lib/geo.js';
import { escapeHtml, mapsLink, CHECK_FIRST_NOTE } from '../ui.js';
import { renderMap } from '../map.js';

function crawlCard(crawl) {
  const stops = crawlStops(crawl);
  return `<a class="card crawl-card" href="#/crawl/${escapeHtml(crawl.id)}">
    <div class="card-head">
      <h3>${escapeHtml(crawl.name)}</h3>
      <span class="count">${stops.length} stops</span>
    </div>
    <p class="meta">${escapeHtml(crawl.area)} · ${formatDistance(routeMeters(stops))}</p>
    <p>${escapeHtml(crawl.tagline)}</p>
    <p class="when">🕗 ${escapeHtml(crawl.bestTime)}</p>
  </a>`;
}

/** Renders the list of every crawl into `root`. */
export function renderCrawlList(root) {
  root.innerHTML = `<section class="intro">
      <h2>Bar crawls</h2>
      <p>Pick a route. Each one runs in walking order with a map.</p>
    </section>
    <div class="list">${CRAWLS.map(crawlCard).join('')}</div>
    ${CHECK_FIRST_NOTE}`;
}

function legNote(from, to) {
  if (to.ride) return '<li class="leg">🚕 Grab an Uber or Bolt to the next stop</li>';
  const meters = distanceMeters(from, to);
  return `<li class="leg">🚶 About ${walkMinutes(meters)} min walk (${formatDistance(meters)})</li>`;
}

function stopItem(stop, index) {
  return `<li class="stop">
    <span class="stop-number">${index + 1}</span>
    <div>
      <h3>${escapeHtml(stop.name)}</h3>
      <p class="meta">${escapeHtml(stop.address)}</p>
      <p>${escapeHtml(stop.blurb)}</p>
      <p class="tip">💡 ${escapeHtml(stop.tip)}</p>
    </div>
  </li>`;
}

function stopList(stops) {
  const items = stops.map((stop, index) => {
    const leg = index > 0 ? legNote(stops[index - 1], stop) : '';
    return leg + stopItem(stop, index);
  });
  return `<ol class="stops">${items.join('')}</ol>`;
}

/** Renders one crawl with its map, route link and ordered stops. Unknown ids go back home. */
export function renderCrawlDetail(root, id) {
  const crawl = findCrawl(id);
  if (!crawl) {
    window.location.hash = '#/crawls';
    return;
  }
  const stops = crawlStops(crawl);
  root.innerHTML = `<a class="back" href="#/crawls">← All crawls</a>
    <section class="intro">
      <h2>${escapeHtml(crawl.name)}</h2>
      <p>${escapeHtml(crawl.tagline)}</p>
      <p class="when">🕗 ${escapeHtml(crawl.bestTime)} · ${formatDistance(routeMeters(stops))}</p>
    </section>
    <div id="map" class="map" role="img" aria-label="Map of ${escapeHtml(crawl.name)}"></div>
    <div class="actions">${mapsLink(walkingDirectionsUrl(stops), 'Walking route in Google Maps')}</div>
    ${stopList(stops)}
    ${CHECK_FIRST_NOTE}`;
  renderMap(root.querySelector('#map'), stops, { route: true });
}
