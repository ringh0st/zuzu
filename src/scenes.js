/**
 * Backgrounds for Create: a little world to draw in, drawn in code on the 800×1000 sheet (`scale` makes it any
 * size). A drawing keeps its background as `scene` (not as a mark), and it lies under the drawing on its own
 * layer, so the eraser takes off only what was drawn and the background shows again.
 */
export const SCENES = ['meadow', 'beach', 'sea', 'night', 'snow', 'candy'];
export const SCENE_NAMES = {
  meadow: 'A sunny meadow',
  beach: 'The beach',
  sea: 'Under the sea',
  night: 'A starry night',
  snow: 'A snowy day',
  candy: 'Candy land',
  dots: 'Polka dots',
  stripes: 'Soft stripes',
  hearts: 'Little hearts',
  stars: 'Little stars',
  checks: 'Picnic checks',
  waves: 'Wavy lines',
};
/** Patterned paper, a calmer kind of background: soft pastel patterns that don't take over the drawing. */
export const PATTERNS = ['dots', 'stripes', 'hearts', 'stars', 'checks', 'waves'];

const W = 800;
/** The sheet's height: 1000 for a drawing from before 1.9, 640 for a wide one (set by `drawScene`). */
let H = 1000;
/** A height on the tall sheet, moved to the same place on this one (sizes stay the same). */
const Y = (y) => (y * H) / 1000;

/** A seeded random, so a background looks the same every time. */
const seeded = (seed) => () => (seed = (seed * 16807) % 2147483647) / 2147483647;

const sky = (c, top, bottom, to = H) => {
  const g = c.createLinearGradient(0, 0, 0, to);
  g.addColorStop(0, top);
  g.addColorStop(1, bottom);
  c.fillStyle = g;
  c.fillRect(0, 0, W, to);
};
const hill = (c, color, y, bumps, height) => {
  c.fillStyle = color;
  c.beginPath();
  c.moveTo(0, H);
  c.lineTo(0, y);
  const step = W / bumps;
  for (let i = 0; i < bumps; i++) c.quadraticCurveTo(step * i + step / 2, y - height * (i % 2 ? 0.6 : 1), step * (i + 1), y);
  c.lineTo(W, H);
  c.fill();
};
const cloud = (c, x, y, s, color = '#ffffff') => {
  c.fillStyle = color;
  c.beginPath();
  for (const [dx, dy, r] of [
    [-38, 6, 26],
    [-6, -10, 36],
    [32, 2, 28],
    [58, 12, 18],
  ])
    c.arc(x + dx * s, y + dy * s, r * s, 0, Math.PI * 2);
  c.rect(x - 60 * s, y + 6 * s, 128 * s, 26 * s);
  c.fill();
};
const sun = (c, x, y, r, color = '#ffd45e') => {
  c.fillStyle = color;
  c.globalAlpha = 0.25;
  c.beginPath();
  c.arc(x, y, r * 1.6, 0, Math.PI * 2);
  c.fill();
  c.globalAlpha = 1;
  c.beginPath();
  c.arc(x, y, r, 0, Math.PI * 2);
  c.fill();
};
const flower = (c, x, y, r, petal, middle = '#f7cf3d') => {
  c.fillStyle = petal;
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2;
    c.beginPath();
    c.arc(x + Math.cos(a) * r, y + Math.sin(a) * r, r * 0.75, 0, Math.PI * 2);
    c.fill();
  }
  c.fillStyle = middle;
  c.beginPath();
  c.arc(x, y, r * 0.6, 0, Math.PI * 2);
  c.fill();
};
const star = (c, x, y, r) => {
  c.beginPath();
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * Math.PI * 2 - Math.PI / 2;
    const rr = i % 2 ? r * 0.45 : r;
    c.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr);
  }
  c.closePath();
  c.fill();
};

const heart = (c, x, y, r) => {
  c.beginPath();
  c.moveTo(x, y + r * 0.9);
  c.bezierCurveTo(x - r * 1.4, y - r * 0.1, x - r * 0.7, y - r * 1.2, x, y - r * 0.45);
  c.bezierCurveTo(x + r * 0.7, y - r * 1.2, x + r * 1.4, y - r * 0.1, x, y + r * 0.9);
  c.fill();
};
const paper = (c, color) => {
  c.fillStyle = color;
  c.fillRect(0, 0, W, H);
};
/** A pattern in staggered rows: every other row shifted half a step, like printed paper. */
const scatter = (c, step, draw) => {
  for (let row = 0, y = step / 2; y < H + step; row++, y += step)
    for (let x = row % 2 ? step : step / 2; x < W + step; x += step) draw(x, y, row);
};

