/**
 * Pictures of Picture Book pages to check before they go in the book: blank, partly colored, finished, and a map
 * with every part's number (to choose colors in art/pictures/<id>.json). Written to art/previews/<id>.png.
 *
 *   npm run pictures:preview -- elephant cat
 */
import { readFileSync, mkdirSync } from 'node:fs';
import { createRequire } from 'node:module';
import { join, resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const require = createRequire(import.meta.url);
const { chromium } = require('playwright');
const root = resolve(dirname(fileURLToPath(import.meta.url)), '../..');
const pages = JSON.parse(readFileSync(join(root, 'src/pictures.json'), 'utf8'));
const out = join(root, 'art/previews');
mkdirSync(out, { recursive: true });

const browser = await chromium.launch();
const tab = await browser.newPage({ viewport: { width: 1720, height: 560 }, deviceScaleFactor: 1.5 });
for (const id of process.argv.slice(2)) {
  const page = pages.find((p) => p.id === id);
  const svg = readFileSync(join(root, 'src/pictures', `${id}.svg`), 'utf8');
  const [w, h] = page.wide ? [500, 400] : [400, 500];
  await tab.setViewportSize({ width: 4 * w + 120, height: h + 60 });
  const panel = `<div style="width:${w}px;height:${h}px;background:#fff;border-radius:14px;overflow:hidden;position:relative">${svg}</div>`;
  await tab.setContent(`<body style="margin:0;background:#f8f0e1;display:flex;gap:20px;padding:20px;font-family:sans-serif">${panel.repeat(4)}</body>`);
  await tab.evaluate(({ colors, w, h }) => {
    const [, partly, finished, map] = [...document.querySelectorAll('svg')];
    document.querySelectorAll('svg').forEach((s) => s.setAttribute('width', w) || s.setAttribute('height', h));
    const paint = (svg, which) => {
      svg.querySelectorAll('[data-r]').forEach((el) => which(+el.dataset.r) && el.setAttribute('fill', colors[+el.dataset.r]));
      svg.querySelectorAll('[data-s]').forEach((el) => which(+el.dataset.s) && el.removeAttribute('visibility'));
    };
    paint(partly, (r) => r % 3 !== 1);
    paint(finished, () => true);
    paint(map, () => true);
    map.style.opacity = 0.45;
    // a number on each part, where it has the most room
    const box = map.getBoundingClientRect();
    const spots = {};
    for (let y = 2; y < h; y += 4) for (let x = 2; x < w; x += 4) {
      const el = document.elementFromPoint(box.left + x, box.top + y)?.closest?.('[data-r]');
      if (el && map.contains(el)) (spots[el.dataset.r] ??= []).push([x, y]);
    }
    for (const [r, list] of Object.entries(spots)) {
      const inside = new Set(list.map(([x, y]) => `${x},${y}`));
      let best = list[0];
      let room = -1;
      for (const [x, y] of list) {
        let k = 1;
        while (k < 40 && inside.has(`${x + 4 * k},${y}`) && inside.has(`${x - 4 * k},${y}`) && inside.has(`${x},${y + 4 * k}`) && inside.has(`${x},${y - 4 * k}`)) k++;
        if (k > room) [room, best] = [k, [x, y]];
      }
      const tag = document.createElement('b');
      tag.textContent = r;
      tag.style.cssText = `position:absolute;left:${best[0] - 9}px;top:${best[1] - 8}px;font-size:12px;color:#2b2118;background:#fff;border-radius:6px;padding:0 3px`;
      map.parentNode.append(tag);
    }
  }, { colors: page.colors, w, h });
  await tab.screenshot({ path: join(out, `${id}.png`) });
  console.log(`art/previews/${id}.png`);
}
await browser.close();
