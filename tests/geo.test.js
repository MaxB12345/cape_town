import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  distanceMeters, walkMinutes, routeMeters, formatDistance, walkingDirectionsUrl,
} from '../js/lib/geo.js';

const BEERHOUSE = { lat: -33.9255, lng: 18.4163 };
const NEIGHBOURHOOD = { lat: -33.9236, lng: 18.4180 };

test('distance_between_same_point_is_zero', () => {
  assert.equal(distanceMeters(BEERHOUSE, BEERHOUSE), 0);
});

test('distance_between_nearby_long_street_bars_is_a_few_hundred_metres', () => {
  const meters = distanceMeters(BEERHOUSE, NEIGHBOURHOOD);
  assert.ok(meters > 200 && meters < 300, `got ${meters}`);
});

test('walk_minutes_is_never_below_one', () => {
  assert.equal(walkMinutes(0), 1);
  assert.equal(walkMinutes(800), 10);
});

test('route_of_one_point_has_no_length', () => {
  assert.equal(routeMeters([BEERHOUSE]), 0);
});

test('format_distance_switches_to_km_from_1000_m', () => {
  assert.equal(formatDistance(447), '450 m');
  assert.equal(formatDistance(1234), '1.2 km');
});

test('directions_url_puts_middle_points_in_waypoints', () => {
  const url = new URL(walkingDirectionsUrl([BEERHOUSE, NEIGHBOURHOOD, BEERHOUSE]));
  assert.equal(url.searchParams.get('travelmode'), 'walking');
  assert.equal(url.searchParams.get('waypoints'), '-33.9236,18.418');
});

test('directions_url_rejects_a_single_point', () => {
  assert.throws(() => walkingDirectionsUrl([BEERHOUSE]), /at least two/);
});
