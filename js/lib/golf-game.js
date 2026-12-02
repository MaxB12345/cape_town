/**
 * Creating, changing and saving a pub golf game. Saved in localStorage so a game
 * survives the app closing mid-crawl. Storage is passed in so tests can fake it.
 */
import { WHEEL_RULES } from '../../data/golf-rules.js';
import { entryFor, leaderIdsBefore } from './golf.js';

const STORAGE_KEY = 'ctn-pub-golf-v1';
export const MIN_PLAYERS = 1;
export const MAX_PLAYERS = 10;
export const MAX_SIPS = 20;

/** Builds a new game from player names and hole (pub) names. Blank names are dropped. */
export function createGame(playerNames, holeNames) {
  const names = playerNames.map((name) => name.trim()).filter(Boolean);
  if (names.length < MIN_PLAYERS) throw new Error('Add at least one player.');
  if (names.length > MAX_PLAYERS) throw new Error(`Up to ${MAX_PLAYERS} players.`);
  if (holeNames.length === 0) throw new Error('Pick at least one pub.');
  return {
    players: names.map((name, index) => ({ id: `p${index + 1}`, name })),
    holes: holeNames.map((name) => ({ name, ruleId: null, leaderIds: [] })),
    scores: {},
    current: 0,
  };
}

/**
 * Spins the wheel for a hole: picks a rule and records who leads, for the handicap.
 * `random` returns a number in [0, 1) and defaults to Math.random.
 * Returns the index of the chosen rule so the wheel can animate to it.
 */
export function spinHole(game, holeIndex, random = Math.random) {
  const ruleIndex = Math.floor(random() * WHEEL_RULES.length);
  const hole = game.holes[holeIndex];
  hole.ruleId = WHEEL_RULES[ruleIndex].id;
  hole.leaderIds = leaderIdsBefore(game, holeIndex);
  return ruleIndex;
}

/** Merges changes into a player's entry for a hole, keeping counts in range. */
export function updateEntry(game, holeIndex, playerId, changes) {
  const entry = { ...entryFor(game, holeIndex, playerId), ...changes };
  entry.sips = Math.min(MAX_SIPS, Math.max(0, entry.sips));
  for (const key of ['spill', 'toilet', 'slip', 'skip']) entry[key] = Math.max(0, entry[key]);
  game.scores[holeIndex] = { ...game.scores[holeIndex], [playerId]: entry };
}

function isGame(value) {
  return Boolean(value) &&
    Array.isArray(value.players) && value.players.length > 0 &&
    Array.isArray(value.holes) && value.holes.length > 0 &&
    typeof value.scores === 'object' && Number.isInteger(value.current);
}

/** Loads the saved game, or null if there is none or it is unreadable. */
export function loadGame(storage = window.localStorage) {
  const raw = storage.getItem(STORAGE_KEY);
  if (!raw) return null;
  try {
    const game = JSON.parse(raw);
    return isGame(game) ? game : null;
  } catch (error) {
    console.warn('Ignoring unreadable saved pub golf game:', error);
    return null;
  }
}

/** Saves the game. */
export function saveGame(game, storage = window.localStorage) {
  storage.setItem(STORAGE_KEY, JSON.stringify(game));
}

/** Deletes the saved game. */
export function clearGame(storage = window.localStorage) {
  storage.removeItem(STORAGE_KEY);
}
