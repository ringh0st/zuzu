import { useEffect, useRef, useState } from "react";
import icon from "../art/zuzu-icon.svg";
import { APP_VERSION } from "../appInfo.js";

const SPLASH_MS = 2800;
const FADE_MS = 450;
const LETTERS = [
  ["Z", "#E8665A"],
  ["u", "#F0A23C"],
  ["z", "#58AC82"],
  ["u", "#E07AA8"],
];

/**
 * The opening screen (owner: "there is no opening loading page when you open the app"): it starts as the iPhone's
 * launch picture (the icon on warm orange, the same color and size), so the app takes over without a jump; then
 * the icon bobs, "Zuzu" pops in letter by letter in crayon colors, with who made it and the version. A tap skips it.
 * Still with Calm or reduced motion.
 */
export default function Splash({ onDone }) {
  const [isLeaving, setIsLeaving] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    const leave = setTimeout(() => setIsLeaving(true), SPLASH_MS);
    ref.current?.focus({ preventScroll: true });
    return () => clearTimeout(leave);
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
      onKeyDown={(e) =>
        (e.key === "Enter" || e.key === "Escape" || e.key === " ") && skip()
      }
      role="dialog"
      aria-modal="true"
      aria-label={`Zuzu, a Rinimini Games production. Version ${APP_VERSION}. Tap to skip.`}
    >
      <img className="splash-icon" src={icon} alt="" />
      <div className="splash-words">
        <h1 className="splash-title" aria-hidden="true">
          {LETTERS.map(([letter, color], i) => (
            <span key={i} style={{ color, "--i": i }}>
              {letter}
            </span>
          ))}
        </h1>
        <p className="splash-studio" aria-hidden="true">
          A Rinimini Games production
        </p>
      </div>
      <p className="splash-version" aria-hidden="true">
        v{APP_VERSION}
      </p>
    </div>
  );
}
