/**
 * Turns line art into Picture Book pages. A page starts as a clean black-and-white drawing (art/pictures/<id>.png,
 * or .jpg/.webp) with an optional <id>.json ({ "name", "category" }) and an optional colored copy
 * (<id>-colors.png) that gives each part its color. Colors can also be set by part number in the json
 * ("colors": { "3": "#b9c4cf" }; `npm run pictures:preview` shows the numbers). For every drawing this finds each closed white area, closes
 * small gaps in the lines (and says where), leaves out specks too small to color, traces the areas and the lines
 * into smooth shapes, and writes src/pictures/<id>.svg and its entry in src/pictures.json.
 *
 *   npm run pictures            all drawings in art/pictures
 *   npm run pictures -- cat     only art/pictures/cat.*
 */
import { readdirSync, readFileSync, writeFileSync, existsSync } from 'node:fs';
import { join, resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';
import { Potrace } from 'potrace';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '../..');
const ART = join(root, 'art/pictures');
const OUT = join(root, 'src/pictures');
const LIST = join(root, 'src/pictures.json');

// The drawing is worked on at twice the page's size: 800 × 1000, or 1000 × 800 for a wide page ("wide": true in its
// json; owner: pages to color with the phone turned sideways). Set for each page by makePage.
let W = 1600;
let H = 2000;
const INK_LEVEL = 150; // darker than this is line
const GAP = 4; // lines are thickened this much (px) while finding areas, so gaps up to ~8px don't leak
const SPECK = 0.0005; // areas smaller than this share of the page aren't parts (an eye's shine, a dot)
const SMALL = 0.002; // parts smaller than this are hard for little fingers: reported
const SHADED = 0.008; // parts at least this big get a soft shadow once colored
const INK = '#2b2118';
const PALETTE = ['#f5923e', '#f7cf3d', '#a5d046', '#5bb7ea', '#f284b5', '#f7c39c', '#e8524f', '#c98a55', '#8fc95a', '#fbd3e2'];

async function grey(file) {
  const { data } = await sharp(file)
    .flatten({ background: '#ffffff' })
    .resize(W, H, { fit: 'contain', background: '#ffffff' })
    .greyscale()
    .raw()
    .toBuffer({ resolveWithObject: true });
  return data;
}

/** Grows a mask by r pixels (a square brush, done as two passes). */
function grow(mask, r) {
  const across = new Uint8Array(W * H);
  for (let y = 0; y < H; y++) {
    let last = -1e9;
    for (let x = 0; x < W; x++) {
      if (mask[y * W + x]) last = x;
      if (x - last <= r) across[y * W + x] = 1;
    }
    last = 1e9;
    for (let x = W - 1; x >= 0; x--) {
      if (mask[y * W + x]) last = x;
      if (last - x <= r) across[y * W + x] = 1;
    }
  }
  const out = new Uint8Array(W * H);
  for (let x = 0; x < W; x++) {
    let last = -1e9;
    for (let y = 0; y < H; y++) {
      if (across[y * W + x]) last = y;
      if (y - last <= r) out[y * W + x] = 1;
    }
    last = 1e9;
    for (let y = H - 1; y >= 0; y--) {
      if (across[y * W + x]) last = y;
      if (last - y <= r) out[y * W + x] = 1;
    }
  }
  return out;
}

/** Numbers each connected open area (0 = wall). */
function label(wall) {
  const labels = new Int32Array(W * H);
  const areas = [0];
  const stack = new Int32Array(W * H);
  let next = 1;
  for (let start = 0; start < W * H; start++) {
    if (wall[start] || labels[start]) continue;
    let top = 0;
    stack[top++] = start;
    labels[start] = next;
    let area = 0;
    while (top) {
      const i = stack[--top];
      area++;
      const x = i % W;
      for (const j of [x > 0 ? i - 1 : -1, x < W - 1 ? i + 1 : -1, i - W, i + W]) {
        if (j >= 0 && j < W * H && !wall[j] && !labels[j]) {
          labels[j] = next;
          stack[top++] = j;
        }
      }
    }
    areas.push(area);
    next++;
  }
  return { labels, areas };
}

