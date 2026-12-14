import { Color, mix as mixPigments } from 'spectral.js';

/**
 * Wet paint (owner: "the real feeling of a brush when colors can smear and go together a bit… like in Procreate…
 * 2 different colors of oil colors… mixed in some places"). Like Procreate's wet mix and Krita's color smudge, the
 * brush carries a little paint in each of its bristle lanes. Along the line it lays down dabs; at each one every lane
 * picks up some of the wet color under it (`PULL`) and gets some of its own color back from the brush (`charge`, which
 * runs low along the line, like a brush running dry). Colors mix as pigments do (spectral.js, Kubelka–Munk: yellow
 * into blue makes green, not grey).
 *
 * The mixing happens once, while the child paints (`bakeWet`, reading a small copy of the sheet taken when the line
 * began), and is kept on the line as `k`: [dab, lane, color, …] wherever a lane's color moved away from the brush's
 * own. Drawing it again (`drawWet`: undo, replay, small pictures, another screen size) only reads `k`, so it always
 * looks the same. `v: 1` marks how it was mixed, so later tuning never changes old drawings.
 */
export const LANES = 7;
/** How wide the painted ribbon is, against the brush's width. */
const RIBBON = 0.95;
const SPACING = 0.22; // dabs, as parts of the brush's width
const PULL = 0.2; // how much of the color under a lane it picks up at each dab…
const LANE_PULL = [1.3, 0.6, 1.1, 0.75, 1.2, 0.55, 1.4]; // …more on some bristles than others, so a mix comes out in streaks
const CHARGE_START = 0.34; // how much of the brush's own color comes back at each dab, at first…
const CHARGE_END = 0.16; // …and once it has run low
const DRAIN = 900; // sheet units until it has run low
const PICKUP = 4; // the copy of the sheet is a quarter of its size

const hexToInt = (hex) => parseInt(hex.replace('#', ''), 16);
const intToHex = (n) => `#${n.toString(16).padStart(6, '0')}`;
const channels = (n) => [(n >> 16) & 255, (n >> 8) & 255, n & 255];

const pigments = new Map();
const pigment = (n) => {
  let color = pigments.get(n);
  if (!color) {
    color = new Color(channels(n));
    if (pigments.size > 4000) pigments.clear();
    pigments.set(n, color);
  }
  return color;
};
/** Two paints mixed, `t` of the second (as pigments mix). */
export function mixPaint(a, b, t) {
  if (t <= 0.004 || a === b) return a;
  if (t >= 0.996) return b;
  const [r, g, bl] = mixPigments([pigment(a), 1 - t], [pigment(b), t]).toGamut({ method: 'clip' }).sRGB;
  return (Math.round(r) << 16) | (Math.round(g) << 8) | Math.round(bl);
}
const apart = (a, b) => {
  const [r1, g1, b1] = channels(a);
  const [r2, g2, b2] = channels(b);
  return Math.abs(r1 - r2) + Math.abs(g1 - g2) + Math.abs(b1 - b2);
};

/** The dabs along a line, `SPACING` of the brush's width apart: [x, y, dx, dy, distance] each (dx, dy: the way it goes). */
export function dabsOf(p, w) {
  const step = Math.max(2, w * SPACING);
  const dabs = [[p[0], p[1], 1, 0, 0]];
  let walked = 0;
  let next = step;
  for (let i = 2; i < p.length; i += 2) {
    const [x0, y0, x1, y1] = [p[i - 2], p[i - 1], p[i], p[i + 1]];
    const len = Math.hypot(x1 - x0, y1 - y0);
    if (!len) continue;
    const [dx, dy] = [(x1 - x0) / len, (y1 - y0) / len];
    while (next <= walked + len) {
      const t = (next - walked) / len;
      dabs.push([x0 + (x1 - x0) * t, y0 + (y1 - y0) * t, dx, dy, next]);
      next += step;
    }
    walked += len;
  }
  return dabs;
}

/** Where lane `lane` of a dab is (the lanes lie across the way the brush goes). */
const laneAt = ([x, y, dx, dy], lane, w) => {
  const off = (lane / (LANES - 1) - 0.5) * w * 0.78;
  return [x - dy * off, y + dx * off];
};

/**
 * Starts mixing a wet line: a small copy of what is on the sheet now (`canvas`, where the holder sits at
 * `geometry` in canvas pixels). Read once, so following the finger never reads the canvas again.
 */
