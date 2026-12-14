/**
 * The brushes of the Draw and Create sheets. A mark keeps its brush as `b` (no `b`: the crayon, as in every
 * drawing made before there were brushes). Each brush draws a line from its points `p` (x, y, x, y… on the
 * 800-wide sheet) at width `w`, scaled by `scale`. Pure drawing on a 2D context, no DOM: textures come from
 * `paint(context, color, kind)` (the crayon, pencil and glitter tiles in the app).
 *
 * - crayon: waxy, with paper showing through
 * - pen: a fine liner: the thinnest line, smooth dark-edged ink for details
 * - pencil: thin and fine-grained
 * - marker: see-through felt-tip ink: darker where lines cross, a little streaky
 * - paint: a loaded brush: color pooled darker at its edges, pigment settled in the paper, bristle streaks
 * - rainbow: a ribbon of rainbow stripes (it ignores the chosen color)
 * - glitter: the color with sparkles in it and a few twinkles along the line
 * - glow: a soft halo with a light core, like a glow pen
 * - stars: a magic wand: a trail of little stars in the color, lighter shades and gold, each turned its own way
 * - eraser: takes everything off down to the paper (or the background picture under it)
 */
import { drawWet } from './wetPaint.js';
export const BRUSHES = ['pen', 'pencil', 'marker', 'crayon', 'paint', 'rainbow', 'glitter', 'glow', 'stars', 'eraser'];

/** The brushes as the tray groups them: everyday ones, magic ones, then the eraser (the bucket joins it there). */
export const BRUSH_GROUPS = [
  ['pen', 'pencil', 'marker', 'crayon', 'paint'],
  ['rainbow', 'glitter', 'glow', 'stars'],
  ['eraser'],
];

/**
 * Little hands (2 to 4, the default until a grown-up turns on more tools): only the brushes that show something
 * big and happy at once, always thick. The bucket joins them in the tray.
 */
export const LITTLE_BRUSHES = ['crayon', 'paint', 'rainbow', 'stars', 'eraser'];
export const LITTLE_SIZE = 2;

/**
 * How wide each brush is for a chosen crayon width: each its own, like the real things (owner: "all the tools
 * have almost the same thickness"), from the pen's hairline to the fat magic stars and eraser.
 */
const WIDTH = { pen: 0.14, pencil: 0.3, marker: 0.72, crayon: 1, paint: 0.85, rainbow: 1.25, glitter: 0.85, glow: 0.6, stars: 1.5, eraser: 1.5 };
export const brushWidth = (brush, w) => Math.max(2, Math.round(w * (WIDTH[brush] ?? 1)));

/** Brushes drawn in layers (a halo under a core, streaks over paint): a line being drawn is redrawn whole each time. */
export const isLayered = (brush) => brush === 'marker' || brush === 'paint' || brush === 'rainbow' || brush === 'glow' || brush === 'stars';

/** The rainbow ribbon's stripes, top to bottom. */
export const RIBBON = ['#e8524f', '#f5923e', '#f7cf3d', '#7cc66d', '#5bb7ea', '#b48be0'];

/** A color moved toward another (`t` 0 … 1), as #rrggbb. */
export function mix(color, toward, t) {
  const a = rgbOf(color);
  const b = rgbOf(toward);
  return `#${a.map((v, i) => Math.round(v + (b[i] - v) * t).toString(16).padStart(2, '0')).join('')}`;
}
const rgbOf = (hex) => {
  const h = hex.replace('#', '');
  const full = h.length === 3 ? [...h].map((ch) => ch + ch).join('') : h;
  return [0, 2, 4].map((i) => parseInt(full.slice(i, i + 2), 16) || 0);
};

/** The line `offset` units to the side of a polyline (positive: to its right), for stripes and streaks. */
export function sideLine(p, offset) {
  const out = [];
  const n = p.length / 2;
  for (let i = 0; i < n; i++) {
    const a = Math.max(0, i - 1);
    const b = Math.min(n - 1, i + 1);
    const dx = p[b * 2] - p[a * 2];
    const dy = p[b * 2 + 1] - p[a * 2 + 1];
    const len = Math.hypot(dx, dy) || 1;
    out.push(p[i * 2] - (dy / len) * offset, p[i * 2 + 1] + (dx / len) * offset);
  }
  return out;
}

const tracePath = (context, p, scale, from = 0) => {
  context.beginPath();
  const start = Math.max(0, from - 2);
  context.moveTo(p[start] * scale, p[start + 1] * scale);
  for (let i = start + 2; i < p.length; i += 2) context.lineTo(p[i] * scale, p[i + 1] * scale);
  if (p.length - start === 2) context.lineTo(p[start] * scale + 0.01, p[start + 1] * scale);
  context.stroke();
};

const line = (context, p, scale, style, width, from = 0) => {
  context.strokeStyle = style;
  context.lineWidth = width * scale;
  tracePath(context, p, scale, from);
};

/** A small four-pointed twinkle. */
function twinkle(context, x, y, r) {
  context.beginPath();
  context.moveTo(x, y - r);
  context.quadraticCurveTo(x, y, x + r, y);
  context.quadraticCurveTo(x, y, x, y + r);
  context.quadraticCurveTo(x, y, x - r, y);
  context.quadraticCurveTo(x, y, x, y - r);
  context.fill();
}

/** A five-pointed star with soft round points. */
function star(context, x, y, r, turn) {
  context.beginPath();
  for (let i = 0; i < 10; i++) {
    const a = turn + (i / 10) * Math.PI * 2 - Math.PI / 2;
    const rr = i % 2 ? r * 0.48 : r;
    context.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr);
  }
  context.closePath();
  context.fill();
  context.stroke();
}

