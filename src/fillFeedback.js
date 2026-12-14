/**
 * Little answers to coloring a part (owner: "make the experience feel alive… short and subtle… do not interrupt
 * drawing… no flashing, no excessive particles"): a soft splash of the crayon's color where the finger landed, and
 * a few sparkles when a big part fills. Both are a handful of small dots that fade within half a second, never take
 * a tap (pointer-events: none) and are not made at all for reduced motion or Calm.
 */
import { GLITTER } from './book.js';

const isStill = () =>
  document.documentElement.dataset.calm === 'on' || (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false);

/** Where a point on screen is inside `holder`, which may be zoomed (the zoom is a CSS scale on a parent). */
function localPoint(holder, x, y) {
  const box = holder.getBoundingClientRect();
  const scale = box.width / (holder.offsetWidth || box.width) || 1;
  return [(x - box.left) / scale, (y - box.top) / scale, scale];
}

function place(holder, className, x, y, style = {}) {
  const el = document.createElement('span');
  el.className = className;
  el.setAttribute('aria-hidden', 'true');
  el.style.left = `${x}px`;
  el.style.top = `${y}px`;
  for (const [key, value] of Object.entries(style)) el.style.setProperty(key, value);
  holder.append(el);
  // Gone once its own animation ends (not a drop's inside it), or after a moment in any case.
  el.addEventListener('animationend', (event) => event.target === el && event.pseudoElement === '' && el.remove());
  setTimeout(() => el.remove(), 1200);
  return el;
}

/** A soft splash of `color` where the finger landed: a ring and five drops flying a little way out. */
export function splashAt(holder, x, y, color) {
  if (!holder || isStill()) return;
  const [px, py] = localPoint(holder, x, y);
  const paint = color === GLITTER ? '#f2c14a' : color;
  const splash = place(holder, 'fill-splash', px, py, { '--c': paint });
  for (let i = 0; i < 5; i++) {
    const angle = (i / 5) * Math.PI * 2 + Math.random() * 0.8;
    const reach = 26 + Math.random() * 16;
    const drop = document.createElement('i');
    drop.style.setProperty('--dx', `${Math.cos(angle) * reach}px`);
    drop.style.setProperty('--dy', `${Math.sin(angle) * reach}px`);
    drop.style.setProperty('--s', `${0.6 + Math.random() * 0.5}`);
    splash.append(drop);
  }
}

/** A few sparkles twinkling over a big part that was just filled (at most three). */
export function sparkleOver(holder, svg, part) {
  if (!holder || !svg || isStill()) return;
  const members = [...svg.querySelectorAll(`[data-r="${part}"]`)];
  if (!members.length) return;
  const page = svg.getBoundingClientRect();
  let left = Infinity;
  let top = Infinity;
  let right = -Infinity;
  let bottom = -Infinity;
  for (const el of members) {
    const box = el.getBoundingClientRect();
    left = Math.min(left, box.left);
    top = Math.min(top, box.top);
    right = Math.max(right, box.right);
    bottom = Math.max(bottom, box.bottom);
  }
  // Only a big part: more than a sixth of the picture.
  if ((right - left) * (bottom - top) < (page.width * page.height) / 6) return;
  const spots = [
    [0.3, 0.32],
    [0.68, 0.45],
    [0.45, 0.7],
  ];
  spots.forEach(([fx, fy], i) => {
    const x = left + (right - left) * fx;
    const y = top + (bottom - top) * fy;
    // Only where the part really is under that spot.
    const under = document.elementFromPoint(x, y)?.closest?.('[data-r]');
    if (under && under.dataset.r !== String(part)) return;
    const [px, py] = localPoint(holder, x, y);
    place(holder, 'fill-sparkle', px, py, { '--delay': `${i * 0.12}s` });
  });
}
