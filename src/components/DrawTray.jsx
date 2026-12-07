import { useEffect, useRef, useState } from "react";
import BrushIcon from "./BrushIcon.jsx";
import Lumi from "./Lumi.jsx";
import { StampRow } from "./ToolRack.jsx";
import { BRUSH_GROUPS, LITTLE_BRUSHES } from "../brushes.js";
import { SIZES } from "../sketches.js";
import { LESSONS } from "../lessons.js";
import {
  DRAW_COLORS,
  LITTLE_COLORS,
  MIX_PAINTS,
  MORE_COLORS,
  mixPaints,
} from "../palette.js";
import { sfx } from "../audio.js";
import { PATTERNS, SCENES, SCENE_NAMES, drawScene } from "../scenes.js";
import {
  DECOR_STAMPS,
  PAL_STAMPS,
  PICTURE_STAMPS,
  SHAPE_STAMPS,
  stickerUrl,
} from "../stamps.js";

const BRUSH_NAMES = {
  pencil: "Pencil",
  marker: "Marker",
  crayon: "Crayon",
  paint: "Paintbrush",
  rainbow: "Rainbow brush",
  glitter: "Glitter brush",
  glow: "Glow pen",
  stars: "Magic star brush",
  eraser: "Eraser",
  bucket: "Paint bucket: fill a shape or the background",
};
const SIZE_NAMES = ["thin", "medium", "thick"];
const RECENT_KEY = "coloring.recentColors";
const RECENT_MAX = 3;
const readRecent = () => {
  try {
    const list = JSON.parse(localStorage.getItem(RECENT_KEY));
    return Array.isArray(list)
      ? list.filter((c) => /^#[0-9a-f]{6}$/i.test(c)).slice(0, RECENT_MAX)
      : [];
  } catch {
    return [];
  }
};
/** Create's tabs: what the second row holds, and for sticker tabs which stickers and what kind of tool they are. */
const TABS = [
  { id: "brushes", name: "Brushes" },
  { id: "pals", name: "Characters: the Pals", kind: "pal", names: PAL_STAMPS },
  { id: "stickers", name: "Stickers", kind: "shape", names: PICTURE_STAMPS },
  { id: "shapes", name: "Shapes", kind: "shape", names: SHAPE_STAMPS },
  { id: "decor", name: "Decorations", kind: "shape", names: DECOR_STAMPS },
  { id: "scenes", name: "Backgrounds and patterns" },
  { id: "ideas", name: "Ideas with Lumi" },
];
const tabOf = (id) => TABS.find((t) => t.id === id) ?? TABS[0];
/** Little hands see four tabs: brushes, the Pals, picture stickers and backgrounds. */
const LITTLE_TABS = ["brushes", "pals", "stickers", "scenes", "ideas"];

/**
 * The tray under the Draw and Create sheets: big tool pictures in one row and the colors in another, so nothing
 * hides in a menu. Draw holds the brushes and the bucket. Create has four tabs (brushes, Pal stickers, shapes,
 * backgrounds) and the mirror among its brushes. The palette button opens more shades; the one picked from there
 * joins the row.
 */
export default function DrawTray({
  mode,
  tool,
  color,
  scene,
  isLittle = false,
  onTool,
  onColor,
  onScene,
  lessonId = null,
  onIdea,
  onLesson,
}) {
  const [isMore, setIsMore] = useState(false);
  // Shades picked from the palette card or mixed in the pot stay at the front of the row, newest first.
  const [recent, setRecent] = useState(() => {
    const list = readRecent();
    return DRAW_COLORS.some((c) => c.color === color) || list.includes(color)
      ? list
      : [color, ...list].slice(0, RECENT_MAX);
  });
  const tab = mode === "create" ? tabOf(tool.tab).id : "brushes";
  const isBrush = tool.kind === "draw" || tool.kind === "bucket";
  const showsColors =
    tab === "brushes" || tab === "ideas"
      ? !(
          tool.kind === "draw" &&
          (tool.brush === "eraser" || tool.brush === "rainbow")
        )
      : tab === "shapes";
  const stickers = tabOf(tab).names;
  const pickColor = (next, keepOpen = false, replacesMix = false) => {
    if (!DRAW_COLORS.some((c) => c.color === next)) {
      // While mixing (`replacesMix`), the newest mix takes the place of the one before it instead of filling the row.
      const list = [
        next,
        ...recent.slice(replacesMix ? 1 : 0).filter((c) => c !== next),
      ].slice(0, RECENT_MAX);
      setRecent(list);
      try {
        localStorage.setItem(RECENT_KEY, JSON.stringify(list));
      } catch {
        // Storage can be full or off; the row still works for now.
      }
    }
    if (!keepOpen) setIsMore(false);
    onColor(next);
  };
  const toolsFor = (next) => {
    const { kind, names } = tabOf(next);
    if (next === "brushes")
      return { ...tool, tab: next, kind: tool.lastKind ?? "draw" };
    // Ideas and lessons are for drawing: the hand holds a brush there.
    if (next === "ideas") return { ...tool, tab: next, kind: "draw" };
    if (!kind) return { ...tool, tab: next };
    // Each sticker tab starts on its own first sticker (shapes, pictures and decorations share the tool's `shape`).
    return {
      ...tool,
      tab: next,
      kind,
      [kind]: names.includes(tool[kind]) ? tool[kind] : names[0],
    };
  };
  return (
    <footer className={`studio-tray ${mode} ${isLittle ? "little" : ""}`}>
      {mode === "create" && (
        <div
          className={`tray-tabs ${isLittle ? "little" : ""}`}
          role="tablist"
          aria-label="Create"
        >
          {TABS.filter((t) => !isLittle || LITTLE_TABS.includes(t.id)).map(
            ({ id, name }) => (
              <button
                key={id}
                role="tab"
                aria-selected={tab === id}
                aria-label={name}
                className={`tray-tab ${tab === id ? "on" : ""}`}
                onClick={() => onTool(toolsFor(id))}
              >
                <TabPicture id={id} color={color} />
              </button>
            ),
          )}
        </div>
      )}
      {tab === "brushes" && (
        <div className="tool-row" role="radiogroup" aria-label="Brushes">
          {(isLittle
            ? [[...LITTLE_BRUSHES, "bucket"]]
            : [...BRUSH_GROUPS.slice(0, -1), [...BRUSH_GROUPS.at(-1), "bucket"]]
          )
            .flatMap((group, g) => [
              g ? (
                <span key={`gap-${g}`} className="row-gap" aria-hidden="true" />
              ) : null,
              ...group,
            ])
            .map((brush) => {
              if (typeof brush !== "string") return brush;
              const isOn =
                brush === "bucket"
                  ? tool.kind === "bucket"
                  : tool.kind === "draw" && tool.brush === brush;
              return (
                <button
                  key={brush}
                  role="radio"
                  aria-checked={isOn}
                  aria-label={BRUSH_NAMES[brush]}
                  className={`tool-btn ${isOn ? "on" : ""}`}
                  onClick={() =>
                    onTool(
                      brush === "bucket"
                        ? { ...tool, kind: "bucket", lastKind: "bucket" }
                        : { ...tool, kind: "draw", brush, lastKind: "draw" },
                    )
                  }
                >
                  <BrushIcon brush={brush} color={color} />
                </button>
              );
            })}
          {mode === "create" && !isLittle && (
            <button
              className={`tool-btn mirror ${tool.mirror ? "on" : ""}`}
              aria-pressed={Boolean(tool.mirror)}
              aria-label="Mirror: draw on both sides at once"
              onClick={() =>
                onTool({
                  ...tool,
                  kind: "draw",
                  mirror: !tool.mirror,
                  lastKind: "draw",
                })
              }
            >
              <Butterfly />
            </button>
          )}
        </div>
      )}
      {stickers && (
        <StampRow
          tool={tool}
          kind={tabOf(tab).kind}
          names={stickers}
          label={tabOf(tab).name}
          color={color}
          onTool={onTool}
        />
      )}
      {tab === "scenes" && <SceneRow scene={scene} onScene={onScene} />}
      {tab === "ideas" && (
        <IdeaRow lessonId={lessonId} onIdea={onIdea} onLesson={onLesson} />
      )}
      {showsColors && (
        <div className="color-row">
          {isBrush && tool.kind === "draw" && !isLittle && (
            // One button for the size: each tap makes the line thicker, then thin again (the dot shows it).
            <button
              className="size-btn"
              aria-label={`Brush size: ${SIZE_NAMES[tool.size]}`}
              onClick={() =>
                onTool({ ...tool, size: (tool.size + 1) % SIZES.length })
              }
            >
              <span
                style={{
                  "--dot": `${8 + tool.size * 8}px`,
                  "--c": color === "#ffffff" ? "#e8dcc4" : color,
                }}
              />
            </button>
          )}
          <div className="swatches" role="radiogroup" aria-label="Colors">
            {!isLittle &&
              recent.map((c, i) => (
                <Swatch
                  key={c}
                  color={c}
                  name={i ? "A color I used" : "My color"}
                  isOn={color === c}
                  onPick={() => onColor(c)}
                />
              ))}
            {!isLittle && recent.length > 0 && (
              <span className="row-gap" aria-hidden="true" />
            )}
            {(isLittle ? LITTLE_COLORS : DRAW_COLORS).map((c) => (
              <Swatch
                key={c.color}
                color={c.color}
                name={c.name}
                isOn={color === c.color}
                onPick={() => pickColor(c.color)}
              />
            ))}
          </div>
          {!isLittle && (
            <button
              className={`more-btn ${isMore ? "on" : ""}`}
              aria-expanded={isMore}
              aria-label="More colors"
              onClick={() => setIsMore((on) => !on)}
            >
              <PalettePicture />
            </button>
          )}
        </div>
      )}
      {isMore && (
        <MoreColors
          color={color}
          onPick={pickColor}
          onClose={() => setIsMore(false)}
        />
      )}
    </footer>
  );
}

function Swatch({ color, name, isOn, onPick }) {
  return (
    <button
      role="radio"
      aria-checked={isOn}
      aria-label={name}
      className={`swatch ${isOn ? "on" : ""}`}
      style={{ "--c": color }}
      onClick={onPick}
    >
      <span />
    </button>
  );
}

/** More shades in a little card above the tray; a tap picks one, a tap outside closes it. */
function MoreColors({ color, onPick, onClose }) {
  const card = useRef(null);
  useEffect(() => {
    const away = (event) =>
      !card.current?.contains(event.target) &&
      !event.target.closest?.(".more-btn") &&
      onClose();
    const escape = (event) => event.key === "Escape" && onClose();
    window.addEventListener("pointerdown", away);
    window.addEventListener("keydown", escape);
    card.current
      ?.querySelector('[aria-checked="true"], button')
      ?.focus({ preventScroll: true });
    return () => {
      window.removeEventListener("pointerdown", away);
      window.removeEventListener("keydown", escape);
    };
  }, [onClose]);
  return (
    <div ref={card} className="more-colors">
      <div className="shades" role="radiogroup" aria-label="More colors">
        {MORE_COLORS.map((c) => (
          <Swatch
            key={c}
            color={c}
            name={`Color ${c}`}
            isOn={color === c}
            onPick={() => onPick(c)}
          />
        ))}
      </div>
      <MixingPot onMix={(mixed, isMore) => onPick(mixed, true, isMore)} />
    </div>
  );
}

/**
 * Mix your own color: tap the paints to drop them in the pot, and it stirs them together (red and yellow make
 * orange, a drop of white makes it lighter). The mix is the color at once; the spoon empties the pot.
 */
function MixingPot({ onMix }) {
  const [drops, setDrops] = useState([]);
  const [stir, setStir] = useState(0);
  const mixed = mixPaints(drops);
  const add = (paint) => {
    const next = [...drops, paint].slice(-12);
    setDrops(next);
    setStir((n) => n + 1);
    sfx.drip(next.length);
    onMix(mixPaints(next), next.length > 1);
  };
  return (
    <div className="mixer" role="group" aria-label="Mix your own color">
      <div className="paints">
        {MIX_PAINTS.map((paint) => (
          <button
            key={paint.color}
            className="paint-drop"
            aria-label={`Add a drop of ${paint.name.toLowerCase()}`}
            style={{ "--c": paint.color }}
            onClick={() => add(paint.color)}
          >
            <svg viewBox="0 0 40 48" aria-hidden="true">
              <path
                d="M20 4C14 16 7 23 7 31a13 13 0 0 0 26 0c0-8-7-15-13-27Z"
                fill="var(--c)"
                stroke="rgba(74, 52, 38, 0.7)"
                strokeOpacity="0.35"
                strokeWidth="2"
              />
              <ellipse
                cx="14.5"
                cy="30"
                rx="3"
                ry="5"
                fill="#fff"
                opacity="0.55"
              />
            </svg>
          </button>
        ))}
      </div>
      <div className="pot-row">
        <button
          className="pot"
          aria-label={
            mixed
              ? "Use my mixed color"
              : "The mixing pot is empty: tap a paint to drop it in"
          }
          disabled={!mixed}
          onClick={() => mixed && onMix(mixed, true)}
        >
          <svg viewBox="0 0 96 72" aria-hidden="true">
            <path
              d="M10 26h76l-7 36a10 10 0 0 1-10 8H27a10 10 0 0 1-10-8Z"
              fill="#e9d9c4"
              stroke="rgba(74, 52, 38, 0.7)"
              strokeWidth="3"
              strokeLinejoin="round"
            />
            <ellipse
              cx="48"
              cy="26"
              rx="38"
              ry="10"
              fill="#c9b49a"
              stroke="rgba(74, 52, 38, 0.7)"
              strokeWidth="3"
            />
            {mixed && (
              <g key={stir} className="pot-paint">
                <ellipse cx="48" cy="27" rx="33" ry="7.5" fill={mixed} />
                <path
                  d="M30 27q9-5 18 0t18 0"
                  fill="none"
                  stroke="#fff"
                  strokeOpacity="0.45"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                />
              </g>
            )}
          </svg>
        </button>
        <button
          className="pot-empty"
          aria-label="Empty the pot"
          disabled={!drops.length}
          onClick={() => setDrops([])}
        >
          <svg viewBox="0 0 40 40" aria-hidden="true">
            <path
              d="M12 30 30 10"
              stroke="#9a6440"
              strokeWidth="4.5"
              strokeLinecap="round"
            />
            <ellipse
              cx="10"
              cy="32"
              rx="7"
              ry="5"
              transform="rotate(-45 10 32)"
              fill="#b98457"
              stroke="rgba(74, 52, 38, 0.7)"
              strokeWidth="2"
            />
          </svg>
        </button>
      </div>
    </div>
  );
}

function SceneRow({ scene, onScene }) {
  return (
    <div
      className="scene-row"
      role="radiogroup"
      aria-label="Backgrounds and patterns"
    >
      <button
        role="radio"
        aria-checked={!scene}
        aria-label="Plain paper"
        className={`scene-btn ${!scene ? "on" : ""}`}
        onClick={() => onScene(null)}
      >
        <span className="scene-plain" />
      </button>
      {[...SCENES, null, ...PATTERNS].map((id) =>
        // A small gap between the little worlds and the patterned papers.
        id === null ? (
          <span key="gap" className="row-gap" aria-hidden="true" />
        ) : (
          <button
            key={id}
            role="radio"
            aria-checked={scene === id}
            aria-label={SCENE_NAMES[id]}
            className={`scene-btn ${scene === id ? "on" : ""}`}
            onClick={() => onScene(id)}
          >
            <SceneThumb scene={id} />
          </button>
        ),
      )}
    </div>
  );
}

/** A background as a small picture. */
export function SceneThumb({ scene }) {
  const canvas = useRef(null);
  useEffect(() => {
    const c = canvas.current;
    const context = c.getContext("2d");
    context.clearRect(0, 0, c.width, c.height);
    drawScene(context, scene, c.width);
  }, [scene]);
  return (
    <canvas
      ref={canvas}
      width="160"
      height="200"
      className="scene-thumb"
      aria-hidden="true"
    />
  );
}

/** Lumi's idea button first, then a card per lesson showing the finished drawing. */
function IdeaRow({ lessonId, onIdea, onLesson }) {
  return (
    <div className="tool-row idea-row" role="group" aria-label="Ideas with Lumi">
      <button
        className="tool-btn idea-btn"
        onClick={onIdea}
        aria-label="Lumi, what can I draw?"
      >
        <Lumi />
      </button>
      <span className="row-gap" aria-hidden="true" />
      {LESSONS.map((lesson) => (
        <button
          key={lesson.id}
          className={`tool-btn lesson-card ${lessonId === lesson.id ? "on" : ""}`}
          aria-pressed={lessonId === lesson.id}
          aria-label={`Draw a ${lesson.name}, step by step`}
          onClick={() => onLesson(lesson.id)}
        >
          <svg viewBox="60 120 680 800" aria-hidden="true">
            {lesson.steps.map((step, i) => (
              <path key={i} d={step.d} />
            ))}
          </svg>
        </button>
      ))}
    </div>
  );
}

function TabPicture({ id, color }) {
  if (id === "brushes") return <BrushIcon brush="paint" color={color} />;
  if (id === "ideas") return <Lumi />;
  // Sticker tabs show one of their own stickers.
  const sample = { pals: "waffles", stickers: "butterfly", decor: "bow" }[id];
  if (sample) return <img src={stickerUrl(sample)} alt="" />;
  if (id === "shapes")
    return (
      <svg viewBox="0 0 48 48" aria-hidden="true">
        <path
          d="M6 24 18 6l12 18z"
          fill="#f7cf3d"
          stroke="rgba(74, 52, 38, 0.7)"
          strokeWidth="1.8"
          strokeLinejoin="round"
        />
        <circle
          cx="34"
          cy="16"
          r="9"
          fill="#f284b5"
          stroke="rgba(74, 52, 38, 0.7)"
          strokeWidth="1.8"
        />
        <rect
          x="14"
          y="28"
          width="16"
          height="15"
          rx="2"
          fill="#7cc66d"
          stroke="rgba(74, 52, 38, 0.7)"
          strokeWidth="1.8"
        />
        <path
          d="M38 30l2.4 5 5.4.6-4 3.6 1.2 5.3-5-2.8-5 2.8 1.2-5.3-4-3.6 5.4-.6z"
          fill="#f5923e"
          stroke="rgba(74, 52, 38, 0.7)"
          strokeWidth="2"
          strokeLinejoin="round"
        />
      </svg>
    );
  return (
    <svg viewBox="0 0 48 48" aria-hidden="true">
      <rect
        x="5"
        y="7"
        width="38"
        height="34"
        rx="5"
        fill="#cfeefa"
        stroke="rgba(74, 52, 38, 0.7)"
        strokeWidth="1.8"
      />
      <circle cx="33" cy="16" r="5" fill="#ffd45e" />
      <path
        d="M5 32c8-8 14-8 20-2s12 4 18-2v9a4 4 0 0 1-4 4H9a4 4 0 0 1-4-4z"
        fill="#7cc66d"
        stroke="rgba(74, 52, 38, 0.7)"
        strokeWidth="1.8"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function Butterfly() {
  return (
    <svg viewBox="0 0 48 64" aria-hidden="true" className="brush-icon">
      <path
        d="M24 32C18 18 6 16 6 26c0 6 8 8 18 6zM24 32c6-14 18-16 18-6 0 6-8 8-18 6z"
        fill="#f49ab4"
        stroke="rgba(74, 52, 38, 0.7)"
        strokeWidth="2.5"
        strokeLinejoin="round"
      />
      <path
        d="M24 33c-8 2-14 8-10 13 3 3 8-2 10-9zM24 33c8 2 14 8 10 13-3 3-8-2-10-9z"
        fill="#ffd25e"
        stroke="rgba(74, 52, 38, 0.7)"
        strokeWidth="2.5"
        strokeLinejoin="round"
      />
      <path
        d="M24 22v24"
        stroke="rgba(74, 52, 38, 0.7)"
        strokeWidth="3"
        strokeLinecap="round"
      />
      <path
        d="M24 22l-4-6M24 22l4-6"
        stroke="rgba(74, 52, 38, 0.7)"
        strokeWidth="2"
        strokeLinecap="round"
      />
      <path
        d="M24 6v52"
        stroke="rgba(74, 52, 38, 0.7)"
        strokeWidth="1.6"
        strokeDasharray="3 4"
        opacity=".45"
      />
    </svg>
  );
}

function PalettePicture() {
  return (
    <svg viewBox="0 0 48 48" aria-hidden="true">
      <path
        d="M24 5C12 5 4 13 4 23c0 9 7 15 14 15 3 0 4-2 4-4s-2-3-2-5 2-4 5-4h6c6 0 13-4 13-11C44 9 35 5 24 5z"
        fill="#fff5e2"
        stroke="rgba(74, 52, 38, 0.7)"
        strokeWidth="1.8"
        strokeLinejoin="round"
      />
      <circle cx="14" cy="21" r="3.6" fill="#e8524f" />
      <circle cx="20" cy="13" r="3.6" fill="#f7cf3d" />
      <circle cx="30" cy="12" r="3.6" fill="#7cc66d" />
      <circle cx="37" cy="18" r="3.6" fill="#5bb7ea" />
    </svg>
  );
}
