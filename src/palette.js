/**
 * The colors on the Draw and Create sheets: one row always in reach (the crayon box's colors, black and white),
 * and more shades behind the palette button, from soft pastels to deep ones, for the child who wants "that pink".
 */
export const DRAW_COLORS = [
  { color: '#e8524f', name: 'Red' },
  { color: '#f5923e', name: 'Orange' },
  { color: '#f7cf3d', name: 'Yellow' },
  { color: '#a5d046', name: 'Lime' },
  { color: '#3ea05a', name: 'Green' },
  { color: '#2fb3a6', name: 'Teal' },
  { color: '#5bb7ea', name: 'Sky blue' },
  { color: '#3f6fd8', name: 'Blue' },
  { color: '#9466d4', name: 'Purple' },
  { color: '#f284b5', name: 'Pink' },
  { color: '#f7c39c', name: 'Peach' },
  { color: '#9a6440', name: 'Brown' },
  { color: '#3b3634', name: 'Black' },
  { color: '#ffffff', name: 'White' },
];

/** Little hands get eight big colors that look nothing alike. */
const LITTLE_NAMES = ['Red', 'Orange', 'Yellow', 'Green', 'Sky blue', 'Pink', 'Brown', 'Black'];
export const LITTLE_COLORS = DRAW_COLORS.filter((c) => LITTLE_NAMES.includes(c.name));

/** More shades, in rows from light to deep: pinks, oranges, yellows, greens, blues and purples, browns and greys. */
export const MORE_COLORS = [
  '#ffd6e2', '#ffb3c9', '#f78fb0', '#e0628f', '#b8406c',
  '#ffe0c7', '#ffc199', '#f7a26b', '#e57a3c', '#b85a26',
  '#fff4b8', '#ffe680', '#f7d24a', '#e0b02a', '#b38a1c',
  '#dff5c8', '#bde69a', '#8fd16a', '#58ac82', '#2f7a4f',
  '#d4f1f4', '#a6e0ea', '#6fc7d6', '#3c97c2', '#2c5f9e',
  '#eadcf7', '#d3b8f0', '#b48be0', '#8a5fc4', '#5f3f94',
  '#f2e6d8', '#dcc3a3', '#b8916a', '#7d5a3c', '#4a3426',
  '#f4f1ec', '#d9d4cc', '#a9a39a', '#6e6a64', '#2b2724',
];

export const DEFAULT_COLOR = DRAW_COLORS[0].color;

/** The paints in the mixing pot: the three a child mixes with, plus white to make it lighter and black darker. */
export const MIX_PAINTS = [
  { color: '#e8463f', name: 'Red paint' },
  { color: '#f7cf2d', name: 'Yellow paint' },
  { color: '#2f6fd0', name: 'Blue paint' },
  { color: '#ffffff', name: 'White paint' },
  { color: '#2e2622', name: 'Black paint' },
];

/**
 * The color of some drops of paint stirred together. Paint mixes by taking light away, so this multiplies the
 * colors (a geometric mean per channel) instead of averaging them: red and yellow make orange, yellow and blue make
 * green, and white makes any color lighter.
 */
export function mixPaints(drops) {
  if (!drops.length) return null;
  const channels = [0, 1, 2].map((i) => {
    const sum = drops.reduce((total, hex) => total + Math.log(Math.max(8, parseInt(hex.slice(1 + i * 2, 3 + i * 2), 16)) / 255), 0);
    return Math.round(Math.exp(sum / drops.length) * 255);
  });
  return `#${channels.map((v) => v.toString(16).padStart(2, '0')).join('')}`;
}
