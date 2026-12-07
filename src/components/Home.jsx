import { stickerUrl } from '../stamps.js';

/** The Pals peeking over the cards, waving hello. */
const PEEKING = ['mochi', 'waffles', 'peep', 'coral'];

export const PLACES = [
  { id: 'draw', name: 'Draw', label: 'Draw on a blank sheet' },
  { id: 'color', name: 'Color', label: 'Color the Pals' },
  { id: 'create', name: 'Create', label: 'Create with stickers and backgrounds' },
  { id: 'gallery', name: 'My Gallery', label: 'My Gallery: everything I made' },
];

/**
 * Where Zuzu opens: a sunny meadow with four big cards, each a picture and one word (Draw, Color, Create,
 * My Gallery), and the Pals peeking over them. Nothing else to read or find.
 */
export default function Home({ onOpen }) {
  return (
    <div className="home">
      <Meadow />
      <div className="home-inner">
        <div className="home-pals" aria-hidden="true">
          {PEEKING.map((id, i) => (
            <img key={id} src={stickerUrl(id)} alt="" style={{ '--i': i }} />
          ))}
        </div>
        <nav className="home-cards" aria-label="Zuzu">
          {PLACES.map((place) => (
            <button key={place.id} className={`home-card to-${place.id}`} onClick={() => onOpen(place.id)} aria-label={place.label}>
              <span className="home-card-picture">
                <PlacePicture id={place.id} />
              </span>
              <span className="home-card-name" aria-hidden="true">
                {place.name}
              </span>
            </button>
          ))}
        </nav>
      </div>
    </div>
  );
}

/** The meadow behind the cards: a warm sky, a soft rainbow, clouds, hills and flowers. */
function Meadow() {
  return (
    <svg className="meadow" viewBox="0 0 400 800" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <defs>
        <linearGradient id="meadow-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#fde2c8" />
          <stop offset="0.6" stopColor="#fff4e0" />
          <stop offset="1" stopColor="#fff8ea" />
        </linearGradient>
      </defs>
      <rect width="400" height="800" fill="url(#meadow-sky)" />
      <g fill="none" strokeWidth="10" opacity=".5">
        {['#f6a5a0', '#f8c48c', '#f7df8a', '#b7dd9a', '#a8d8d0'].map((c, i) => (
          <path key={c} d={`M${150 + i * 10} 210a${110 - i * 10} ${110 - i * 10} 0 0 1 ${220 - i * 20} 0`} stroke={c} />
        ))}
      </g>
      <circle cx="70" cy="90" r="34" fill="#ffd77a" />
      <circle cx="70" cy="90" r="50" fill="#ffd77a" opacity=".25" />
      <g fill="#fffdf7">
        <path d="M120 170a20 20 0 0 1 36-12 24 24 0 0 1 44 8 16 16 0 0 1 2 32h-78a16 16 0 0 1-4-28z" />
        <path d="M300 110a14 14 0 0 1 26-8 18 18 0 0 1 32 6 12 12 0 0 1 2 24h-56a12 12 0 0 1-4-22z" />
      </g>
      <path d="M0 700c60-40 120-40 200-10s140 20 200-10v120H0z" fill="#b9e19b" />
      <path d="M0 740c80-30 160-20 230 5s120 10 170-15v70H0z" fill="#93cf7a" />
      {[
        [40, 760, '#f5a8c8'],
        [110, 778, '#ffffff'],
        [300, 770, '#f7cf3d'],
        [360, 785, '#f5a8c8'],
        [210, 790, '#f2a67e'],
      ].map(([x, y, c]) => (
        <g key={x} transform={`translate(${x} ${y})`}>
          {[0, 72, 144, 216, 288].map((a) => (
            <circle key={a} cx={Math.cos((a * Math.PI) / 180) * 6} cy={Math.sin((a * Math.PI) / 180) * 6} r="5" fill={c} />
          ))}
          <circle r="4" fill="#f7cf3d" />
        </g>
      ))}
    </svg>
  );
}

