import { useId } from 'react';
import BrushIcon from './BrushIcon.jsx';
import PageThumb from './PageThumb.jsx';
import SketchThumb from './SketchThumb.jsx';
import { stickerUrl } from '../stamps.js';
import { paintBlob } from '../paint.js';
import Frozen from './Frozen.jsx';

export const PLACES = [
  { id: 'draw', name: 'Draw', label: 'Draw on a blank sheet' },
  { id: 'color', name: 'Color', label: 'Color the Pals' },
  { id: 'create', name: 'Create', label: 'Create with stickers and backgrounds' },
  { id: 'gallery', name: 'My Gallery', label: 'My Gallery: everything I made' },
];

/**
 * Where Zuzu opens (owner's mockups, painted in the watercolor look she picked for the tools): a meadow under a soft
 * sky, the Pals peeking over the top, and four big painted cards, Draw, Color, Create and My Gallery, each with its
 * picture and one word. My Gallery shows the child's own latest pictures.
 */
export default function Home({ recent = [], onOpen }) {
  return (
    <div className="home-scene">
      <Meadow />
      <nav className="home" aria-label="Zuzu">
        <div className="peekers" aria-hidden="true">
          <img className="peek-left" src={stickerUrl('mochi')} alt="" />
          <img className="peek-middle" src={stickerUrl('waffles')} alt="" />
          <img className="peek-right" src={stickerUrl('maple')} alt="" />
        </div>
        {PLACES.map((place) => (
          <button key={place.id} className={`home-card to-${place.id}`} onClick={() => onOpen(place.id)} aria-label={place.label}>
            {place.id === 'gallery' ? <Recent items={recent} /> : <PlaceArt id={place.id} />}
            <span className="home-card-name" aria-hidden="true">
              {place.name}
            </span>
          </button>
        ))}
      </nav>
    </div>
  );
}

/** Each place's picture, drawn with the same watercolor tools the child paints with. */
function PlaceArt({ id }) {
  if (id === 'draw')
    return (
      <span className="home-art draw-art" aria-hidden="true">
        <Swoosh />
        <span className="art-tool">
          <BrushIcon brush="crayon" color="#ef6f9a" place="home" />
        </span>
        <Sparkle className="art-star" />
      </span>
    );
  if (id === 'color')
    return (
      <span className="home-art color-art" aria-hidden="true">
        <span className="art-sheet">
          <img src={stickerUrl('mochi')} alt="" />
        </span>
        <span className="art-tool">
          <BrushIcon brush="paint" color="#ef6f9a" place="home" />
        </span>
        {['#ef6f9a', '#f7c548', '#7cc4a0'].map((c, i) => (
          <span key={c} className={`art-blob b${i}`} style={{ backgroundImage: paintBlob(c) }} />
        ))}
      </span>
    );
  return (
    <span className="home-art create-art" aria-hidden="true">
      <span className="art-tool">
        <BrushIcon brush="stars" color="#ef6f9a" place="home" />
      </span>
      <img className="art-sticker" src={stickerUrl('balloon')} alt="" />
      <img className="art-sticker two" src={stickerUrl('heart')} alt="" />
      <Sparkle className="art-star" />
    </span>
  );
}

/** A painted rainbow stroke, as if the crayon had just drawn it. */
function Swoosh() {
  const id = useId().replace(/[^a-zA-Z0-9]/g, '');
  return (
    <Frozen name="swoosh">
      <svg className="art-swoosh" viewBox="0 0 200 120">
        <defs>
          <filter id={`${id}s`}>
            <feTurbulence type="fractalNoise" baseFrequency="0.06" numOctaves="2" seed="3" result="n" />
            <feDisplacementMap in="SourceGraphic" in2="n" scale="5" xChannelSelector="R" yChannelSelector="G" />
          </filter>
        </defs>
        <g filter={`url(#${id}s)`} fill="none" strokeLinecap="round" opacity=".85">
          {['#f28c8c', '#f7b267', '#f7dd72', '#9fd49a', '#8cc9e8'].map((c, i) => (
            <path key={c} d={`M12 ${100 - i * 7}C50 ${40 - i * 7} 120 ${40 - i * 7} 188 ${70 - i * 7}`} stroke={c} strokeWidth="8" />
          ))}
        </g>
      </svg>
    </Frozen>
  );
}

