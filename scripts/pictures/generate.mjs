/**
 * Makes new coloring pages with OpenAI's image model, one picture per request (owner: ChatGPT put four pages into
 * one picture when asked for four). Each page gets its own animal and one fantasy touch, in the chibi kawaii style,
 * written to art/pictures/<id>.png with its <id>.json, ready for `npm run pictures`. The ids made are listed in
 * art/generated.txt. Needs OPENAI_API_KEY (run by the "Make pages" workflow, where it is a repository secret).
 *
 *   node scripts/pictures/generate.mjs --count 6 --age 3 --quality medium --model gpt-image-1
 */
import { writeFileSync, mkdirSync } from 'node:fs';
import { join, resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '../..');
const ART = join(root, 'art/pictures');

const ANIMALS = [
  'bunny', 'kitten', 'puppy', 'bear cub', 'fox', 'duckling', 'panda', 'piglet', 'frog', 'baby elephant', 'owl', 'penguin',
  'hedgehog', 'lamb', 'baby dinosaur', 'baby unicorn', 'koala', 'turtle', 'hamster', 'baby whale', 'chick', 'otter',
  'squirrel', 'mouse', 'lion cub', 'baby giraffe', 'seal pup', 'raccoon', 'baby dragon', 'snail',
];
const TOUCHES = [
  'tiny fairy wings', 'a little crown', 'a star wand', 'sitting on a fluffy cloud', 'holding a big balloon',
  'a rainbow behind it', 'riding a giant flower', 'sleeping on a crescent moon', 'next to a magic mushroom house',
  'wearing a wizard hat', 'holding a big lollipop', 'floating in a bubble', 'wearing a superhero cape',
  'with a shooting star', 'hugging a big heart', 'sitting in a teacup',
];

// The scenery and detail asked for, by the child's age.
const AGES = {
  3: {
    who: 'a 3-year-old',
    parts: `Made for tiny hands:
- Only 4 to 8 big shapes in the whole picture.
- Very thick, smooth black outlines, all the same thickness.
- The animal is big and fills most of the page, in the center.
Background: pure white, nothing behind the animal.`,
  },
  5: {
    who: 'a 5-year-old',
    parts: `Made for small hands:
- 10 to 20 shapes in the whole picture.
- Thick, smooth black outlines, all the same thickness.
- The animal is big, in the center, with a small simple scene around it (a few flowers, clouds, a ground line).
Background: pure white behind the scene.`,
  },
  7: {
    who: 'a 7-year-old',
    parts: `A full little scene:
- 25 to 45 shapes in the whole picture, filling the page edge to edge.
- Thick, smooth black outlines, all the same thickness.
- The animal is big in the front and center; behind it a simple fantasy landscape (hills, trees, clouds, a little house).
- The sky and ground are split into a few big shapes, never one huge empty area.`,
  },
};

const option = (name, fallback) => {
  const at = process.argv.indexOf(`--${name}`);
  return at > 0 && process.argv[at + 1] ? process.argv[at + 1] : fallback;
};
const count = Math.min(20, Math.max(1, Number(option('count', 4)) || 4));
const age = AGES[option('age', '3')] ?? AGES[3];
const quality = option('quality', 'medium');
const model = option('model', 'gpt-image-1');

const pick = (list, used) => {
  const fresh = list.filter((x) => !used.has(x));
  const choice = (fresh.length ? fresh : list)[Math.floor(Math.random() * (fresh.length || list.length))];
  used.add(choice);
  return choice;
};

const promptFor = (animal, touch) => `Create one children's coloring page for ${age.who}. Black and white line art only.

Subject: a cute baby ${animal}, ${touch}.

Style: chibi kawaii, extremely cute and happy, a little magical. A huge round head (bigger than the body), big shiny eyes with one white sparkle, a small smile, rosy cheek circles drawn as outlines. A tiny chubby body. Everything is round, soft and simple, like a sticker.

${age.parts}
- Every shape is fully closed, with no gaps in the lines.
- Every shape is big enough to color with a fingertip.

Do NOT include: gray, shading, hatching, texture, fur strokes, patterns inside shapes, tiny details, small dots, text, letters, signature, watermark, border or frame.

One single page in the picture, portrait, centered.`;

async function draw(prompt) {
  for (let attempt = 1; ; attempt++) {
    const answer = await fetch('https://api.openai.com/v1/images/generations', {
      method: 'POST',
      headers: { Authorization: `Bearer ${process.env.OPENAI_API_KEY}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ model, prompt, size: '1024x1536', quality, n: 1 }),
    });
    const body = await answer.json().catch(() => ({}));
    if (answer.ok && body.data?.[0]?.b64_json) return Buffer.from(body.data[0].b64_json, 'base64');
    const why = body.error?.message ?? `HTTP ${answer.status}`;
    if (attempt >= 3 || ![429, 500, 502, 503].includes(answer.status)) throw new Error(why);
    console.log(`  the image service said "${why}", trying again…`);
    await new Promise((done) => setTimeout(done, 15000 * attempt));
  }
}

if (!process.env.OPENAI_API_KEY) {
  console.error('OPENAI_API_KEY is missing: add it as a repository secret (Settings → Secrets and variables → Actions).');
  process.exit(1);
}
mkdirSync(ART, { recursive: true });
const stamp = new Date().toISOString().slice(0, 16).replace(/\D/g, '');
const animals = new Set();
const touches = new Set();
const made = [];
for (let n = 1; n <= count; n++) {
  const animal = pick(ANIMALS, animals);
  const touch = pick(TOUCHES, touches);
  const id = `ai${stamp}-${n}-${animal.replace(/\W+/g, '')}`;
  console.log(`${n}/${count}: a baby ${animal}, ${touch}`);
  try {
    writeFileSync(join(ART, `${id}.png`), await draw(promptFor(animal, touch)));
    const name = animal.replace(/^baby /, '').replace(/^\w/, (c) => c.toUpperCase());
    writeFileSync(join(ART, `${id}.json`), `${JSON.stringify({ name, category: 'animals', idea: `${animal}, ${touch}` })}\n`);
    made.push(id);
  } catch (error) {
    console.error(`  couldn't make it: ${error.message}`);
  }
}
writeFileSync(join(root, 'art/generated.txt'), made.join(' '));
console.log(`made ${made.length} of ${count} pages`);
if (!made.length) process.exit(1);
