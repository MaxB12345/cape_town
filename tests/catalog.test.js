import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  CRAWLS, NIGHTLIFE, RESTAURANTS, NIGHTLIFE_TYPES, FOOD_TYPES, crawlStops, filterByType,
} from '../js/lib/catalog.js';

const CAPE_TOWN_BOUNDS = { minLat: -34.4, maxLat: -33.7, minLng: 18.3, maxLng: 18.7 };

const isInCapeTown = ({ lat, lng }) =>
  lat > CAPE_TOWN_BOUNDS.minLat && lat < CAPE_TOWN_BOUNDS.maxLat &&
  lng > CAPE_TOWN_BOUNDS.minLng && lng < CAPE_TOWN_BOUNDS.maxLng;

test('every_crawl_stop_points_at_a_real_place', () => {
  for (const crawl of CRAWLS) assert.equal(crawlStops(crawl).length, crawl.stops.length);
});

test('every_crawl_has_at_least_three_stops', () => {
  for (const crawl of CRAWLS) assert.ok(crawl.stops.length >= 3, crawl.id);
});

test('ids_are_unique_across_all_places', () => {
  const ids = [...NIGHTLIFE, ...RESTAURANTS].map((place) => place.id);
  assert.equal(new Set(ids).size, ids.length);
});

test('every_place_sits_inside_cape_town', () => {
  for (const place of [...NIGHTLIFE, ...RESTAURANTS]) assert.ok(isInCapeTown(place), place.id);
});

test('every_place_type_has_a_label', () => {
  for (const place of NIGHTLIFE) assert.ok(NIGHTLIFE_TYPES[place.type], place.id);
  for (const place of RESTAURANTS) assert.ok(FOOD_TYPES[place.type], place.id);
});

test('crawl_stops_throws_on_unknown_place', () => {
  const broken = { id: 'broken', stops: [{ placeId: 'nowhere', tip: '' }] };
  assert.throws(() => crawlStops(broken), /unknown stop "nowhere"/);
});

test('filter_all_returns_everything', () => {
  assert.equal(filterByType(NIGHTLIFE, 'all').length, NIGHTLIFE.length);
  assert.ok(filterByType(NIGHTLIFE, 'club').every((place) => place.type === 'club'));
});
