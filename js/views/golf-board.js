/**
 * Pub golf leaderboard, the full scorecard grid, and the rules page.
 */
import { DRINKS, PENALTIES, WHEEL_RULES } from '../../data/golf-rules.js';
import { leaderboard, holeScores, formatToPar } from '../lib/golf.js';
import { escapeHtml } from '../ui.js';

const MEDALS = ['🥇', '🥈', '🥉'];

function standings(game) {
  return leaderboard(game).map((row, index) => `<li class="standing">
    <span class="rank">${MEDALS[index] ?? index + 1}</span>
    <span class="standing-name">${escapeHtml(row.player.name)}
      <small>${row.played} of ${game.holes.length} holes</small></span>
    <span class="score-badge">${row.played ? formatToPar(row.total) : '–'}</span>
  </li>`).join('');
}

function scorecard(game) {
  const head = game.holes.map((_, index) =>
    `<th><a href="#/golf/hole/${index + 1}">${index + 1}</a></th>`).join('');
  const perHole = game.holes.map((_, index) => holeScores(game, index));
  const rows = game.players.map((player) => {
    const cells = perHole.map((scores) => `<td>${formatToPar(scores[player.id])}</td>`).join('');
    return `<tr><th scope="row">${escapeHtml(player.name)}</th>${cells}</tr>`;
  });
  return `<div class="scorecard-scroll"><table class="scorecard">
    <thead><tr><th></th>${head}</tr></thead><tbody>${rows.join('')}</tbody>
  </table></div>`;
}

/** Renders standings and the scorecard. Calls `onNewGame` when a new game is confirmed. */
export function renderGolfBoard(root, game, onNewGame) {
  root.innerHTML = `<a class="back" href="#/golf/hole/${game.current + 1}">← Back to hole ${game.current + 1}</a>
    <section class="intro"><h2>Leaderboard</h2><p>Lowest score against par wins.</p></section>
    <ol class="standings">${standings(game)}</ol>
    <h3 class="section-title">Scorecard</h3>
    ${scorecard(game)}
    <div class="actions">
      <a class="link-button" href="#/golf/rules">Rules</a>
      <button class="link-button danger" id="new-game">New game</button>
    </div>`;
  root.querySelector('#new-game').addEventListener('click', () => {
    if (window.confirm('End this game and start a new one? Scores will be cleared.')) onNewGame();
  });
}

const listItems = (items) => items.map((item) => `<li>${item}</li>`).join('');

/** Renders the rules: pars, bonuses, penalties and every wheel rule. */
export function renderGolfRules(root) {
  const pars = DRINKS.map((drink) => `${escapeHtml(drink.label)}: par ${drink.par}`);
  const penalties = PENALTIES.map((penalty) => {
    const limit = penalty.beforeHole ? ` (holes 1 to ${penalty.beforeHole - 1})` : '';
    return `${escapeHtml(penalty.label)}: +${penalty.strokes}${limit}`;
  });
  const rules = WHEEL_RULES.map((rule) => `<strong>${escapeHtml(rule.title)}:</strong> ${escapeHtml(rule.text)}`);
  root.innerHTML = `<a class="back" href="#/golf">← Back</a>
    <section class="intro"><h2>Pub golf rules</h2>
      <p>Each pub is a hole. Your score is the sips it takes to finish your drink, plus penalties.
      Scores count against your drink’s par, so the lowest total wins.</p></section>
    <article class="card rules-card"><h3>Par</h3><ul>${listItems(pars)}</ul>
      <p>Finish in one sip for a hole in one: 1 stroke off (not for shots).</p></article>
    <article class="card rules-card"><h3>Penalties</h3><ul>${listItems(penalties)}</ul></article>
    <article class="card rules-card"><h3>The wheel</h3>
      <p>Spin once at every pub. The rule applies to everyone for that hole.</p>
      <ul>${listItems(rules)}</ul></article>
    <p class="note">Pace yourselves, drink water between pubs and get a ride home.</p>`;
}
