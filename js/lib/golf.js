/**
 * Pure pub golf scoring. A game is plain data:
 * { players: [{id, name}], holes: [{name, ruleId, leaderIds}], scores: {hole: {playerId: entry}} }
 * An entry is { drink, sips, spill, toilet, slip, skip }. Scores are strokes against par.
 */
import {
  DRINKS, DEFAULT_DRINK, PENALTIES, HOLE_IN_ONE_BONUS, WHEEL_RULES,
} from '../../data/golf-rules.js';

const EMPTY_ENTRY = { drink: DEFAULT_DRINK, sips: 0, spill: 0, toilet: 0, slip: 0, skip: 0 };

/** Finds a wheel rule by id, or undefined when no rule has been spun yet. */
export function findRule(ruleId) {
  return WHEEL_RULES.find((rule) => rule.id === ruleId);
}

/** A player's entry for a hole, filled with defaults when nothing is recorded yet. */
export function entryFor(game, holeIndex, playerId) {
  return { ...EMPTY_ENTRY, ...game.scores[holeIndex]?.[playerId] };
}

/** Par for a player's drink on a hole, including the Easy green bonus. */
export function holePar(game, holeIndex, playerId) {
  const { drink } = entryFor(game, holeIndex, playerId);
  const base = (DRINKS.find((option) => option.id === drink) ?? DRINKS[0]).par;
  const rule = findRule(game.holes[holeIndex].ruleId);
  return rule?.effect === 'easy-green' ? base + 1 : base;
}

/** Penalties that apply on this hole (number is 1-based) under its rule. */
export function penaltiesFor(holeNumber, rule) {
  return PENALTIES.filter((penalty) => {
    if (penalty.beforeHole && holeNumber >= penalty.beforeHole) return false;
    if (penalty.needsSlipRule && !rule?.slips) return false;
    return true;
  });
}

function playerStrokes(game, holeIndex, playerId) {
  const entry = entryFor(game, holeIndex, playerId);
  const hole = game.holes[holeIndex];
  const rule = findRule(hole.ruleId);
  const par = holePar(game, holeIndex, playerId);
  let strokes = entry.sips;
  for (const penalty of penaltiesFor(holeIndex + 1, rule)) strokes += entry[penalty.id] * penalty.strokes;
  if (entry.sips === 1 && par > 1) strokes += HOLE_IN_ONE_BONUS;
  if (rule?.effect === 'mulligan') strokes -= 1;
  if (rule?.effect === 'handicap' && hole.leaderIds.includes(playerId)) strokes += 1;
  return strokes - par;
}

/**
 * Score against par for every player on one hole, keyed by player id.
 * Players with no sips yet are null. Partners holes share the pair's average, rounded up.
 */
export function holeScores(game, holeIndex) {
  const scores = {};
  for (const player of game.players) {
    const played = entryFor(game, holeIndex, player.id).sips > 0;
    scores[player.id] = played ? playerStrokes(game, holeIndex, player.id) : null;
  }
  if (findRule(game.holes[holeIndex].ruleId)?.effect !== 'partners') return scores;
  for (const [first, second] of pairUp(game.players)) {
    const a = scores[first.id];
    const b = scores[second.id];
    if (a === null || b === null) continue;
    scores[first.id] = scores[second.id] = Math.ceil((a + b) / 2);
  }
  return scores;
}

/** Pairs players in order: 1 with 2, 3 with 4. An odd player out plays alone. */
export function pairUp(players) {
  const pairs = [];
  for (let i = 0; i + 1 < players.length; i += 2) pairs.push([players[i], players[i + 1]]);
  return pairs;
}

/**
 * Players sorted best first, each with { player, total, played }.
 * Only holes before `beforeHole` count, so the handicap can use earlier holes.
 */
export function leaderboard(game, beforeHole = game.holes.length) {
  const rows = game.players.map((player) => ({ player, total: 0, played: 0 }));
  for (let hole = 0; hole < beforeHole; hole += 1) {
    const scores = holeScores(game, hole);
    for (const row of rows) {
      if (scores[row.player.id] === null) continue;
      row.total += scores[row.player.id];
      row.played += 1;
    }
  }
  return rows.sort((a, b) => a.total - b.total || b.played - a.played);
}

/** Ids of the players leading before a hole. Empty when nobody has played yet. */
export function leaderIdsBefore(game, holeIndex) {
  const rows = leaderboard(game, holeIndex).filter((row) => row.played > 0);
  if (rows.length === 0) return [];
  return rows.filter((row) => row.total === rows[0].total).map((row) => row.player.id);
}

/** Formats a score against par golf-style: "E", "+2" or "-1". */
export function formatToPar(score) {
  if (score === null) return '–';
  if (score === 0) return 'E';
  return score > 0 ? `+${score}` : String(score);
}
