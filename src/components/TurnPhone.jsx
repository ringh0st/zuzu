import { stickerUrl } from '../stamps.js';

/**
 * Zuzu is held sideways (owner: "I want the app to be horizontal"). The iPhone and iPad app only turns that way; on
 * the web, a phone or tablet held upright shows this instead: a phone turning on its side with Mochi in it.
 */
export default function TurnPhone() {
  return (
    <div className="turn-phone" role="alert" aria-label="Turn your device sideways">
      <div className="turn-device" aria-hidden="true">
        <img src={stickerUrl('mochi')} alt="" />
      </div>
      <svg className="turn-arrow" viewBox="0 0 64 64" aria-hidden="true">
        <path d="M14 30a20 20 0 0 1 34-12" />
        <path d="M50 8v12H38" />
      </svg>
    </div>
  );
}
