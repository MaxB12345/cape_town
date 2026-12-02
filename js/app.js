/**
 * App entry: hash router, tab bar highlighting and service worker registration.
 * Routes: #/crawls, #/crawl/<id>, #/nightlife, #/food, #/golf/...
 */
import { NIGHTLIFE, RESTAURANTS, NIGHTLIFE_TYPES, FOOD_TYPES } from './lib/catalog.js';
import { renderCrawlList, renderCrawlDetail } from './views/crawls.js';
import { renderDirectory } from './views/directory.js';
import { renderGolf } from './views/golf.js';
import { destroyMap } from './map.js';

const DEFAULT_ROUTE = '#/crawls';

const NIGHTLIFE_CONFIG = {
  title: 'Nightlife',
  intro: 'Bars, rooftops, beach clubs and dance floors around the city.',
  places: NIGHTLIFE,
  labels: NIGHTLIFE_TYPES,
};

const FOOD_CONFIG = {
  title: 'Restaurants',
  intro: 'Where to eat, from the morning-after brunch to a big group dinner.',
  places: RESTAURANTS,
  labels: FOOD_TYPES,
};

const directoryState = {
  nightlife: { type: 'all', showMap: false },
  food: { type: 'all', showMap: false },
};

const root = document.getElementById('view');

function render() {
  const [section, id, ...rest] = (window.location.hash || DEFAULT_ROUTE).slice(2).split('/');
  destroyMap();
  if (section === 'golf') renderGolf(root, [id, ...rest]);
  else if (section === 'crawl' && id) renderCrawlDetail(root, decodeURIComponent(id));
  else if (section === 'nightlife') renderDirectory(root, NIGHTLIFE_CONFIG, directoryState.nightlife);
  else if (section === 'food') renderDirectory(root, FOOD_CONFIG, directoryState.food);
  else renderCrawlList(root);
  highlightTab(section === 'crawl' ? 'crawls' : section || 'crawls');
  window.scrollTo(0, 0);
}

function highlightTab(section) {
  document.querySelectorAll('.tab').forEach((tab) => {
    const isActive = tab.dataset.section === section;
    tab.toggleAttribute('aria-current', isActive);
    if (isActive) tab.setAttribute('aria-current', 'page');
  });
}

function registerServiceWorker() {
  if (!('serviceWorker' in navigator)) return;
  navigator.serviceWorker.register('./sw.js').catch((error) => {
    console.error('Service worker registration failed:', error);
  });
}

window.addEventListener('hashchange', render);
render();
registerServiceWorker();
