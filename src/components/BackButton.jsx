import { DrawingsSign, PalsSign } from './Signs.jsx';

/**
 * The one way back, always at the top left: a picture of where it goes (home, the books, a book or a wall),
 * because a 3-year-old knows a picture before a word or an arrow. It glows and bounces when a page is finished,
 * as if saying "pick another one".
 */
const WHERE = {
  home: ['Home', <HomePicture key="home" />],
  shelf: ['Back to the books', <ShelfPicture key="shelf" />],
  book: ['Back to the book', <BookPicture key="book" />],
  drawings: ['Back to My Drawings', <DrawingsSign key="drawings" />],
  pals: ['Back to My Pals', <PalsSign key="pals" />],
};

export default function BackButton({ to, isBeckoning = false, onClick }) {
  const [label, picture] = WHERE[to];
  return (
    <button className={`back-btn ${isBeckoning ? 'beckon' : ''}`} onClick={onClick} aria-label={label}>
      {picture}
    </button>
  );
}

export function BookPicture() {
  return (
    <svg viewBox="0 0 60 60" aria-hidden="true">
      <rect x="14" y="7" width="38" height="47" rx="5" fill="#f2a67e" stroke="#c4704c" strokeWidth="3" />
      <rect x="21" y="14" width="25" height="15" rx="3" fill="#fffaf0" />
      <circle cx="33.5" cy="40" r="7" fill="#f6d5a8" />
      <circle cx="31" cy="39" r="1.4" fill="#4a3426" />
      <circle cx="36" cy="39" r="1.4" fill="#4a3426" />
      {[12, 20, 28, 36, 44].map((y) => (
        <rect key={y} x="8" y={y} width="11" height="4" rx="2" fill="#d9d6cf" stroke="#8d8a83" strokeWidth="1.2" />
      ))}
    </svg>
  );
}

function HomePicture() {
  return (
    <svg viewBox="0 0 24 24" className="line-icon" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M3.5 11 12 4l8.5 7" />
      <path d="M6 9.5V19a1 1 0 0 0 1 1h10a1 1 0 0 0 1-1V9.5" fill="#f9c6d4" />
      <path d="M10 20v-5h4v5" />
    </svg>
  );
}

function ShelfPicture() {
  return (
    <svg viewBox="0 0 60 60" aria-hidden="true">
      <rect x="9" y="12" width="20" height="34" rx="3" fill="#f2a67e" stroke="#c4704c" strokeWidth="3" />
      <rect x="31" y="9" width="20" height="37" rx="3" fill="#8ccfa8" stroke="#3f8a64" strokeWidth="3" />
      <circle cx="19" cy="31" r="4.5" fill="#f6d5a8" />
      <circle cx="41" cy="30" r="4.5" fill="#f6d5a8" />
      <rect x="5" y="46" width="50" height="6" rx="3" fill="#c98a52" />
    </svg>
  );
}
