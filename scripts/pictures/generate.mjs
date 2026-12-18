/**
 * Makes new coloring pages with OpenAI's image model, one picture per request (owner: ChatGPT put four pages into
 * one picture when asked for four). Wide scenes (to color with the phone sideways) in five themes, each with two or
 * three creatures in the chibi kawaii style, written to art/pictures/<id>.png with its <id>.json ("wide": true),
 * ready for `npm run pictures`. The ids made are listed in art/generated.txt. Needs OPENAI_API_KEY (run by the
 * "Make pages" workflow, where it is a repository secret).
 *
 *   node scripts/pictures/generate.mjs --theme winter --count 10 --age 9 --quality medium --model gpt-image-2
 */
import { writeFileSync, mkdirSync } from 'node:fs';
import { join, resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '../..');
const ART = join(root, 'art/pictures');

// Ten scenes for each theme, each with two or three creatures (owner: "10 winter, 10 summer, 10 home, 10 garden",
// then "10 for the forest", "more than one creature in an image").
const THEMES = {
  // Owner: forest animals only, in the snowy forest, every scene completely different; no religious holidays.
  winter: [
    'a fox, a bunny and a hedgehog snuggled in cozy knitted blankets inside a hollow tree trunk home, sipping hot cocoa by a little stone fireplace, with a round window showing snow outside',
    'a bear cub, a raccoon and a squirrel sitting on logs around a crackling bonfire in a snowy forest clearing at night, toasting marshmallows on sticks, with tall pine trees and a big moon',
    'a deer fawn, a bunny and a fox skiing across a frozen lake with tiny ski poles and goggles, snowy pine trees and round hills around the lake',
    'a beaver and an otter ice skating together on a frozen river, holding paws and spinning, with a little wooden bridge and snowy rocks',
    'two wolf pups and a badger riding a wooden toboggan down a steep snowy hill in the forest, ears flying, snow puffs behind them',
    'an owl, a chipmunk and a mouse in a cozy treehouse library high in a snowy oak, reading big picture books under a warm lantern, snow on the roof',
    'a moose calf and a bunny ice fishing through a round hole in a frozen pond, sitting on little stools, a bucket and a tiny tent beside them',
    'a hedgehog, a squirrel and a fox building a big round snow fort with a snow tunnel and a little flag, having a snowball fight, pine trees behind',
    'a bear family of three sleeping cozy in a cave den under a pile of quilts and pillows, snow falling at the cave mouth, a little fox peeking in',
    'a raccoon, a bunny and a deer fawn baking cookies together in a cozy log cabin kitchen in the woods, a warm oven, a big mixing bowl, snow outside the window',
    // Owner: 30 winter scenes in all, with mythic creatures too.
    'a baby unicorn and a bunny gliding on a frozen waterfall slide in the forest, icicles sparkling, snowy pines around',
    'a little fluffy yeti cub and a fox cub building a huge snow bear sculpture in a snowy forest clearing, with buckets and shovels',
    'a baby dragon warming a fox, a bunny and a squirrel with its cozy little breath by a frozen pond, everyone wrapped in scarves',
    'a baby griffin and an owl flying over a snowy forest at night, carrying a lantern, a big moon and round snowy treetops below',
    'a little forest fairy riding a snowy owl over a frozen lake, with a deer fawn and a bunny waving from the shore',
    'a baby phoenix and a hedgehog sitting by a little campfire inside a snowy log shelter, roasting apples on sticks',
    'a baby pegasus pulling a sleigh with a raccoon and a badger through the snowy forest, wings spread, snow puffs flying',
    'a fluffy yeti cub teaching a bear cub and a wolf pup to snowshoe through deep snow among tall pines',
    'a tiny forest gnome and a mouse sharing soup in a mushroom house covered in snow, with a smoking chimney and a round door',
    'a baby kitsune with three fluffy tails playing in falling snow with two bunnies, catching snowflakes, a snowy stone lantern and pines behind',
    'a baby dragon and a beaver building an ice castle with towers and a little bridge on a frozen lake',
    'a unicorn foal, a moose calf and a squirrel having a picnic of warm pies on a blanket in the snowy forest under a big tree',
    'a sleepy baby dragon curled up in a cave of glittering ice crystals, a fox and an owl tucking a blanket over it',
    'forest animals (a bear cub, a fox, a deer fawn and a bunny) having a sledding race down a long snowy hill with a finish flag',
    'a hedgehog, a mouse and a chipmunk knitting a giant scarf together in a cozy burrow under the snow, balls of yarn everywhere, a warm stove',
    'a little snow sprite with an icicle crown and a bunny making ice sculptures of stars and hearts in a frozen forest glade',
    'an otter and a raccoon sliding on their bellies down an icy river bank into a snow pile, laughing, snowy pines behind',
    'a baby griffin and a fox cub watching the northern lights from a snowy hilltop, sitting on a log with a shared blanket',
    'a moose calf carrying a bunny, a squirrel and a mouse on its back across a snowy meadow, with tall pines and a little stream',
    'a baby unicorn, a baby dragon and a fluffy yeti cub having a cozy sleepover in a big tree hollow, with pillows, quilts, a lantern and mugs of cocoa',
  ],

  summer: [
    'a bunny, a kitten and a bear cub building a big sandcastle on the beach, with a parasol and the sea',
    'a turtle and a crab splashing in the waves, with a palm tree and a smiling sun',
    'a puppy and a piglet eating ice cream cones at a beach stand',
    'two otters floating on a swim ring in a lake, with water lilies and a dragonfly',
    'a fox and a duckling having a picnic with watermelon on a blanket, with trees and clouds',
    'a lion cub and a baby giraffe flying a big kite on a sunny hill',
    'a baby whale and a little fish playing in the sea, with a sailboat and seagulls',
    'a hamster and a frog camping in a little tent by a campfire under the stars',
    'a koala and a monkey on a big flower-shaped pool float, with sunglasses',
    'a seal pup, a penguin and a crab at a sunny beach party with a ball and a bucket',
  ],
  home: [
    'a kitten and a puppy baking cookies in a cozy kitchen with an oven and a rolling pin',
    'two bunnies having a tea party at a little table, with a teapot and cupcakes',
    'a bear cub and a mouse reading a big picture book on a soft armchair',
    'a panda and a hamster in a bubble bath with a rubber duck and a towel',
    'a fox and an owl building a blanket fort with pillows and fairy lights',
    'three kittens playing with a ball of yarn on a rug, with a cat bed and a window',
    'a piglet and a lamb painting pictures on easels in a playroom',
    'a puppy and a bunny sleeping in a bunk bed, with a moon in the window and a teddy bear',
    'a hedgehog and a squirrel watering houseplants on a windowsill, with a cat watching',
    'a raccoon and a koala having a pancake breakfast at the kitchen table',
  ],
  garden: [
    'a bunny and a hedgehog planting carrots in a vegetable garden, with a watering can',
    'a ladybug, a snail and a bee having a party on a big sunflower',
    'a kitten and a puppy chasing butterflies among tulips and a picket fence',
    'two mice living in a teapot house in the garden, with flowers and a little door',
    'a frog and a duckling at a little garden pond with lily pads and cattails',
    'a squirrel and a bird at a bird house in an apple tree, with apples',
    'a piglet and a lamb pushing a wheelbarrow full of pumpkins and flowers',
    'a bear cub and a bunny on a swing hanging from a tree, with a garden behind',
    'a hamster and a mouse picking strawberries, with big strawberry plants and a basket',
    'a turtle and a snail racing on a garden path, with mushrooms and flowers cheering',
  ],
  forest: [
    'a fox, a bunny and a hedgehog having a picnic on a tree stump, with big trees and mushrooms',
    'an owl and a squirrel in a cozy tree house with a round door and a ladder',
    'a deer fawn and a bunny crossing a little bridge over a forest stream',
    'a bear cub and a raccoon picking berries in the forest, with a basket',
    'two mice living in a mushroom house in the forest, with a lantern and a path of stones',
    'a badger and a mole digging in the forest ground, with roots, flowers and a little tunnel',
    'a beaver and an otter building a dam in a forest river with logs',
    'fireflies lighting up a night forest, with an owl and a fox looking up at the moon',
    'a baby dragon and a unicorn foal in a magical forest with glowing flowers',
    'a squirrel, a bird and a hedgehog sharing acorns around a big old oak tree',
  ],
};

