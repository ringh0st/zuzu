import { MAX_ZOOM } from '../useZoom.js';

/**
 * A sheet that can be seen closer (owner: "I want the user to be able to zoom in when coloring or painting"): two
 * fingers pinch and slide, the magnifiers at the corner zoom in and out. `lens` is from `useZoom`.
 */
export default function Zoomable({ lens, children }) {
  return (
    <div ref={lens.frame} className={`zoom-frame ${lens.zoom > 1 ? 'zoomed' : ''}`} {...lens.frameHandlers}>
      <div className="zoom-stage" style={lens.stageStyle}>
        {children}
      </div>
      <div className="zoom-btns">
        <button className="zoom-btn" aria-label="Look closer" disabled={lens.zoom >= MAX_ZOOM} onClick={lens.zoomIn}>
          <Magnifier isIn />
        </button>
        <button className="zoom-btn" aria-label="See the whole page" disabled={lens.zoom <= 1} onClick={lens.zoomOut}>
          <Magnifier />
        </button>
      </div>
    </div>
  );
}

function Magnifier({ isIn = false }) {
  return (
    <svg viewBox="0 0 40 40" aria-hidden="true">
      <path d="m25 25 9 9" stroke="#9a6440" strokeWidth="6" strokeLinecap="round" />
      <circle cx="17" cy="17" r="12" fill="#e8f6f8" stroke="#4a3426" strokeWidth="3" />
      <path d={isIn ? 'M11 17h12M17 11v12' : 'M11 17h12'} stroke="#4a3426" strokeWidth="3.2" strokeLinecap="round" />
    </svg>
  );
}
