/**
 * Joins the raw data files into lookups the views can use.
 */
import { CITY_NIGHTLIFE } from '../../data/nightlife-city.js';
import { COAST_NIGHTLIFE } from '../../data/nightlife-coast.js';
import { RESTAURANTS } from '../../data/restaurants.js';
import { CRAWLS } from '../../data/crawls.js';

export const NIGHTLIFE = [...CITY_NIGHTLIFE, ...COAST_NIGHTLIFE];
export { RESTAURANTS, CRAWLS };

export const NIGHTLIFE_TYPES = {
  cocktail: 'Cocktails',
  rooftop: 'Rooftop',
  beach: 'Beach',
  beer: 'Beer & pubs',
  wine: 'Wine',
  club: 'Clubs',
  live: 'Live music',
};

export const FOOD_TYPES = {
  local: 'South African',
  seafood: 'Seafood',
  brunch: 'Brunch',
  fine: 'Fine dining',
  market: 'Food market',
};

const nightlifeById = new Map(NIGHTLIFE.map((place) => [place.id, place]));

/** Finds a crawl by id, or undefined. */
export function findCrawl(id) {
  return CRAWLS.find((crawl) => crawl.id === id);
}

/**
 * Resolves a crawl's stops into places, keeping each stop's tip and ride flag.
 * Throws if a stop names a place that does not exist, so data typos fail loudly.
 */
export function crawlStops(crawl) {
  return crawl.stops.map((stop) => {
    const place = nightlifeById.get(stop.placeId);
    if (!place) throw new Error(`Crawl "${crawl.id}" has unknown stop "${stop.placeId}".`);
    return { ...place, tip: stop.tip, ride: Boolean(stop.ride) };
  });
}

/** Keeps the places whose type matches, or all of them when type is "all". */
export function filterByType(places, type) {
  if (type === 'all') return places;
  return places.filter((place) => place.type === type);
}
