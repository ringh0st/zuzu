import { test } from 'node:test';
import assert from 'node:assert/strict';
import { BRUSHES, BRUSH_GROUPS, brushWidth, drawBrush, isLayered, mix, sideLine } from './brushes.js';
import { DRAW_COLORS, MIX_PAINTS, MORE_COLORS, mixPaints } from './palette.js';
import { PATTERNS, SCENES, SCENE_NAMES, drawScene } from './scenes.js';
import { cleanName, madeUpName } from './names.js';
import { newSketch, redoStroke, undoStroke } from './sketches.js';
import { readFileSync } from 'node:fs';
import { IDEAS, nextIdea } from './ideas.js';
import { LESSONS, lessonOf } from './lessons.js';

const channels = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));

/** A pretend 2D context that takes any drawing call and counts what was filled and stroked. */
function pretend() {
  const count = { fill: 0, stroke: 0 };
  const context = new Proxy(
    {},
    {
      get: (target, key) => {
        if (key === 'fill' || key === 'stroke') return () => count[key]++;
        if (key === 'fillRect') return () => count.fill++;
        if (key in target) return target[key];
        return key === 'createLinearGradient' || key === 'createRadialGradient' ? () => ({ addColorStop() {} }) : () => {};
      },
      set: (target, key, value) => {
        target[key] = value;
        return true;
      },
    },
  );
  return { context, count };
}

test('the tray shows every brush once, in its groups', () => {
  assert.deepEqual(BRUSH_GROUPS.flat().sort(), [...BRUSHES].sort());
  for (const brush of BRUSHES) assert.ok(brushWidth(brush, 20) > 0, brush);
  assert.ok(isLayered('stars') && isLayered('marker') && !isLayered('crayon'));
});

test('colors mix toward each other, and a line has sides', () => {
  assert.equal(mix('#000000', '#ffffff', 0.5), '#808080');
  assert.equal(mix('#ff0000', '#ff0000', 0.7), '#ff0000');
  assert.deepEqual(sideLine([0, 0, 10, 0], 5), [0, 5, 10, 5]);
});

test('the magic star brush puts stars along the whole line, more for a longer one', () => {
  const short = pretend();
  drawBrush(short.context, { b: 'stars', c: '#f284b5', w: 30, p: [0, 0, 60, 0] }, 1);
  const long = pretend();
  drawBrush(long.context, { b: 'stars', c: '#f284b5', w: 30, p: [0, 0, 300, 0, 300, 300] }, 1);
  assert.ok(short.count.fill >= 2);
  assert.ok(long.count.fill > short.count.fill * 4);
  const dot = pretend();
  drawBrush(dot.context, { b: 'stars', c: '#f284b5', w: 30, p: [10, 10] }, 1);
  assert.equal(dot.count.fill, 1, 'a tap leaves one star');
});

test('the paint pot mixes like paint', () => {
  assert.equal(mixPaints([]), null);
  const [red, yellow, blue, white] = MIX_PAINTS.map((p) => p.color);
  const [r, g, b] = channels(mixPaints([red, yellow]));
  assert.ok(r > 200 && g > 80 && g < 180 && b < 80, `red and yellow make orange (${r},${g},${b})`);
  const green = channels(mixPaints([yellow, blue]));
  assert.ok(green[1] > green[0] && green[1] > green[2], `yellow and blue make green (${green})`);
  const pink = channels(mixPaints([red, white]));
  assert.ok(pink[1] > channels(red)[1], 'white makes it lighter');
  assert.equal(mixPaints([red, red, red]), red);
});

test('the palette has no repeats and only proper colors', () => {
  const all = [...DRAW_COLORS.map((c) => c.color), ...MORE_COLORS];
  assert.equal(new Set(all).size, all.length);
  for (const c of all) assert.match(c, /^#[0-9a-f]{6}$/);
});

test('every background and pattern has a name and draws', () => {
  for (const id of [...SCENES, ...PATTERNS]) {
    assert.ok(SCENE_NAMES[id], id);
    const { context, count } = pretend();
    drawScene(context, id, 400);
    assert.ok(count.fill + count.stroke > 0, `${id} draws something`);
  }
});

test('undo then redo gives the same drawing back', () => {
  const mark = { c: '#000', w: 10, p: [0, 0, 5, 5] };
  const drawn = { ...newSketch('a'), strokes: [mark] };
  const taken = undoStroke(drawn);
  assert.equal(taken.strokes.length, 0);
  assert.deepEqual(redoStroke(taken, mark).strokes, [mark]);
});

test('a drawing name is kept tidy, and a made-up one is two friendly words', () => {
  assert.equal(cleanName('  Frog   house  '), 'Frog house');
  assert.equal(cleanName('x'.repeat(40)).length, 24);
  assert.equal(cleanName('   '), '');
  assert.match(madeUpName(() => 0), /^\w+ \w+$/);
});

test('little hands get a few of the brushes and colors, all of them real ones', async () => {
  const { LITTLE_BRUSHES } = await import('./brushes.js');
  const { LITTLE_COLORS } = await import('./palette.js');
  for (const brush of LITTLE_BRUSHES) assert.ok(BRUSHES.includes(brush), brush);
  assert.equal(LITTLE_COLORS.length, 8);
});

test('every idea shows stickers that exist and says something', () => {
  // stamps.js loads the Pals' drawings through Vite, so its sticker names are read from its source here.
  const source = readFileSync(new URL('./stamps.js', import.meta.url), 'utf8');
  const pictures = [...source.matchAll(/^  ([a-z]+): `/gm)].map((m) => m[1]);
  const pals = JSON.parse(source.match(/PAL_STAMPS = (\[[^\]]+\])/)[1].replaceAll("'", '"'));
  for (const idea of IDEAS) {
    assert.ok(idea.say.length > 5);
    assert.ok(idea.pictures.length >= 2);
    for (const name of idea.pictures) assert.ok(pictures.includes(name) || pals.includes(name), name);
  }
});

test('Lumi never gives the same idea twice in a row', () => {
  let last = nextIdea(null, () => 0.3);
  for (let i = 0; i < 50; i++) {
    const next = nextIdea(last, () => (i * 0.137) % 1);
    assert.notEqual(next, last);
    assert.ok(next >= 0 && next < IDEAS.length);
    last = next;
  }
});

test('every lesson has 3 to 5 steps, each a path on the sheet with words to say', () => {
  assert.equal(new Set(LESSONS.map((l) => l.id)).size, LESSONS.length);
  for (const lesson of LESSONS) {
    assert.ok(lesson.steps.length >= 3 && lesson.steps.length <= 5, lesson.id);
    for (const step of lesson.steps) {
      assert.ok(step.say);
      assert.match(step.d, /^M[-\d. ]+/);
      assert.doesNotMatch(step.d, /NaN|undefined/);
      // Absolute points stay on the 800×1000 sheet.
      for (const [, x, y] of step.d.matchAll(/[ML](-?[\d.]+)[ ,](-?[\d.]+)/g)) {
        assert.ok(x >= 0 && x <= 800 && y >= 0 && y <= 1000, `${lesson.id}: ${x} ${y}`);
      }
    }
  }
  assert.equal(lessonOf('lumi').name, 'Lumi');
  assert.equal(lessonOf('nope'), null);
});