/** The magic wand: stars spaced evenly along the line, the same every time it's drawn (from where they fall). */
function starTrail(context, p, scale, c, w) {
  const colors = [c, mix(c, '#ffffff', 0.45), '#f7d24a'];
  context.lineWidth = Math.max(1, w * 0.06 * scale);
  context.strokeStyle = 'rgba(255, 255, 255, 0.85)';
  const step = w * 0.95;
  let carry = step; // a star at the very first point
  let n = 0;
  for (let i = 0; i < p.length; i += 2) {
    const [x0, y0] = i ? [p[i - 2], p[i - 1]] : [p[0], p[1]];
    const far = Math.hypot(p[i] - x0, p[i + 1] - y0);
    let along = step - carry;
    while (along <= far || (i === 0 && n === 0)) {
      const t = far ? along / far : 0;
      const x = x0 + (p[i] - x0) * t;
      const y = y0 + (p[i + 1] - y0) * t;
      const k = (n * 7) % 5;
      context.fillStyle = colors[n % 3];
      // Every other star sits a little to one side, so the trail sparkles instead of marching in a line.
      const side = (n % 2 ? 1 : -1) * w * 0.18;
      star(context, (x + side * 0.5) * scale, (y + side) * scale, w * (0.34 + k * 0.05) * scale, n * 0.7);
      n++;
      along += step;
      if (!far) break;
    }
    carry = far - (along - step);
  }
}

/**
 * Draws one brush line (not the crayon or pencil with pressure: sketches.js draws those). `from` is the point
 * index to start at for brushes drawn bit by bit; layered brushes always draw the whole line.
 */
export function drawBrush(context, { b, c, w, p, v, k }, scale, from = 0, paint = (_, color) => color) {
  // Wet paint (lines painted since 1.7) is drawn from the colors mixed while it was painted.
  if (b === 'paint' && v) return drawWet(context, { c, w, p }, k, scale, paint);
  context.save();
  context.lineCap = 'round';
  context.lineJoin = 'round';
  if (b === 'eraser') {
    context.globalCompositeOperation = 'destination-out';
    line(context, p, scale, '#000', w, from);
  } else if (b === 'pen') {
    line(context, p, scale, c, w, from);
  } else if (b === 'marker') {
    // Felt-tip ink is see-through: it darkens what it crosses (the whole line in one go, so it never doubles on itself).
    context.globalCompositeOperation = 'multiply';
    context.globalAlpha = 0.86;
    line(context, p, scale, c, w);
    context.globalAlpha = 0.22;
    line(context, sideLine(p, w * 0.4), scale, mix(c, '#2a1d14', 0.35), w * 0.14);
    line(context, sideLine(p, -w * 0.42), scale, mix(c, '#2a1d14', 0.25), w * 0.1);
    context.globalCompositeOperation = 'source-over';
    context.globalAlpha = 0.13;
    line(context, sideLine(p, -w * 0.12), scale, '#ffffff', w * 0.12);
  } else if (b === 'paint') {
    // Wet paint pools darker at its edges, then the middle, pigment settled into the paper's valleys, and bristles.
    line(context, p, scale, mix(c, '#3b2a1e', 0.2), w);
    line(context, p, scale, c, w * 0.84);
    context.globalAlpha = 0.55;
    line(context, p, scale, paint(context, mix(c, '#3b2a1e', 0.32), 'grain'), w * 0.92);
    const bristles = 9;
    for (let i = 0; i < bristles; i++) {
      const side = (i / (bristles - 1) - 0.5) * 0.78;
      const dark = i % 2 === 0;
      context.globalAlpha = 0.2 + ((i * 5) % 7) * 0.04;
      line(context, sideLine(p, side * w), scale, dark ? mix(c, '#3b2a1e', 0.24) : mix(c, '#ffffff', 0.3), w * (0.035 + ((i * 3) % 4) * 0.012));
    }
    context.globalAlpha = 0.4;
    line(context, sideLine(p, -0.14 * w), scale, mix(c, '#ffffff', 0.45), w * 0.06);
  } else if (b === 'rainbow') {
    const stripe = w / RIBBON.length;
    RIBBON.forEach((color, i) => line(context, sideLine(p, (i - (RIBBON.length - 1) / 2) * stripe), scale, color, stripe * 1.25));
  } else if (b === 'glow') {
    line(context, p, scale, mix(c, '#ffffff', 0.62), w * 2.1);
    line(context, p, scale, mix(c, '#ffffff', 0.3), w * 1.45);
    line(context, p, scale, c, w);
    line(context, p, scale, mix(c, '#ffffff', 0.78), w * 0.36);
  } else if (b === 'stars') {
    starTrail(context, p, scale, c, w);
  } else if (b === 'glitter') {
    line(context, p, scale, paint(context, c, 'glitter'), w, from);
    // A few twinkles along the line, always at the same points so a redraw looks the same.
    context.fillStyle = '#ffffff';
    for (let i = Math.max(0, from - 2); i < p.length; i += 2) {
      const k = (p[i] * 7 + p[i + 1] * 13) % 23;
      if (k > 3) continue;
      context.globalAlpha = 0.95;
      twinkle(context, (p[i] + ((k % 2) - 0.5) * w * 0.6) * scale, (p[i + 1] + (k - 1.5) * w * 0.15) * scale, w * (0.22 + k * 0.05) * scale);
    }
  } else {
    line(context, p, scale, paint(context, c, b), w, from);
  }
  context.restore();
}
