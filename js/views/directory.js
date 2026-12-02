/**
 * A filterable directory of places, used for both nightlife and restaurants.
 */
import { filterByType } from '../lib/catalog.js';
import { filterChips, placeCard, CHECK_FIRST_NOTE } from '../ui.js';
import { renderMap, destroyMap } from '../map.js';

const MAP_TOGGLE_LABELS = { shown: 'Hide map', hidden: 'Show map' };

/**
 * Renders a directory into `root`.
 * `config` is { title, intro, places, labels }. Filter and map state live in `state`
 * so they survive switching tabs.
 */
export function renderDirectory(root, config, state) {
  const { title, intro, places, labels } = config;
  const visible = filterByType(places, state.type);
  const toggleLabel = state.showMap ? MAP_TOGGLE_LABELS.shown : MAP_TOGGLE_LABELS.hidden;

  root.innerHTML = `<section class="intro">
      <h2>${title}</h2>
      <p>${intro}</p>
    </section>
    ${filterChips(labels, state.type)}
    <div class="actions">
      <button class="link-button" id="map-toggle">${toggleLabel}</button>
      <span class="meta">${visible.length} places</span>
    </div>
    ${state.showMap ? '<div id="map" class="map"></div>' : ''}
    <div class="list">${visible.map((place) => placeCard(place, labels[place.type])).join('')}</div>
    ${CHECK_FIRST_NOTE}`;

  if (state.showMap) renderMap(root.querySelector('#map'), visible);
  else destroyMap();
  bindControls(root, () => renderDirectory(root, config, state), state);
}

function bindControls(root, rerender, state) {
  root.querySelectorAll('.chip').forEach((chip) => {
    chip.addEventListener('click', () => {
      state.type = chip.dataset.type;
      rerender();
    });
  });
  root.querySelector('#map-toggle').addEventListener('click', () => {
    state.showMap = !state.showMap;
    rerender();
  });
}
