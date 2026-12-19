/**
 * Free drawings on a blank sheet: each is a list of marks on a 800×1000 sheet (so it can be redrawn at any size,
 * replayed, taken back mark by mark, and stays small to keep). A mark is a line { c, w, p } (drawn with a
 * brush other than the crayon it has `b`, see brushes.js; drawn with an Apple Pencil it also has `q`, how hard
 * it pressed at each point, 1-9: the line is thicker where it pressed; drawn with the mirror on, `m: 1`: it is
 * drawn twice, mirrored across the middle of the sheet), a sticker
 * { t: 'stamp', s, c, x, y, w, h } (older ones have one `size`), a bucket fill from a point { t: 'fill', c, x, y }
 * (it fills up to the lines drawn before it), or, in older drawings, a whole background { t: 'bg', c }.
 * Pure functions, no DOM.
 */
import { drawBrush } from './brushes.js';

export const SKETCH_W = 800;
export const SKETCH_H = 1000;
/** New drawings are wide (owner: the app is held sideways), 800×640; drawings from before 1.9 stay 800×1000. */
export const WIDE_H = 640;
/** How tall a drawing's sheet is, in the same units as its 800 width. */
export const sheetHeight = (sketch) => (sketch?.wide ? WIDE_H : SKETCH_H);

/** Crayon widths: thin for details (a 7-year-old's eyes and windows), medium, and a fat one for little hands. */
export const SIZES = [12, 26, 48];
export const DEFAULT_SIZE = 1;

export const newSketch = (id = `s${Date.now().toString(36)}`) => ({ id, wide: true, strokes: [], updated: Date.now(), created: Date.now() });

export const addStroke = (sketch, stroke) => ({ ...sketch, strokes: [...sketch.strokes, stroke], updated: Date.now() });
export const undoStroke = (sketch) => ({ ...sketch, strokes: sketch.strokes.slice(0, -1), updated: Date.now() });
/** Puts back the last mark taken away by Undo (the app keeps those in a list until a new mark is made). */
export const redoStroke = (sketch, mark) => ({ ...sketch, strokes: [...sketch.strokes, mark], updated: Date.now() });
export const clearSketch = (sketch) => ({ ...sketch, strokes: [], updated: Date.now() });
export const isBlank = (sketch) => !sketch?.strokes.length;

/** How many steps a replay has (a line's points, or one for a sticker or a background), so it can be drawn up to a point. */
export const stepsOf = (mark) => (mark.p ? mark.p.length / 2 : 1);

/** Moves the sticker at `index` to a new place, keeping its place in the order (so Undo still works the same). */
export const moveStamp = (sketch, index, x, y) => ({
  ...sketch,
  strokes: sketch.strokes.map((m, i) => (i === index ? { ...m, x, y } : m)),
  updated: Date.now(),
});

/**
 * Draws marks on a 2D canvas context scaled so the sheet fills `width` pixels, up to `limit` steps (a replay).
 * `paint(context, color)` gives the fill for a color (the crayon texture in the app); `stamp(context, mark,
 * scale)` draws a stamp.
 */
export function drawStrokes(context, strokes, width, { paint = (_, color) => color, stamp = () => {}, fill = () => {}, limit = Infinity, skip = -1 } = {}) {
  const scale = width / SKETCH_W;
  // The background first: the newest one poured so far.
  let reached = 0;
  let background = null;
  for (const mark of strokes) {
    if (reached >= limit) break;
    if (mark.t === 'bg') background = mark;
    reached += stepsOf(mark);
  }
  if (background) {
    context.fillStyle = paint(context, background.c, 'fill');
    context.fillRect(0, 0, width, context.canvas?.height ?? (width / SKETCH_W) * SKETCH_H);
  }
  let left = limit;
  for (const [i, mark] of strokes.entries()) {
    if (left <= 0) return;
    const steps = stepsOf(mark);
    if (mark.t === 'bg' || i === skip) {
      left -= steps;
      continue;
    }
    if (mark.t === 'stamp') stamp(context, mark, scale);
    else if (mark.t === 'fill') fill(context, mark, scale, strokes.slice(0, i));
    else drawStroke(context, steps <= left ? mark : { ...mark, p: mark.p.slice(0, Math.max(2, Math.floor(left) * 2)), q: mark.q?.slice(0, Math.max(1, Math.floor(left))) }, scale, 0, paint);
    left -= steps;
  }
}

/** How wide a pencil line is where it pressed `q` (1 light … 9 hard): from about half to one and a half times. */
export const pressedWidth = (w, q) => w * (0.4 + (q / 9) * 1.1);

/** The pressure of a pointer as 1-9 (a finger or a mouse has none: null). */
export const pressureOf = (event) => (event.pointerType === 'pen' && event.pressure > 0 ? Math.max(1, Math.min(9, Math.round(event.pressure * 9))) : null);

/**
 * One crayon line, or its newest bit when `from` (a point index) is given. A crayon is laid down twice: a
 * wider pass that only touches the paper's highest bumps (its soft, broken rim), then the waxy middle.
 */
export function drawStroke(context, mark, scale, from = 0, paint = (_, color) => color) {
  const { b, c, w, p, q, m } = mark;
  if (m) drawStroke(context, { b, c, w, q, v: mark.v, k: mark.k2, p: p.map((v, i) => (i % 2 ? v : SKETCH_W - v)) }, scale, from, paint);
  // The crayon and the pencil are drawn here (with an Apple Pencil's pressure); every other brush in brushes.js.
  if (b && b !== 'pencil') return drawBrush(context, { b, c, w, p, v: mark.v, k: mark.k }, scale, from, paint);
  context.lineCap = 'round';
  context.lineJoin = 'round';
  if (b) return pass(context, mark, scale, from, paint(context, c, b), 1);
  pass(context, mark, scale, from, paint(context, c, 'edge'), 1);
  pass(context, mark, scale, from, paint(context, c, 'crayon'), 0.72);
}

function pass(context, { w, p, q }, scale, from, style, part) {
  context.strokeStyle = style;
  context.fillStyle = style;
  context.lineWidth = w * part * scale;
  if (p.length === 2) {
    context.beginPath();
    context.arc(p[0] * scale, p[1] * scale, ((q ? pressedWidth(w, q[0]) : w) * part * scale) / 2, 0, Math.PI * 2);
    context.fill();
    return;
  }
  if (q) {
    // A pencil line: each bit as wide as the pencil pressed there (round ends keep the joins smooth).
    for (let i = Math.max(2, from); i < p.length; i += 2) {
      context.lineWidth = pressedWidth(w, (q[i / 2 - 1] + q[i / 2]) / 2) * part * scale;
      context.beginPath();
      context.moveTo(p[i - 2] * scale, p[i - 1] * scale);
      context.lineTo(p[i] * scale, p[i + 1] * scale);
      context.stroke();
    }
    return;
  }
  context.beginPath();
  const start = Math.max(0, from - 2);
  context.moveTo(p[start] * scale, p[start + 1] * scale);
  for (let i = start + 2; i < p.length; i += 2) context.lineTo(p[i] * scale, p[i + 1] * scale);
  context.stroke();
}
