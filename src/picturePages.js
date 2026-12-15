import list from './pictures.json';

/**
 * The Picture Book's pages (owner: "more scenes and less noise", from her artwork guidelines): drawn by hand for
 * this app as SVG on a 4:5 sheet (800 × 1000), with thick, even outlines and every part its own closed shape
 * (`data-r`), so a tap colors exactly one part. `level` says who it's for: `little` (2–4: one subject, 3–8 big
 * parts) or `growing` (4–6: a subject with a simple scene, 8–20 parts). `colors` is a page's own look, used for
 * its cover picture. A test checks every page against its drawing.
 */
const drawings = import.meta.glob('./pictures/*.svg', { query: '?raw', import: 'default', eager: true });
export const PICTURE_PAGES = list.map((page) => ({
  ...page,
  book: 'pictures',
  parts: page.colors.map((color) => ({ color })),
  svg: drawings[`./pictures/${page.id}.svg`],
}));

/** A page's drawing in its own colors (for a book's cover). */
export function coloredPicture(id) {
  const page = PICTURE_PAGES.find((p) => p.id === id);
  return page.svg
    .replace(/data-r="(\d+)"/g, (all, n) => `${all} fill="${page.colors[Number(n)]}"`)
    .replace(/(data-s="\d+") visibility="hidden"/g, '$1');
}
