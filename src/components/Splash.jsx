import { useEffect, useRef, useState } from "react";
import BrushIcon from "./BrushIcon.jsx";
import Lumi from "./Lumi.jsx";
import { stickerUrl } from "../stamps.js";
import { paintBlob } from "../paint.js";
import { APP_VERSION } from "../appInfo.js";

const SPLASH_MS = 6000;
const FADE_MS = 700;
/** Each letter of the name: its paint, and where it stands in the title (a 300 × 130 box). */
const LETTERS = [
  { letter: "Z", color: "#ef7a6a", x: 20 },
  { letter: "u", color: "#f3b04a", x: 88 },
  { letter: "z", color: "#6fbf95", x: 157 },
  { letter: "u", color: "#ee8fb6", x: 218 },
];
const PALS = ["mochi", "waffles", "maple"];

/**
 * The opening screen (owner: an opening screen, then "more neat and creative", slower): a sheet of watercolor paper
 * where soft washes bloom like drops on wet paper, a crayon writes "Zuzu" in ink letter by letter and each letter
 * fills with its own paint, three Pals pop up under the name, and Lumi flies in. Then who made it and the version,
 * and it fades into the app. A tap skips it; still with Calm or reduced motion.
 */
export default function Splash({ onDone }) {
  const [isLeaving, setIsLeaving] = useState(false);
  const [isReady, setIsReady] = useState(false);
  const ref = useRef(null);

  // The title is drawn in Fredoka: wait for it (a moment at most), so the letters aren't drawn in another font first.
  useEffect(() => {
    let isOn = true;
    const start = () => isOn && setIsReady(true);
    const fallback = setTimeout(start, 700);
    document.fonts?.load("700 100px Fredoka").then(start, start);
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
        {LETTERS.map(({ color, x }, i) => (
          <span
            key={i}
            className="splash-wash"
            style={{ backgroundImage: paintBlob(color), "--i": i, "--x": x / 3 }}
          />
        ))}
        <svg className="splash-title" viewBox="0 0 300 130">
          <defs>
            <filter id="splash-wet" x="-10%" y="-10%" width="120%" height="120%">
              <feTurbulence type="fractalNoise" baseFrequency="0.035" numOctaves="3" seed="7" result="noise" />
              <feDisplacementMap in="SourceGraphic" in2="noise" scale="5" xChannelSelector="R" yChannelSelector="G" result="wobbly" />
              <feMorphology in="wobbly" operator="erode" radius="2" result="inner" />
              <feComposite in="wobbly" in2="inner" operator="out" result="rim" />
              <feColorMatrix in="rim" type="matrix" values=".78 0 0 0 0  0 .78 0 0 0  0 0 .78 0 0  0 0 0 .8 0" result="pooled" />
              <feMerge>
                <feMergeNode in="wobbly" />
                <feMergeNode in="pooled" />
              </feMerge>
            </filter>
            <filter id="splash-hand" x="-5%" y="-5%" width="110%" height="110%">
              <feTurbulence type="fractalNoise" baseFrequency="0.06" numOctaves="2" seed="3" result="noise" />
              <feDisplacementMap in="SourceGraphic" in2="noise" scale="2.2" xChannelSelector="R" yChannelSelector="G" />
            </filter>
          </defs>
          {LETTERS.map(({ letter, color, x }, i) => (
            <g key={i} style={{ "--i": i }}>
              <text className="splash-paint" x={x + 3} y="108" fill={color} filter="url(#splash-wet)">
                {letter}
              </text>
              <text className="splash-ink" x={x} y="104" filter="url(#splash-hand)">
                {letter}
              </text>
            </g>
          ))}
        </svg>
        {LETTERS.map(({ color }, i) => (
          <span key={i} className="splash-crayon" style={{ "--i": i, "--x": LETTERS[i].x / 3 }}>
            <BrushIcon brush="crayon" color={color} />
          </span>
        ))}
        <svg className="splash-ground" viewBox="0 0 300 50" preserveAspectRatio="none">
          <path d="M8 42C40 14 100 8 150 10S262 16 292 42Z" fill="#cfe3b4" filter="url(#splash-wet)" />
          <path d="M60 30c4-8 6-8 8 0M120 22c3-7 5-7 7 0M200 24c3-7 5-7 7 0M240 32c4-8 6-8 8 0" fill="none" stroke="#7fae6a" strokeWidth="2" strokeLinecap="round" />
        </svg>
        <div className="splash-pals">
          {PALS.map((id, i) => (
            <img key={id} src={stickerUrl(id)} alt="" style={{ "--i": i }} />
          ))}
        </div>
        <span className="splash-lumi">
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
