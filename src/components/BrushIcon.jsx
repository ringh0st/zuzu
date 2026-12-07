/**
 * An illustrated drawing tool, drawn tall like the real thing (40 × 120): its tip is at the top and its body runs on
 * past the bottom, so in the tray it stands up from the dock's edge and is cut off by it, like pens in a pot. The tip
 * (and the paint) is in the chosen color, so the tools also show which color is in hand. `short` shows only the top
 * of it (for a tab picture).
 */
const INK = 'rgba(48, 51, 47, 0.72)';
const line = { stroke: INK, strokeWidth: 1.6, strokeLinejoin: 'round', strokeLinecap: 'round' };
const shine = { stroke: '#fff', strokeOpacity: 0.55, strokeWidth: 2, strokeLinecap: 'round', fill: 'none' };
const shade = { fill: '#30332f', opacity: 0.12 };

export default function BrushIcon({ brush, color = '#e8524f', short = false }) {
  const paint = color === '#ffffff' ? '#f4efe4' : color;
  return (
    <svg viewBox={short ? '0 0 40 62' : '0 0 40 120'} aria-hidden="true" className="brush-icon">
      {PICTURES[brush]?.(paint)}
    </svg>
  );
}

const PICTURES = {
  // A wooden pencil: sharpened cone with the lead in the color, a six-sided painted body.
  pencil: (c) => (
    <>
      <path d="M13 34 20 6l7 28z" fill="#f3d3a4" {...line} />
      <path d="M17.6 15.5 20 6l2.4 9.5z" fill={c} />
      <path d="M13 34c1.2-1.6 2.4-1.6 3.5 0 1.2-1.6 2.3-1.6 3.5 0 1.2-1.6 2.3-1.6 3.5 0 1.1-1.6 2.3-1.6 3.5 0" fill="none" {...line} />
      <path d="M13 34h14v90H13z" fill={c} {...line} />
      <path d="M17.7 35v88" {...shine} />
      <path d="M22.3 35h4.7v88h-4.7z" {...shade} />
      <path d="M13 96h14M13 102h14" stroke="#e9b949" strokeWidth="3" />
    </>
  ),
  // A felt marker: a soft tip in the color, a grey collar, a white barrel with a color band.
  marker: (c) => (
    <>
      <path d="M16.5 22c0-7 1.5-13 3.5-15 2 2 3.5 8 3.5 15z" fill={c} {...line} />
      <path d="M14 22h12l1 10H13z" fill="#d8d6d0" {...line} />
      <path d="M15.5 25.5h9" stroke="#fff" strokeOpacity=".6" strokeWidth="1.4" />
      <rect x="11" y="32" width="18" height="92" rx="5" fill="#fdfcf8" {...line} />
      <rect x="11" y="50" width="18" height="26" fill={c} {...line} />
      <path d="M15.5 38v80" {...shine} strokeOpacity=".9" />
      <path d="M23 33h5v90h-5z" {...shade} opacity=".07" />
    </>
  ),
  // A wax crayon: a blunt cone, a paper wrapper in a deeper shade with two wavy lines.
  crayon: (c) => (
    <>
      <path d="M13 30c0-9 3-18 5-21 1.4-1.6 2.6-1.6 4 0 2 3 5 12 5 21z" fill={c} {...line} />
      <path d="M12 30h16v94H12z" fill={c} {...line} />
      <path d="M12 40h16v68H12z" {...shade} opacity=".18" />
      <path d="M12 44c3-2 5 2 8 0s5-2 8 0M12 104c3-2 5 2 8 0s5-2 8 0" fill="none" stroke="#fff" strokeOpacity=".8" strokeWidth="1.8" />
      <ellipse cx="20" cy="74" rx="3.6" ry="7" fill="#fff" opacity=".55" />
      <path d="M16 32v8M16 110v12" {...shine} />
    </>
  ),
  // A round paintbrush: bristles dipped in the color, a crimped metal ferrule, a long lacquered handle.
  paint: (c) => (
    <>
      <path d="M20 4c-5 6-7 14-6 22l1 8h10l1-8c1-8-1-16-6-22z" fill="#e8d3ad" {...line} />
      <path d="M20 4c-4 5-6 11-6.2 17h12.4C26 15 24 9 20 4z" fill={c} {...line} />
      <path d="M18 9c-1.6 3-2.3 6-2.3 9" {...shine} />
      <path d="M14 34h12l-.8 22h-10.4z" fill="#d9d7d1" {...line} />
      <path d="M14.5 40h11M14.7 45h10.6" stroke={INK} strokeWidth="1.1" opacity=".6" />
      <path d="M17 37v17" {...shine} />
      <path d="M15 56h10l-1.2 26c3 6 3.5 22 2.2 42H14c-1.3-20-.8-36 2.2-42z" fill="#d9804a" {...line} />
      <path d="M18 60l-.4 20M17.8 88v34" {...shine} strokeOpacity=".4" />
    </>
  ),
  // The rainbow brush: the same brush, its bristles striped in every color.
  rainbow: () => (
    <>
      <clipPath id="rainbow-tip">
        <path d="M20 4c-5 6-7 14-6 22l1 8h10l1-8c1-8-1-16-6-22z" />
      </clipPath>
      <g clipPath="url(#rainbow-tip)">
        {['#e8524f', '#f5923e', '#f7cf3d', '#7cc66d', '#5bb7ea', '#ef83b1'].map((s, i) => (
          <rect key={s} x="12" y={4 + i * 5} width="16" height="5.2" fill={s} />
        ))}
      </g>
      <path d="M20 4c-5 6-7 14-6 22l1 8h10l1-8c1-8-1-16-6-22z" fill="none" {...line} />
      <path d="M14 34h12l-.8 22h-10.4z" fill="#d9d7d1" {...line} />
      <path d="M14.5 40h11M14.7 45h10.6" stroke={INK} strokeWidth="1.1" opacity=".6" />
      <path d="M15 56h10l-1.2 26c3 6 3.5 22 2.2 42H14c-1.3-20-.8-36 2.2-42z" fill="#f5a8c8" {...line} />
      <path d="M18 60l-.4 20M17.8 88v34" {...shine} strokeOpacity=".5" />
    </>
  ),
  // A glitter pen: a sparkly barrel in the color with a gold star cap and flying sparkles.
  glitter: (c) => (
    <>
      <path d="M20 4l3.4 7.4 8 .9-6 5.4 1.7 7.9-7.1-4.1-7.1 4.1 1.7-7.9-6-5.4 8-.9z" fill="#f7cf3d" {...line} />
      <path d="M17 26h6l1 8h-8z" fill="#e9b949" {...line} />
      <rect x="12" y="34" width="16" height="90" rx="4" fill={c} {...line} />
      <g fill="#fff">
        <circle cx="16" cy="42" r="1.3" />
        <circle cx="23" cy="48" r="1" />
        <circle cx="18" cy="56" r="1.5" />
        <circle cx="24.5" cy="62" r="1.1" />
        <circle cx="16.5" cy="70" r="1" />
        <circle cx="22" cy="76" r="1.4" />
        <circle cx="17" cy="86" r="1.2" />
        <circle cx="24" cy="92" r="1" />
      </g>
      <g fill="#f7cf3d">
        <circle cx="21" cy="44" r="1" />
        <circle cx="15" cy="62" r="1" />
        <circle cx="25" cy="82" r="1.1" />
      </g>
      <path d="M4 12l2 2M36 30l-2 2M5 30h3M32 8h3" stroke="#e9b949" strokeWidth="2" strokeLinecap="round" />
    </>
  ),
  // A glow pen: a chunky highlighter whose tip shines in a soft halo of its color.
  glow: (c) => (
    <>
      <circle cx="20" cy="14" r="13" fill={c} opacity=".22" />
      <circle cx="20" cy="14" r="8" fill={c} opacity=".3" />
      <path d="M15 24l2-14h6l2 14z" fill={c} {...line} />
      <path d="M18.6 21l.8-8" stroke="#fff" strokeWidth="1.8" strokeLinecap="round" />
      <path d="M12 24h16l2 10H10z" fill="#fdfcf8" {...line} />
      <rect x="10" y="34" width="20" height="90" rx="6" fill={c} {...line} />
      <rect x="14" y="40" width="4" height="80" rx="2" fill="#fff" opacity=".5" />
      <rect x="10" y="60" width="20" height="14" fill="#fdfcf8" {...line} />
    </>
  ),
  // A magic wand: a big gold star on a striped stick, with a trail of little stars.
  stars: (c) => (
    <>
      <path d="M20 3l4.4 9.2 10 1.2-7.4 6.9 2 9.9-9-5-9 5 2-9.9-7.4-6.9 10-1.2z" fill="#f7d24a" {...line} />
      <path d="M17 12.5 20 8l1.5 4" {...shine} strokeOpacity=".8" />
      <path d="M17.5 30h5v94h-5z" fill="#fdfcf8" {...line} />
      {[34, 46, 58, 70, 82, 94, 106, 118].map((y) => (
        <path key={y} d={`M17.5 ${y}l5-4v6l-5 4z`} fill={c} />
      ))}
      <path d="M17.5 30h5v94h-5z" fill="none" {...line} />
      <path d="M33 34l1 2.2 2.4.3-1.8 1.6.5 2.4-2.1-1.2-2.1 1.2.5-2.4-1.8-1.6 2.4-.3z" fill={c} {...line} strokeWidth="1" />
      <path d="M6 36l.8 1.7 1.8.2-1.3 1.2.3 1.8-1.6-.9-1.6.9.3-1.8-1.3-1.2 1.8-.2z" fill="#f7d24a" {...line} strokeWidth="1" />
    </>
  ),
  // A pink eraser in a card sleeve, worn round at the top from rubbing.
  eraser: () => (
    <>
      <path d="M9 40V20c0-8 4-13 11-13s11 5 11 11v22z" fill="#f5a8c8" {...line} />
      <path d="M13 20c0-5 3-8 7-8.5" {...shine} strokeOpacity=".7" strokeWidth="2.4" />
      <path d="M25 12c3 2 4 5 4 9v19h-4z" fill="#e07d9e" opacity=".45" />
      <path d="M8 40h24v84H8z" fill="#fdfcf8" {...line} />
      <path d="M8 52h24v26H8z" fill="#f28c45" {...line} />
      <path d="M13 65h14" stroke="#fff" strokeWidth="2.4" strokeLinecap="round" />
      <path d="M26 41h6v82h-6z" {...shade} opacity=".07" />
    </>
  ),
  // A paint bucket: a wire handle, a pot full to the rim with paint that drips down its side.
  bucket: (c) => (
    <>
      <path d="M5 50C5 22 35 22 35 50" fill="none" stroke={INK} strokeWidth="2.4" strokeLinecap="round" />
      <path d="M4 50h32l-3 74H7z" fill="#e3e1db" {...line} />
      <ellipse cx="20" cy="50" rx="16" ry="5" fill="#cfccc5" {...line} />
      <ellipse cx="20" cy="50.5" rx="13.5" ry="3.6" fill={c} />
      <path d="M8 52c0 6 0 12 3 12s3-6 3-11c3 1 5 1 8 0 0 9 1 17 4 17s3-9 3-17c2-.5 4-1 5-2" fill={c} {...line} />
      <path d="M10 70v46" {...shine} />
      <path d="M4 50l2 6M36 50l-2 6" stroke={INK} strokeWidth="1.6" />
      <circle cx="5" cy="50" r="2" fill="#cfccc5" {...line} />
      <circle cx="35" cy="50" r="2" fill="#cfccc5" {...line} />
    </>
  ),
};
