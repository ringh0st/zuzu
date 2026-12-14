import { useEffect, useRef, useState } from "react";
import { stickerUrl } from "../stamps.js";
import { paintBlob } from "../paint.js";
import { APP_VERSION, COPYRIGHT_YEAR, GAME_NAME, STUDIO_NAME } from "../appInfo.js";

const SPLASH_MS = 3600;
const FADE_MS = 420;
const LINES = ["Sharpening the crayons…", "Mixing the paints…", "Waking the Pals…"];
const DROPS = ["#ef7a6a", "#f3b04a", "#6fbf95"];
const LETTER_COLORS = ["#e8665a", "#f0a23c", "#58ac82", "#e07aa8"];

/**
 * The opening screen, laid out like the studio's other games (owner: "slime merge open page looks better, it has the
 * loading bar… the name of my company and version should be the same place and same details"): three drops of paint
 * fall onto a taped sheet of paper and a Pal pops up out of them, the name pops in letter by letter, and a bar fills
 * with a changing line while the app loads underneath. Who made it and the version sit at the bottom, worded as in
 * Slime Merge. A tap, Enter or Escape skips it.
 */
export default function Splash({ onDone }) {
  const [isLeaving, setIsLeaving] = useState(false);
  const [line, setLine] = useState(0);
  const ref = useRef(null);

  useEffect(() => {
    const leave = setTimeout(() => setIsLeaving(true), SPLASH_MS);
    const lines = setInterval(() => setLine((i) => (i + 1) % LINES.length), SPLASH_MS / LINES.length);
    ref.current?.focus({ preventScroll: true });
    return () => {
      clearTimeout(leave);
      clearInterval(lines);
    };
  }, []);

  useEffect(() => {
    if (!isLeaving) return undefined;
    const done = setTimeout(onDone, FADE_MS);
    return () => clearTimeout(done);
  }, [isLeaving, onDone]);

  const skip = () => setIsLeaving(true);

  return (
    <div
      className={`splash ${isLeaving ? "leaving" : ""}`}
      ref={ref}
      tabIndex={-1}
      onClick={skip}
      onKeyDown={(e) => (e.key === "Enter" || e.key === "Escape" || e.key === " ") && skip()}
      role="dialog"
      aria-modal="true"
      aria-label={`${GAME_NAME}, a ${STUDIO_NAME} production. Version ${APP_VERSION}. Tap to skip.`}
    >
      <div className="splash-sheet" aria-hidden="true">
        <span className="splash-tape" />
        {DROPS.map((color, i) => (
          <span key={color} className={`splash-drop d${i}`} style={{ backgroundImage: paintBlob(color) }} />
        ))}
        <span className="splash-ring" />
        <img className="splash-pal" src={stickerUrl("mochi")} alt="" />
      </div>

      <h1 className="splash-title" aria-hidden="true">
        {[...GAME_NAME].map((letter, i) => (
          <span key={i} style={{ "--i": i, color: LETTER_COLORS[i % LETTER_COLORS.length] }}>
            {letter}
          </span>
        ))}
      </h1>
      <p className="splash-tag" aria-hidden="true">
        Draw. Color. Create.
      </p>

      <div className="splash-loading" aria-hidden="true">
        <div className="splash-bar">
          <span style={{ animationDuration: `${SPLASH_MS}ms` }} />
        </div>
        <p key={line}>{LINES[line]}</p>
      </div>

      <footer className="splash-foot" aria-hidden="true">
        <p>
          A <b>{STUDIO_NAME}</b> production
        </p>
        <small>
          Version {APP_VERSION} · © {COPYRIGHT_YEAR} {STUDIO_NAME}
        </small>
      </footer>
    </div>
  );
}