function Sparkle({ className }) {
  return (
    <svg className={className} viewBox="0 0 40 40">
      <path d="M20 3c2 9 5 13 15 17-10 3-13 7-15 17-2-10-5-14-15-17 10-4 13-8 15-17z" fill="#f7cf55" stroke="#3b2d24" strokeWidth="1.6" strokeLinejoin="round" />
    </svg>
  );
}

/** The latest three pictures (drawings and colored Pals) pinned up in a fan, or blank paper waiting for them. */
function Recent({ items }) {
  return (
    <span className="home-recent" aria-hidden="true">
      {[0, 1, 2].map((i) => {
        const item = items[i];
        return (
          <span key={item?.id ?? i} className={`recent-frame ${item ? '' : 'empty'}`}>
            {item?.page && <PageThumb page={item.page} colors={item.colors} paint={item.paint} />}
            {item?.sketch && <SketchThumb sketch={item.sketch} />}
            {!item && <img src={stickerUrl(['waffles', 'peep', 'mochi'][i])} alt="" />}
          </span>
        );
      })}
    </span>
  );
}

/**
 * The meadow behind Home, painted: a warm sky with a pale sun and a soft rainbow, two clouds, rolling hills and
 * flowers along the bottom. Its colors come from CSS variables, so at night it is a dusky meadow with a moon.
 */
