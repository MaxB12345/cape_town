import { test } from 'node:test';
import assert from 'node:assert/strict';
import { WHEEL_RULES } from '../data/golf-rules.js';
import {
  holeScores, holePar, leaderboard, leaderIdsBefore, formatToPar, penaltiesFor, pairUp,
} from '../js/lib/golf.js';
import { createGame, spinHole, updateEntry } from '../js/lib/golf-game.js';

const ruleIndex = (id) => WHEEL_RULES.findIndex((rule) => rule.id === id);
const randomFor = (id) => () => (ruleIndex(id) + 0.5) / WHEEL_RULES.length;

function newGame(players = ['Max', 'Sam']) {
  return createGame(players, ['Pub 1', 'Pub 2', 'Pub 3', 'Pub 4', 'Pub 5', 'Pub 6']);
}

test('pint_in_three_sips_is_level_par', () => {
  const game = newGame();
  updateEntry(game, 0, 'p1', { sips: 3 });
  assert.equal(holeScores(game, 0).p1, 0);
});

test('unplayed_player_has_null_score', () => {
  assert.equal(holeScores(newGame(), 0).p1, null);
});

test('spill_adds_two_strokes', () => {
  const game = newGame();
  updateEntry(game, 0, 'p1', { sips: 3, spill: 1 });
  assert.equal(holeScores(game, 0).p1, 2);
});

test('hole_in_one_takes_a_stroke_off_but_not_for_a_shot', () => {
  const game = newGame();
  updateEntry(game, 0, 'p1', { sips: 1 });
  updateEntry(game, 0, 'p2', { sips: 1, drink: 'shot' });
  assert.deepEqual(holeScores(game, 0), { p1: -3, p2: 0 });
});

test('toilet_penalty_only_applies_before_hole_five', () => {
  assert.ok(penaltiesFor(4, null).some((penalty) => penalty.id === 'toilet'));
  assert.ok(!penaltiesFor(5, null).some((penalty) => penalty.id === 'toilet'));
});

test('rule_slip_penalty_only_shows_for_slip_rules', () => {
  const ids = (rule) => penaltiesFor(1, rule).map((penalty) => penalty.id);
  assert.ok(ids(WHEEL_RULES[ruleIndex('no-names')]).includes('slip'));
  assert.ok(!ids(WHEEL_RULES[ruleIndex('mulligan')]).includes('slip'));
});

test('easy_green_raises_par_by_one', () => {
  const game = newGame();
  spinHole(game, 0, randomFor('easy-green'));
  assert.equal(holePar(game, 0, 'p1'), 4);
});

test('mulligan_takes_a_stroke_off', () => {
  const game = newGame();
  spinHole(game, 0, randomFor('mulligan'));
  updateEntry(game, 0, 'p1', { sips: 3 });
  assert.equal(holeScores(game, 0).p1, -1);
});

test('handicap_adds_a_stroke_to_the_leader_only', () => {
  const game = newGame();
  updateEntry(game, 0, 'p1', { sips: 2 });
  updateEntry(game, 0, 'p2', { sips: 4 });
  spinHole(game, 1, randomFor('handicap'));
  assert.deepEqual(game.holes[1].leaderIds, ['p1']);
  updateEntry(game, 1, 'p1', { sips: 3 });
  updateEntry(game, 1, 'p2', { sips: 3 });
  assert.deepEqual(holeScores(game, 1), { p1: 1, p2: 0 });
});

test('partners_share_the_average_rounded_up', () => {
  const game = newGame(['A', 'B', 'C']);
  spinHole(game, 0, randomFor('partners'));
  updateEntry(game, 0, 'p1', { sips: 3 });
  updateEntry(game, 0, 'p2', { sips: 4 });
  updateEntry(game, 0, 'p3', { sips: 5 });
  assert.deepEqual(holeScores(game, 0), { p1: 1, p2: 1, p3: 2 });
  assert.equal(pairUp(game.players).length, 1);
});

test('leaderboard_ranks_lowest_score_first', () => {
  const game = newGame();
  updateEntry(game, 0, 'p1', { sips: 5 });
  updateEntry(game, 0, 'p2', { sips: 2 });
  assert.deepEqual(leaderboard(game).map((row) => row.player.name), ['Sam', 'Max']);
  assert.deepEqual(leaderIdsBefore(game, 0), []);
});

test('sips_are_clamped_at_zero', () => {
  const game = newGame();
  updateEntry(game, 0, 'p1', { sips: -2 });
  assert.equal(game.scores[0].p1.sips, 0);
});

test('create_game_rejects_no_players', () => {
  assert.throws(() => createGame(['  '], ['Pub']), /at least one player/);
});

test('format_to_par_reads_like_golf', () => {
  assert.deepEqual([0, 2, -1, null].map(formatToPar), ['E', '+2', '-1', '–']);
});