const DRAW = {
  dots(c) {
    paper(c, '#fff4ec');
    c.fillStyle = '#f8cdd6';
    scatter(c, 70, (x, y) => {
      c.beginPath();
      c.arc(x, y, 12, 0, Math.PI * 2);
      c.fill();
    });
  },
  stripes(c) {
    paper(c, '#fff8e6');
    ['#d6efe4', '#ffe2cc', '#fbe7a6'].forEach((color, i) => {
      c.fillStyle = color;
      for (let x = i * 60 - H; x < W; x += 180) {
        c.beginPath();
        c.moveTo(x, 0);
        c.lineTo(x + 40, 0);
        c.lineTo(x + 40 + H, H);
        c.lineTo(x + H, H);
        c.fill();
      }
    });
  },
  hearts(c) {
    paper(c, '#fff1f1');
    scatter(c, 100, (x, y, row) => {
      c.fillStyle = row % 2 ? '#ffc9d6' : '#ffd9c2';
      heart(c, x, y, 18);
    });
  },
  stars(c) {
    paper(c, '#f2f7ee');
    scatter(c, 110, (x, y, row) => {
      c.fillStyle = row % 2 ? '#fbe08f' : '#c8e8d4';
      star(c, x, y, row % 2 ? 20 : 15);
    });
  },
  checks(c) {
    paper(c, '#fffaf1');
    c.fillStyle = 'rgba(240, 160, 130, 0.28)';
    for (let x = 0; x < W; x += 100) c.fillRect(x, 0, 50, H);
    for (let y = 0; y < H; y += 100) c.fillRect(0, y, W, 50);
  },
  waves(c) {
    paper(c, '#f0f8f6');
    c.lineWidth = 10;
    c.lineCap = 'round';
    for (let y = 40, row = 0; y < H + 40; y += 64, row++) {
      c.strokeStyle = ['#bfe4dd', '#ffd8c0', '#f8e3a8'][row % 3];
      c.beginPath();
      for (let x = -20; x <= W + 20; x += 10) c.lineTo(x, y + Math.sin(x / 50 + row) * 12);
      c.stroke();
    }
  },
  meadow(c) {
    sky(c, '#cfeefa', '#fff4dc', Y(700));
    sun(c, 650, Y(150), 60);
    cloud(c, 190, Y(170), 1);
    cloud(c, 470, Y(270), 0.7);
    hill(c, '#a6dc8a', Y(690), 3, 90);
    hill(c, '#7cc66d', Y(790), 4, 70);
    const r = seeded(11);
    for (let i = 0; i < 16; i++) flower(c, 40 + r() * 720, Y(800 + r() * 180), 9 + r() * 6, ['#f5a8c8', '#ffffff', '#f7cf3d', '#f2a67e'][i % 4]);
  },
  beach(c) {
    sky(c, '#bfe6f7', '#ffe9cf', Y(560));
    sun(c, 160, Y(150), 55, '#ffc75e');
    cloud(c, 560, Y(160), 0.8);
    c.fillStyle = '#6fc7d6';
    c.fillRect(0, Y(520), W, Y(230));
    c.fillStyle = '#9ad9e2';
    for (let x = 0; x < W; x += 120) {
      c.beginPath();
      c.ellipse(x + 60, Y(560), 40, 5, 0, 0, Math.PI * 2);
      c.fill();
    }
    c.fillStyle = '#f6dca4';
    c.beginPath();
    c.moveTo(0, Y(740));
    c.quadraticCurveTo(400, Y(690), W, Y(740));
    c.lineTo(W, H);
    c.lineTo(0, H);
    c.fill();
    c.fillStyle = '#fff8ea';
    c.beginPath();
    c.moveTo(0, Y(742));
    c.quadraticCurveTo(400, Y(694), W, Y(742));
    c.lineTo(W, Y(742) + 10);
    c.quadraticCurveTo(400, Y(694) + 12, 0, Y(742) + 10);
    c.fill();
    const r = seeded(5);
    c.fillStyle = '#e8c486';
    for (let i = 0; i < 40; i++) c.fillRect(r() * W, Y(780 + r() * 210), 4, 4);
  },
  sea(c) {
    sky(c, '#8fd6e0', '#2f8fa8');
    c.fillStyle = 'rgba(255,255,255,0.18)';
    for (const [x, w] of [
      [120, 60],
      [320, 40],
      [560, 70],
    ]) {
      c.beginPath();
      c.moveTo(x, 0);
      c.lineTo(x + w, 0);
      c.lineTo(x + w * 2.4, Y(700));
      c.lineTo(x + w * 1.4, Y(700));
      c.fill();
    }
    c.fillStyle = '#f1d9a6';
    c.beginPath();
    c.moveTo(0, Y(900));
    c.quadraticCurveTo(250, Y(850), 500, Y(890));
    c.quadraticCurveTo(680, Y(915), W, Y(870));
    c.lineTo(W, H);
    c.lineTo(0, H);
    c.fill();
    c.strokeStyle = '#58ac82';
    c.lineWidth = 14;
    c.lineCap = 'round';
    for (const x of [70, 110, 690, 730]) {
      c.beginPath();
      c.moveTo(x, Y(900));
      c.bezierCurveTo(x - 30, Y(820), x + 30, Y(760), x - 10, Y(680 + (x % 3) * 30));
      c.stroke();
    }
    c.fillStyle = '#f5a8c8';
    for (const x of [300, 520]) {
      c.beginPath();
      c.arc(x, Y(905), 22, Math.PI, 0);
      c.fill();
    }
    const r = seeded(3);
    c.strokeStyle = 'rgba(255,255,255,0.7)';
    c.lineWidth = 3;
    for (let i = 0; i < 12; i++) {
      c.beginPath();
      c.arc(150 + r() * 500, Y(120 + r() * 600), 5 + r() * 9, 0, Math.PI * 2);
      c.stroke();
    }
  },
  night(c) {
    sky(c, '#3a3357', '#7a5a7a', Y(800));
    const r = seeded(9);
    c.fillStyle = '#fff3c4';
    for (let i = 0; i < 40; i++) {
      c.globalAlpha = 0.5 + r() * 0.5;
      star(c, r() * W, Y(r() * 620), 3 + r() * 7);
    }
    c.globalAlpha = 1;
    c.fillStyle = '#fff1b8';
    c.beginPath();
    c.arc(620, Y(170), 62, 0, Math.PI * 2);
    c.fill();
    c.fillStyle = '#5b4a6e';
    c.beginPath();
    c.arc(650, Y(170) - 20, 54, 0, Math.PI * 2);
    c.fill();
    hill(c, '#4f6b55', Y(770), 3, 80);
    hill(c, '#3e5845', Y(860), 4, 50);
  },
  snow(c) {
    sky(c, '#d7ecf5', '#fbf3ea', Y(700));
    hill(c, '#ffffff', Y(680), 2, 110);
    hill(c, '#f1f5f7', Y(800), 3, 70);
    c.fillStyle = '#3e8a64';
    for (let [x, y, s] of [
      [110, 700, 1],
      [690, 660, 1.2],
      [600, 740, 0.8],
    ]) {
      y = Y(y);
      for (let i = 0; i < 3; i++) {
        c.beginPath();
        c.moveTo(x, y - 160 * s + i * 45 * s);
        c.lineTo(x - (45 + i * 18) * s, y - 80 * s + i * 45 * s);
        c.lineTo(x + (45 + i * 18) * s, y - 80 * s + i * 45 * s);
        c.fill();
      }
    }
    const r = seeded(21);
    c.fillStyle = '#ffffff';
    for (let i = 0; i < 70; i++) {
      c.beginPath();
      c.arc(r() * W, Y(r() * 700), 3 + r() * 6, 0, Math.PI * 2);
      c.fill();
    }
  },
  candy(c) {
    sky(c, '#ffe1ec', '#fff3d6', Y(700));
    sun(c, 640, Y(150), 55, '#ffd27a');
    cloud(c, 200, Y(180), 0.9, '#fff8fb');
    hill(c, '#f9bfd3', Y(700), 3, 90);
    hill(c, '#f7a8c8', Y(820), 4, 60);
    const r = seeded(7);
    for (let i = 0; i < 5; i++) {
      const x = 80 + i * 160 + r() * 30;
      const y = Y(820 + r() * 120);
      c.fillStyle = '#ffffff';
      c.fillRect(x - 4, y, 8, 70);
      c.fillStyle = ['#f5923e', '#7cc66d', '#f7cf3d', '#ffffff', '#f2a67e'][i];
      c.beginPath();
      c.arc(x, y, 30, 0, Math.PI * 2);
      c.fill();
      c.strokeStyle = '#ffffff';
      c.lineWidth = 6;
      c.beginPath();
      c.arc(x, y, 16, 0, Math.PI * 1.6);
      c.stroke();
    }
  },
};

/** Draws a background filling `width` × `height` pixels (a tall sheet when no height is given). */
export function drawScene(context, scene, width, height = width * 1.25) {
  if (!DRAW[scene]) return;
  H = Math.round((height * W) / width);
  context.save();
  context.scale(width / W, width / W);
  DRAW[scene](context);
  context.restore();
}
