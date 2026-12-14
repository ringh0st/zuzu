import { useEffect, useLayoutEffect, useRef, useState } from "react";
import BrushIcon from "./BrushIcon.jsx";
import Lumi from "./Lumi.jsx";
import { stickerUrl } from "../stamps.js";
import { paintBlob } from "../paint.js";
import { APP_VERSION } from "../appInfo.js";
import { SPLASH_LETTERS } from "../splashLetters.js";

const SPLASH_MS = 6800;
const FADE_MS = 700;
/** Where each letter starts in the title (a 300 × 130 box), for the paint drop behind it. */
const LETTER_X = [20, 88, 157, 218];
const PALS = ["mochi", "waffles", "maple"];

/**
 * The opening screen (owner: an opening screen, then "more neat and creative", slower): a sheet of watercolor paper
 * where soft washes bloom like drops on wet paper, a crayon writes "Zuzu" in ink letter by letter and each letter
 * fills with its own paint, three Pals pop up under the name, and Lumi (who waited, glowing, in the middle while the
 * app got ready) flies up over the name. Then who made it and the version,
 * and it fades into the app. A tap skips it; still with Calm or reduced motion.
 */
export default function Splash({ onDone }) {
  const [isLeaving, setIsLeaving] = useState(false);
  const [isReady, setIsReady] = useState(false);
  const ref = useRef(null);
  const lumi = useRef(null);

  // While it waits, Lumi sits in the middle of the screen exactly where and as big as on the iPhone's launch picture
  // (300 px of its 2732 px square, which fills the screen's longer side), glowing softly; then she flies up to her
  // place over the name. Measured before the first paint, so she never jumps.
  useLayoutEffect(() => {
    const el = lumi.current;
    if (!el) return;
    const box = el.getBoundingClientRect();
    const width = (300 / 2732) * Math.max(window.innerWidth, window.innerHeight);
    el.style.setProperty("--wait-x", `${window.innerWidth / 2 - (box.left + box.width / 2)}px`);
    el.style.setProperty("--wait-y", `${window.innerHeight / 2 - (box.top + box.height / 2)}px`);
    el.style.setProperty("--wait-scale", String(width / box.width));
  }, []);

  // Start only once the app has loaded and drawn what's under it (fonts, the Pals' pictures, Home), so nothing else
  // is busy while it plays: started with the page still loading, it stuttered on an iPhone. It waits 1.6 s at most,
  // on plain paper like the launch picture.
  useEffect(() => {
    let isOn = true;
    const start = () => isOn && setIsReady(true);
    const fallback = setTimeout(start, 1600);
    const loaded = new Promise((done) => (document.readyState === "complete" ? done() : window.addEventListener("load", done, { once: true })));
    const pictures = [...(ref.current?.querySelectorAll("img") ?? [])].map((img) => img.decode().catch(() => {}));
    const fonts = document.fonts?.load("600 17px Fredoka").catch(() => {});
    Promise.all([loaded, fonts, ...pictures])
      .then(() => new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(() => setTimeout(done, 150)))))
      .then(start);
    ref.current?.focus({ preventScroll: true });
    return () => {
      isOn = false;
      clearTimeout(fallback);
    };
  }, []);

  useEffect(() => {
    if (!isReady) return undefined;
    const leave = setTimeout(() => setIsLeaving(true), SPLASH_MS);
    return () => clearTimeout(leave);
  }, [isReady]);

  useEffect(() => {
    if (!isLeaving) return undefined;
    const done = setTimeout(onDone, FADE_MS);
    return () => clearTimeout(done);
  }, [isLeaving, onDone]);

  const skip = () => setIsLeaving(true);

  return (
    <div
      className={`splash ${isReady ? "playing" : ""} ${isLeaving ? "leaving" : ""}`}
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
      <div className="splash-stage" aria-hidden="true">
        {SPLASH_LETTERS.map(({ color }, i) => (
          <span
            key={i}
            className="splash-wash"
            style={{ backgroundImage: paintBlob(color), "--i": i, "--x": LETTER_X[i] / 3 }}
          />
        ))}
        {/* Each letter's paint is its own layer, so fading it in never repaints it (smooth on an iPhone); the ink
            is a plain line drawn by its dash, and the crayon's tip follows it. No live filters on anything that moves. */}
        {SPLASH_LETTERS.map(({ color, d }, i) => (
          <svg key={i} className="splash-title splash-paint" viewBox="0 0 300 130" style={{ "--i": i }}>
            <path d={d} transform="translate(3 4)" fill={color} stroke={color} strokeWidth="5" strokeLinejoin="round" opacity=".35" />
            <path d={d} transform="translate(3 3)" fill={color} />
          </svg>
        ))}
        <svg className="splash-title" viewBox="0 0 300 130">
          {SPLASH_LETTERS.map(({ d, length }, i) => (
            <path key={i} className="splash-ink" d={d} style={{ "--i": i, "--len": length }} />
          ))}
        </svg>
        {SPLASH_LETTERS.map(({ color }, i) => (
          <span key={i} className={`splash-crayon c${i}`} style={{ "--i": i }}>
            <span className="splash-crayon-tilt">
              <BrushIcon brush="crayon" color={color} />
            </span>
          </span>
        ))}
        <svg className="splash-ground" viewBox="0 0 300 50" preserveAspectRatio="none">
          <path d="M8 42C40 14 100 8 150 10S262 16 292 42Z" fill="#cfe3b4" />
          <path d="M8 42C40 14 100 8 150 10S262 16 292 42" fill="none" stroke="#b5d39a" strokeWidth="3" strokeLinecap="round" />
          <path d="M60 30c4-8 6-8 8 0M120 22c3-7 5-7 7 0M200 24c3-7 5-7 7 0M240 32c4-8 6-8 8 0" fill="none" stroke="#7fae6a" strokeWidth="2" strokeLinecap="round" />
        </svg>
        <div className="splash-pals">
          {PALS.map((id, i) => (
            <img key={id} src={stickerUrl(id)} alt="" style={{ "--i": i }} />
          ))}
        </div>
        <span className="splash-lumi" ref={lumi}>
          <span className="splash-halo" />
          <Lumi />
        </span>
      </div>
      <p className="splash-studio" aria-hidden="true">
        A Rinimini Games production
      </p>
      <p className="splash-version" aria-hidden="true">
        v{APP_VERSION}
      </p>
    </div>
  );
}
