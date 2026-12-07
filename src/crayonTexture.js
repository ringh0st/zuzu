/**
 * Makes a line look like what drew it, not a flat marker: each color is painted through a small tile of that
 * color (made once per color and kind, and kept):
 * - crayon: paper showing through in speckles and streaks, like wax;
 * - pencil: a finer grain, lighter where the paper's tooth shows;
 * - glitter: the color with sparkles of white, gold and pink in it (the gold glitter crayon too).
 */
import { GLITTER } from './book.js';

const tiles = new Map();
const SPARKLES = ['#fffbe6', '#ffffff', '#f7a8c8', '#ffe9a8', '#ffffff'];

export function crayonPaint(context, color, kind = 'crayon') {
  const isGlitter = kind === 'glitter' || color === GLITTER;
  const key = `${isGlitter ? 'glitter' : kind}:${color}`;
  if (!tiles.has(key)) {
    const tile = document.createElement('canvas');
    tile.width = tile.height = 96;
    const t = tile.getContext('2d');
    // Seeded, so the same color always has the same grain.
    let seed = [...key].reduce((sum, ch) => sum * 31 + ch.charCodeAt(0), 7) % 2147483647;
    const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    t.fillStyle = color === GLITTER ? '#f2c14a' : color;
    t.fillRect(0, 0, 96, 96);
    if (isGlitter) {
      for (let i = 0; i < 90; i++) {
        t.fillStyle = SPARKLES[i % SPARKLES.length];
        t.globalAlpha = 0.55 + random() * 0.45;
        t.beginPath();
        t.arc(random() * 96, random() * 96, 0.6 + random() * 1.6, 0, Math.PI * 2);
        t.fill();
      }
      t.globalAlpha = 1;
    }
    t.globalCompositeOperation = 'destination-out';
    if (kind === 'pencil') {
      for (let i = 0; i < 900; i++) {
        t.globalAlpha = 0.15 + random() * 0.45;
        t.fillRect(random() * 96, random() * 96, 1, 1);
      }
    } else if (!isGlitter || color === GLITTER) {
      for (let i = 0; i < 520; i++) {
        t.globalAlpha = 0.25 + random() * 0.6;
        t.fillRect(random() * 96, random() * 96, 1 + random() * 1.6, 1 + random() * 1.2);
      }
      t.globalAlpha = 0.16;
      t.lineWidth = 1;
      for (let i = 0; i < 26; i++) {
        const x = random() * 96;
        const y = random() * 96;
        t.beginPath();
        t.moveTo(x, y);
        t.lineTo(x + 10 + random() * 14, y - 5 - random() * 6);
        t.stroke();
      }
    }
    tiles.set(key, tile);
  }
  return context.createPattern(tiles.get(key), 'repeat');
}
