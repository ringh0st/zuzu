import Lumi from './Lumi.jsx';
import { stickerUrl } from '../stamps.js';

/**
 * Lumi floats over the top of the sheet with an idea in her bubble: a few pictures of what to draw (read aloud
 * too). A tap on her or the bubble brings another idea; once the child draws, she moves out of the way into the
 * corner. Only a suggestion: nothing checks the drawing.
 */
export default function IdeaBubble({ idea, isSmall, onAnother, onClose }) {
  return (
    <div className={`idea ${isSmall ? 'small' : ''}`}>
      <button className="idea-ask" onClick={onAnother} aria-label={`Lumi's idea: ${idea.say}. Tap for another idea`}>
        <Lumi isTalking={!isSmall} />
        <span className="idea-bubble" key={idea.say}>
          {idea.pictures.map((name, i) => (
            <img key={`${name}-${i}`} src={stickerUrl(name)} alt="" />
          ))}
        </span>
      </button>
      <button className="round idea-close" onClick={onClose} aria-label="Close Lumi's idea">
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M6 6l12 12M18 6 6 18" />
        </svg>
      </button>
    </div>
  );
}
