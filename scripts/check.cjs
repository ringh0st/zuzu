// A full walk through the coloring book on an emulated phone (owner: "test after you finish everything"); any page error fails it.
// Run after every change: npm run check [address] (default: the dev server, npm run dev -- --port 5198).
const { createRequire } = require('node:module');
const { chromium, devices } = createRequire(__filename)('playwright');
const assert = (ok, what) => {
  if (!ok) {
    console.log('FAIL:', what);
    process.exitCode = 1;
  } else console.log('ok:', what);
};
(async () => {
  const b = await chromium.launch();
  const c = await b.newContext({ ...devices['iPhone 13 landscape'] });
  const p = await c.newPage();
  const errors = [];
  p.on('pageerror', (e) => errors.push(e.message));
  p.on('console', (m) => m.type() === 'error' && errors.push(m.text().slice(0, 200)));
  const url = process.argv[2] || 'http://localhost:5198/';
  await p.goto(url);
  await p.evaluate(() => {
    localStorage.clear();
    indexedDB.deleteDatabase('coloring');
  });
  await p.reload();
  await p.waitForTimeout(1800);
  const pick = (name) => p.getByRole('radio', { name, exact: true }).dispatchEvent('click');
  const paintPixels = () =>
    p.evaluate(() => {
      const c = document.querySelector('.paint-layer');
      if (!c) return -1;
      const d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data;
      let n = 0;
      for (let i = 3; i < d.length; i += 4) if (d[i]) n++;
      return n;
    });
  const filled = () =>
    p.evaluate(
      () =>
        [...document.querySelectorAll('.sheet-frame svg [data-r]')].filter(
          (e) => !['#ffffff', null].includes(e.getAttribute(e.dataset.kind === 'stroke' ? 'stroke' : 'fill')),
        ).length,
    );
  const tapCenter = async (sel, fx = 0.5, fy = 0.5) => {
    const bb = await p.locator(sel).first().boundingBox();
    await p.mouse.click(bb.x + bb.width * fx, bb.y + bb.height * fy);
  };

  // Two fingers pinching apart in the middle of the sheet (real touch events).
  const pinch = async () => {
    const box = await p.locator('.zoom-frame').first().boundingBox();
    const cx = box.x + box.width / 2;
    const cy = box.y + box.height / 2;
    const cdp = await p.context().newCDPSession(p);
    const at = (d) => [{ x: cx - d, y: cy, id: 1 }, { x: cx + d, y: cy, id: 2 }];
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: at(20) });
    for (let d = 30; d <= 120; d += 15) await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: at(d) });
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
    await p.waitForTimeout(400);
  };

  // 0. Home: four big places
  for (const name of [/^Draw/, /^Color/, /^Create/, /^My Gallery/]) assert(await p.getByRole('button', { name }).first().isVisible(), `home shows ${name}`);

  // 0b. Little hands (the start): Draw has six big tools, eight colors, and nothing up top that can wipe the sheet
  await p.getByRole('button', { name: 'Draw on a blank sheet' }).tap();
  await p.waitForTimeout(800);
  assert((await p.locator('.tool-row .tool-btn').count()) === 6, 'little hands: six tools (with the paintbrush)');
  assert((await p.locator('.swatches .swatch').count()) === 8, 'little hands: eight colors');
  assert((await p.getByRole('button', { name: 'Clear the sheet' }).count()) === 0, 'little hands: no Clear button');
  const toolBox = await p.locator('.tool-row .tool-btn').first().boundingBox();
  assert(toolBox.width >= 56 && toolBox.height >= 56, `little hands: tools are big (${Math.round(toolBox.width)}×${Math.round(toolBox.height)})`);
  await p.getByRole('button', { name: 'Home' }).tap();
  await p.waitForTimeout(500);
  // A grown-up turns on more tools for the rest of the walk.
  await p.getByRole('button', { name: 'Settings, for grown-ups' }).tap();
  await p.getByRole('switch', { name: /More tools/ }).tap();
  await p.getByRole('button', { name: 'Done' }).tap();
  await p.waitForTimeout(300);

  // 1. Little book: from Color's shelf, choose from the contents, color, back
  await p.getByRole('button', { name: 'Color the Pals' }).tap();
  await p.waitForTimeout(700);
  await p.getByRole('button', { name: /^Open Little Pals/ }).tap();
  await p.waitForTimeout(1400);
  const palCount = require('../src/pages.json').length;
  assert((await p.locator('.thumbs button').count()) === palCount, `little book contents shows all ${palCount} Pals`);
  assert(await p.locator('.scroll-arrow.down').isVisible(), 'an arrow shows there are more friends below');
  await p.waitForTimeout(1400); // the list peeks down and back first
  await p.locator('.scroll-arrow.down').tap({ force: true });
  await p.waitForTimeout(900);
  assert((await p.locator('.thumbs').evaluate((e) => e.scrollTop)) > 100, 'the arrow scrolls the list on');
  assert(await p.locator('.scroll-arrow.up').isVisible(), 'an arrow up shows once scrolled');
  await p.locator('.thumbs').evaluate((e) => e.scrollTo(0, 0));
  await p.waitForTimeout(400);
  await p.locator('.thumbs button').nth(38).tap();
  await p.waitForTimeout(900);
  assert((await p.locator('.sheet-frame svg').count()) === 1, 'a little-book page opens as a sheet');
  await pick('Red');
  await tapCenter('.sheet-frame svg.drawing', 0.5, 0.4);
  await p.waitForTimeout(700);
  assert((await filled()) >= 1, 'tapping fills a part');
  await p.getByRole('button', { name: 'Take back the last color' }).tap();
  await p.waitForTimeout(300);
  assert((await filled()) === 0, 'undo takes the fill back');
  await tapCenter('.sheet-frame svg.drawing', 0.5, 0.4);
  await p.waitForTimeout(700);
  await p.getByRole('button', { name: 'Back to the book' }).tap();
  await p.waitForTimeout(600);
  // turn a page by the corner, open a page from the book itself
  await p.getByRole('button', { name: 'Turn the page' }).tap();
  await p.waitForTimeout(900);
  await p.getByRole('button', { name: /^Color / }).tap();
  await p.waitForTimeout(900);
  assert((await p.locator('.sheet-frame svg').count()) === 1, 'a page opens from inside the book too');
  await p.getByRole('button', { name: 'Back to the book' }).tap();
  await p.waitForTimeout(500);
  // the ribbon bookmark goes back to every friend from any page
  await p.getByRole('button', { name: 'Turn the page' }).tap();
  await p.waitForTimeout(900);
  await p.getByRole('button', { name: 'All my friends' }).tap();
  await p.waitForTimeout(1600);
  assert(await p.locator('.thumbs').first().isVisible(), 'the ribbon goes back to My friends');
  assert((await p.getByRole('button', { name: 'All my friends' }).count()) === 0, 'on My friends the ribbon is tucked in');
  await p.getByRole('button', { name: 'Back to the books' }).tap();
  await p.waitForTimeout(500);

  // 2. Big book: fill, paint thin and thick anywhere on the sheet, it stays after a while
  await p.getByRole('button', { name: /Big Pals/ }).tap();
  await p.waitForTimeout(1400);
  await p.locator('.thumbs button').nth(14).tap();
  await p.waitForTimeout(1200);
  await pick('Yellow');
  await tapCenter('.art', 0.5, 0.42);
  await p.waitForTimeout(700);
  assert((await filled()) >= 1, 'big page: the paint pot fills');
  await p.getByRole('radio', { name: 'Crayon, thick' }).tap();
  await pick('Blue');
  const sb = await p.locator('.sheet-frame .sheet-paper').boundingBox();
  await p.mouse.move(sb.x + 10, sb.y + 20);
  await p.mouse.down();
  await p.mouse.move(sb.x + sb.width - 10, sb.y + sb.height - 20, { steps: 14 });
  await p.mouse.up();
  await p.waitForTimeout(300);
  const px = await paintPixels();
  assert(px > 2000, 'big page: painting by hand shows');
  await p.waitForTimeout(4000);
  assert((await paintPixels()) > px * 0.9, 'big page: the paint is still there seconds later');
  await p.setViewportSize({ width: 700, height: 360 });
  await p.waitForTimeout(500);
  assert((await paintPixels()) > 1000, 'big page: the paint survives the screen changing size');
  await p.setViewportSize({ width: 750, height: 342 });
  await p.waitForTimeout(300);
  // Looking closer: two fingers pinch apart to zoom in, the small button goes back to the whole page.
  await pinch();
  assert((await p.locator('.zoom-frame.zoomed').count()) === 1, 'big page: a pinch zooms in');
  await p.getByRole('button', { name: 'See the whole page' }).tap();
  await p.waitForTimeout(400);
  assert((await p.locator('.zoom-frame.zoomed').count()) === 0, 'big page: ...and back out');
  await p.getByRole('button', { name: 'Back to the book' }).tap();
  await p.waitForTimeout(500);
  await p.getByRole('button', { name: 'Back to the books' }).tap();
  await p.waitForTimeout(500);
  await p.getByRole('button', { name: 'Home' }).tap();
  await p.waitForTimeout(500);

  // 2b. Draw: every brush draws, undo and redo, clear asks first
  await p.getByRole('button', { name: 'Draw on a blank sheet' }).tap();
  await p.waitForTimeout(900);
  {
    const sb = await p.locator('.sheet-frame .sheet-paper').boundingBox();
    const brushes = ['Pencil', 'Marker', 'Crayon', 'Paintbrush', 'Rainbow brush', 'Glitter brush', 'Glow pen', 'Magic star brush'];
    for (const [i, brush] of brushes.entries()) {
      await p.getByRole('radio', { name: brush, exact: true }).dispatchEvent('click');
      const y = sb.y + 40 + i * ((sb.height - 80) / brushes.length);
      await p.mouse.move(sb.x + 30, y);
      await p.mouse.down();
      await p.mouse.move(sb.x + sb.width - 30, y + 10, { steps: 8 });
      await p.mouse.up();
    }
    const inked = await p.evaluate(() => {
      const c = document.querySelector('.sketch-canvas:not(.scene-layer)');
      const d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data;
      let n = 0;
      for (let i = 3; i < d.length; i += 16) if (d[i] > 100) n++;
      return n;
    });
    assert(inked > 5000, `every brush draws (${inked})`);
    await p.getByRole('button', { name: 'Undo' }).tap();
    await p.getByRole('button', { name: 'Redo' }).tap();
    assert(await p.getByRole('button', { name: 'Redo' }).isDisabled(), 'undo then redo brings the line back');
    await p.getByRole('button', { name: 'More colors' }).tap();
    for (const n of ['red', 'yellow']) await p.getByRole('button', { name: `Add a drop of ${n} paint` }).tap();
    await p.waitForTimeout(200);
    assert(await p.getByRole('radio', { name: 'My color' }).isVisible(), 'a mixed color joins the row');
    await p.keyboard.press('Escape');
    await p.getByRole('button', { name: 'Clear the sheet' }).tap();
    await p.waitForTimeout(300);
    assert(await p.getByRole('alertdialog').isVisible(), 'clearing the sheet asks first');
    await p.getByRole('button', { name: 'No' }).tap();
    await p.getByRole('button', { name: 'Home' }).tap();
    await p.waitForTimeout(500);
  }

  // 3. Create: crayon, a closed shape filled by the bucket, shapes dragged to size stay, Pals move, undo.
  // Spots are given as parts of the sheet (0 to 1) and the sheet is measured again each time: it shrinks when a sticker row opens.
  await p.getByRole('button', { name: /^Create/ }).tap();
  await p.waitForTimeout(900);
  await p.getByRole('radio', { name: 'Plain paper' }).tap();
  await p.getByRole('tab', { name: 'Brushes' }).tap();
  await p.getByRole('radio', { name: 'Crayon', exact: true }).tap();
  const sheet = () => p.locator('.sheet-frame .sheet-paper').boundingBox();
  const drag = async (pts) => {
    const db = await sheet();
    const at = ([fx, fy]) => [db.x + db.width * fx, db.y + db.height * fy];
    await p.mouse.move(...at(pts[0]));
    await p.mouse.down();
    for (const pt of pts.slice(1)) await p.mouse.move(...at(pt), { steps: 8 });
    await p.mouse.up();
    await p.waitForTimeout(300);
  };
  // the average color of a little patch of the drawing (crayon wax has tiny speckles)
  const patch = async ([fx, fy]) =>
    p.evaluate(
      ([fx, fy]) => {
        const c = document.querySelector('.sketch-canvas:not(.scene-layer)');
        const d = c.getContext('2d').getImageData(Math.round(c.width * fx) - 10, Math.round(c.height * fy) - 10, 20, 20).data;
        const sum = [0, 0, 0, 0];
        for (let i = 0; i < d.length; i++) sum[i % 4] += d[i];
        return sum.map((v) => Math.round(v / (d.length / 4)));
      },
      [fx, fy],
    );
  const marks = () =>
    p.evaluate(
      () =>
        new Promise((res) => {
          const r = indexedDB.open('coloring');
          r.onsuccess = () => {
            const q = r.result.transaction('sketches').objectStore('sketches').getAll();
            q.onsuccess = () => res(q.result.filter((s) => !s.id.startsWith('paint-')).sort((a, b) => (b.created ?? 0) - (a.created ?? 0)).map((s) => s.strokes)[0]);
          };
        }),
    );
  await pick('Green');
  await drag([
    [0.15, 0.1],
    [0.55, 0.1],
    [0.55, 0.35],
    [0.15, 0.35],
    [0.15, 0.1],
  ]);
  await p.getByRole('radio', { name: /^Paint bucket/ }).tap();
  await pick('Red');
  await drag([[0.35, 0.22]]);
  const inside = await patch([0.35, 0.22]);
  const outside = await patch([0.8, 0.22]);
  assert(inside[3] > 200 && inside[0] > 150 && inside[1] < 140, `the bucket fills inside a closed shape (${inside})`);
  assert(outside[3] < 30, `...and not outside it (${outside})`);
  await p.getByRole('tab', { name: 'Shapes' }).tap();
  await p.waitForTimeout(300);
  await pick('square');
  await pick('Peach');
  await drag([
    [0.15, 0.5],
    [0.75, 0.75],
  ]);
  let m = await marks();
  assert(JSON.stringify(m.map((x) => x.t ?? 'line')) === JSON.stringify(['line', 'fill', 'stamp']), 'drawing keeps a line, a fill and a shape');
  assert(m[2].w > 300 && m[2].h > 150 && m[2].w !== m[2].h, `a shape is as big as it was dragged (${m[2].w}×${m[2].h})`);
  const square = m[2];
  // starting on the square makes a new shape; the square stays
  await drag([
    [0.45, 0.62],
    [0.6, 0.68],
  ]);
  m = await marks();
  assert(m.length === 4 && m[2].x === square.x && m[2].y === square.y, 'a shape stays where it was put');
  await p.getByRole('button', { name: 'Undo' }).tap();
  await p.waitForTimeout(300);
  await p.getByRole('tab', { name: /^Characters/ }).tap();
  await p.waitForTimeout(300);
  await pick('Ribbit');
  await drag([
    [0.5, 0.5],
    [0.75, 0.5],
  ]);
  m = await marks();
  const pal = m.at(-1);
  const db = await sheet();
  const k = db.width / 800;
  await p.mouse.move(db.x + pal.x * k, db.y + pal.y * k);
  await p.mouse.down();
  await p.mouse.move(db.x + db.width * 0.3, db.y + db.height * 0.85, { steps: 6 });
  await p.mouse.up();
  await p.waitForTimeout(300);
  m = await marks();
  assert(m.length === 4 && m.at(-1).s === 'ribbit' && m.at(-1).x < pal.x - 100, 'a Pal can be picked up and moved');
  await p.getByRole('tab', { name: 'Backgrounds and patterns' }).tap();
  await p.getByRole('radio', { name: 'Little hearts' }).tap();
  await p.waitForTimeout(300);
  assert(await p.locator('.scene-layer').evaluate((c) => c.getContext('2d').getImageData(c.width / 2, c.height / 2, 1, 1).data[3] > 0), 'a pattern goes under the drawing');
  // Ideas with Lumi: an idea with pictures, and a step-by-step lesson whose dotted guide is never part of the drawing.
  await p.getByRole('tab', { name: 'Ideas with Lumi' }).tap();
  await p.getByRole('button', { name: 'Lumi, what can I draw?' }).tap();
  await p.waitForTimeout(500);
  assert((await p.locator('.idea-bubble img').count()) >= 2, "Lumi's idea shows pictures of what to draw");
  const firstIdea = await p.locator('.idea-ask').getAttribute('aria-label');
  await p.locator('.idea-ask').tap();
  await p.waitForTimeout(300);
  assert((await p.locator('.idea-ask').getAttribute('aria-label')) !== firstIdea, 'a tap on Lumi brings another idea');
  await p.getByRole('button', { name: 'Draw a Cat, step by step' }).tap();
  await p.waitForTimeout(400);
  assert((await p.locator('.idea').count()) === 0 && (await p.locator('.lesson-now').count()) === 1, 'a lesson shows its first step as a dotted guide');
  await drag([
    [0.3, 0.42],
    [0.7, 0.42],
  ]);
  assert(await p.locator('.lesson-next.beckon').isVisible(), 'the next arrow beckons once something is drawn');
  for (let i = 0; i < 4; i++) await p.getByRole('button', { name: 'Next step' }).tap({ force: true });
  assert((await p.locator('.lesson-done').count()) === 4, 'the steps done stay as faint lines');
  await p.getByRole('button', { name: 'All done!' }).tap({ force: true });
  await p.waitForTimeout(300);
  m = await marks();
  assert((await p.locator('.lesson-lines').count()) === 0 && (await p.locator('.confetti').count()) > 0, 'the last step ends the lesson with confetti');
  assert(m.length === 5 && m.every((x) => x.t !== 'guide'), 'only what the child drew is kept, not the guide');
  await p.getByRole('button', { name: 'Keep it in My Gallery' }).tap();
  await p.waitForTimeout(2400);
  assert((await p.locator('.wall-grid li:not(.start-new)').count()) === 2, 'the drawings from Draw and Create hang on My Drawings');
  await p.locator('.wall-grid li:not(.start-new) .framed').first().tap();
  await p.waitForTimeout(5000);
  assert((await p.locator('.sketch-canvas:not(.scene-layer)').count()) === 1, 'a drawing opens again from the wall (and replays)');
  const again = await patch([0.35, 0.22]);
  assert(again[3] > 200 && again[0] > 150, `the bucket fill is still there when it opens again (${again})`);
  await p.getByRole('button', { name: 'Back to My Drawings' }).tap();
  await p.waitForTimeout(600);
  await p.getByRole('button', { name: 'Give this drawing a name' }).first().tap();
  await p.getByRole('textbox').fill('Frog house');
  await p.getByRole('button', { name: 'Keep this name' }).tap();
  await p.waitForTimeout(300);
  assert((await p.locator('.name-tag').first().innerText()).includes('Frog house'), 'a drawing can be named');

  // 4. Walls, removing, night, and everything kept after a reload
  await p.getByRole('tab', { name: /My Pals/ }).tap();
  await p.waitForTimeout(700);
  const pals = await p.locator('.wall-grid li:not(.start-new)').count();
  assert(pals === 2, 'My Pals shows the little and the big page');
  await p.locator('.wall-grid li:not(.start-new) .framed').last().tap();
  await p.waitForTimeout(900);
  assert((await p.locator('.sheet-frame svg').count()) === 1, 'a colored page opens again from the wall');
  await p.getByRole('button', { name: 'Back to My Pals' }).tap();
  await p.waitForTimeout(500);
  await p.getByRole('button', { name: 'Take pictures off the wall' }).tap();
  await p.getByRole('button', { name: 'Take this picture off the wall' }).first().tap();
  await p.getByRole('button', { name: 'Yes, take it off' }).tap();
  await p.waitForTimeout(400);
  assert((await p.locator('.wall-grid li:not(.start-new)').count()) === pals - 1, 'a picture can be taken off the wall');
  await p.getByRole('button', { name: 'Home' }).tap();
  await p.waitForTimeout(400);
  await p.getByRole('button', { name: 'Settings, for grown-ups' }).tap();
  await p.getByRole('switch', { name: 'Night' }).tap();
  await p.getByRole('button', { name: 'Done' }).tap();
  await p.waitForTimeout(200);
  assert((await p.evaluate(() => document.documentElement.dataset.theme)) === 'night', 'the night switch works');
  await p.reload();
  await p.waitForTimeout(1800);
  assert((await p.evaluate(() => document.documentElement.dataset.theme)) === 'night', 'night is remembered');
  await p.getByRole('button', { name: /^My Gallery/ }).tap();
  await p.waitForTimeout(600);
  await p.getByRole('tab', { name: /My Drawings/ }).tap();
  await p.waitForTimeout(400);
  assert((await p.locator('.name-tag').first().innerText()).includes('Frog house'), 'the named drawing is kept after a reload');
  assert(errors.length === 0, `no errors (${errors.join(' | ')})`);
  await b.close();
})();
