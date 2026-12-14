import test from 'node:test';
import assert from 'node:assert/strict';
import { LANES, bakeWet, dabsOf, mixPaint } from './wetPaint.js';

const rgb = (n) => [(n >> 16) & 255, (n >> 8) & 255, n & 255];

test('paints mix like pigments: yellow and blue make green, red and yellow orange', () => {
  const [r, g, b] = rgb(mixPaint(0xf7cf3d, 0x3f6fd8, 0.5));
  assert.ok(g > r && g > b, `yellow + blue should be green, got ${[r, g, b]}`);
  const [r2, g2, b2] = rgb(mixPaint(0xe8524f, 0xf7cf3d, 0.5));
  assert.ok(r2 > g2 && g2 > b2 + 40, `red + yellow should be orange, got ${[r2, g2, b2]}`);
});

test('dabs along a line are the same whether the line is whole or still growing', () => {
  const p = [10, 10, 60, 30, 140, 20, 200, 90];
  const whole = dabsOf(p, 30);
  const part = dabsOf(p.slice(0, 6), 30);
  assert.deepEqual(whole.slice(0, part.length), part);
});

test('a wet line over blue picks up blue (and over bare paper keeps its own color)', () => {
  const blue = 0x3f6fd8;
  const wet = { loaded: 0xf7cf3d, sides: [{ paint: Array(LANES).fill(0xf7cf3d), done: 1 }], under: (x) => (x > 100 ? [blue, 1] : null) };
  const stroke = { c: '#f7cf3d', w: 30, p: [0, 50, 300, 50], k: [] };
  bakeWet(stroke, wet);
  const mixed = [];
  for (let i = 0; i < stroke.k.length; i += 3) mixed.push(stroke.k[i]);
  assert.ok(mixed.length > 0, 'something mixed');
  const first = Math.min(...mixed);
  const atX = dabsOf(stroke.p, 30)[first][0];
  assert.ok(atX > 100, `mixing starts over the blue, not before (dab at ${atX})`);
  const [r, g, b] = rgb(stroke.k.at(-1));
  assert.ok(g > b && g > 100, `yellow dragged through blue turns green, got ${[r, g, b]}`);
});
