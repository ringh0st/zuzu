/**
 * A sheet that can be seen closer (owner: "I want the user to be able to zoom in when coloring or painting", then
 * "can we zoom with the fingers, like in normal apps?"): two fingers pinch to zoom and slide around. While zoomed
 * in, one small button in the corner goes back to the whole page. `lens` is from `useZoom`.
 */
export default function Zoomable({ lens, children }) {
  return (
    <div ref={lens.frame} className={`zoom-frame ${lens.zoom > 1 ? 'zoomed' : ''}`} {...lens.frameHandlers}>
      <div className="zoom-stage" style={lens.stageStyle}>
        {children}
      </div>
      {lens.zoom > 1 && (
        <button className="zoom-btn zoom-reset" aria-label="See the whole page" onClick={lens.reset}>
          <svg viewBox="0 0 40 40" aria-hidden="true">
            <path d="m25 25 9 9" stroke="#9a6440" strokeWidth="6" strokeLinecap="round" />
            <circle cx="17" cy="17" r="12" fill="#e8f6f8" stroke="#4a3426" strokeWidth="3" />
            <path d="M11 17h12" stroke="#4a3426" strokeWidth="3.2" strokeLinecap="round" />
          </svg>
        </button>
      )}
    </div>
  );
}