// How much detail, by the child's age.
const AGES = {
  3: { who: 'a 3-year-old', shapes: '10 to 18 big shapes in the whole picture, the creatures big and in front' },
  5: { who: 'a 5-year-old', shapes: '18 to 30 shapes in the whole picture' },
  7: { who: 'a 7-year-old', shapes: '30 to 50 shapes in the whole picture' },
  9: {
    who: 'a 9-year-old',
    shapes:
      '40 to 70 shapes in the whole picture, a rich, detailed scene with more things to discover (little houses, plants, food, toys, decorations, small animals in the background); outlines medium thick, not thin; no shape smaller than a fingertip',
  },
};

const option = (name, fallback) => {
  const at = process.argv.indexOf(`--${name}`);
  return at > 0 && process.argv[at + 1] ? process.argv[at + 1] : fallback;
};
const theme = option('theme', 'all');
const themes = theme === 'all' ? Object.keys(THEMES) : [theme];
if (!themes.every((t) => THEMES[t])) {
  console.error(`theme must be one of: all, ${Object.keys(THEMES).join(', ')}`);
  process.exit(1);
}
const perTheme = Math.min(30, Math.max(1, Number(option('count', 10)) || 10));
const from = Math.max(1, Number(option('from', 1)) || 1);
const age = AGES[option('age', '9')] ?? AGES[9];
const quality = option('quality', 'medium');
const model = option('model', 'gpt-image-2');