function Meadow() {
  const id = useId().replace(/[^a-zA-Z0-9]/g, '');
  const wash = `url(#${id}w)`;
  const ink = `url(#${id}k)`;
  const line = { fill: 'none', stroke: 'var(--m-ink)', strokeWidth: 2.2, strokeLinecap: 'round', strokeLinejoin: 'round', filter: ink };
  const flowers = [
    [30, 742, '#f49ab4'], [70, 770, '#fff6e8'], [118, 748, '#f7cf55'], [300, 760, '#f49ab4'], [352, 738, '#fff6e8'],
    [380, 776, '#f7cf55'], [200, 782, '#f49ab4'], [160, 790, '#fff6e8'], [250, 744, '#f7cf55'],
  ];
  const defs = (
    <defs>
      <filter id={`${id}w`} x="-10%" y="-10%" width="120%" height="120%">
        <feTurbulence type="fractalNoise" baseFrequency="0.02" numOctaves="3" seed="6" result="n" />
        <feDisplacementMap in="SourceGraphic" in2="n" scale="10" xChannelSelector="R" yChannelSelector="G" result="wob" />
        <feTurbulence type="fractalNoise" baseFrequency="0.03" numOctaves="2" seed="11" result="n2" />
        <feColorMatrix in="n2" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 1.2 0.3" result="thin" />
        <feComposite in="wob" in2="thin" operator="in" result="washed" />
        <feMorphology in="wob" operator="erode" radius="3" result="inner" />
        <feComposite in="wob" in2="inner" operator="out" result="rim" />
        <feColorMatrix in="rim" type="matrix" values=".75 0 0 0 0  0 .75 0 0 0  0 0 .75 0 0  0 0 0 .5 0" result="pool" />
        <feMerge>
          <feMergeNode in="washed" />
          <feMergeNode in="pool" />
        </feMerge>
      </filter>
      <filter id={`${id}k`}>
        <feTurbulence type="fractalNoise" baseFrequency="0.04" numOctaves="2" seed="2" result="n" />
        <feDisplacementMap in="SourceGraphic" in2="n" scale="4" xChannelSelector="R" yChannelSelector="G" />
      </filter>
      <linearGradient id={`${id}sky`} x1="0" x2="0" y1="0" y2="1">
        <stop offset="0" stopColor="var(--m-sky-top)" />
        <stop offset="1" stopColor="var(--m-sky-low)" />
      </linearGradient>
    </defs>
  );
  // The clouds drift, so they are a layer of their own; the rest of the meadow is one still picture (Frozen).
  return (
    <>
      <Frozen name="meadow">
        <svg className="meadow" viewBox="0 0 400 800" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
          {defs}
          <rect x="-20" y="-20" width="440" height="560" fill={`url(#${id}sky)`} filter={wash} />
          {/* The sun (a moon at night) and a soft rainbow behind the clouds. */}
          <circle cx="330" cy="92" r="38" fill="var(--m-sun)" filter={wash} />
          <g filter={wash} fill="none" strokeWidth="11" style={{ opacity: 'var(--m-rainbow)' }}>
            {['#f6a6a0', '#f8c98e', '#f6e39a', '#bfe0a8'].map((c, i) => (
              <path key={c} d={`M150 ${250 + i * 10}C170 ${140 + i * 10} 300 ${120 + i * 10} 360 ${210 + i * 10}`} stroke={c} />
            ))}
          </g>
          <g fill="var(--m-star)" style={{ opacity: 'var(--m-stars)' }}>
            <circle cx="60" cy="60" r="2.4" />
            <circle cx="200" cy="40" r="1.8" />
            <circle cx="250" cy="110" r="2" />
            <circle cx="110" cy="210" r="1.6" />
          </g>
          {/* Hills: a far one and a near one, each with its own line on top. */}
          <path d="M-20 600C60 540 150 560 220 590s130 10 200-40V820H-20z" fill="var(--m-hill-far)" filter={wash} />
          <path d="M-20 600C60 540 150 560 220 590s130 10 200-40" {...line} strokeOpacity=".45" />
          <path d="M-20 690c80-40 170-30 240 0s130 20 200-20V820H-20z" fill="var(--m-hill-near)" filter={wash} />
          <path d="M-20 690c80-40 170-30 240 0s130 20 200-20" {...line} strokeOpacity=".5" />
          {flowers.map(([x, y, c]) => (
            <g key={`${x}-${y}`} transform={`translate(${x} ${y})`}>
              <path d="M0 4v18" stroke="var(--m-stem)" strokeWidth="2.4" strokeLinecap="round" />
              {[0, 72, 144, 216, 288].map((a) => (
                <ellipse key={a} cx="0" cy="-6" rx="4.6" ry="6.6" fill={c} transform={`rotate(${a})`} filter={wash} />
              ))}
              <circle r="3.4" fill="#f2b33d" />
            </g>
          ))}
        </svg>
      </Frozen>
      <Frozen name="meadow-clouds">
        <svg className="meadow meadow-clouds" viewBox="0 0 400 800" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
          {defs}
          <g>
            <path d="M40 150c-2-22 26-30 38-16 8-20 40-18 44 4 20-4 30 22 10 28H50c-14 0-20-10-10-16z" fill="var(--m-cloud)" filter={wash} />
            <path d="M40 150c-2-22 26-30 38-16 8-20 40-18 44 4 20-4 30 22 10 28H50c-14 0-20-10-10-16z" {...line} strokeOpacity=".5" />
            <path d="M262 196c-2-16 18-22 28-12 6-14 30-12 32 4 14-2 20 16 6 20h-58c-10 0-14-8-8-12z" fill="var(--m-cloud)" filter={wash} />
            <path d="M262 196c-2-16 18-22 28-12 6-14 30-12 32 4 14-2 20 16 6 20h-58c-10 0-14-8-8-12z" {...line} strokeOpacity=".5" />
          </g>
        </svg>
      </Frozen>
    </>
  );
}
