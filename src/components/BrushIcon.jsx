/**
 * A picture of each drawing tool, standing up like the real thing in a tray, its tip in the chosen color (so the
 * tool row also shows which color is in hand). Rainbow, glitter and the eraser keep their own colors.
 */
const INK = 'rgba(74, 52, 38, 0.7)';
const line = { stroke: INK, strokeWidth: 1.8, strokeLinejoin: 'round', strokeLinecap: 'round' };

export default function BrushIcon({ brush, color = '#e8524f' }) {
  return (
    <svg viewBox="0 0 48 64" aria-hidden="true" className="brush-icon">
      {PICTURES[brush]?.(color)}
    </svg>
  );
}

const PICTURES = {
  pencil: (c) => (
    <>
      <path d="M17 22 24 4l7 18z" fill="#f6d9b0" {...line} />
      <path d="M21.5 10 24 4l2.5 6z" fill={c} />
      <rect x="17" y="22" width="14" height="36" rx="2" fill={c} {...line} />
      <path d="M21.7 22v36M26.3 22v36" stroke="#fff" strokeOpacity=".45" strokeWidth="2" />
      <rect x="17" y="52" width="14" height="6" fill="#f2a6b6" {...line} />
    </>
  ),
  marker: (c) => (
    <>
      <path d="M19 18h10l-2-10h-6z" fill={c} {...line} />
      <rect x="15" y="18" width="18" height="40" rx="5" fill="#fffaf0" {...line} />
      <rect x="15" y="26" width="18" height="14" fill={c} {...line} />
      <path d="M19 44v10" stroke="#e8dcc4" strokeWidth="3" strokeLinecap="round" />
    </>
  ),
  crayon: (c) => (
    <>
      <path d="M17 20 24 5l7 15z" fill={c} {...line} />
      <rect x="16" y="20" width="16" height="38" rx="3" fill={c} {...line} />
      <rect x="16" y="27" width="16" height="24" fill="#000" opacity=".14" />
      <path d="M16 30h16M16 48h16" stroke="#fff" strokeOpacity=".75" strokeWidth="2.4" />
    </>
  ),
  paint: (c) => (
    <>
      <path d="M24 3c6 6 8 12 6 18H18c-2-6 0-12 6-18z" fill={c} {...line} />
      <rect x="18" y="21" width="12" height="7" fill="#d9d6cf" {...line} />
      <path d="M19.5 28h9l-1.5 30h-6z" fill="#c98a52" {...line} />
      <path d="M22 8c-2 4-2 7-1 10" stroke="#fff" strokeOpacity=".6" strokeWidth="2" strokeLinecap="round" fill="none" />
    </>
  ),
  rainbow: () => (
    <>
      {['#e8524f', '#f5923e', '#f7cf3d', '#7cc66d', '#5bb7ea'].map((s, i) => (
        <path key={s} d={`M${10 + i * 3} 24c0-10 6-18 14-18s14 8 14 18`} fill="none" stroke={s} strokeWidth="3.2" transform={`translate(0 ${i * 0.2})`} />
      ))}
      <rect x="18" y="26" width="12" height="7" fill="#d9d6cf" {...line} />
      <path d="M19.5 33h9l-1.5 25h-6z" fill="#f5a8c8" {...line} />
    </>
  ),
  glitter: (c) => (
    <>
      <path d="M24 4l4 9 9 1-7 6 2 9-8-5-8 5 2-9-7-6 9-1z" fill="#f7cf3d" {...line} />
      <rect x="21" y="28" width="6" height="30" rx="3" fill={c} {...line} />
      <g fill="#fff">
        <circle cx="24" cy="15" r="1.6" />
        <circle cx="23" cy="38" r="1.2" />
        <circle cx="25" cy="48" r="1.2" />
      </g>
      <path d="M8 22l2 2M40 22l-2 2M7 34h3M38 34h3" stroke="#f2c14a" strokeWidth="2.4" strokeLinecap="round" />
    </>
  ),
  glow: (c) => (
    <>
      <circle cx="24" cy="12" r="10" fill={c} opacity=".28" />
      <path d="M20 22l4-14 4 14z" fill={c} {...line} />
      <path d="M22.5 13 24 8l1.5 5z" fill="#fff" />
      <rect x="16" y="22" width="16" height="36" rx="6" fill={c} {...line} />
      <rect x="19" y="27" width="4" height="22" rx="2" fill="#fff" opacity=".55" />
    </>
  ),
  stars: (c) => (
    <>
      <path d="M33 6l3 6.5 7 .8-5.2 4.7 1.4 7-6.2-3.5-6.2 3.5 1.4-7-5.2-4.7 7-.8z" fill="#f7d24a" {...line} />
      <path d="M18 24l2.6 5.4 6 .7-4.4 4 1.2 5.9-5.4-3-5.4 3 1.2-5.9-4.4-4 6-.7z" fill={c} {...line} />
      <path d="M30 40l2 4.2 4.6.5-3.4 3.1.9 4.6-4.1-2.3-4.1 2.3.9-4.6-3.4-3.1 4.6-.5z" fill="#fff6d8" {...line} />
      <path d="M10 50l3 3M8 42h3M40 34l2-2" stroke="#f2c14a" strokeWidth="2.4" strokeLinecap="round" />
    </>
  ),
  eraser: () => (
    <>
      <path d="M12 40 28 12l12 7-16 28z" fill="#f5a8c8" {...line} />
      <path d="M12 40l12 7 0 6-12-7z" fill="#e58aa5" {...line} />
      <path d="M20 26l12 7" stroke="#fff" strokeOpacity=".7" strokeWidth="2.4" />
    </>
  ),
  bucket: (c) => (
    <>
      <path d="M10 22h24l-3 30a4 4 0 0 1-4 3.5H17a4 4 0 0 1-4-3.5z" fill="#fffaf0" {...line} transform="rotate(-18 22 38)" />
      <path d="M30 30c6 3 9 9 8 16a4.5 4.5 0 0 1-9-1c0-4 2-6 2-9" fill={c} {...line} />
      <path d="M9 19c4-9 16-11 22-5" fill="none" {...line} />
    </>
  ),
};
