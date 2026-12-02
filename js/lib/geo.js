/**
 * Pure distance and directions helpers. No DOM, so they run under `node --test`.
 */

const EARTH_RADIUS_M = 6371000;
const WALK_METERS_PER_MIN = 80;
const MAPS_DIR_URL = 'https://www.google.com/maps/dir/?api=1';
const MAPS_SEARCH_URL = 'https://www.google.com/maps/search/?api=1';

const toRadians = (degrees) => (degrees * Math.PI) / 180;

/** Straight-line distance in metres between two {lat, lng} points (haversine). */
export function distanceMeters(a, b) {
  const dLat = toRadians(b.lat - a.lat);
  const dLng = toRadians(b.lng - a.lng);
  const h =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRadians(a.lat)) * Math.cos(toRadians(b.lat)) * Math.sin(dLng / 2) ** 2;
  return 2 * EARTH_RADIUS_M * Math.asin(Math.sqrt(h));
}

/** Rough walking time in whole minutes, at least 1, for a distance in metres. */
export function walkMinutes(meters) {
  return Math.max(1, Math.round(meters / WALK_METERS_PER_MIN));
}

/** Total straight-line length in metres of a route through the points in order. */
export function routeMeters(points) {
  let total = 0;
  for (let i = 1; i < points.length; i += 1) {
    total += distanceMeters(points[i - 1], points[i]);
  }
  return total;
}

/** Formats metres as "450 m" or "1.2 km". */
export function formatDistance(meters) {
  if (meters < 1000) return `${Math.round(meters / 10) * 10} m`;
  return `${(meters / 1000).toFixed(1)} km`;
}

const coords = (point) => `${point.lat},${point.lng}`;

/** Google Maps walking directions through every point in order. Needs 2+ points. */
export function walkingDirectionsUrl(points) {
  if (points.length < 2) throw new Error('Directions need at least two points.');
  const params = new URLSearchParams({
    origin: coords(points[0]),
    destination: coords(points[points.length - 1]),
    travelmode: 'walking',
  });
  const waypoints = points.slice(1, -1).map(coords).join('|');
  if (waypoints) params.set('waypoints', waypoints);
  return `${MAPS_DIR_URL}&${params}`;
}

/** Google Maps search link for one place, using its name and address. */
export function placeSearchUrl(place) {
  const query = new URLSearchParams({ query: `${place.name}, ${place.address}` });
  return `${MAPS_SEARCH_URL}&${query}`;
}
