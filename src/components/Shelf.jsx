import MiniCover from "./MiniCover.jsx";
import { BOOKS, BOOK_IDS } from "../books.js";

/**
 * Color: the coloring books standing on a shelf, big enough to tap. Little Pals (big parts, for 3 and up) and
 * Big Pals (small details and painting by hand, for older children), and any themed books.
 */
/** Books stand three to a plank, so all of them show on a phone held sideways. */
const ROWS = [BOOK_IDS.slice(0, 3), BOOK_IDS.slice(3)];

export default function Shelf({ isReady, onOpenBook }) {
  return (
    <div className="shelf">
      {ROWS.map((row) => (
        <div className="shelf-books" key={row[0]}>
          {row.map((id) => (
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
      ))}
    </div>
  );
}
