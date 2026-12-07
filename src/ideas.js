/**
 * Lumi's ideas of what to draw: a few sticker pictures (a Pal and a thing) and one short sentence read aloud.
 * Only a suggestion: nothing checks the drawing, and a tap on Lumi gives another one.
 */
export const IDEAS = [
  { say: 'Waffles with a balloon', pictures: ['waffles', 'balloon'] },
  { say: 'A house and a tree', pictures: ['house', 'tree'] },
  { say: 'Ribbit flies a rocket', pictures: ['ribbit', 'rocket'] },
  { say: 'Coral and a fish', pictures: ['coral', 'fish'] },
  { say: 'A cupcake for Mochi', pictures: ['mochi', 'cupcake'] },
  { say: 'Bruno drives a car', pictures: ['bruno', 'car'] },
  { say: 'A rainbow and a butterfly', pictures: ['rainbow', 'butterfly'] },
  { say: 'Peep loves ice cream', pictures: ['peep', 'icecream'] },
  { say: 'Buzz finds a flower', pictures: ['buzz', 'tulip'] },
  { say: 'Hoot in the forest', pictures: ['hoot', 'pine'] },
  { say: 'Otto under the sea', pictures: ['otto', 'fish'] },
  { say: 'A bird and a bush', pictures: ['bird', 'bush'] },
  { say: 'A party for Puff', pictures: ['puff', 'cupcake', 'balloon'] },
  { say: 'Shelly by her house', pictures: ['shelly', 'house'] },
];

/** The next idea, never the same one twice in a row. */
export function nextIdea(previous, random = Math.random) {
  if (IDEAS.length < 2) return 0;
  const step = 1 + Math.floor(random() * (IDEAS.length - 1));
  return previous == null ? Math.floor(random() * IDEAS.length) : (previous + step) % IDEAS.length;
}
