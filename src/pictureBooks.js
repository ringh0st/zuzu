import { PICTURE_PAGES } from './picturePages.js';

/** The wide books' drawings (Pal Adventures, the two stories and the newer Picture Book pages), in their own chunk. */
const drawings = import.meta.glob('./pictures/{pals,moon,nilo,tiny}-*.svg', { query: '?raw', import: 'default', eager: true });
for (const page of PICTURE_PAGES) page.svg ??= drawings[`./pictures/${page.id}.svg`];
