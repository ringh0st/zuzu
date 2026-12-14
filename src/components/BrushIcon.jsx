import { useId } from 'react';
import Frozen from './Frozen.jsx';

/**
 * An illustrated drawing tool in a hand-drawn watercolor look (owner's pick): soft washes of color that are uneven
 * and run a little past the lines, under a sketchy dark ink line, with a few hatching strokes in the shade. Drawn
 * tall like the real thing (48 × 120): the tip is at the top and the body runs on past the bottom, so in the tray it
 * stands up from the dock's edge and is cut off by it, like pens in a pot. The tip (and the paint) is in the chosen
 * color, so the tools also show which color is in hand. `short` shows only the top (for a tab picture).
 */
const INK = '#2f2620';
const ink = { fill: 'none', stroke: INK, strokeWidth: 1.25, strokeLinejoin: 'round', strokeLinecap: 'round' };
const hatch = { fill: 'none', stroke: INK, strokeOpacity: 0.45, strokeWidth: 0.9, strokeLinecap: 'round' };
const WOOD = '#d9a36a';
const METAL = '#bdb7ab';
const HANDLE = '#c65a43';
const SLEEVE = '#f1e6d0';

export default function BrushIcon({ brush, color = '#e8524f', short = false, place = 'tray' }) {
  const id = useId().replace(/[^a-zA-Z0-9]/g, '');
  const paint = color === '#ffffff' ? '#f3ede2' : color;
  const picture = PICTURES[brush]?.(paint);
  if (!picture) return null;
  return (
    <Frozen name={`brush-${brush}-${paint}-${short ? 'short' : 'tall'}-${place}`}>
      <svg viewBox={short ? '0 0 48 64' : '0 0 48 120'} aria-hidden="true" className="brush-icon">
        <defs>
          {/* The wash: its edge wobbles, and paper-like blotches make the color pool unevenly. */}
          <filter id={`${id}w`} x="-10%" y="-10%" width="120%" height="120%">
            <feTurbulence type="fractalNoise" baseFrequency="0.09" numOctaves="3" seed="4" result="noise" />
            <feDisplacementMap in="SourceGraphic" in2="noise" scale="2.6" xChannelSelector="R" yChannelSelector="G" result="wobbly" />
            <feColorMatrix in="noise" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 1.5 0.05" result="thin" />
            <feComposite in="wobbly" in2="thin" operator="in" result="washed" />
            <feMorphology in="wobbly" operator="erode" radius="1.1" result="inner" />
            <feComposite in="wobbly" in2="inner" operator="out" result="rim" />
            <feColorMatrix in="rim" type="matrix" values=".7 0 0 0 0  0 .7 0 0 0  0 0 .7 0 0  0 0 0 .75 0" result="pooled" />
            <feMerge>
              <feMergeNode in="washed" />
              <feMergeNode in="pooled" />
            </feMerge>
          </filter>
          {/* The ink: a hand's line, never quite straight. */}
          <filter id={`${id}k`} x="-10%" y="-10%" width="120%" height="120%">
            <feTurbulence type="fractalNoise" baseFrequency="0.35" numOctaves="2" seed="9" result="n" />
            <feDisplacementMap in="SourceGraphic" in2="n" scale="1.4" xChannelSelector="R" yChannelSelector="G" />
          </filter>
        </defs>
        <g filter={`url(#${id}w)`} transform="translate(.7 .5)">
          {picture.wash}
        </g>
        <g filter={`url(#${id}k)`}>{picture.ink}</g>
      </svg>
    </Frozen>
  );
}

