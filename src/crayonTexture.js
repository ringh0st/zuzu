/**
 * Makes a line look like what drew it, not a flat marker. Real paper has a tooth: tiny hills and valleys.
 * A crayon or a pencil leaves its color on the hills and skips the valleys, so the paper shows through in a
 * grain that stays put however often the line goes over it. Each color is painted through a tile of that grain
 * (made once per color and kind, and kept):
 * - crayon: wax on the hills, the valleys left white, a little uneven in color;
 * - edge: the crayon's rim, where it only touches the highest hills (so its edge is soft and broken);
 * - pencil: a finer grain with more paper showing, a little streaky along the way it was drawn;
 * - fill: the bucket: nearly solid, with only the deepest valleys showing;
 * - grain: pigment settling in the valleys (laid over paint, a see-through tile of a darker shade);
 * - glitter: the color with sparkles of white, gold and pink in it (the gold glitter crayon too).
 * Holes are fully clear, so a line drawn over itself bit by bit keeps its grain instead of filling in.
 */
import { GLITTER } from './book.js';

const SIDE = 192;
const tiles = new Map();
const SPARKLES = ['#fffbe6', '#ffffff', '#f7a8c8', '#ffe9a8', '#ffffff'];

/** How much of the paper shows through, per kind (the share of valleys left clear). */
const HOLES = { crayon: 0.17, edge: 0.42, pencil: 0.34, fill: 0.05 };

/** Seamless value noise: `cells` across the tile, smooth between them. */
function noise(cells, random, stretch = 1) {
  const across = cells;
  const down = Math.max(1, Math.round(cells / stretch));
  const grid = Array.from({ length: across * down }, random);
  const out = new Float32Array(SIDE * SIDE);
  const ease = (t) => t * t * (3 - 2 * t);
  for (let y = 0; y < SIDE; y++) {
    const gy = (y / SIDE) * down;
    const y0 = Math.floor(gy);
    const ty = ease(gy - y0);
    for (let x = 0; x < SIDE; x++) {
      const gx = (x / SIDE) * across;
      const x0 = Math.floor(gx);
      const tx = ease(gx - x0);
      const at = (i, j) => grid[(j % down) * across + (i % across)];
      const top = at(x0, y0) + (at(x0 + 1, y0) - at(x0, y0)) * tx;
      const bottom = at(x0, y0 + 1) + (at(x0 + 1, y0 + 1) - at(x0, y0 + 1)) * tx;
      out[y * SIDE + x] = top + (bottom - top) * ty;
    }
  }
  return out;
}

/** The paper's tooth, 0 (deep valley) … 1 (hilltop): a few sizes of bumps and a faint run of fibers. */
let tooth = null;
function paperTooth() {
  if (tooth) return tooth;
  let seed = 4242;
  const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const layers = [
    [noise(24, random), 0.18],
    [noise(48, random), 0.32],
    [noise(96, random), 0.32],
    [noise(192, random), 0.18],
  ];
  const fibers = noise(64, random, 6);
  const fine = noise(96, random);
  tooth = { field: new Float32Array(SIDE * SIDE), fibers, fine, broad: noise(4, random) };
  for (let i = 0; i < SIDE * SIDE; i++) tooth.field[i] = layers.reduce((sum, [n, k]) => sum + n[i] * k, 0) * 0.85 + fibers[i] * 0.15;
  return tooth;
}

/** The height a share `share` of the tooth lies under. */
const levels = new Map();
function levelUnder(field, share) {
  const key = `${field === paperTooth().field ? 'f' : 'p'}${share}`;
  if (!levels.has(key)) {
    const sorted = Float32Array.from(field).sort();
    levels.set(key, sorted[Math.floor(share * (sorted.length - 1))]);
  }
  return levels.get(key);
}

const rgbOf = (hex) => {
  const h = hex.replace('#', '');
  const full = h.length === 3 ? [...h].map((ch) => ch + ch).join('') : h;
  return [0, 2, 4].map((i) => parseInt(full.slice(i, i + 2), 16) || 0);
};