const promptFor = (scene, theme) => `Create one children's coloring page for ${age.who}. Black and white line art only.

Scene: ${scene}.

Style: chibi kawaii, extremely cute, happy and a little magical, like a fantasy picture book. Every creature has a huge round head (bigger than its body), big shiny eyes with one white sparkle, a small smile and rosy cheek circles drawn as outlines, and a tiny chubby body. Everything is round, soft and friendly: puffy clouds, round trees, chubby flowers. Things in the scene may have tiny happy faces.

Composition: a WIDE landscape picture that fills the whole page edge to edge. The creatures are big, in front, in the middle. Behind them a simple, clear background. The sky and ground are split into a few big shapes, never one huge empty area.

Made for small hands:
- ${age.shapes}.
- Thick, smooth black outlines, all the same thickness.
- Every shape is fully closed, with no gaps in the lines.
- Every shape is big enough to color with a fingertip.

Everything in the picture belongs in this scene and this season (no flowers or summer things in winter).${theme === 'winter' ? ' All animals are forest animals or the magical creatures named; no penguins, seals, walruses or polar bears.' : ''}

Do NOT include: religious or holiday things (no Christmas trees, presents, stockings, Santa, candles for a holiday, crosses or stars of any faith), gray, shading, hatching, texture, fur strokes, grass made of tiny lines, patterns inside shapes, tiny details, small dots, text, letters, signature, watermark, border or frame.

One single page in the picture.`;

async function draw(prompt) {
  for (let attempt = 1; ; attempt++) {
    const answer = await fetch('https://api.openai.com/v1/images/generations', {
      method: 'POST',
      headers: { Authorization: `Bearer ${process.env.OPENAI_API_KEY}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ model, prompt, size: '1536x1024', quality, n: 1 }),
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
const jobs = themes.flatMap((t) => THEMES[t].slice(from - 1, from - 1 + perTheme).map((scene, n) => ({ theme: t, scene, n: from + n })));
const made = [];
for (const [i, job] of jobs.entries()) {
  const id = `ai${stamp}-${job.theme}-${job.n}`;
  console.log(`${i + 1}/${jobs.length} (${job.theme}): ${job.scene}`);
  try {
    writeFileSync(join(ART, `${id}.png`), await draw(promptFor(job.scene, job.theme)));
    const name = `${job.theme[0].toUpperCase()}${job.theme.slice(1)} ${job.n}`;
    writeFileSync(join(ART, `${id}.json`), `${JSON.stringify({ name, category: job.theme, wide: true, idea: job.scene })}\n`);
    made.push(id);
  } catch (error) {
    console.error(`  couldn't make it: ${error.message}`);
  }
}
writeFileSync(join(root, 'art/generated.txt'), made.join(' '));
console.log(`made ${made.length} of ${jobs.length} pages`);
if (!made.length) process.exit(1);
