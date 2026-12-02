/**
 * The scorecard for one hole: the wheel rule, and per player a drink, sip counter
 * and penalty buttons. `ctx` is { game, holeIndex, onChange, onSpin }.
 */
import { DRINKS } from '../../data/golf-rules.js';
import { entryFor, findRule, holePar, holeScores, penaltiesFor, formatToPar } from '../lib/golf.js';
import { escapeHtml } from '../ui.js';
import { wheelMarkup } from './wheel.js';

function ruleSection(rule, leaderNames) {
  if (!rule) {
    return `<section class="rule-box">${wheelMarkup()}
      <button class="primary-button" data-action="spin">Spin for this hole’s rule</button>
    </section>`;
  }
  const leaders = rule.effect === 'handicap' && leaderNames.length
    ? `<p class="meta">Handicap on: ${escapeHtml(leaderNames.join(', '))}</p>` : '';
  return `<section class="rule-box rule-card">
    <p class="rule-kicker">This hole’s rule</p>
    <h3>${escapeHtml(rule.title)}</h3>
    <p>${escapeHtml(rule.text)}</p>${leaders}
  </section>`;
}

function drinkSelect(playerId, current) {
  const options = DRINKS.map((drink) => `<option value="${drink.id}" ${drink.id === current ? 'selected' : ''}>
    ${escapeHtml(drink.label)} (par ${drink.par})</option>`);
  return `<select class="drink-select" data-player="${playerId}" aria-label="Drink">${options.join('')}</select>`;
}

function penaltyButtons(playerId, entry, penalties) {
  return penalties.map((penalty) => {
    const count = entry[penalty.id];
    const undo = count > 0
      ? `<button class="mini" data-action="unpenalty" data-player="${playerId}" data-penalty="${penalty.id}"
          aria-label="Remove ${escapeHtml(penalty.label)}">−</button>` : '';
    return `<span class="penalty ${count ? 'has-count' : ''}">
      <button data-action="penalty" data-player="${playerId}" data-penalty="${penalty.id}">
        ${escapeHtml(penalty.label)} +${penalty.strokes}${count ? ` ×${count}` : ''}</button>${undo}</span>`;
  }).join('');
}

function playerCard(ctx, player, score, penalties) {
  const entry = entryFor(ctx.game, ctx.holeIndex, player.id);
  const par = holePar(ctx.game, ctx.holeIndex, player.id);
  return `<article class="card player-card">
    <div class="card-head">
      <h3>${escapeHtml(player.name)}</h3>
      <span class="score-badge">${formatToPar(score)}</span>
    </div>
    ${drinkSelect(player.id, entry.drink)}
    <div class="sips">
      <button class="step" data-action="sips" data-player="${player.id}" data-delta="-1" aria-label="One sip less">−</button>
      <span><strong>${entry.sips}</strong> ${entry.sips === 1 ? 'sip' : 'sips'} <small>par ${par}</small></span>
      <button class="step" data-action="sips" data-player="${player.id}" data-delta="1" aria-label="One more sip">+</button>
    </div>
    <div class="penalties">${penaltyButtons(player.id, entry, penalties)}</div>
  </article>`;
}

function holeNav(game, holeIndex) {
  const isLast = holeIndex === game.holes.length - 1;
  const prev = holeIndex > 0 ? `<a class="link-button" href="#/golf/hole/${holeIndex}">← Prev</a>` : '<span></span>';
  const next = isLast
    ? '<a class="primary-button" href="#/golf/board">Finish 🏆</a>'
    : `<a class="primary-button" href="#/golf/hole/${holeIndex + 2}">Next hole →</a>`;
  return `<nav class="hole-nav">${prev}<a class="link-button" href="#/golf/board">Scores</a>${next}</nav>`;
}

/** Renders the hole into `root` and wires its buttons to ctx.onChange / ctx.onSpin. */
export function renderGolfHole(root, ctx) {
  const { game, holeIndex } = ctx;
  const hole = game.holes[holeIndex];
  const rule = findRule(hole.ruleId);
  const penalties = penaltiesFor(holeIndex + 1, rule);
  const scores = holeScores(game, holeIndex);
  const leaderNames = game.players.filter((p) => hole.leaderIds.includes(p.id)).map((p) => p.name);
  root.innerHTML = `<section class="intro">
      <p class="rule-kicker">Hole ${holeIndex + 1} of ${game.holes.length}</p>
      <h2>${escapeHtml(hole.name)}</h2>
    </section>
    ${ruleSection(rule, leaderNames)}
    <div class="list">${game.players.map((p) => playerCard(ctx, p, scores[p.id], penalties)).join('')}</div>
    ${holeNav(game, holeIndex)}`;
  bindHole(root, ctx);
}

function bindHole(root, ctx) {
  root.querySelectorAll('[data-action]').forEach((button) => {
    button.addEventListener('click', () => handleAction(root, ctx, button.dataset));
  });
  root.querySelectorAll('.drink-select').forEach((select) => {
    select.addEventListener('change', () => ctx.onChange(select.dataset.player, { drink: select.value }));
  });
}

function handleAction(root, ctx, data) {
  const entry = data.player ? entryFor(ctx.game, ctx.holeIndex, data.player) : null;
  if (data.action === 'spin') ctx.onSpin(root.querySelector('.wheel'), root.querySelector('[data-action="spin"]'));
  if (data.action === 'sips') ctx.onChange(data.player, { sips: entry.sips + Number(data.delta) });
  if (data.action === 'penalty') ctx.onChange(data.player, { [data.penalty]: entry[data.penalty] + 1 });
  if (data.action === 'unpenalty') ctx.onChange(data.player, { [data.penalty]: entry[data.penalty] - 1 });
}
