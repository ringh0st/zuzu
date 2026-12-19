import list from './pictures.json';

/**
 * The Picture Book's pages (owner: "more scenes and less noise", from her artwork guidelines): drawn by hand for
 * this app as SVG on a 4:5 sheet (800 × 1000), with thick, even outlines and every part its own closed shape
 * (`data-r`), so a tap colors exactly one part. `level` says who it's for: `little` (2–4: one subject, 3–8 big
 * parts) or `growing` (4–6: a subject with a simple scene, 8–20 parts). `colors` is a page's own look, used for
 * its cover picture. A test checks every page against its drawing.
 */
// The first pages come with the app; the wide books' pages are big, so they load on their own once Home is up
// (`loadPictureBooks`, pictureBooks.js) and their pages have no `svg` until then.
const drawings = import.meta.glob(['./pictures/*.svg', '!./pictures/{pals,moon,nilo,tiny}-*.svg'], { query: '?raw', import: 'default', eager: true });
export const PICTURE_PAGES = list.map((page) => ({
  ...page,
  book: page.book ?? 'pictures',
  parts: page.colors.map((color) => ({ color })),
  svg: drawings[`./pictures/${page.id}.svg`],
}));

/** The pages of one of the picture books (the Picture Book, Pal Adventures, the stories). */
export const picturesOf = (bookId) => PICTURE_PAGES.filter((page) => page.book === bookId);

/** Loads the wide books' drawings into their pages. */
export const loadPictureBooks = () => import('./pictureBooks.js');

/** A page's drawing in its own colors (for a book's cover). */
export function coloredPicture(id) {
  const page = PICTURE_PAGES.find((p) => p.id === id);
  if (!page?.svg) return '';
  return page.svg
    .replace(/data-r="(\d+)"/g, (all, n) => `${all} fill="${page.colors[Number(n)]}"`)
    .replace(/(data-s="\d+") visibility="hidden"/g, '$1');
}