export function startWet(stroke, canvas, geometry) {
  const per = PICKUP * (geometry.width / 800); // canvas pixels in one pixel of the copy
  const small = document.createElement('canvas');
  small.width = Math.max(1, Math.ceil(canvas.width / per));
  small.height = Math.max(1, Math.ceil(canvas.height / per));
  const context = small.getContext('2d', { willReadFrequently: true });
  context.drawImage(canvas, 0, 0, small.width, small.height);
  const pixels = context.getImageData(0, 0, small.width, small.height);
  const loaded = hexToInt(stroke.c);
  stroke.v = 1;
  stroke.k = [];
  if (stroke.m) stroke.k2 = [];
  const lanes = () => ({ paint: Array.from({ length: LANES }, () => loaded), done: 1 });
  return {
    loaded,
    sides: [lanes(), lanes()],
    /** The color on the sheet at a point (sheet units), and how much paint is there (0 bare paper … 1). */
    under(x, y) {
      const px = Math.floor(geometry.x / per + x / PICKUP);
      const py = Math.floor(geometry.y / per + y / PICKUP);
      if (px < 0 || py < 0 || px >= pixels.width || py >= pixels.height) return null;
      const i = (py * pixels.width + px) * 4;
      const a = pixels.data[i + 3] / 255;
      if (a < 0.2) return null;
      return [(pixels.data[i] << 16) | (pixels.data[i + 1] << 8) | pixels.data[i + 2], a];
    },
  };
}

/** Mixes the dabs the line has reached since last time (both halves with the mirror on). */
export function bakeWet(stroke, wet) {
  bakeSide(stroke.p, stroke.w, stroke.k, wet, wet.sides[0]);
  if (stroke.m) bakeSide(stroke.p.map((v, i) => (i % 2 ? v : 800 - v)), stroke.w, stroke.k2, wet, wet.sides[1]);
}

function bakeSide(p, w, out, wet, side) {
  const dabs = dabsOf(p, w);
  for (let j = side.done; j < dabs.length; j++) {
    const dab = dabs[j];
    const charge = CHARGE_END + (CHARGE_START - CHARGE_END) * Math.max(0, 1 - dab[4] / DRAIN);
    for (let lane = 0; lane < LANES; lane++) {
      let paint = side.paint[lane];
      const [x, y] = laneAt(dab, lane, w);
      const under = wet.under(x, y);
      if (under) paint = mixPaint(paint, under[0], PULL * LANE_PULL[lane] * under[1]);
      paint = mixPaint(paint, wet.loaded, charge);
      side.paint[lane] = paint;
      if (apart(paint, wet.loaded) > 9) out.push(j, lane, paint);
    }
  }
  side.done = Math.max(side.done, dabs.length);
}

/** A lane a little darker or lighter, for bristle streaks (cheap: no pigment mixing while drawing). */
const shades = new Map();
const shade = (n, f) => {
  const key = n * 8 + Math.round(f * 100);
  const known = shades.get(key);
  if (known) return known;
  if (shades.size > 5000) shades.clear();
  const [r, g, b] = channels(n).map((v) => Math.max(0, Math.min(255, Math.round(f > 1 ? v + (255 - v) * (f - 1) : v * f))));
  const hex = intToHex((r << 16) | (g << 8) | b);
  shades.set(key, hex);
  return hex;
};
const LANE_SHADE = [0.92, 1, 1.03, 0.99, 1.03, 1, 0.93]; // the outer lanes pool a little darker, like paint at a brush's edge

/** A path along a polyline of sheet points, broken where it turns sharply (a join there would poke past the paint). */
const trace = (context, points, scale) => {
  context.beginPath();
  context.moveTo(points[0] * scale, points[1] * scale);
  for (let i = 2; i < points.length; i += 2) {
    if (i >= 4) {
      const [ax, ay] = [points[i - 2] - points[i - 4], points[i - 1] - points[i - 3]];
      const [bx, by] = [points[i] - points[i - 2], points[i + 1] - points[i - 1]];
      if (ax * bx + ay * by < 0.5 * Math.hypot(ax, ay) * Math.hypot(bx, by)) context.moveTo(points[i - 2] * scale, points[i - 1] * scale);
    }
    context.lineTo(points[i] * scale, points[i + 1] * scale);
  }
  context.stroke();
};

/**
 * Draws a wet line from what was mixed (`k`), from dab `from` on (a line being painted adds only its new dabs;
 * drawn whole or bit by bit it looks the same). Each dab is a short stroke per bristle lane in that lane's color
 * (solid, so overlapping bits never bead), then the paper's grain and fine bristle streaks over it in neutral
 * shades, so they suit any mix.
 */
