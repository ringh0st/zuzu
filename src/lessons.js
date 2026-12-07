/**
 * Step-by-step drawings from simple shapes: each lesson is a few steps, and each step is one SVG path on the
 * 800×1000 sheet (the same space as the marks), drawn as a dotted guide to trace. `say` is read aloud for children
 * who don't read yet. Lumi's own lesson comes first.
 */
const circle = (x, y, r) => `M${x - r} ${y}a${r} ${r} 0 1 0 ${r * 2} 0a${r} ${r} 0 1 0 ${-r * 2} 0`;
const oval = (x, y, rx, ry) => `M${x - rx} ${y}a${rx} ${ry} 0 1 0 ${rx * 2} 0a${rx} ${ry} 0 1 0 ${-rx * 2} 0`;

/** Eight lines round a center, from `inner` to `outer` (the sun's rays). */
const rays = (x, y, inner, outer) =>
  Array.from({ length: 8 }, (_, i) => {
    const a = (i * Math.PI) / 4;
    const at = (r) => `${Math.round(x + r * Math.cos(a))} ${Math.round(y + r * Math.sin(a))}`;
    return `M${at(inner)}L${at(outer)}`;
  }).join('');

export const LESSONS = [
  {
    id: 'lumi',
    name: 'Lumi',
    steps: [
      { say: 'A big circle', d: circle(400, 520, 180) },
      { say: 'Two wings', d: 'M160.5 372.2a90 60 -28 1 0 159 -84.4a90 60 -28 1 0 -159 84.4M480.5 287.8a90 60 28 1 0 159 84.4a90 60 28 1 0 -159 -84.4' },
      { say: 'Two feelers', d: `M350 360q-40-100-90-120M450 360q40-100 90-120${circle(250, 236, 26)}${circle(550, 236, 26)}` },
      { say: 'A happy face', d: `${oval(330, 510, 30, 42)}${oval(470, 510, 30, 42)}M350 590q50 50 100 0` },
      { say: 'A glowing tail', d: oval(400, 770, 110, 70) },
    ],
  },
  {
    id: 'cat',
    name: 'Cat',
    steps: [
      { say: 'A big circle', d: circle(400, 420, 170) },
      { say: 'Two pointy ears', d: 'M262 330 250 180 360 262M538 330 550 180 440 262' },
      { say: 'Eyes and a nose', d: `${circle(340, 410, 18)}${circle(460, 410, 18)}M385 462h30l-15 16z` },
      { say: 'A mouth and whiskers', d: 'M400 478q-20 30-46 14M400 478q20 30 46 14M300 470H190M300 490l-100 30M500 470h110M500 490l100 30' },
      { say: 'A body and a tail', d: 'M310 572C250 680 260 820 300 860h200c40-40 50-180-10-288M500 840c100 0 130-80 90-150' },
    ],
  },
  {
    id: 'house',
    name: 'House',
    steps: [
      { say: 'A big square', d: 'M220 460h360v380H220z' },
      { say: 'A triangle roof', d: 'M180 470 400 250 620 470z' },
      { say: 'A door', d: 'M350 840V680h100v160' },
      { say: 'Two windows', d: 'M250 540h80v80h-80zM470 540h80v80h-80z' },
      { say: 'A chimney with smoke', d: 'M500 330v-80h50v130M525 220q-30-30 0-60t0-60' },
    ],
  },
  {
    id: 'sun',
    name: 'Sun',
    steps: [
      { say: 'A big circle', d: circle(400, 480, 160) },
      { say: 'Lines all around', d: rays(400, 480, 200, 290) },
      { say: 'A smiley face', d: 'M340 450v30M460 450v30M330 530q70 70 140 0' },
    ],
  },
  {
    id: 'fish',
    name: 'Fish',
    steps: [
      { say: 'A long oval', d: oval(370, 500, 220, 140) },
      { say: 'A triangle tail', d: 'M585 500 700 400v200z' },
      { say: 'An eye and a mouth', d: `${circle(282, 470, 20)}M175 520q20 10 35-5` },
      { say: 'Two stripes', d: 'M340 370q40 130 0 260M430 380q40 120 0 240' },
      { say: 'Bubbles', d: `${circle(130, 360, 22)}${circle(100, 280, 15)}${circle(140, 210, 10)}` },
    ],
  },
  {
    id: 'flower',
    name: 'Flower',
    steps: [
      { say: 'A circle', d: circle(400, 360, 70) },
      {
        say: 'Petals all around',
        d: [0, 1, 2, 3, 4, 5]
          .map((i) => circle(Math.round(400 + 130 * Math.cos((i * Math.PI) / 3)), Math.round(360 + 130 * Math.sin((i * Math.PI) / 3)), 60))
          .join(''),
      },
      { say: 'A long stem', d: 'M400 430v430' },
      { say: 'Two leaves', d: 'M400 700q-120-80-160 10 90 60 160-10zM400 620q120-80 160 10-90 60-160-10z' },
      { say: 'A smile', d: 'M375 345v14M425 345v14M375 385q25 22 50 0' },
    ],
  },
  {
    id: 'car',
    name: 'Car',
    steps: [
      { say: 'A long box', d: 'M150 640v-90q0-30 30-30h440q30 0 30 30v90z' },
      { say: 'A roof', d: 'M260 520l60-110h170l70 110' },
      { say: 'Two windows', d: 'M310 520l38-80h42v80zM420 520v-80h60l42 80z' },
      { say: 'Two wheels', d: `${circle(280, 650, 60)}${circle(540, 650, 60)}` },
      { say: 'A road', d: 'M100 760h600' },
    ],
  },
  {
    id: 'butterfly',
    name: 'Butterfly',
    steps: [
      { say: 'A long body', d: 'M385 340q15-20 30 0v300q-15 20-30 0z' },
      { say: 'Two big wings', d: 'M385 400C300 230 140 260 170 380s190 80 215 40zM415 400c85-170 245-140 215-20s-190 80-215 40z' },
      { say: 'Two small wings', d: 'M385 480c-90 20-180 120-130 180s120-40 130-120zM415 480c90 20 180 120 130 180s-120-40-130-120z' },
      { say: 'Two feelers', d: `M392 335q-30-80-70-100M408 335q30-80 70-100${circle(318, 232, 12)}${circle(482, 232, 12)}` },
      { say: 'Spots', d: `${circle(255, 350, 30)}${circle(545, 350, 30)}${circle(290, 580, 22)}${circle(510, 580, 22)}` },
    ],
  },
];

export const lessonOf = (id) => LESSONS.find((l) => l.id === id) ?? null;
