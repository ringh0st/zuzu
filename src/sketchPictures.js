import { SKETCH_W, drawStrokes, sheetHeight } from './sketches.js';
import { drawStamp } from './stamps.js';
import { crayonPaint } from './crayonTexture.js';
import { drawFill } from './fillMarks.js';
import { drawScene } from './scenes.js';

export const PICTURE_W = SKETCH_W / 3;
/** A drawing's small picture is as tall as its sheet (wide drawings are shorter). */
export const pictureHeight = (sketch) => Math.round(sheetHeight(sketch) / 3);

/**
 * Small pictures already made, by drawing (a drawing is a new object whenever it changes, so an old picture is never
 * shown for a changed drawing). Repainting every crayon line is slow on a phone (owner: going Home from Draw took
 * 3–4 seconds, as Home redrew the newest drawings line by line), so each is painted once and then only copied.
 */
export const made = new WeakMap();

/** Paints a drawing's small picture onto its own canvas. */
export function paint(sketch) {
  const picture = document.createElement('canvas');
  picture.width = PICTURE_W;
  picture.height = pictureHeight(sketch);
  const context = picture.getContext('2d');
  drawScene(context, sketch.scene, PICTURE_W, picture.height);
  // The drawing on its own layer over the background, so the eraser's marks don't take the background off.
  const layer = document.createElement('canvas');
  layer.width = PICTURE_W;
  layer.height = picture.height;
  drawStrokes(layer.getContext('2d'), sketch.strokes, PICTURE_W, {
    paint: crayonPaint,
    stamp: (ctx, mark, scale) => drawStamp(ctx, mark, scale, crayonPaint),
    fill: drawFill,
  });
  context.drawImage(layer, 0, 0);
  return picture;
}

/**
 * Pictures still to paint wait their turn, one per task after the screen has been drawn, so a screen full of them
 * (Home, the walls) shows at once and stays answerable to a tap while they fill in.
 */
const waiting = [];
let isWorking = false;
function work() {
  const next = waiting.shift();
  if (!next) {
    isWorking = false;
    return;
  }
  next();
  setTimeout(work, 0);
}
export function later(job) {
  waiting.push(job);
  if (isWorking) return;
  isWorking = true;
  requestAnimationFrame(() => setTimeout(work, 0));
}


/**
 * Leaving a sheet: the drawing is already on screen, so its small picture is the sheet shrunk (background, then the
 * marks), which takes a moment instead of painting every line again.
 */
export function rememberPicture(sketch, ...canvases) {
  const layers = canvases.filter((c) => c?.width);
  if (!sketch || !layers.length) return;
  const picture = document.createElement('canvas');
  picture.width = PICTURE_W;
  picture.height = pictureHeight(sketch);
  const context = picture.getContext('2d');
  context.imageSmoothingQuality = 'high';
  for (const layer of layers) context.drawImage(layer, 0, 0, PICTURE_W, picture.height);
  made.set(sketch, picture);
}
