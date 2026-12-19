/**
 * Makes new coloring pages with OpenAI's image model, one picture per request (owner: ChatGPT put four pages into
 * one picture when asked for four). Wide scenes (to color with the phone sideways) in five themes, each with two or
 * three creatures in the chibi kawaii style, written to art/pictures/<id>.png with its <id>.json ("wide": true),
 * ready for `npm run pictures`. The ids made are listed in art/generated.txt. Needs OPENAI_API_KEY (run by the
 * "Make pages" workflow, where it is a repository secret).
 *
 *   node scripts/pictures/generate.mjs --theme winter --count 10 --age 9 --quality medium --model gpt-image-2
 */
import { writeFileSync, mkdirSync, existsSync, readFileSync } from 'node:fs';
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
    'two wolf pups and a badger sitting one behind the other on a long wooden toboggan sliding down a snowy hill in the forest, ears flying, snow puffs behind them',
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
    'a baby kitsune (a fox cub with exactly THREE big fluffy tails fanned out behind it like a fan, all three separate and clearly visible) playing in falling snow with two bunnies, catching snowflakes, a snowy stone lantern and pines behind',
    'a baby dragon and a beaver building an ice castle with towers and a little bridge on a frozen lake',
    'a unicorn foal, a moose calf and a squirrel having a picnic of warm pies on a blanket in the snowy forest under a big tree',
    'a sleepy baby dragon curled up in a cave of glittering ice crystals, a fox and an owl tucking a blanket over it',
    'forest animals (a bear cub, a fox, a deer fawn and a bunny) having a sledding race down a long snowy hill with a finish flag',
    'a hedgehog, a mouse and a chipmunk knitting a giant scarf together in a cozy burrow under the snow, balls of yarn everywhere, a warm stove',
    'a little snow sprite with an icicle crown and a bunny making ice sculptures of stars and hearts in a frozen forest glade',
    'an otter and a raccoon sliding on their tummies down a smooth icy slope, front paws stretched forward, whole bodies and tails visible, laughing, a soft snow pile at the bottom, snowy pines behind, a deer fawn and a squirrel watching; no birds',
    'a baby griffin and a fox cub watching the northern lights from a snowy hilltop, sitting on a log with a shared blanket',
    'a moose calf with two small antlers and four legs carrying a bunny, a squirrel and a mouse on its back across a snowy meadow, with tall pines and a little stream',
    'a baby unicorn, a baby dragon and a fluffy yeti cub having a cozy sleepover in a big tree hollow, with pillows, quilts, a lantern and mugs of cocoa',
  ],

  // Owner: 30 summer scenes, forest animals and mythic creatures, indoors and outside, really fun to paint.
  summer: [
    'a fox, a bunny and a bear cub building a tall sandcastle with towers on a lake beach, one digging a moat, one carrying a bucket of water, a parasol and a rowing boat',
    'an otter and a beaver jumping off a wooden dock into a forest lake, mid-air, a splash below, a towel and sandals left on the dock',
    'indoors: a hedgehog and a mouse squeezing lemons and making lemonade in a cozy kitchen, a big glass jug, a bowl of lemons, sunny window with curtains',
    'a baby dragon cooling off in a paddling pool made from a big wooden tub, a bunny pouring a watering can over its head',
    'a raccoon and a badger camping by a river, a small tent, a fishing rod, a pot on a campfire and fireflies at dusk',
    'a baby unicorn and a deer fawn running through a meadow of tall daisies, chasing butterflies, hills behind',
    'indoors: a baby dragon and a fox painting a big picture on an easel in an art room, paint pots, brushes, a messy splash on the floor, drawings on the wall',
    'a bear cub and a squirrel in a hammock between two trees, reading a comic book, a basket of berries below',
    'a little mermaid and an otter collecting shells in shallow water by rocks, a crab watching from a rock, a sailboat far away',
    'a fox and a bunny in a little rowing boat on a lake, one rowing, one fishing, a heron standing in the reeds',
    'a hedgehog, a chipmunk and a mouse sitting on a picnic blanket having a watermelon-eating contest, each holding a slice with both paws, legs and feet visible, seeds flying, a picnic basket',
    'a baby griffin giving a squirrel and a chipmunk a ride over a summer forest, a lake and a waterfall below',
    'a beaver building a little raft with a raccoon, logs and rope, a small sail made from a leaf, on a calm river',
    'indoors: a bear cub and a raccoon building a blanket fort in a living room on a hot day, a fan blowing, pillows, a flashlight and a bowl of popsicles',
    'a baby phoenix and a fox roasting sweetcorn on a campfire on a summer evening, a log bench and a lantern',
    'a badger and a hedgehog on bicycles riding down a country lane, a picnic basket on the front, fields and a windmill behind',
    'a baby kitsune and two bunnies playing under a garden sprinkler on a hot day, jumping through the water arcs',
    'indoors: a baby unicorn and a bunny having a bubble bath in a big clawfoot tub, rubber ducks, bubbles, towels on a hook, a round window',
    'a pegasus foal and a deer fawn drinking from a forest stream with stepping stones, a small waterfall and ferns',
    'a bear cub high up in an apple tree tossing apples down to a fox and a bunny holding a basket',
    'indoors: a baby kitsune and a hedgehog baking a berry pie in a cottage kitchen, rolling pin, flour, a bowl of berries, the oven glowing',
    'a squirrel and a chipmunk building a treehouse with a rope ladder and a pulley bucket, hammers and planks',
    'a baby dragon and a raccoon making ice cream with a hand-crank machine on a porch, bowls and spoons ready',
    'a fox and an otter surfing small waves on a lake on wooden boards, a beaver cheering from the shore',
    'indoors: a squirrel and a chipmunk running a little ice cream shop inside a hollow tree, a counter with tubs of ice cream, cones, a badger customer',
    'a baby unicorn and a hedgehog sitting side by side on a blanket on a hill on a warm summer night, the hedgehog looking through a telescope on its little legs, stars and a big moon',
    'indoors: a raccoon, a badger and a skunk putting on a puppet show in a barn, a little curtain stage, sock puppets, hay bales as seats, a bunny audience',
    'a little forest fairy and a bumblebee picking giant strawberries in a wild strawberry patch, a tiny basket',
    'indoors: an otter, a beaver and a baby griffin packing a big suitcase for a beach trip in a bedroom, swim rings, flippers, a beach ball and a bucket spilling out',
    'a baby griffin holding the single string of a big fish-shaped kite on a windy hill, a fox and a bear cub running beside it and cheering, a picnic blanket below',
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
  // Owner: magical ideas nobody made before; one example of each to choose from.
  ideas: [
    'secret night jobs of the forest: fireflies on little ladders polishing the stars with cloths, an owl on a cloud knitting a new cloud, a mouse in a baker hat pulling a round moon out of a big oven, the forest asleep below',
    'a tiny village inside a giant teacup on a kitchen table: little houses, a bridge over the tea, a mouse family rowing a sugar-cube boat, a spoon used as a slide, a squirrel climbing the handle',
    'a cozy little town built on the back of a giant sleepy turtle walking slowly through a meadow: houses with chimneys, a market, a windmill, tiny bunnies and hedgehogs waving from windows',
    'the weather factory in the clouds: a beaver cutting snowflakes like cookies, two bunnies filling rain buckets, a bear painting a rainbow with a giant brush, a fox blowing wind out of a big bottle',
    'page 1 of a story: a little fox named Pip waking up at night and seeing that the moon is missing from the sky, an empty hook where it hangs, Pip in pajamas at an open round window, the forest dark and starry',
    'a hedgehog and a bunny having a picnic on a mossy hill, a basket, a blanket, berries and a kite, with lots of little things to discover around them. Hidden somewhere small in the picture: Lumi, a tiny round firefly with big eyes, two little wings, two antennae and a softly glowing round tail, peeking out, for kids to find.',
  ],
  // Owner: "a story you color", ten pages in order: Pip and the missing moon, with Lumi the firefly.
  moon: [
    'page 1 of 10: night in a cozy room inside a tree. Pip (a little fox cub in star-print pajamas) stands at an open round window, surprised, pointing at the sky: the moon is missing, only an empty little hook hangs among the stars. A bed, a teddy, a lantern',
    'page 2 of 10: Lumi (a small round firefly with big eyes, two little wings, two antennae and a glowing round tail) flies in at the round window and says hello to Pip (a little fox cub in star-print pajamas), who is pulling on little boots. Outside, a trail of sparkly moon crumbs leads down into the forest',
    'page 3 of 10: Pip (a little fox cub in star-print pajamas) and Lumi (a small round firefly with big eyes, two little wings, two antennae and a glowing round tail) walk along a forest path following the trail of moon crumbs, carrying a lantern. A wise owl on a branch points the way with its wing. Tall trees and mushrooms',
    'page 4 of 10: Pip (a little fox cub in star-print pajamas) and Lumi (a small round firefly with big eyes, two little wings, two antennae and a glowing round tail) reach a river. Two beavers lay the last log of a little bridge for them, a frog watches from a lily pad, the moon crumbs continue on the other side; no moon anywhere in the sky (the moon is still missing)',
    'page 5 of 10: in a meadow, Pip (a little fox cub in star-print pajamas) and Lumi (a small round firefly with big eyes, two little wings, two antennae and a glowing round tail) ask a hedgehog and two mice for help. The mice point up toward a tall hill where a soft glow shines between the branches of a giant oak; no moon anywhere in the sky (the moon is still missing)',
    'page 6 of 10: on top of the hill Pip (a little fox cub in star-print pajamas) and Lumi (a small round firefly with big eyes, two little wings, two antennae and a glowing round tail) find the round moon stuck in the high branches of a giant old oak tree, tangled in twigs. Pip looks up with paws on cheeks',
    'page 7 of 10: forest friends come to help Pip (a little fox cub in star-print pajamas) and Lumi (a small round firefly with big eyes, two little wings, two antennae and a glowing round tail): a bear cub carries a long wooden ladder, the beavers bring rope, bunnies and the hedgehog cheer, they lean the ladder on the giant oak',
    'page 8 of 10: Pip (a little fox cub in star-print pajamas) climbs the ladder high in the oak and gently frees the round moon from the twigs, Lumi (a small round firefly with big eyes, two little wings, two antennae and a glowing round tail) lighting the branches, the friends holding the ladder steady below',
    'page 9 of 10: a kind baby griffin flies Pip (a little fox cub in star-print pajamas) and the round moon up into the night sky, Pip hugging the moon on the griffin\'s back, Lumi (a small round firefly with big eyes, two little wings, two antennae and a glowing round tail) flying beside them, the forest and the hill far below; there is no other moon in the sky, the only moon is the one Pip hugs',
    'page 10 of 10: the moon shines again on its little hook in the starry sky. Back in the cozy tree room Pip (a little fox cub in star-print pajamas) sleeps in bed with the teddy, Lumi (a small round firefly with big eyes, two little wings, two antennae and a glowing round tail) resting on the windowsill, the round window open',
  ],
  // Owner: a second story, more mythic; characters, season, places and props must stay the same on every page (see STORIES).
  myth: [
    'page 1 of 10: morning at Nilo\'s home, the round wooden door in the cliff beside the waterfall. Nilo and Tuft look up, surprised: Puff is tangled in the top of a tall pine tree, crying big raindrops',
    'page 2 of 10: at the foot of the tall pine tree, Tuft flaps up and Nilo stretches up to unhook Puff from the branches; Puff, now free, floats just beside the branches and points with a fin up to the Sky Island far away in the sky; Puff appears only once in the picture',
    'page 3 of 10: on the mossy riverbank, Moss the old tortoise gives Nilo the rolled-up map; Nilo puts it in his satchel, Tuft and Puff watch; the waterfall far behind',
    'page 4 of 10: Coral the friendly sea serpent carries Nilo, Tuft and Puff across the wide calm lake on her back, her coils making arches in the water, water lilies and reeds at the shore',
    'page 5 of 10: in the forest of giant mushrooms, Star the unicorn foal leads the way along the stone path; Nilo holds the open map, Tuft and Puff follow, ferns around the mushroom stems',
    'page 6 of 10: at the foot of the mountain, Pebble the kind stone giant lifts Nilo and Tuft in his big hands up the steep stone steps, Puff floating beside them, pine trees below',
    'page 7 of 10: on the windy mountain top, Blaze the young phoenix gives Nilo one long golden feather; Tuft hides from the wind behind a rock, Puff\'s tail blows sideways; the Sky Island now much closer above',
    'page 8 of 10: Puff drinks the mist of a mountain waterfall and grows into a big cloud whale; Nilo, holding the feather, and Tuft ride on Puff\'s back as Puff swims up into the sky, the mountain below',
    'page 9 of 10: they have landed ON the Sky Island: its grass is the ground under everyone, with the little stone arch and the single round tree beside them; around the island only open sky and clouds, the green valley tiny far below. Puff\'s big mother cloud whale hugs Puff with her fins; Nilo and Tuft stand on the grass, cheering. The Sky Island is not floating anywhere else in the picture, and there is no waterfall, mountain or mushroom up here',
    'page 10 of 10: evening, back at Nilo\'s round wooden door beside the waterfall; Nilo and Tuft sit on the doorstep and wave up at Puff and the mother cloud whale swimming across the sky over the tall pine tree; Moss, Coral, Star, Pebble and Blaze wave too',
  ],
  // Owner: pages for 3 to 5 year olds, simpler: one big friend, one thing, almost nothing behind.
  little: [
    'a happy baby whale leaping over one big smooth wave, its water spout one simple round puff, a big round sun and one big cloud',
    'a chubby bunny sitting on a little round hill hugging one giant carrot with three big leaves on top, one big flower on each side',
    'a baby dinosaur sitting in its big cracked egg, waving with one hand, the other hand on the egg\'s edge, one big plain leaf (no veins) and one round stone beside it',
    'a baby bear in a round bathtub full of big round bubbles, holding a big rubber duck, a big towel hanging beside the tub, a tiled floor in big squares',
    'a bunny with BOTH long ears sticking up out of the top of its big chef hat, holding up a big round cake with a cherry on top, a big mixing bowl and a big spoon on the kitchen table, a round window behind',
    'a baby dinosaur holding the strings of three big balloons, standing on a round hill beside one big round tree, one big cloud in the sky',
    'a bunny astronaut in a round space helmet watering carrots growing in a little garden on the moon, a round rocket parked beside it, a big ringed planet and two big stars in the sky; the surprise: a smiling alien peeking out of a crater',
    'a baby bear firefighter on a little red fire truck with a ladder, helping a kitten down from a round tree, a big water hose; the surprise: a bird nest with one egg in the tree',
    'a baby dinosaur pirate captain with a pirate hat steering a little wooden boat with one big sail, its parrot friend on its shoulder, a treasure chest in the boat and a small island with one palm tree ahead; the surprise: a friendly whale tail in the waves',
  ],
  // Pages with a Pal from Lumipals (see STORIES.pals).
  pals: [
    'Mochi the kitten as a little submarine captain, waving from the big round window of a round submarine under the sea, a friendly octopus waving back, two big fish and a treasure chest on the sand; the surprise: a little crab peeking out of the treasure chest',
    'Bruno and Waffles running a little lemonade stand with a striped roof, a big jug and cups, a sign with a lemon picture; the surprise: a squirrel sneaking a lemon',
    'Leo driving a little steam train with one round chimney at the front, Peep riding in the open wagon pulled BEHIND the engine (the engine goes first), tracks over a hill; the surprise: a cow waiting at the crossing',
    'Bamboo and Squeak having a tea party in a treehouse with a round door, a teapot, two cups and a plate of round cookies; the surprise: a bird stealing a cookie',
    'Hoot reading a big storybook to Peep and Squeak at bedtime, all cozy on a big pillow under a lamp, a round window with a crescent moon and outlined stars',
    'Ribbit and Coral surfing together on one big surfboard on a big curling wave, the sun and one cloud above; the surprise: a seagull riding the wave too',
    'Storm as a superhero in a cape and mask, flying over little round houses and holding a runaway balloon; the surprise: a cat waving from a roof',
    'Maple painting a rainbow on a canvas on an easel in the garden, a paint palette and a jar of brushes, Shelly watching with a paint spot on her shell; the surprise: a butterfly landing on the canvas',
    'Aurora and Waddles building a snowman with a carrot nose and a scarf, snowy hills and one pine tree; the surprise: a bunny peeking out of a snow pile',
    'Otto as a chef in a big chef hat flipping a pancake high in the air in the kitchen, a stack of pancakes on a plate, Waffles waiting at the table with a fork; the surprise: a pancake landing on the cat bowl',
    'Buzz as a mail carrier with a mail bag, flying letters to little houses made from flowers; the surprise: a ladybug waving from a flower window',
    'Fawn and Bruno camping: a little tent, a small campfire of logs, toasting marshmallows on sticks, Hoot watching from a tree branch; the surprise: a hedgehog peeking out of the tent',
    'Puff the little cloud raining on Shelly\'s garden of big round vegetables and flowers, Shelly holding a watering can; the surprise: a worm with an umbrella',
    'Mochi as a doctor with a stethoscope, putting a big bandage on Peep\'s wing, a little doctor\'s bag and a chart with a heart on the wall; the surprise: a teddy bear with a bandage too',
    'Leo and Storm playing soccer on a field with a goal and a big round ball, Leo kicking and Storm jumping in the goal; the surprise: a mole popping up from a hole by the goal',
    'Waddles selling ice cream from a little cart with a striped umbrella, Squeak holding a huge cone with three scoops; the surprise: a seagull eyeing the ice cream',
    'Coral teaching a class of little fish under the sea, a shell blackboard with a drawing of a starfish, the fish sitting on rocks like desks; the surprise: an octopus with eight arms raising one to answer',
    'Ribbit as a magician in a top hat on a little stage with curtains, pulling a bunny out of the hat, Peep and Squeak clapping in the front row; the surprise: a dove flying out of Ribbit\'s sleeve',
    'Bamboo growing a giant pumpkin in the garden, Maple pushing a wheelbarrow beside it, a fence and a big sun; the surprise: a mouse living in a little door in the pumpkin',
    'Hoot and Aurora looking through a big telescope on a hill at night, a big crescent moon and outlined stars in a white sky; the surprise: a shooting star with a smiling comet tail',
    'Waffles and Fawn flying in a hot air balloon with a basket over round hills and a river, Waffles holding binoculars; the surprise: a bird family nest on the balloon\'s rope',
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
  3: { who: 'a smart, curious 3 to 5 year old', shapes: '20 to 30 big shapes in the whole picture, the creatures big and in front', simple: true },
  5: { who: 'a 5-year-old', shapes: '18 to 30 shapes in the whole picture' },
  7: { who: 'a 7-year-old', shapes: '30 to 50 shapes in the whole picture' },
  9: {
    who: 'a 9-year-old',
    shapes:
      '40 to 70 shapes in the whole picture, a rich, detailed scene with more things to discover (plants, food, toys, tools, things the creatures use); outlines medium thick, not thin; no shape smaller than a fingertip',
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
// Scene numbers to make again (owner: some pages didn't make sense), e.g. --only 3,8,30; overrides --from and --count.
const only = String(option('only', '')).split(',').map(Number).filter((n) => n > 0);
const age = AGES[option('age', '9')] ?? AGES[9];
const quality = option('quality', 'medium');
const model = option('model', 'gpt-image-2');

// Winter was made in the kawaii look; the other themes in the hand-inked picture book look (owner: less of an AI look).
const KAWAII = `Style: chibi kawaii, extremely cute, happy and a little magical, like a fantasy picture book. Every creature has a huge round head (bigger than its body), big shiny eyes with one white sparkle, a small smile and rosy cheek circles drawn as outlines, and a tiny chubby body. Everything is round, soft and friendly: puffy clouds, round trees, chubby flowers. Things in the scene may have tiny happy faces.

Composition: a WIDE landscape picture that fills the whole page edge to edge. The creatures are big, in front, in the middle. Behind them a simple, clear background. The sky and ground are split into a few big shapes, never one huge empty area.

`;
const STORYBOOK = `Style: a hand-inked picture book illustration, as if a real children's book illustrator drew it with a brush pen: confident lines with a gentle natural wobble that swell and taper a little, nothing perfectly symmetrical or computer-smooth. The creatures are cute and chubby with big heads and big eyes, but each has its own character, its own pose and expression (never the same face copied), and they are really doing the action together, touching and reacting to each other.

The same characters look exactly the same on every page of a story. Only the creatures have faces: clouds, sun, moon, trees, food, houses and objects have NO faces. No cheek circles. No little stars, hearts or sparkles sprinkled around. No extra tiny animals added as filler.

Composition: a WIDE landscape picture, edge to edge, with real depth: the main moment big in front, a middle ground, and a simple background. One clear story. Calm open areas between busy ones, not every corner stuffed. Specific details that tell the story (chosen to fit this scene, different on every page) instead of generic decoration.

`;


// A story's bible: the same characters, places and props on every page (owner: "make sure characters don't change… I see that you made different ladders or different window views").
// Every page of a story is also drawn from one reference picture of the cast (art/stories/<theme>.png), made once and kept.
const STORIES = {
  myth: {
    cast: [
      'Nilo: a baby dragon, round and chubby, standing on two legs, with a round belly drawn with wide stripes across it, two short rounded horns, two small bat-like wings, a row of four soft round spikes down his back, a long tail ending in a heart-shaped tip, and a small satchel with one strap across his chest and one round button',
      'Tuft: a baby griffin, an eagle head with a big round beak and a curly tuft of three feathers on top, a lion cub body with four paws, two feathered wings, and a lion tail ending in a fluffy tuft',
      'Puff: a little cloud whale, a round puffy cloud-shaped body with a whale tail and two small fins, a small blow-hole puff on top (big and cloud-like only on pages 8 to 10)',
      'Moss: an old wise tortoise with round glasses and a small round bush growing on top of his shell',
      'Coral: a friendly sea serpent with a long smooth body, round scales drawn as outlines on her back only, a frilly fin on her head',
      'Star: a unicorn foal with a short spiral horn, a short curly mane and a curly tail',
      'Pebble: a big kind stone giant made of round smooth stones, a little round bush on his head',
      'Blaze: a young phoenix with three long curled tail feathers and a crest of three feathers',
    ],
    world:
      'The story happens in high summer, in daylight (page 10 at sunset), in one green valley: tall pine trees, round mossy boulders, ferns, a waterfall falling down a cliff into a river, a calm lake, a forest of giant mushrooms, and a rocky mountain with steep stone steps. The Sky Island floats high above the mountain: a round grassy island with a little stone arch and a single round tree on top, and roots hanging under it. Nilo\'s home is a round wooden door with a round window in the cliff beside the waterfall. The map is one rolled-up paper map tied with a ribbon. No snow anywhere.',
    rules: (scene) => `Show only the place this scene happens in.${scene.includes('door') ? '' : " Nilo's round wooden door is NOT in this picture."}`,
  },
};
// The Pals from Lumipals (owner: "one image with one of our Lumipals", then "20 more"): a page names its Pals,
// and each one's own Baby drawing (art/stories/pals/<id>.png, from prism's src/assets/pals/drawn/<id>-1.svg) goes with the request.
const PALS = {
  Aurora: ['aurora', 'a little arctic fox kit with pointed ears, a small round dot mark on the forehead and a curled fluffy tail'],
  Bamboo: ['bamboo', 'a giant panda cub (clearly a panda, never a plain bear): big oval patches around both eyes, round ears, and arms and legs, each drawn as its own big outlined shape (not filled), holding a bamboo stalk'],
  Bruno: ['bruno', 'a chubby bear cub with round ears and a round light muzzle'],
  Buzz: ['buzz', 'a round egg-shaped bee with two antennae with round tips, two small wings and one stripe at the bottom'],
  Coral: ['coral', 'an axolotl with a wide round head, three frilly gills on each side of the head, a small body and a tail'],
  Fawn: ['fawn', 'a deer fawn with big pointed ears, two tiny antler nubs and outlined spots on its back'],
  Hoot: ['hoot', 'a round fluffy owl with two ear tufts, a big face disk, a small beak and wings at the sides'],
  Leo: ['leo', 'a lion cub with a small fluffy mane, a tiny star mark on the forehead and a tufted tail'],
  Maple: ['maple', 'a red panda with pointed ears, white cheek marks and a ringed tail (rings as outlines)'],
  Mochi: ['mochi', 'a kitten with a big round head wider than the body, two pointed ears, a small crescent moon mark on the forehead, a round white muzzle with a tiny heart nose, fluffy cheek tufts on both sides of the face, round paws and a short curled tail'],
  Otto: ['otto', 'an otter with a round smooth head, small ears and a round light muzzle'],
  Peep: ['peep', 'a round chick with one curl on top, sitting in the bottom half of its cracked eggshell'],
  Puff: ['puff', 'a little puffy cloud with a happy face and one small curl on top'],
  Ribbit: ['ribbit', 'a frog with a wide head, two round eye domes on top, a big wide smile and folded legs with webbed feet'],
  Shelly: ['shelly', 'a snail with a tall soft body, two eye stalks with round tips and a spiral shell on its back'],
  Squeak: ['squeak', 'a mouse with big round ears and a long thin tail'],
  Storm: ['storm', 'a tiger cub with a small lightning-bolt mark on the forehead and stripes as outlines'],
  Waddles: ['waddles', 'a fluffy round baby penguin with a tuft on top, a white face and a small beak'],
  Waffles: ['waffles', 'a puppy with short floppy ears, a patch over one eye (as an outline), a little tongue out and a tuft on top'],
};
const palsIn = (scene) => Object.keys(PALS).filter((name) => new RegExp(`\\b${name}\\b`).test(scene));
const palText = (scene) => {
  const names = palsIn(scene);
  return `\n\nThe characters named ${names.join(', ')} are Pals from a game. The reference pictures show them, one picture per Pal in this order: ${names.join(', ')}. Draw each Pal exactly like its reference picture (the same head shape, ears, marks and tail), as black and white line art:
${names.map((n) => `- ${n}: ${PALS[n][1]}`).join('\n')}
Make a completely new picture of the scene, not a copy of the references. Any other creatures named in the scene are not Pals and look like ordinary cute animals.`;
};

// Only the characters a page names are described and drawn (the reference shows the whole cast, which put everyone on every page).
const storyText = (scene, theme) => {
  const story = STORIES[theme];
  if (!story) return '';
  const cast = story.cast.filter((c) => scene.includes(c.split(':')[0]));
  const names = cast.map((c) => c.split(':')[0]);
  return `\n\nThis page is part of a story. The reference picture shows how the characters and things look; make a completely new picture of this scene, not a copy of the reference.
Draw ONLY these ${names.length} characters: ${names.join(', ')}. None of the other characters in the reference picture appear on this page, and no other creatures at all. They look exactly like this, the same on every page:
${cast.map((c) => `- ${c}`).join('\n')}
${story.world ? `- ${story.world}\n` : ''}${story.rules?.(scene) ?? ''}`;
};

const SIMPLE = `Style: a "bold and easy" cozy coloring book page, the kind kids and parents love: chunky, rounded, hand-drawn lines with a little charm (not stiff clip art, not vector-perfect), a happy feeling. Kids today are smart and curious, so the page is not babyish: it has a fun, imaginative idea, a little story a child can tell about it, and one funny surprise to find (chosen to fit the scene). One or two adorable, chubby baby creatures with real personality, big and in front, really doing the action together: big happy faces, big round eyes (solid black with one white shine), small rosy cheeks drawn as outlined ovals. Only the creatures have faces.

Around them 4 to 6 big, cute things that belong to the idea (chunky and rounded), and a clear setting split into a few big areas (a floor and a wall, a hill and the sky), so the whole page can be colored with no small leftover bits.

Lines: very thick, smooth and even, like a fat marker, rounded ends. Every shape is big, at least as big as a child's fingertip on a phone: no dots, seeds, spots, stripes, droplets, little splashes, whiskers, eyelashes, tiny leaves, tiny toes, sun rays, leaf veins or small details inside shapes. Put a line inside a shape only where it makes a big new area to color (a tummy, an ear inside, a frosting drip).

`;
const promptFor = (scene, theme) => `Create one children's coloring page for ${age.who}. Black and white line art only.

Scene: ${scene}.${theme === 'pals' ? palText(scene) : storyText(scene, theme)}

${age.simple ? SIMPLE : theme === 'winter' ? KAWAII : STORYBOOK}Made for small hands:
- ${age.shapes}.
- Bold black outlines, thick enough to color up to.
- Every shape is fully closed, with no gaps in the lines.
- Every shape is big enough to color with a fingertip.

Everything must make sense, like a real illustrator checked it: every creature has the right body for its kind, with all its legs, arms, ears and tails (the right number of each, attached and visible), nothing floating or cut off; things work the way they really do (one kite has one string held by one paw, a sled has runners under it, a rowing boat has two oars, a bicycle has two wheels); no creature has wings unless it is a winged creature. Fur markings, stripes and masks are drawn as outlines only, never filled in black or gray. No area is ever filled black: a night sky stays white with outlined stars.

Everything in the picture belongs in this scene and this season (no flowers or summer things in winter, no snow or winter things in summer).${theme === 'winter' ? ' All animals are forest animals or the magical creatures named; no penguins, seals, walruses or polar bears.' : ''}

Do NOT include: religious or holiday things (no Christmas trees, presents, stockings, Santa, candles for a holiday, crosses or stars of any faith), gray, shading, hatching, texture, fur strokes, grass made of tiny lines, patterns inside shapes, tiny details, small dots, text, letters, signature, watermark, border or frame.

One single page in the picture.`;

// With a reference picture the page is drawn from it (the image edits endpoint), so a story's cast stays the same.
const request = (prompt, reference) => {
  const headers = { Authorization: `Bearer ${process.env.OPENAI_API_KEY}` };
  if (!reference) {
    return fetch('https://api.openai.com/v1/images/generations', {
      method: 'POST',
      headers: { ...headers, 'Content-Type': 'application/json' },
      body: JSON.stringify({ model, prompt, size: '1536x1024', quality, n: 1 }),
    });
  }
  const form = new FormData();
  for (const [key, value] of Object.entries({ model, prompt, size: '1536x1024', quality, n: '1' })) form.append(key, value);
  for (const [n, picture] of [reference].flat().entries()) form.append('image[]', new Blob([picture], { type: 'image/png' }), `reference-${n}.png`);
  return fetch('https://api.openai.com/v1/images/edits', { method: 'POST', headers, body: form });
};

async function draw(prompt, reference) {
  for (let attempt = 1; ; attempt++) {
    const answer = await request(prompt, reference);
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
const jobs = themes.flatMap((t) =>
  only.length
    ? only.filter((n) => THEMES[t][n - 1]).map((n) => ({ theme: t, scene: THEMES[t][n - 1], n }))
    : THEMES[t].slice(from - 1, from - 1 + perTheme).map((scene, n) => ({ theme: t, scene, n: from + n })),
);
// One reference picture per story: the whole cast side by side, made once and kept in art/stories/.
const references = {};
for (const t of new Set(jobs.map((job) => job.theme))) {
  if (!STORIES[t]) continue;
  const file = join(root, 'art/stories', `${t}.png`);
  if (!existsSync(file)) {
    console.log(`drawing the cast of "${t}" first…`);
    mkdirSync(dirname(file), { recursive: true });
    writeFileSync(
      file,
      await draw(`Create a character reference sheet for a children's coloring book story. Black and white line art only, bold black outlines, no shading, no gray, no text or labels, white background.

Draw every character once, standing side by side in a row, full body, facing forward, friendly, each clearly separate:
${STORIES[t].cast.map((c) => `- ${c}`).join('\n')}

Below them, small: the rolled-up map tied with a ribbon, and the Sky Island.

${STORYBOOK}Every character has the right body for its kind, with all its legs, wings, ears and tails, nothing cut off. No area is filled black.`),
    );
  }
  references[t] = readFileSync(file);
}
const made = [];
for (const [i, job] of jobs.entries()) {
  const id = `ai${stamp}-${job.theme}-${job.n}`;
  console.log(`${i + 1}/${jobs.length} (${job.theme}): ${job.scene}`);
  try {
    writeFileSync(join(ART, `${id}.png`), await draw(
        promptFor(job.scene, job.theme),
        job.theme === 'pals'
          ? palsIn(job.scene).map((n) => readFileSync(join(root, 'art/stories/pals', `${PALS[n][0]}.png`)))
          : references[job.theme],
      ));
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