function makeTile(color, kind) {
  const tile = document.createElement('canvas');
  tile.width = tile.height = SIDE;
  const t = tile.getContext('2d');
  const isGlitter = kind === 'glitter';
  const base = color === GLITTER ? '#f2c14a' : color;
  const { field, fine, broad } = paperTooth();
  if (isGlitter && color !== GLITTER) {
    t.fillStyle = base;
    t.fillRect(0, 0, SIDE, SIDE);
  } else {
    const [r, g, b] = rgbOf(base);
    const image = t.createImageData(SIDE, SIDE);
    const d = image.data;
    // The pencil's grain is finer: its point finds the small bumps too.
    const height = kind === 'pencil' ? field.map((v, i) => v * 0.55 + fine[i] * 0.45) : field;
    const floor = kind === 'grain' ? 0 : levelUnder(height, HOLES[kind] ?? HOLES.crayon);
    for (let i = 0; i < SIDE * SIDE; i++) {
      const h = height[i];
      let alpha;
      if (kind === 'grain') alpha = Math.max(0, Math.min(1, (0.62 - h) * 2.4)) * 0.75;
      else alpha = Math.max(0, Math.min(1, (h - floor) / 0.045));
      // Wax and graphite go on a little unevenly: darker where pressed into the hills, lighter in broad patches.
      const k = kind === 'grain' ? 1 : 1.04 - Math.min(0.12, (h - floor) * 0.5) + (broad[i] - 0.5) * 0.1;
      d[i * 4] = Math.min(255, r * k);
      d[i * 4 + 1] = Math.min(255, g * k);
      d[i * 4 + 2] = Math.min(255, b * k);
      d[i * 4 + 3] = alpha * 255;
    }
    t.putImageData(image, 0, 0);
  }
  if (isGlitter || color === GLITTER) {
    let seed = [...color].reduce((sum, ch) => sum * 31 + ch.charCodeAt(0), 7) % 2147483647;
    const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    t.globalCompositeOperation = 'source-atop';
    for (let i = 0; i < 260; i++) {
      t.fillStyle = SPARKLES[i % SPARKLES.length];
      t.globalAlpha = 0.55 + random() * 0.45;
      t.beginPath();
      t.arc(random() * SIDE, random() * SIDE, 0.6 + random() * 1.6, 0, Math.PI * 2);
      t.fill();
    }
  }
  return tile;
}

/**
 * The tile drawn once at the size it shows on this canvas. A pattern scaled by a transform leaves thin seams
 * between its tiles in Safari (white hairlines across the crayon once a picture is zoomed in), so the pattern
 * itself is never scaled: the tile is.
 */
function sizedTile(color, kind, size) {
  const key = `${kind}:${color}:${size}`;
  if (!tiles.has(key)) {
    const baseKey = `${kind}:${color}`;
    if (!tiles.has(baseKey)) tiles.set(baseKey, makeTile(color, kind));
    if (size === SIDE) return tiles.get(baseKey);
    const tile = document.createElement('canvas');
    tile.width = tile.height = size;
    const t = tile.getContext('2d');
    t.imageSmoothingQuality = 'high';
    t.drawImage(tiles.get(baseKey), 0, 0, size, size);
    tiles.set(key, tile);
  }
  return tiles.get(key);
}

export function crayonPaint(context, color, kind = 'crayon') {
  // The grain is the paper's, so it keeps one size on the sheet: a little bigger on a bigger canvas. A canvas made
  // sharper for a closer look (`grainZoom`) gets the same grain drawn bigger, so zooming never changes the crayon's
  // look (owner: zooming in and out, the color seemed to move).
  const zoom = context.canvas?.grainZoom ?? 1;
  const k = Math.max(0.7, Math.min(1.6, (context.canvas?.width ?? 1200) / zoom / 1200));
  const size = Math.min(1536, Math.round((Math.round((SIDE * k) / 8) * 8) * zoom));
  return context.createPattern(sizedTile(color, kind, size), 'repeat');
}
