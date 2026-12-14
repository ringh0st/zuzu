/**
 * The painted look (owner: the mockups' meadow and Pals, "mixed" with the watercolor tools she picked). Everything
 * the interface is made of, keys, cards, dialogs, the paper itself, is a small watercolor painting made here in
 * code as an SVG picture: a wash whose edge wobbles, that is thinner in places and pools darker at its rim, under a
 * hand-drawn ink line. `installPaint` puts them on the page as CSS variables (`--w-*`), for day and night, so the
 * stylesheet only picks them by name (`background: var(--key) center / 100% 100% no-repeat`).
 */

import { getReady, keepPicture, keptPicture } from './keptPictures.js';

const INK = '#3b2d24';
const svgUrl = (svg) => `url("data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}")`;

/** The two filters every painting shares: `w` for the wash, `k` for the ink line. */
const filters = (seed, wobble, size = 120) => `
<filter id="w" x="-8%" y="-8%" width="116%" height="116%">
  <feTurbulence type="fractalNoise" baseFrequency="${(4.2 / size).toFixed(4)}" numOctaves="3" seed="${seed}" result="n"/>
  <feDisplacementMap in="SourceGraphic" in2="n" scale="${wobble}" xChannelSelector="R" yChannelSelector="G" result="wob"/>
  <feTurbulence type="fractalNoise" baseFrequency="${(3.2 / size).toFixed(4)}" numOctaves="2" seed="${seed + 7}" result="n2"/>
  <feColorMatrix in="n2" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 0.5 0.78" result="thin"/>
  <feComposite in="wob" in2="thin" operator="in" result="washed"/>
  <feMorphology in="wob" operator="erode" radius="2.2" result="inner"/>
  <feComposite in="wob" in2="inner" operator="out" result="rim"/>
  <feColorMatrix in="rim" type="matrix" values=".72 0 0 0 0  0 .72 0 0 0  0 0 .72 0 0  0 0 0 .6 0" result="pool"/>
  <feMerge><feMergeNode in="washed"/><feMergeNode in="pool"/></feMerge>
</filter>
<filter id="k" x="-8%" y="-8%" width="116%" height="116%">
  <feTurbulence type="fractalNoise" baseFrequency="0.06" numOctaves="2" seed="${seed + 3}" result="n"/>
  <feDisplacementMap in="SourceGraphic" in2="n" scale="3.2" xChannelSelector="R" yChannelSelector="G"/>
</filter>`;

/**
 * A painted rounded patch, stretched to whatever it backs. `ink` draws the hand line round it (twice, the second
 * lighter and a little off, as a hand goes over a line again).
 */
export function patch(fill, { w = 120, h = 120, r = 7, ink = INK, line = 2.4, seed = 3, wobble = 7, inset = 7 } = {}) {
  const x = inset;
  const y = inset;
  const pw = w - inset * 2;
  const ph = h - inset * 2;
  const outline = ink
    ? `<g filter="url(#k)" fill="none" stroke="${ink}" stroke-linecap="round" stroke-linejoin="round">
         <rect x="${x}" y="${y}" width="${pw}" height="${ph}" rx="${r}" stroke-width="${line}" vector-effect="non-scaling-stroke"/>
         <rect x="${x + 1.5}" y="${y + 1}" width="${pw - 2}" height="${ph - 1.5}" rx="${r}" stroke-width="${line * 0.5}" stroke-opacity=".35" vector-effect="non-scaling-stroke"/>
       </g>`
    : '';
  return svgUrl(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" preserveAspectRatio="none"><defs>${filters(seed, wobble, Math.max(w, h))}</defs>
    <rect x="${x + 1.5}" y="${y + 2}" width="${pw - 1}" height="${ph - 1}" rx="${r}" fill="${fill}" filter="url(#w)"/>${outline}</svg>`);
}

/** A round blob of paint, for a color to pick: never quite a circle, darker where the paint pooled. */
const blobs = new Map();
export function paintBlob(color) {
  if (!blobs.has(color)) {
    const seed = [...color].reduce((sum, c) => sum + c.charCodeAt(0), 0) % 50;
    const edge = color.toLowerCase() === '#ffffff' ? `<circle cx="50" cy="50" r="38" fill="none" stroke="${INK}" stroke-opacity=".35" stroke-width="2" filter="url(#k)"/>` : '';
    blobs.set(
      color,
      svgUrl(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><defs>${filters(seed, 9)}</defs>
        <circle cx="50" cy="51" r="39" fill="${color}" filter="url(#w)"/>
        <ellipse cx="38" cy="36" rx="11" ry="7" fill="#fff" opacity=".35" filter="url(#w)"/>${edge}</svg>`),
    );
  }
  return blobs.get(color);
}

/** Watercolor paper: a warm sheet with soft blooms and fine fibers, tiled under everything. */
function paper(base, bloom, fiber, strength = 0.5) {
  return svgUrl(`<svg xmlns="http://www.w3.org/2000/svg" width="360" height="360"><defs>
    <filter id="p" x="0" y="0" width="100%" height="100%">
      <feTurbulence type="fractalNoise" baseFrequency="0.012" numOctaves="3" seed="2" stitchTiles="stitch" result="big"/>
      <feColorMatrix in="big" type="matrix" values="0 0 0 0 ${bloom[0]}  0 0 0 0 ${bloom[1]}  0 0 0 0 ${bloom[2]}  0 0 0 1.6 -0.55" result="blooms"/>
      <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed="5" stitchTiles="stitch" result="fine"/>
      <feColorMatrix in="fine" type="matrix" values="0 0 0 0 ${fiber[0]}  0 0 0 0 ${fiber[1]}  0 0 0 0 ${fiber[2]}  0 0 0 0.9 -0.42" result="fibers"/>
      <feMerge><feMergeNode in="blooms"/><feMergeNode in="fibers"/></feMerge>
    </filter></defs>
    <rect width="360" height="360" fill="${base}"/><rect width="360" height="360" filter="url(#p)" opacity="${strength}"/></svg>`);
}

