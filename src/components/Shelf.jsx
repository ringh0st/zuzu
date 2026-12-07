import MiniCover from './MiniCover.jsx';
import { BOOKS, BOOK_IDS } from '../books.js';

/**
 * Color: the coloring books standing on a shelf, big enough to tap. Little Pals (big parts, for 3 and up) and
 * Big Pals (small details and painting by hand, for older children), and any themed books.
 */
export default function Shelf({ isReady, onOpenBook }) {
  return (
    <div className="shelf">
      <div className="shelf-books">
        {BOOK_IDS.map((id) => (
          <button
            key={id}
            className={`shelf-book ${BOOKS[id].cover}`}
            onClick={() => onOpenBook(id)}
            disabled={!isReady(id)}
            aria-label={`Open ${BOOKS[id].title}`}
          >
            <MiniCover bookId={id} />
          </button>
        ))}
      </div>
    </div>
  );
}