/** A round brush: bristles (their tip dipped in `tip`), a metal band, a long handle. */
const brush = (tip, handle = HANDLE, extra = null) => ({
  wash: (
    <>
      <path d="M24 3c-7 7-10 17-9 27l1 9h16l1-9c1-10-2-20-9-27z" fill="#e8d3ab" />
      <path d="M24 3c-6 6-9 14-9.2 22h18.4C33 17 30 9 24 3z" fill={tip} />
      <path d="M16 39h16l-1 22H17z" fill={METAL} />
      <path d="M17 61h14l-1.4 22c3.6 8 4 24 2.4 41H16c-1.6-17-1.2-33 2.4-41z" fill={handle} />
      <path d="M26 64l-.6 18c3 8 3.4 24 2 42h3.2c1.6-17 1.2-33-2.4-41L29.6 64z" fill="#000" opacity=".14" />
      {extra}
    </>
  ),
  ink: (
    <>
      <path d="M24 3c-7 7-10 17-9 27l1 9h16l1-9c1-10-2-20-9-27z" {...ink} />
      <path d="M15 25.5c4 1 14 1 18.2-.4" {...ink} strokeWidth="1" />
      <path d="M20 13c-1 6-1.4 14-.6 25M24 9v29M28 13c1 6 1.4 14 .6 25" {...hatch} />
      <path d="M16 39h16l-1 22H17z" {...ink} />
      <path d="M16.5 45h15M16.7 50h14.6M28 41l-.4 18" {...hatch} />
      <path d="M17 61h14l-1.4 22c3.6 8 4 24 2.4 41H16c-1.6-17-1.2-33 2.4-41z" {...ink} />
      <path d="M27.5 68l-1.6 3M28 76l-1.6 3M29.5 90l-1.6 3M30 98l-1.6 3M30 106l-1.6 3" {...hatch} />
    </>
  ),
});

