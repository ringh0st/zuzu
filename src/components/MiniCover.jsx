import { coverPal } from './Cover.jsx';
import { BOOKS } from '../books.js';

/** A small coloring book: its cover color, its title and its middle Pal. */
export default function MiniCover({ bookId }) {
  const book = BOOKS[bookId];
  return (
    <span className={`mini-cover ${book.cover}`}>
      <span className="mini-spiral" />
      <span className="mini-label">{book.title}</span>
      <span className="mini-pal" dangerouslySetInnerHTML={{ __html: coverPal(book, (book.coverPictures ?? book.coverPals)[1]) }} />
    </span>
  );
}
