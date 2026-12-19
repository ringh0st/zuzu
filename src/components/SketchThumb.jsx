import { useEffect, useRef } from 'react';
import { loadStickerImages } from '../stamps.js';
import { PICTURE_W, later, made, paint, pictureHeight } from '../sketchPictures.js';

/** A free drawing as a small picture (on Home's gallery card and the walls). */
export default function SketchThumb({ sketch }) {
  const canvas = useRef(null);
  useEffect(() => {
    let isOn = true;
    const show = (picture) => {
      const c = canvas.current;
      if (!isOn || !c) return;
      if (c.height !== picture.height) c.height = picture.height;
      const context = c.getContext('2d');
      context.clearRect(0, 0, c.width, c.height);
      context.drawImage(picture, 0, 0);
      c.classList.add('ready');
    };
    const make = () => {
      if (!isOn) return;
      const picture = paint(sketch);
      made.set(sketch, picture);
      show(picture);
    };
    const ready = made.get(sketch);
    if (ready) show(ready);
    else later(make);
    // Stickers draw once their pictures have loaded; then the small picture is painted again with them.
    if (!ready && sketch.strokes.some((mark) => mark.t === 'stamp')) loadStickerImages().then(() => isOn && later(make));
    return () => {
      isOn = false;
    };
  }, [sketch]);
  return <canvas ref={canvas} width={PICTURE_W} height={pictureHeight(sketch)} className="sketch-thumb" aria-hidden="true" />;
}