/** Each card's picture. */
export function PlacePicture({ id }) {
  const ink = { stroke: '#4a3426', strokeWidth: 3, strokeLinejoin: 'round', strokeLinecap: 'round' };
  if (id === 'draw')
    return (
      <svg viewBox="0 0 120 90" aria-hidden="true">
        <path d="M10 72c18-28 44-34 66-22" fill="none" stroke="#f7a8c8" strokeWidth="12" strokeLinecap="round" />
        <path d="M14 76c18-24 40-30 60-20" fill="none" stroke="#f7d98a" strokeWidth="7" strokeLinecap="round" />
        <path d="M18 80c16-20 34-25 52-18" fill="none" stroke="#a8dcc8" strokeWidth="5" strokeLinecap="round" />
        <g transform="rotate(40 84 40)">
          <path d="M76 62 84 80l8-18z" fill="#f6d9b0" {...ink} />
          <path d="M81.5 74 84 80l2.5-6z" fill="#e0628f" />
          <rect x="76" y="8" width="16" height="54" rx="3" fill="#f284b5" {...ink} />
          <path d="M81 8v54M87 8v54" stroke="#fff" strokeOpacity=".45" strokeWidth="2.5" />
        </g>
        <path d="M100 18l3 6 6 1-4.5 4 1 6-5.5-3-5.5 3 1-6-4.5-4 6-1z" fill="#f7cf3d" {...ink} strokeWidth="2" />
      </svg>
    );
  if (id === 'color')
    return (
      <svg viewBox="0 0 120 90" aria-hidden="true">
        <rect x="10" y="10" width="62" height="72" rx="5" fill="#fffdf7" {...ink} transform="rotate(-6 41 46)" />
        <g transform="rotate(-6 41 46)">
          <path d="M28 36 26 22l10 8M56 36l2-14-10 8" fill="#f2a67e" {...ink} strokeWidth="2.4" />
          <circle cx="42" cy="46" r="18" fill="#fff" {...ink} strokeWidth="2.4" />
          <path d="M24 46a18 18 0 0 1 18-18v36a18 18 0 0 1-18-18z" fill="#f6b48f" />
          <circle cx="42" cy="46" r="18" fill="none" {...ink} strokeWidth="2.4" />
          <circle cx="36" cy="45" r="2.4" fill="#4a3426" />
          <circle cx="48" cy="45" r="2.4" fill="#4a3426" />
          <path d="M39 52q3 3 6 0" fill="none" {...ink} strokeWidth="2.2" />
        </g>
        <path d="M80 36h26l-3 30a4 4 0 0 1-4 3.5H87a4 4 0 0 1-4-3.5z" fill="#f5923e" {...ink} transform="rotate(-28 93 52)" />
        <path d="M72 50c-4 8-2 18 4 24 4 4 10 2 10-4 0-5-6-8-6-14" fill="#f7cf3d" {...ink} strokeWidth="2.4" />
      </svg>
    );
  if (id === 'create')
    return (
      <svg viewBox="0 0 120 90" aria-hidden="true">
        <path d="M22 84 56 44" stroke="#f2a67e" strokeWidth="9" strokeLinecap="round" />
        <path d="M22 84 56 44" {...ink} strokeWidth="2.4" fill="none" opacity=".35" />
        <path d="M60 14l8 16 18 2-13 12 4 18-17-9-17 9 4-18-13-12 18-2z" fill="#f7cf3d" {...ink} />
        <circle cx="54" cy="34" r="2.4" fill="#4a3426" />
        <circle cx="66" cy="34" r="2.4" fill="#4a3426" />
        <path d="M57 40q3 3 6 0" fill="none" {...ink} strokeWidth="2.2" />
        <path d="M98 50c-6-8-18-4-14 6 2 5 14 12 14 12s12-7 14-12c4-10-8-14-14-6z" fill="#f284b5" {...ink} strokeWidth="2.4" />
        <path d="M94 16v8M90 20h8M24 30v6M21 33h6M104 76v6M101 79h6" stroke="#f5923e" strokeWidth="3" strokeLinecap="round" />
      </svg>
    );
  return (
    <svg viewBox="0 0 120 90" aria-hidden="true">
      <rect x="10" y="20" width="44" height="54" rx="4" fill="#fffdf7" {...ink} transform="rotate(-10 32 47)" />
      <rect x="66" y="20" width="44" height="54" rx="4" fill="#fffdf7" {...ink} transform="rotate(9 88 47)" />
      <rect x="36" y="10" width="48" height="60" rx="4" fill="#fffdf7" {...ink} />
      <rect x="42" y="16" width="36" height="34" rx="2" fill="#cfeec4" />
      <circle cx="70" cy="24" r="5" fill="#ffd45e" />
      <path d="M42 44c8-8 14-8 20-2s10 2 16-4v12H42z" fill="#7cc66d" />
      <path d="M52 58c-3-4-9-2-7 3 1 2.5 7 6 7 6s6-3.5 7-6c2-5-4-7-7-3z" fill="#f284b5" />
      <path d="M48 8h24" stroke="#f2a67e" strokeWidth="6" strokeLinecap="round" opacity=".8" />
    </svg>
  );
}
