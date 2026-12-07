/** A pad of blank paper with a crayon and a scribble: "draw something new". */
export default function BlankPad() {
  return (
    <span className="pad">
      <span className="pad-sheet" />
      <svg className="pad-scribble" viewBox="0 0 100 60" aria-hidden="true">
        <path d="M12 40c10-22 20 12 30-6s18 10 28-4 14 6 20-2" fill="none" stroke="#5bb7ea" strokeWidth="6" strokeLinecap="round" />
      </svg>
      <svg className="pad-crayon" viewBox="0 0 30 120" aria-hidden="true">
        <path d="M8 30 15 4 22 30Z" fill="#e8524f" />
        <rect x="6" y="28" width="18" height="92" rx="3" fill="#e8524f" />
        <rect x="6" y="40" width="18" height="70" fill="#000" opacity=".14" />
        <path d="M6 46h18M6 104h18" stroke="#fff" strokeOpacity=".7" strokeWidth="2.5" />
      </svg>
    </span>
  );
}
