/** Names for drawings on the wall: kept short and tidy, or made up for a child who can't type one yet. */
export const NAME_MAX = 24;
const FIRST = ['Sunny', 'Happy', 'Sparkly', 'Sleepy', 'Rainbow', 'Magic', 'Cozy', 'Little', 'Brave', 'Dreamy', 'Giggly', 'Starry'];
const SECOND = ['Garden', 'Puppy', 'Castle', 'Star', 'Picnic', 'Rocket', 'Ocean', 'Friend', 'Flower', 'Adventure', 'Cloud', 'Party'];
/** A made-up name for a picture, for a child who can't type one yet. */
export const madeUpName = (random = Math.random) => `${FIRST[Math.floor(random() * FIRST.length)]} ${SECOND[Math.floor(random() * SECOND.length)]}`;
/** A name as it is kept: trimmed, single spaces, not too long (an empty name means "no name"). */
export const cleanName = (text) => text.replace(/\s+/g, ' ').trim().slice(0, NAME_MAX);