export function drawWet(context, { c, w, p }, k = [], scale, paint = (_, color) => color, from = 1, isLive = false) {
  const loaded = hexToInt(c);
  const dabs = dabsOf(p, w);
  const colors = new Map();
  for (let i = k.length - 3; i >= 0 && k[i] >= from; i -= 3) colors.set(k[i] * LANES + k[i + 1], k[i + 2]);
  context.save();
  context.lineCap = 'round';
  if (from <= 1 && dabs.length === 1) {
    context.fillStyle = c;
    context.beginPath();
    context.arc(p[0] * scale, p[1] * scale, (w / 2) * scale, 0, Math.PI * 2);
    context.fill();
  }
  const grain = paint(context, '#3b2a1e', 'grain');
  // The line is a smooth ribbon (owner: zoomed in, the lanes' square ends looked "pixelish… too square"): each lane
  // is a band between two edges that follow the line, filled from dab to dab, its corners turned with each dab's own
  // direction so neighbouring pieces share an edge exactly. A hairline of the same color hides the seams.
  const side = (j) => {
    const [, , dx, dy] = dabs[j];
    return dx || dy ? [-dy, dx] : dabs[j + 1] ? [-dabs[j + 1][3], dabs[j + 1][2]] : [0, 1];
  };
  const edge = (j, lane) => {
    const [x, y] = dabs[j];
    const [nx, ny] = side(j);
    const off = (lane / LANES - 0.5) * w * RIBBON;
    return [(x + nx * off) * scale, (y + ny * off) * scale];
  };
  const blob = (j, color) => {
    context.fillStyle = color;
    context.beginPath();
    context.arc(dabs[j][0] * scale, dabs[j][1] * scale, (w * RIBBON * scale) / 2, 0, Math.PI * 2);
    context.fill();
  };
  context.lineJoin = 'round';
  context.lineWidth = Math.max(0.6, scale * 0.6);
  // A brush's round tip where the line starts, and where it ends once the finger lifts.
  if (from <= 1 && dabs.length > 1) blob(0, shade(loaded, 1));
  for (let j = Math.max(1, from); j < dabs.length; j++) {
    for (let lane = 0; lane < LANES; lane++) {
      const color = shade(colors.get(j * LANES + lane) ?? loaded, LANE_SHADE[lane]);
      const corners = [edge(j - 1, lane), edge(j - 1, lane + 1), edge(j, lane + 1), edge(j, lane)];
      context.fillStyle = color;
      context.strokeStyle = color;
      context.beginPath();
      corners.forEach(([x, y], i) => (i ? context.lineTo(x, y) : context.moveTo(x, y)));
      context.closePath();
      context.fill();
      context.stroke();
    }
  }
  if (!isLive && dabs.length > 1) {
    const last = dabs.length - 1;
    blob(last, shade(colors.get(last * LANES + (LANES >> 1)) ?? loaded, 1));
  }
  // The paper's grain shows through a little, and fine bristle streaks, over the whole line in one go (drawn bit by
  // bit, their pieces would overlap in dots). While the line is being painted they wait until the finger lifts.
  if (!isLive && dabs.length > 1) {
    const middle = dabs.flatMap(([x, y]) => [x, y]);
    context.lineCap = 'round';
    context.lineJoin = 'round';
    context.globalAlpha = 0.14;
    context.lineWidth = w * 0.86 * scale;
    context.strokeStyle = grain;
    trace(context, middle, scale);
    for (let i = 0; i < 7; i++) {
      context.globalAlpha = 0.07 + (i % 3) * 0.03;
      context.lineWidth = w * (0.025 + (i % 2) * 0.015) * scale;
      context.strokeStyle = i % 2 ? '#ffffff' : '#2a1d14';
      trace(context, sideOf(middle, ((i + 0.5) / 7 - 0.5) * 0.72 * w), scale);
    }
  }
  context.restore();
}

/** While a wet line is painted: draws only the dabs mixed since last time (both halves with the mirror on). */
export function paintNewDabs(context, stroke, scale, paint, wet) {
  wet.sides.forEach((side, i) => {
    if (i === 1 && !stroke.m) return;
    const p = i ? stroke.p.map((v, n) => (n % 2 ? v : 800 - v)) : stroke.p;
    drawWet(context, { c: stroke.c, w: stroke.w, p }, i ? stroke.k2 : stroke.k, scale, paint, side.shown ?? 1, true);
    side.shown = side.done;
  });
}

/** The line `offset` units to the side of a polyline. */
function sideOf(p, offset) {
  const out = [];
  const n = p.length / 2;
  for (let i = 0; i < n; i++) {
    const a = Math.max(0, i - 1);
    const b = Math.min(n - 1, i + 1);
    const dx = p[b * 2] - p[a * 2];
    const dy = p[b * 2 + 1] - p[a * 2 + 1];
    const len = Math.hypot(dx, dy) || 1;
    out.push(p[i * 2] - (dy / len) * offset, p[i * 2 + 1] + (dx / len) * offset);
  }
  return out;
}