/** Every painted piece, by name, in day and night colors. */
const PAINTS = {
  key: { day: '#fbf4e6', night: '#3a332b' },
  keyOn: { day: '#cfe9d6', night: '#2f5a44' },
  main: { day: '#5bb98a', night: '#3f9a6e' },
  soft: { day: '#f3e6cf', night: '#433a30' },
  card: { day: '#fffaf0', night: '#342e27' },
  yellow: { day: '#f8d27a', night: '#b48a3a' },
  pink: { day: '#f6b3cc', night: '#a85d7a' },
  orange: { day: '#f7b27f', night: '#b46a3c' },
  mint: { day: '#bfe6cf', night: '#3f7a5c' },
  wood: { day: '#c98e5a', night: '#7a5236' },
};

/** A color moved toward another (`t` 0 … 1), as #rrggbb. */
const toward = (color, other, t) => {
  const rgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
  const a = rgb(color);
  const b = rgb(other);
  return `#${a.map((v, i) => Math.round(v + (b[i] - v) * t).toString(16).padStart(2, '0')).join('')}`;
};

/**
 * The line round a painting is a deeper shade of its own color, never black (owner: "change the black border to
 * something more fit to the color scheme"), the same way every button's border is.
 */
const edgeOf = (fill, theme) => (theme === 'day' ? toward(fill, '#6b4226', 0.42) : toward(fill, '#0e0b08', 0.5));

export function installPaint(root = document.documentElement) {
  const later = [];
  for (const theme of ['day', 'night']) {
    const set = (name, value) => root.style.setProperty(`--w-${name}-${theme}`, value);
    for (const [name, colors] of Object.entries(PAINTS)) {
      const fill = colors[theme];
      const ink = edgeOf(fill, theme);
      // Keys are square-ish, cards and dialogs wide; each gets its own drawing so its corners stay round.
      const pieces = [
        [name, patch(fill, { ink, seed: name.length * 3 })],
        [`${name}-wide`, patch(fill, { w: 240, h: 120, r: 7, ink, seed: name.length * 5 })],
        [`${name}-card`, patch(fill, { w: 300, h: 300, r: 8, ink, line: 2.6, seed: name.length * 7, wobble: 9, inset: 8 })],
      ];
      for (const [piece, url] of pieces) {
        set(piece, url);
        const name = `paint|${theme}|${piece}`;
        const kept = keptPicture(name);
        if (kept) set(piece, `url("${kept}")`);
        else later.push({ theme, name, set: (value) => set(piece, value), url });
      }
    }
    set('paper', theme === 'day' ? paper('#f8f0e1', [0.86, 0.7, 0.48], [0.55, 0.42, 0.3]) : paper('#231f1a', [0.3, 0.24, 0.18], [0.5, 0.42, 0.33], 0.22));
    set('tray', theme === 'day' ? paper('#f3e7d0', [0.82, 0.64, 0.42], [0.55, 0.42, 0.3]) : paper('#2b261f', [0.32, 0.25, 0.19], [0.5, 0.42, 0.33], 0.22));
  }
  // Then each painting is made into a plain picture, one at a time while the opening screen plays, the look in use
  // first (owner: screens took seconds to show on an iPhone, which paints SVG filters again, slowly, every time).
  const now = root.dataset.theme || 'day';
  later.sort((a, b) => (a.theme === now ? 0 : 1) - (b.theme === now ? 0 : 1));
  const next = () => {
    const job = later.shift();
    if (!job) return;
    // The other look (day or night) waits a while: it isn't on screen, and the first seconds are the opening's.
    if (job.theme !== now && !next.waited) {
      next.waited = true;
      later.unshift(job);
      return void setTimeout(next, 8000);
    }
    flatten(job.url, job.name)
      .then(job.set)
      .catch(() => {}) // the SVG stays
      .finally(() => setTimeout(next, 0));
  };
  setTimeout(next, 300);
}

/** A painting's SVG drawn into a PNG, sharp enough for the biggest it is shown: 3 times its size, at most 720 pixels. */
async function flatten(url, keepAs) {
  const source = decodeURIComponent(url.slice('url("data:image/svg+xml;charset=utf-8,'.length, -2));
  const view = source.match(/viewBox="0 0 ([\d.]+) ([\d.]+)"/);
  const w = Number(view[1]);
  const h = Number(view[2]);
  const scale = Math.min(3, 720 / Math.max(w, h));
  const image = new Image();
  image.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(source.replace('<svg ', `<svg width="${w}" height="${h}" `))}`;
  await image.decode();
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(w * scale);
  canvas.height = Math.round(h * scale);
  canvas.getContext('2d').drawImage(image, 0, 0, canvas.width, canvas.height);
  const blob = await new Promise((done, fail) => canvas.toBlob((b) => (b ? done(b) : fail(new Error('no picture'))), 'image/png'));
  keepPicture(keepAs, blob);
  const made = URL.createObjectURL(blob);
  await getReady(made);
  return `url("${made}")`;
}
