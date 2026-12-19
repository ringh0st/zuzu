/**
 * The coloring books on the desk. The Picture Book (2 and up): scenes and things drawn for coloring, big shapes
 * first. The other two: The little one (3 and up): the Baby Pals with big parts, colored by tapping.
 * The big one (8 to 10): the Master Pals with their small details and a mandala behind each, colored by tapping or
 * painted by hand with a thin, medium or thick crayon.
 */
export const BOOKS = {
  pictures: {
    id: 'pictures',
    title: 'Picture Book',
    subtitle: 'Big shapes to color',
    cover: 'pictures',
    canPaint: false,
    coverPictures: ['tiny-01', 'tiny-02', 'tiny-03'],
    contents: 'My pictures',
  },
  // Owner: "kids today are smart": a Pal in a little story with a surprise hidden somewhere, on wide pages.
  adventures: {
    id: 'adventures',
    title: 'Pal Adventures',
    subtitle: 'Find the surprise',
    cover: 'pictures adventures',
    canPaint: false,
    coverPictures: ['pals-06', 'pals-01', 'pals-21'],
    contents: 'Adventures',
  },
  // Two stories, ten pages each, the same friends and places on every page.
  moon: {
    id: 'moon',
    title: "Pip's Moon",
    subtitle: 'A story to color',
    cover: 'pictures moon',
    canPaint: false,
    coverPictures: ['moon-02', 'moon-01', 'moon-10'],
    contents: 'The story',
  },
  nilo: {
    id: 'nilo',
    title: 'Cloud Whale',
    subtitle: 'A story to color',
    cover: 'pictures nilo',
    canPaint: false,
    coverPictures: ['nilo-03', 'nilo-08', 'nilo-10'],
    contents: 'The story',
  },
  little: {
    id: 'little',
    title: 'Little Pals',
    subtitle: 'Coloring Book',
    cover: 'little',
    canPaint: false,
    coverPals: ['bamboo', 'waffles', 'ribbit'],
    form: 1,
  },
  big: { id: 'big', title: 'Big Pals', subtitle: 'Fill it or paint it', cover: 'big', canPaint: true, coverPals: ['storm', 'aurora', 'leo'], form: 5 },
};
export const BOOK_IDS = Object.keys(BOOKS);