/** Traces a mask (cropped to where it is) into one smooth path in page pixels. */
async function trace(mask, box) {
  const pad = 6;
  const x0 = Math.max(0, box.x0 - pad);
  const y0 = Math.max(0, box.y0 - pad);
  const w = Math.min(W, box.x1 + pad + 1) - x0;
  const h = Math.min(H, box.y1 + pad + 1) - y0;
  const pixels = Buffer.alloc(w * h, 255);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (mask[(y + y0) * W + x + x0]) pixels[y * w + x] = 0;
  const png = await sharp(pixels, { raw: { width: w, height: h, channels: 1 } }).png().toBuffer();
  const potrace = new Potrace({ turdSize: 12, optTolerance: 0.3, alphaMax: 1, threshold: 128 });
  await new Promise((done, fail) => potrace.loadImage(png, (error) => (error ? fail(error) : done())));
  const d = potrace.getPathTag().match(/ d="([^"]*)"/)?.[1] ?? '';
  // move it back to its place on the page
  return compact(d.replace(/(-?\d+\.?\d*) (-?\d+\.?\d*)/g, (all, x, y) => `${round(Number(x) + x0)} ${round(Number(y) + y0)}`));
}

/**
 * A path written small: whole numbers (the drawing is worked on at twice the page's size, so that is half a unit on
 * the page), no commas, no spaces around the letters. Whole scenes have hundreds of parts, and this keeps a page a
 * third smaller.
 */
export const compact = (d) =>
  d
    .replace(/-?\d+\.\d+/g, (n) => String(Math.round(Number(n))))
    .replace(/,\s*/g, ' ')
    .replace(/\s*([MLCZmlcz])\s*/g, '$1')
    .trim();
const round = (n) => Math.round(n * 10) / 10;

async function colorsFrom(file, parts) {
  const { data } = await sharp(file).flatten({ background: '#ffffff' }).resize(W, H, { fit: 'contain', background: '#ffffff' }).removeAlpha().raw().toBuffer({ resolveWithObject: true });
  return parts.map((part) => {
    const sums = [0, 0, 0];
    let n = 0;
    for (let k = 0; k < part.pixels.length; k += 7) {
      const i = part.pixels[k] * 3;
      sums[0] += data[i];
      sums[1] += data[i + 1];
      sums[2] += data[i + 2];
      n++;
    }
    return `#${sums.map((s) => Math.round(s / n).toString(16).padStart(2, '0')).join('')}`;
  });
}

