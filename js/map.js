/**
 * Leaflet map rendering. Leaflet is loaded as a global (window.L) from vendor/.
 */
import { escapeHtml } from './ui.js';

const TILE_URL = 'https://tile.openstreetmap.org/{z}/{x}/{y}.png';
const TILE_ATTRIBUTION = '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>';
const MAX_ZOOM = 19;
const FIT_PADDING = [28, 28];
const ROUTE_STYLE = { color: '#ff5f6d', weight: 4, opacity: 0.85, dashArray: '8 8' };

let activeMap = null;

/** Removes the current map, if any, so a fresh one can be drawn. */
export function destroyMap() {
  if (activeMap) activeMap.remove();
  activeMap = null;
}

function markerIcon(label) {
  return window.L.divIcon({
    className: 'pin',
    html: `<span>${label}</span>`,
    iconSize: [30, 30],
    iconAnchor: [15, 15],
  });
}

function addMarkers(map, places, numbered) {
  places.forEach((place, index) => {
    const label = numbered ? String(index + 1) : '•';
    window.L.marker([place.lat, place.lng], { icon: markerIcon(label), title: place.name })
      .bindPopup(`<strong>${escapeHtml(place.name)}</strong><br>${escapeHtml(place.area)}`)
      .addTo(map);
  });
}

/**
 * Draws places on a map inside `element`.
 * With `route: true` the markers are numbered and joined in order.
 * Shows a short message instead if Leaflet failed to load.
 */
export function renderMap(element, places, { route = false } = {}) {
  destroyMap();
  if (!window.L) {
    element.innerHTML = '<p class="map-missing">Map unavailable right now.</p>';
    return;
  }
  const map = window.L.map(element, { scrollWheelZoom: false, tap: true });
  window.L.tileLayer(TILE_URL, { maxZoom: MAX_ZOOM, attribution: TILE_ATTRIBUTION }).addTo(map);
  const latLngs = places.map((place) => [place.lat, place.lng]);
  if (route) window.L.polyline(latLngs, ROUTE_STYLE).addTo(map);
  addMarkers(map, places, route);
  map.fitBounds(latLngs, { padding: FIT_PADDING });
  activeMap = map;
}
