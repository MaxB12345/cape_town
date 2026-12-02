/**
 * The spin-the-wheel graphic: an SVG of every hole rule and a spin animation
 * that lands the chosen rule under the pointer at the top.
 */
import { WHEEL_RULES } from '../../data/golf-rules.js';
import { escapeHtml } from '../ui.js';

const SIZE = 300;
const CENTER = SIZE / 2;
const RADIUS = 140;
const LABEL_START = 34;
const FULL_TURNS = 5;
const SPIN_MS = 3600;
const SEGMENT_COLORS = ['#ff5f6d', '#ffc371', '#7b5cff', '#2ec4b6'];
const SEGMENT_DEGREES = 360 / WHEEL_RULES.length;

function pointAt(degrees, radius) {
  const radians = ((degrees - 90) * Math.PI) / 180;
  return `${CENTER + radius * Math.cos(radians)} ${CENTER + radius * Math.sin(radians)}`;
}

function segment(rule, index) {
  const start = index * SEGMENT_DEGREES;
  const end = start + SEGMENT_DEGREES;
  const middle = start + SEGMENT_DEGREES / 2;
  const color = SEGMENT_COLORS[index % SEGMENT_COLORS.length];
  const path = `M ${CENTER} ${CENTER} L ${pointAt(start, RADIUS)} A ${RADIUS} ${RADIUS} 0 0 1 ${pointAt(end, RADIUS)} Z`;
  return `<path d="${path}" fill="${color}" stroke="#14111f" stroke-width="2"/>
    <text x="${CENTER + LABEL_START}" y="${CENTER}" dominant-baseline="middle" class="wheel-label"
      transform="rotate(${middle - 90} ${CENTER} ${CENTER})">${escapeHtml(rule.title)}</text>`;
}

/** Returns the wheel markup: the rotating disc plus a fixed pointer. */
export function wheelMarkup() {
  return `<div class="wheel">
    <svg viewBox="0 0 ${SIZE} ${SIZE}" role="img" aria-label="Wheel of hole rules">
      <g class="wheel-disc">${WHEEL_RULES.map(segment).join('')}</g>
      <circle cx="${CENTER}" cy="${CENTER}" r="18" fill="#14111f" stroke="#fff" stroke-width="3"/>
    </svg>
    <span class="wheel-pointer" aria-hidden="true"></span>
  </div>`;
}

/**
 * Spins the disc inside `wheelElement` so rule `ruleIndex` stops under the pointer.
 * Resolves when the animation ends. Users who prefer reduced motion skip the spin.
 */
export function spinWheel(wheelElement, ruleIndex) {
  const disc = wheelElement.querySelector('.wheel-disc');
  const angle = FULL_TURNS * 360 - (ruleIndex + 0.5) * SEGMENT_DEGREES;
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const duration = reduceMotion ? 0 : SPIN_MS;
  disc.style.transition = `transform ${duration}ms cubic-bezier(0.17, 0.67, 0.2, 1)`;
  disc.style.transform = `rotate(${angle}deg)`;
  return new Promise((resolve) => setTimeout(resolve, duration));
}
