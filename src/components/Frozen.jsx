import { cloneElement, useEffect, useReducer, useRef } from 'react';
import { getReady, keepPicture, keptPicture } from '../keptPictures.js';

/**
 * A painted SVG made into a plain picture once (owner: going Home took 3–4 seconds on an iPhone). The watercolor
 * look comes from SVG filters (noise, wobble, pooled edges), and an iPhone paints those again, slowly, every time
 * they show and every frame something inside them moves. So the first time a painting shows it is drawn live, then
 * copied into a PNG at its size on screen, and from then on (this time and every later time) an <img> of that PNG
 * is shown instead. `name` says what is painted (with the day or night look added here), so a different painting
 * never reuses another's picture. Where the browser can't copy it, the live SVG simply stays.
 */
const pictures = new Map(); // key → object URL, or null while being made / when it can't be made

// The day or night look, and which way the screen is held (a picture is made at its size on screen).
const lookOf = () =>
  `${document.documentElement.dataset.theme || 'day'}|${window.innerWidth > window.innerHeight ? 'wide' : 'tall'}`;

export default function Frozen({ name, children }) {
  const key = `${name}|${lookOf()}`;
  const svgRef = useRef(null);
  const [, refresh] = useReducer((n) => n + 1, 0);
  if (!pictures.get(key) && keptPicture(`frozen|${key}|${window.innerWidth}`)) pictures.set(key, keptPicture(`frozen|${key}|${window.innerWidth}`));
  const url = pictures.get(key);

  useEffect(() => {
    if (pictures.has(key)) return undefined;
    let stopped = false;
    pictures.set(key, null);
    // After the live painting has shown, so making the picture never holds up the screen it is on.
    const timer = setTimeout(() => {
      const svg = svgRef.current;
      if (!svg) return void pictures.delete(key);
      picture(svg, `frozen|${key}|${window.innerWidth}`)
        .then((made) => {
          pictures.set(key, made);
          if (!stopped) refresh();
        })
        .catch(() => {}); // stays live
    }, 120);
    return () => {
      stopped = true;
      clearTimeout(timer);
      if (pictures.get(key) === null && !svgRef.current) pictures.delete(key);
    };
  }, [key]);

  if (url) {
    const { className, style } = children.props;
    return (
      <img
        className={`${className ?? ''} frozen`}
        style={style}
        src={url}
        alt=""
        aria-hidden="true"
        draggable="false"
      />
    );
  }
  return cloneElement(children, { ref: svgRef });
}

/** The SVG as it looks now (CSS variables filled in), drawn into a PNG at its size on screen. */
async function picture(svg, keepAs) {
  const width = svg.clientWidth || svg.getBoundingClientRect().width;
  const height = svg.clientHeight || svg.getBoundingClientRect().height;
  if (!width || !height) throw new Error('not shown');
  const scale = Math.min(window.devicePixelRatio || 1, 3);
  const copy = svg.cloneNode(true);
  copy.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
  copy.setAttribute('width', width);
  copy.setAttribute('height', height);
  copy.removeAttribute('class');
  copy.removeAttribute('style');
  const css = getComputedStyle(svg);
  const markup = new XMLSerializer()
    .serializeToString(copy)
    .replace(/var\((--[\w-]+)\)/g, (_, v) => css.getPropertyValue(v).trim() || 'none');
  const image = new Image();
  image.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(markup)}`;
  await image.decode();
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(width * scale);
  canvas.height = Math.round(height * scale);
  canvas.getContext('2d').drawImage(image, 0, 0, canvas.width, canvas.height);
  const blob = await new Promise((done, fail) =>
    canvas.toBlob((b) => (b ? done(b) : fail(new Error('no picture'))), 'image/png'),
  );
  keepPicture(keepAs, blob);
  const url = URL.createObjectURL(blob);
  // Ready to draw before it takes the live painting's place, so the swap never shows an empty frame.
  await getReady(url);
  return url;
}
