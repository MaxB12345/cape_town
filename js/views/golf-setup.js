/**
 * Pub golf setup: add players and choose a course (a crawl route or a custom count).
 */
import { CRAWLS, crawlStops } from '../lib/catalog.js';
import { createGame, MAX_PLAYERS } from '../lib/golf-game.js';
import { escapeHtml } from '../ui.js';

const STARTING_PLAYERS = 2;
const CUSTOM_COURSE = 'custom';
const DEFAULT_CUSTOM_HOLES = 9;
const MAX_CUSTOM_HOLES = 18;

function playerInput(value = '') {
  return `<input class="text-input player-name" type="text" maxlength="20" autocomplete="off"
    placeholder="Player name" value="${escapeHtml(value)}">`;
}

function courseOption(id, label, detail, checked) {
  return `<label class="course">
    <input type="radio" name="course" value="${escapeHtml(id)}" ${checked ? 'checked' : ''}>
    <span><strong>${escapeHtml(label)}</strong><small>${escapeHtml(detail)}</small></span>
  </label>`;
}

function courseOptions() {
  const crawls = CRAWLS.map((crawl, index) =>
    courseOption(crawl.id, crawl.name, `${crawl.stops.length} holes · ${crawl.area}`, index === 0));
  const custom = courseOption(CUSTOM_COURSE, 'Your own pubs', 'Choose how many holes', false);
  return crawls.join('') + custom;
}

function holeNamesFor(courseId, customCount) {
  if (courseId !== CUSTOM_COURSE) {
    return crawlStops(CRAWLS.find((crawl) => crawl.id === courseId)).map((stop) => stop.name);
  }
  return Array.from({ length: customCount }, (_, index) => `Pub ${index + 1}`);
}

/** Renders the setup form. Calls `onStart(game)` with a new game when submitted. */
export function renderGolfSetup(root, onStart) {
  root.innerHTML = `<section class="intro">
      <h2>Pub golf</h2>
      <p>Each pub is a hole. Fewest sips against par wins. Spin the wheel at every pub for a rule.</p>
    </section>
    <form class="golf-setup" novalidate>
      <h3>Players</h3>
      <div id="players" class="players">${playerInput().repeat(STARTING_PLAYERS)}</div>
      <button type="button" class="link-button" id="add-player">+ Add player</button>
      <h3>Course</h3>
      <div class="courses">${courseOptions()}</div>
      <label class="custom-count">Holes
        <input class="text-input" id="hole-count" type="number" inputmode="numeric"
          min="1" max="${MAX_CUSTOM_HOLES}" value="${DEFAULT_CUSTOM_HOLES}">
      </label>
      <p class="form-error" id="setup-error" role="alert"></p>
      <button type="submit" class="primary-button">Tee off ⛳</button>
    </form>
    <a class="rules-link" href="#/golf/rules">How scoring works</a>`;
  bindSetup(root, onStart);
}

function bindSetup(root, onStart) {
  const players = root.querySelector('#players');
  root.querySelector('#add-player').addEventListener('click', () => {
    if (players.children.length >= MAX_PLAYERS) return;
    players.insertAdjacentHTML('beforeend', playerInput());
    players.lastElementChild.focus();
  });
  root.querySelector('form').addEventListener('submit', (event) => {
    event.preventDefault();
    const names = [...root.querySelectorAll('.player-name')].map((input) => input.value);
    const courseId = root.querySelector('input[name="course"]:checked').value;
    const count = Number(root.querySelector('#hole-count').value);
    const holes = Math.min(MAX_CUSTOM_HOLES, Math.max(1, Math.round(count) || DEFAULT_CUSTOM_HOLES));
    try {
      onStart(createGame(names, holeNamesFor(courseId, holes)));
    } catch (error) {
      root.querySelector('#setup-error').textContent = error.message;
    }
  });
}
