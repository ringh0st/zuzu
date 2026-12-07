import { SIZES } from "../sketches.js";
import { shapeOf, stampLabel, stickerUrl } from "../stamps.js";

const SIZE_NAMES = ["thin", "medium", "thick"];
const OTHER_TOOLS = {
  fill: ["Fill: tap a part", <PaintPot key="fill" />],
};

/**
 * The tools beside the crayon box on a big-book page, as pictures: three crayon thicknesses (a dot each) to paint
 * by hand, and the fill (a paint pot: tap a part to fill it).
 */
export function ToolRack({ tool, others, onTool }) {
  return (
    <div className="tool-rack" role="radiogroup" aria-label="Tools">
      <div className="tool-column">
        {SIZES.map((_, size) => (
          <button
            key={size}
            className={`tool size ${tool.kind === "draw" && tool.size === size ? "on" : ""}`}
            role="radio"
            aria-checked={tool.kind === "draw" && tool.size === size}
            onClick={() => onTool({ ...tool, kind: "draw", size })}
            aria-label={`Crayon, ${SIZE_NAMES[size]}`}
          >
            <span
              className="size-dot"
              style={{ "--dot": `${6 + size * 6}px` }}
            />
          </button>
        ))}
      </div>
      <div className="tool-column">
        {others.map((kind) => (
          <button
            key={kind}
            className={`tool big ${tool.kind === kind ? "on" : ""}`}
            role="radio"
            aria-checked={tool.kind === kind}
            onClick={() => onTool({ ...tool, kind })}
            aria-label={OTHER_TOOLS[kind][0]}
          >
            {OTHER_TOOLS[kind][1]}
          </button>
        ))}
      </div>
    </div>
  );
}

function PaintPot() {
  return (
    <svg viewBox="0 0 48 48" aria-hidden="true">
      <path
        d="M10 18h28l-3 22a4 4 0 0 1-4 3.5H17a4 4 0 0 1-4-3.5z"
        fill="#f5923e"
        stroke="#4a3426"
        strokeWidth="2.5"
        strokeLinejoin="round"
      />
      <ellipse
        cx="24"
        cy="18"
        rx="14"
        ry="4.5"
        fill="#f7cf3d"
        stroke="#4a3426"
        strokeWidth="2.5"
      />
      <path
        d="M33 19c2 4 0 7-1 10"
        stroke="#f7cf3d"
        strokeWidth="4"
        strokeLinecap="round"
        fill="none"
      />
      <path
        d="M16 6c3 2 3 6 0 8"
        stroke="#4a3426"
        strokeWidth="2.5"
        strokeLinecap="round"
        fill="none"
      />
    </svg>
  );
}

/**
 * A row of stickers to choose from: shapes (in the brush's color), pictures and decorations, or the Pals. `kind`
 * is 'shape' (they stay where they're put) or 'pal' (they can be moved); the chosen one is kept in the tool under
 * that name.
 */
export function StampRow({ tool, kind, names, label, color, onTool }) {
  return (
    <div className="stamp-row" role="radiogroup" aria-label={label}>
      <span className="stamp-group">
        {names.map((name) => (
          <button
            key={name}
            className={`stamp ${tool[kind] === name ? "on" : ""}`}
            role="radio"
            aria-checked={tool[kind] === name}
            aria-label={stampLabel(name)}
            onClick={() => onTool({ ...tool, kind, [kind]: name })}
          >
            {shapeOf(name) ? (
              <svg viewBox="0 0 100 100" aria-hidden="true">
                <path
                  d={shapeOf(name)}
                  fill={color}
                  stroke="rgba(74,52,38,.35)"
                  strokeWidth="3"
                />
              </svg>
            ) : (
              <img src={stickerUrl(name)} alt="" />
            )}
          </button>
        ))}
      </span>
    </div>
  );
}