const PICTURES = {
  // A fine liner: a long thin metal needle with an ink tip in the color, a slim barrel with a clip.
  pen: (c) => ({
    wash: (
      <>
        <path d="M23 6h2l.6 16h-3.2z" fill={c} />
        <path d="M21.6 22h4.8l1.6 12h-8z" fill={METAL} />
        <path d="M18 34h12l1 8H17z" fill={c} />
        <rect x="17" y="42" width="14" height="84" rx="4" fill={SLEEVE} />
        <path d="M17 52h14v8H17z" fill={c} />
        <path d="M27 44h4v80h-4z" fill="#000" opacity=".1" />
        <path d="M31 56h3v40h-3z" fill={METAL} />
      </>
    ),
    ink: (
      <>
        <path d="M23 6h2l.6 16h-3.2zM21.6 22h4.8l1.6 12h-8z" {...ink} />
        <path d="M18 34h12l1 8H17z" {...ink} />
        <path d="M17 126V46a4 4 0 0 1 4-4h6a4 4 0 0 1 4 4v80" {...ink} />
        <path d="M17 52h14M17 60h14" {...ink} strokeWidth="1" />
        <path d="M31 56h3v40h-3" {...ink} strokeWidth="1" />
        <path d="M27 66l2 2M27 78l2 2M27 90l2 2M27 104l2 2M27 116l2 2" {...hatch} />
      </>
    ),
  }),
  // A wooden pencil: the lead in the color, a sharpened cone with wood grain, a painted body.
  pencil: (c) => ({
    wash: (
      <>
        <path d="M14 42 24 5l10 37z" fill={WOOD} />
        <path d="M20.6 17.5 24 5l3.4 12.5c-2.2 1.2-4.6 1.2-6.8 0z" fill={c} />
        <path d="M14 42c1.7-2.4 3.3-2.4 5 0 1.7-2.4 3.3-2.4 5 0 1.7-2.4 3.3-2.4 5 0 1.7-2.4 3.3-2.4 5 0v82H14z" fill={c} />
        <path d="M27.3 44h6.7v80h-6.7z" fill="#000" opacity=".14" />
        <path d="M16 46h3v76h-3z" fill="#fff" opacity=".35" />
      </>
    ),
    ink: (
      <>
        <path d="M14 42 24 5l10 37" {...ink} />
        <path d="M20.6 17.5c2.2 1.2 4.6 1.2 6.8 0" {...ink} strokeWidth="1.1" />
        <path d="M14 42c1.7-2.4 3.3-2.4 5 0 1.7-2.4 3.3-2.4 5 0 1.7-2.4 3.3-2.4 5 0 1.7-2.4 3.3-2.4 5 0v82M14 42v82" {...ink} />
        <path d="M20.7 44v80M27.3 44v80" {...ink} strokeWidth=".9" strokeOpacity=".55" />
        <path d="M29 25l2 2M28 30l3 3M29.5 35l2.4 2.4M29 50l3 3M29 62l3 3M29 74l3 3M29 86l3 3M29 98l3 3" {...hatch} />
      </>
    ),
  }),
  // A fat felt marker: a soft bullet tip, a band at the neck, a pale barrel with a band of its color.
  marker: (c) => ({
    wash: (
      <>
        <path d="M19 24c0-9 2-16 5-19 3 3 5 10 5 19z" fill={c} />
        <path d="M16 24h16l1.5 12h-19z" fill={METAL} />
        <rect x="11" y="36" width="26" height="90" rx="7" fill={SLEEVE} />
        <path d="M11 56h26v30c-4 3-9 3-13 0s-9-3-13 0z" fill={c} />
        <path d="M30 38h7v86h-7z" fill="#000" opacity=".1" />
      </>
    ),
    ink: (
      <>
        <path d="M19 24c0-9 2-16 5-19 3 3 5 10 5 19" {...ink} />
        <path d="M16 24h16l1.5 12h-19z" {...ink} />
        <path d="M18 27v6M30 27l.4 6" {...hatch} />
        <path d="M11 126V43a7 7 0 0 1 7-7h12a7 7 0 0 1 7 7v83" {...ink} />
        <path d="M11 56h26M11 86c4-3 9-3 13 0s9 3 13 0" {...ink} strokeWidth="1.1" />
        <path d="M32 42l3 3M32 62l3 3M32 70l3 3M32 92l3 3M32 104l3 3M32 116l3 3" {...hatch} />
      </>
    ),
  }),
  // A chunky wax crayon: a blunt tip, a paper wrapper with wavy bands.
  crayon: (c) => ({
    wash: (
      <>
        <path d="M14 36c0-12 4-24 7-29 1.6-2.4 4.4-2.4 6 0 3 5 7 17 7 29z" fill={c} />
        <path d="M13 36h22v88H13z" fill={c} />
        <path d="M13 44h22v72H13z" fill="#000" opacity=".16" />
        <path d="M28 36h7v88h-7z" fill="#000" opacity=".12" />
      </>
    ),
    ink: (
      <>
        <path d="M14 36c0-12 4-24 7-29 1.6-2.4 4.4-2.4 6 0 3 5 7 17 7 29" {...ink} />
        <path d="M13 36h22M13 36v88M35 36v88" {...ink} />
        <path d="M13 48c4-3 7 3 11 0s7-3 11 0M13 54c4-3 7 3 11 0s7-3 11 0M13 106c4-3 7 3 11 0s7-3 11 0" {...ink} strokeWidth="1" />
        <path d="M30 20l2 2M30 27l3 3M30 62l3 3M30 72l3 3M30 82l3 3M30 92l3 3" {...hatch} />
      </>
    ),
  }),
  paint: (c) => brush(c),
  rainbow: () =>
    brush(
      'url(#rainbowTip)',
      '#e98fae',
      <>
        <defs>
          <linearGradient id="rainbowTip" x1="0" x2="0" y1="0" y2="1">
            {['#e8524f', '#f5923e', '#f7cf3d', '#7cc66d', '#5bb7ea'].map((s, i) => (
              <stop key={s} offset={i / 4} stopColor={s} />
            ))}
          </linearGradient>
        </defs>
      </>,
    ),
  // A glitter brush: gold bristles full of sparkle, with stars flying off it.
  glitter: (c) => {
    const b = brush('#e9b949', c);
    return {
      wash: (
        <>
          {b.wash}
          <path d="M41 8l1.4 3.2 3.2 1.4-3.2 1.4L41 17.2l-1.4-3.2-3.2-1.4 3.2-1.4zM7 24l1 2.2 2.2 1-2.2 1L7 30.4l-1-2.2-2.2-1 2.2-1z" fill="#f2c14a" />
        </>
      ),
      ink: (
        <>
          {b.ink}
          <g fill="#fff" stroke="none">
            <circle cx="21" cy="16" r="1.2" />
            <circle cx="27" cy="21" r="1" />
            <circle cx="22" cy="23" r=".9" />
          </g>
          <path d="M41 8l1.4 3.2 3.2 1.4-3.2 1.4L41 17.2l-1.4-3.2-3.2-1.4 3.2-1.4zM7 24l1 2.2 2.2 1-2.2 1L7 30.4l-1-2.2-2.2-1 2.2-1z" {...ink} strokeWidth="1" />
        </>
      ),
    };
  },
  // A glow pen: a chunky highlighter whose tip shines with a soft halo of its color.
  glow: (c) => ({
    wash: (
      <>
        <circle cx="24" cy="16" r="15" fill={c} opacity=".28" />
        <path d="M18 28l2.5-17h7L30 28z" fill={c} />
        <path d="M14 28h20l2 10H12z" fill={METAL} />
        <rect x="10" y="38" width="28" height="88" rx="8" fill={c} />
        <path d="M10 62h28v18H10z" fill={SLEEVE} />
        <path d="M31 40h7v84h-7z" fill="#000" opacity=".12" />
      </>
    ),
    ink: (
      <>
        <path d="M18 28l2.5-17h7L30 28" {...ink} />
        <path d="M14 28h20l2 10H12z" {...ink} />
        <path d="M10 126V46a8 8 0 0 1 8-8h12a8 8 0 0 1 8 8v80M10 62h28M10 80h28" {...ink} />
        <path d="M8 10l-3-2M40 10l3-2M6 20H3M42 20h3" {...ink} strokeWidth="1.2" strokeOpacity=".6" />
        <path d="M33 44l3 3M33 52l3 3M33 88l3 3M33 98l3 3M33 108l3 3" {...hatch} />
      </>
    ),
  }),
  // A magic wand: a big gold star with a happy face on a striped stick, little stars around it.
  stars: (c) => {
    const star = 'M24 2l5.6 11.6 12.6 1.6-9.3 8.7 2.4 12.5L24 30.2l-11.3 6.2 2.4-12.5-9.3-8.7 12.6-1.6z';
    const small = 'M40 38l1.2 2.6 2.8.4-2 1.9.5 2.8-2.5-1.4-2.5 1.4.5-2.8-2-1.9 2.8-.4zM7 40l1 2.1 2.3.3-1.7 1.6.4 2.3-2-1.1-2 1.1.4-2.3-1.7-1.6 2.3-.3z';
    return {
      wash: (
        <>
          <path d={star} fill="#f2c14a" />
          <rect x="20.5" y="36" width="7" height="90" rx="3.5" fill={SLEEVE} />
          {[40, 52, 64, 76, 88, 100, 112].map((y) => (
            <path key={y} d={`M20.5 ${y}l7-5v7l-7 5z`} fill={c} />
          ))}
          <path d={small} fill={c} />
        </>
      ),
      ink: (
        <>
          <path d={star} {...ink} />
          <circle cx="20.5" cy="20" r="1.3" fill={INK} stroke="none" />
          <circle cx="27.5" cy="20" r="1.3" fill={INK} stroke="none" />
          <path d="M21.6 23.6c1.4 1.2 3.4 1.2 4.8 0" {...ink} strokeWidth="1.1" />
          <path d="M31 22l2 2M30 27l2 2" {...hatch} />
          <path d="M20.5 126V39.5a3.5 3.5 0 0 1 7 0V126" {...ink} />
          <path d={small} {...ink} strokeWidth="1" />
        </>
      ),
    };
  },
  // A soft pink eraser standing in its paper sleeve, its top worn round from rubbing.
  eraser: () => ({
    wash: (
      <>
        <path d="M9 48V22C9 12 15 6 24 6s15 6 15 15v27z" fill="#f2a3bf" />
        <path d="M30 9c5 3 9 7 9 12v27h-8z" fill="#000" opacity=".1" />
        <path d="M8 48h32v78H8z" fill={SLEEVE} />
        <path d="M8 60h32v30H8z" fill="#ec8a4a" />
        <path d="M33 48h7v78h-7z" fill="#000" opacity=".1" />
      </>
    ),
    ink: (
      <>
        <path d="M9 48V22C9 12 15 6 24 6s15 6 15 15v27" {...ink} />
        <path d="M14 21c0-5 3-9 7-10" {...ink} strokeWidth="1" strokeOpacity=".5" />
        <path d="M8 48h32v78M8 48v78M8 60h32M8 90h32" {...ink} />
        <path d="M15 75h18" stroke="#fff" strokeWidth="2.6" strokeLinecap="round" />
        <path d="M33 16l3 3M33 24l3 3M33 32l3 3M34 52l3 3M34 96l3 3M34 106l3 3M34 116l3 3" {...hatch} />
      </>
    ),
  }),
  // A tin paint bucket full to the brim, paint running down its side, with a wire handle.
  bucket: (c) => {
    const drip = 'M7 54c0 7 0 15 4 15s4-7 4-13c4 1.4 7 1.6 11 .6 0 10 1 20 5 20s4-10 4-21c3-.6 5-1.2 6.6-2.4';
    return {
      wash: (
        <>
          <path d="M4 52h40l-4 74H8z" fill={METAL} />
          <path d="M34 54h10l-4 72h-8z" fill="#000" opacity=".14" />
          <ellipse cx="24" cy="52.6" rx="18" ry="5" fill={c} />
          <path d={drip} fill={c} />
        </>
      ),
      ink: (
        <>
          <path d="M6 52C6 20 42 20 42 52" {...ink} strokeWidth="2" />
          <path d="M4 52l4 74M44 52l-4 74" {...ink} />
          <ellipse cx="24" cy="52" rx="20" ry="6" {...ink} />
          <path d={drip} {...ink} strokeWidth="1.2" />
          <path d="M36 78l3 3M36 86l3 3M35 96l3 3M35 104l3 3M34 114l3 3" {...hatch} />
          <circle cx="6" cy="52" r="2" fill={METAL} {...ink} />
          <circle cx="42" cy="52" r="2" fill={METAL} {...ink} />
        </>
      ),
    };
  },
  // The mirror: a butterfly (two matching wings) on a stick.
  mirror: () => {
    const top = 'M24 20C19 7 6 5 7 15c.5 6 8 8 17 5zM24 20c5-13 18-15 17-5-.5 6-8 8-17 5z';
    const low = 'M24 21c-7 2-12 8-8.5 12 2.6 2.6 7-1.6 8.5-8zM24 21c7 2 12 8 8.5 12-2.6 2.6-7-1.6-8.5-8z';
    return {
      wash: (
        <>
          <path d="M22.5 36h3v90h-3z" fill={WOOD} />
          <path d={top} fill="#ef8fb2" />
          <path d={low} fill="#f2c14a" />
        </>
      ),
      ink: (
        <>
          <path d="M22.5 126V36h3v90" {...ink} />
          <path d={top} {...ink} />
          <path d={low} {...ink} />
          <circle cx="14" cy="14" r="2" fill="#fff" stroke="none" opacity=".8" />
          <circle cx="34" cy="14" r="2" fill="#fff" stroke="none" opacity=".8" />
          <path d="M24 12v24" {...ink} strokeWidth="2.6" />
          <path d="M24 12l-3.5-6M24 12l3.5-6" {...ink} />
        </>
      ),
    };
  },
};
