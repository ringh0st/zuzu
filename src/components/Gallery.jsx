import PageThumb from './PageThumb.jsx';
import SketchThumb from './SketchThumb.jsx';
import Sticker from './Sticker.jsx';
import Tape from './Tape.jsx';
import BlankPad from './BlankPad.jsx';
import MiniCover from './MiniCover.jsx';
import { DrawingsSign, PalsSign } from './Signs.jsx';
import { sfx } from '../audio.js';
import { stickerUrl } from '../stamps.js';

const WALLS = [
  { kind: 'drawings', title: 'My Drawings', sign: <DrawingsSign /> },
  { kind: 'pals', title: 'My Pals', sign: <PalsSign /> },
];

const TAPES = ['#f2a67e', '#9fd3c7', '#f4c443', '#f5a8c8', '#a5d046', '#9cc3ef'];
/** The same small tilt for a picture every time (from its id), so the wall looks hung by hand. */
const tiltOf = (id) => ([...id].reduce((sum, ch) => sum + ch.charCodeAt(0), 0) % 7) - 3;
const dayOf = (time) => new Date(time).toLocaleDateString(undefined, { day: 'numeric', month: 'short' });

/**
 * My Gallery: two walls behind two big folder tabs, My Drawings (drawn and created on paper) and My Pals (the
 * colored pages), with a count. Every picture is taped up with the day it was made, newest first; a tap opens it
 * again (a drawing replays itself). The first frame starts a new one: a blank sheet, or the coloring books. With
 * the remove button on, every picture wiggles with a ✗ to take it off (asked first, with ✓ and ✗). A drawing's
 * label under it is its name (or its day), and a tap on the label names it. An empty wall shows where the first
 * pictures will hang; while the drawings load, soft blank frames stand in for them.
 */
export default function Gallery({ kind, counts, items, pinnedId, isLoading = false, isRemoving, onWall, onOpenItem, onRemove, onName, onStart }) {
  const isDrawings = kind === 'drawings';
  // Arrow keys move between the two tabs, as tabs do.
  const onTabKey = (event) => {
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
    const other = isDrawings ? 'pals' : 'drawings';
    pick(other);
    event.currentTarget.parentElement.querySelector(`[data-wall="${other}"]`)?.focus();
  };
  const pick = (next) => {
    if (next === kind) return;
    sfx.turn();
    onWall(next);
  };
  return (
    <section className={`gallery ${kind} ${isRemoving ? 'removing' : ''}`} aria-label="My Gallery">
      <div className="wall-tabs" role="tablist" aria-label="My Gallery">
        {WALLS.map((w) => (
          <button
            key={w.kind}
            role="tab"
            data-wall={w.kind}
            id={`tab-${w.kind}`}
            aria-selected={w.kind === kind}
            aria-controls="gallery-wall"
            tabIndex={w.kind === kind ? 0 : -1}
            className={`wall-tab ${w.kind} ${w.kind === kind ? 'on' : ''}`}
            onClick={() => pick(w.kind)}
            onKeyDown={onTabKey}
          >
            {w.sign}
            <span>{w.title}</span>
            {counts[w.kind] > 0 && (
              <span className="wall-count" aria-hidden="true">
                {counts[w.kind]}
              </span>
            )}
          </button>
        ))}
      </div>
      <ul className="wall-grid" id="gallery-wall" role="tabpanel" aria-labelledby={`tab-${kind}`}>
        <li className="start-new">
          <button className="framed new" onClick={onStart} aria-label={isDrawings ? 'Draw something new' : 'Open the coloring books'}>
            {isDrawings ? <BlankPad /> : <MiniCover bookId="little" />}
            <span className="plus" aria-hidden="true">
              +
            </span>
          </button>
        </li>
        {isLoading && [0, 1, 2].map((i) => <li key={`loading-${i}`} className="loading" aria-hidden="true" />)}
        {!isLoading && !items.length && (
          <>
            <li className="empty first">
              <img src={stickerUrl(isDrawings ? 'waffles' : 'mochi')} alt="" />
              <span>{isDrawings ? 'Your drawings will hang here' : 'Colored Pals will hang here'}</span>
            </li>
            <li className="empty" aria-hidden="true" />
          </>
        )}
        {items.map((item) => (
          <li key={item.id} className={item.id === pinnedId ? 'just-pinned' : ''} style={{ '--tilt': `${tiltOf(item.id)}deg` }}>
            <button
              className="framed"
              onClick={() => onOpenItem(item)}
              aria-label={item.page ? `${item.page.name}, colored on ${dayOf(item.at)}` : `${item.sketch.name || 'My drawing'}, from ${dayOf(item.at)}`}
            >
              <Tape single color={TAPES[tiltOf(item.id) + 3]} />
              <span className="frame-paper">
                {item.page ? <PageThumb page={item.page} colors={item.colors} paint={item.paint} /> : <SketchThumb sketch={item.sketch} />}
              </span>
              {item.isDone && <Sticker small />}
            </button>
            {isRemoving && (
              <button className="take-off" onClick={() => onRemove(item)} aria-label="Take this picture off the wall">
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M7 7l10 10M17 7 7 17" stroke="currentColor" strokeWidth="3.4" strokeLinecap="round" />
                </svg>
              </button>
            )}
            {item.sketch && !isRemoving ? (
              <button className={`made-on name-tag ${item.sketch.name ? 'named' : ''}`} onClick={() => onName(item)} aria-label={item.sketch.name ? `Rename ${item.sketch.name}` : 'Give this drawing a name'}>
                <span>{item.sketch.name || dayOf(item.at)}</span>
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M4 20h4L19 9l-4-4L4 16z" />
                </svg>
              </button>
            ) : (
              <span className="made-on" aria-hidden="true">
                {item.sketch?.name || dayOf(item.at)}
              </span>
            )}
          </li>
        ))}
      </ul>
    </section>
  );
}
