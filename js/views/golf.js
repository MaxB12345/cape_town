/**
 * Pub golf controller. Routes: #/golf, #/golf/hole/<n>, #/golf/board, #/golf/rules.
 * Loads the saved game, renders the right screen and saves after every change.
 */
import { loadGame, saveGame, clearGame, spinHole, updateEntry } from '../lib/golf-game.js';
import { renderGolfSetup } from './golf-setup.js';
import { renderGolfHole } from './golf-hole.js';
import { renderGolfBoard, renderGolfRules } from './golf-board.js';
import { spinWheel } from './wheel.js';

const goTo = (hash) => { window.location.hash = hash; };

function startGame(game) {
  saveGame(game);
  goTo('#/golf/hole/1');
}

function newGame() {
  clearGame();
  goTo('#/golf');
}

function holeIndexFrom(game, holeNumber) {
  const index = Number(holeNumber) - 1;
  if (!Number.isInteger(index) || index < 0 || index >= game.holes.length) return game.current;
  return index;
}

function showHole(root, game, holeIndex) {
  game.current = holeIndex;
  saveGame(game);
  const rerender = () => showHole(root, game, holeIndex);
  renderGolfHole(root, {
    game,
    holeIndex,
    onChange(playerId, changes) {
      updateEntry(game, holeIndex, playerId, changes);
      saveGame(game);
      rerender();
    },
    async onSpin(wheelElement, spinButton) {
      spinButton.disabled = true;
      const ruleIndex = spinHole(game, holeIndex);
      saveGame(game);
      await spinWheel(wheelElement, ruleIndex);
      rerender();
    },
  });
}

/** Renders the pub golf screen for the path parts after "golf". */
export function renderGolf(root, [page, holeNumber] = []) {
  if (page === 'rules') {
    renderGolfRules(root);
    return;
  }
  const game = loadGame();
  if (!game) {
    if (page) goTo('#/golf');
    else renderGolfSetup(root, startGame);
    return;
  }
  if (page === 'board') renderGolfBoard(root, game, newGame);
  else if (page === 'hole') showHole(root, game, holeIndexFrom(game, holeNumber));
  else goTo(`#/golf/hole/${game.current + 1}`);
}
