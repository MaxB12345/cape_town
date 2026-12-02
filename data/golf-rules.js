/**
 * Pub golf rules: drink pars, penalties and the wheel of hole rules.
 * A player's score on a hole is sips plus penalties; lowest score against par wins.
 */
export const DRINKS = [
  { id: 'pint', label: 'Pint of beer', par: 3 },
  { id: 'cider', label: 'Cider', par: 3 },
  { id: 'wine', label: 'Glass of wine', par: 2 },
  { id: 'mixer', label: 'Spirit & mixer', par: 2 },
  { id: 'soft', label: 'Soft drink', par: 2 },
  { id: 'shot', label: 'Shot', par: 1 },
];

export const DEFAULT_DRINK = 'pint';

/** Strokes added per tap. `beforeHole` limits a penalty to holes before that number. */
export const PENALTIES = [
  { id: 'spill', label: 'Spill', strokes: 2 },
  { id: 'toilet', label: 'Toilet break', strokes: 1, beforeHole: 5 },
  { id: 'slip', label: 'Broke the rule', strokes: 1, needsSlipRule: true },
  { id: 'skip', label: 'Skipped the rule', strokes: 2 },
];

export const HOLE_IN_ONE_BONUS = -1;

/**
 * Wheel rules. `slips: true` means players can break it during the hole and take +1.
 * `effect` names automatic scoring changes handled in js/lib/golf.js.
 */
export const WHEEL_RULES = [
  { id: 'wrong-hand', title: 'Wrong hand', text: 'Drink with your other hand. +1 if you slip.', slips: true },
  { id: 'no-names', title: 'No names', text: 'Say anyone’s name and take +1.', slips: true },
  { id: 'no-pointing', title: 'No pointing', text: 'Every point costs +1.', slips: true },
  { id: 'accent', title: 'Accent hole', text: 'Talk in an accent the whole hole. +1 if you drop it.', slips: true },
  { id: 'lingo', title: 'Local lingo', text: 'Order with “asseblief” and say “dankie”. +1 if you forget.', slips: true },
  { id: 'fizz', title: 'Fizz hazard', text: 'Everyone has a glass of fizz first. +2 if you skip it.' },
  { id: 'phones', title: 'Phones down', text: 'Touch your phone and take +1.', slips: true },
  { id: 'partners', title: 'Partners', text: 'Pair up in player order. Each pair shares the average score.', effect: 'partners' },
  { id: 'handicap', title: 'Leader’s handicap', text: 'Whoever is winning adds 1 stroke.', effect: 'handicap' },
  { id: 'mulligan', title: 'Mulligan', text: 'Everyone takes 1 stroke off this hole.', effect: 'mulligan' },
  { id: 'easy-green', title: 'Easy green', text: 'Par goes up by 1 for everyone.', effect: 'easy-green' },
  { id: 'tip', title: 'Tip the caddie', text: 'Compliment the bartender or tip. +1 if you forget.', slips: true },
];