async function makePage(id, file) {
  const about = existsSync(join(ART, `${id}.json`)) ? JSON.parse(readFileSync(join(ART, `${id}.json`), 'utf8')) : {};
  [W, H] = about.wide ? [2000, 1600] : [1600, 2000];
  const g = await grey(file);
  const ink = new Uint8Array(W * H);
  for (let i = 0; i < W * H; i++) ink[i] = g[i] < INK_LEVEL ? 1 : 0;
  const wall = grow(ink, GAP);
  const { labels, areas } = label(wall);
  const page = W * H;

  // the parts: open areas big enough to color, in reading order (top to bottom)
  const parts = [];
  for (let n = 1; n < areas.length; n++) if (areas[n] >= page * SPECK) parts.push({ n, area: areas[n], pixels: [], box: { x0: W, y0: H, x1: 0, y1: 0 } });
  const byLabel = new Map(parts.map((p) => [p.n, p]));
  for (let i = 0; i < W * H; i++) {
    const part = byLabel.get(labels[i]);
    if (!part) continue;
    part.pixels.push(i);
    const x = i % W;
    const y = (i / W) | 0;
    const b = part.box;
    if (x < b.x0) b.x0 = x;
    if (x > b.x1) b.x1 = x;
    if (y < b.y0) b.y0 = y;
    if (y > b.y1) b.y1 = y;
  }
  parts.sort((a, b) => b.area - a.area);

  // lines with gaps: one open area of the drawing as drawn that the thickened lines split into several parts
  const asDrawn = label(ink).labels;
  const meets = new Map();
  for (const part of parts) for (let k = 0; k < part.pixels.length; k += 13) {
    const whole = asDrawn[part.pixels[k]];
    if (!meets.has(whole)) meets.set(whole, new Set());
    meets.get(whole).add(part);
  }
  const gaps = [...meets.values()].filter((set) => set.size > 1).map((set) => [...set].map((p) => `(${Math.round((p.box.x0 + p.box.x1) / 4)}, ${Math.round((p.box.y0 + p.box.y1) / 4)})`).join(' + '));

  // each part's shape reaches in under the lines, so no white shows between paint and line
  const shapes = [];
  for (const part of parts) {
    const mask = new Uint8Array(W * H);
    for (const i of part.pixels) mask[i] = 1;
    const b = part.box;
    const reach = GAP + 3;
    shapes.push(await trace(grow(mask, reach), { x0: b.x0 - reach, y0: b.y0 - reach, x1: b.x1 + reach, y1: b.y1 + reach }));
  }
  const lines = await trace(ink, { x0: 0, y0: 0, x1: W - 1, y1: H - 1 });

  const colorsFile = ['png', 'jpg', 'webp'].map((ext) => join(ART, `${id}-colors.${ext}`)).find(existsSync);
  const colors = colorsFile ? await colorsFrom(colorsFile, parts) : parts.map((p, i) => (i === 0 && p.box.y0 === 0 ? '#e8f4fb' : PALETTE[i % PALETTE.length]));
  for (const [r, color] of Object.entries(about.colors ?? {})) if (colors[r]) colors[r] = color;

  const body = parts.map((part, r) => {
    const shape = `<path data-r="${r}" d="${shapes[r]}"/>`;
    if (part.area < page * SHADED || (part.box.y0 === 0 && part.box.x0 === 0)) return shape;
    const off = Math.round(Math.min(46, Math.max(18, Math.sqrt(part.area) * 0.07)));
    const mask = `${id}-s${r}`;
    return (
      `${shape}<g data-s="${r}" visibility="hidden" pointer-events="none">` +
      `<mask id="${mask}" maskUnits="userSpaceOnUse" x="-100" y="-100" width="${W + 200}" height="${H + 200}"><path d="${shapes[r]}" fill="#fff"/><path d="${shapes[r]}" fill="#000" transform="translate(${-off} ${-off * 0.8})"/></mask>` +
      `<rect x="-100" y="-100" width="${W + 200}" height="${H + 200}" fill="#3a2410" fill-opacity=".13" mask="url(#${mask})"/></g>`
    );
  });
  const svg =
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W / 2} ${H / 2}" class="drawing" data-page="${id}">\n` +
    `  <g transform="scale(.5)">\n    <g fill="#fff" stroke="none" fill-rule="evenodd">\n      ${body.join('\n      ')}\n    </g>\n` +
    `    <path class="lines" d="${lines}" fill="${INK}" fill-rule="evenodd" pointer-events="none"/>\n  </g>\n</svg>\n`;
  writeFileSync(join(OUT, `${id}.svg`), svg);

  const small = parts.filter((p) => p.area < page * SMALL).length;
  const level = parts.length <= 8 ? 'little' : parts.length <= 20 ? 'growing' : 'big';
  console.log(`${id}: ${parts.length} parts (${level})${small ? `, ${small} small for little fingers` : ''}${gaps.length ? `\n  gaps closed in the lines near: ${gaps.join('; ')}` : ''}`);
  return { id, name: about.name ?? id[0].toUpperCase() + id.slice(1), category: about.category ?? 'pictures', ...(about.book && about.book !== 'pictures' && { book: about.book }), level, ...(about.wide && { wide: true }), colors };
}

const only = process.argv.slice(2);
const drawings = readdirSync(ART)
  .filter((f) => /\.(png|jpe?g|webp)$/i.test(f) && !/-colors\./.test(f))
  .filter((f) => !only.length || only.includes(f.replace(/\.\w+$/, '')));
const list = existsSync(LIST) ? JSON.parse(readFileSync(LIST, 'utf8')) : [];
for (const f of drawings) {
  const entry = await makePage(f.replace(/\.\w+$/, ''), join(ART, f));
  const at = list.findIndex((p) => p.id === entry.id);
  if (at >= 0) list[at] = entry;
  else list.push(entry);
}
writeFileSync(LIST, `[\n${list.map((p) => `  ${JSON.stringify(p)}`).join(',\n')}\n]\n`);
