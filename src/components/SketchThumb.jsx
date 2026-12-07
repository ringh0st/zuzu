import { useEffect, useRef } from 'react';
import { SKETCH_H, SKETCH_W, drawStrokes } from '../sketches.js';
import { drawStamp, loadStickerImages } from '../stamps.js';
import { crayonPaint } from '../crayonTexture.js';
import { drawFill } from '../fillMarks.js';
import { drawScene } from '../scenes.js';

/** A free drawing as a small picture (on the walls). */
export default function SketchThumb({ sketch }) {
  const canvas = useRef(null);
  useEffect(() => {
    const draw = () => {
      const c = canvas.current;
      if (!c) return;
      const context = c.getContext('2d');
      context.clearRect(0, 0, c.width, c.height);
      drawScene(context, sketch.scene, c.width);
      // The drawing on its own layer over the background, so the eraser's marks don't take the background off.
      const layer = document.createElement('canvas');
      layer.width = c.width;
      layer.height = c.height;
      drawStrokes(layer.getContext('2d'), sketch.strokes, c.width, {
        paint: crayonPaint,
        stamp: (ctx, mark, scale) => drawStamp(ctx, mark, scale, crayonPaint),
        fill: drawFill,
      });
      context.drawImage(layer, 0, 0);
    };
    draw();
    if (sketch.strokes.some((mark) => mark.t === 'stamp')) loadStickerImages().then(draw);
  }, [sketch]);
  return <canvas ref={canvas} width={SKETCH_W / 3} height={SKETCH_H / 3} className="sketch-thumb" aria-hidden="true" />;
}
