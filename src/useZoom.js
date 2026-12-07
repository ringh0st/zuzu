import { useRef, useState } from 'react';

export const MAX_ZOOM = 4;
const STEP = 1.6;

/**
 * Looking closer at a big-book page. Two fingers pinch to zoom and slide to move around; the + and − buttons zoom
 * around the middle. One finger always keeps coloring, so a second finger landing takes over and `onTakeOver`
 * drops what the first one started (a part it already colored stays colored). The view never leaves the sheet: at 1 it is the whole page, and zoomed in, the
 * page always fills the frame. Returns the frame's handlers, the stage's style and the zoom.
 */
export function useZoom({ onTakeOver }) {
  const [view, setView] = useState({ z: 1, x: 0, y: 0 });
  const viewRef = useRef(view);
  viewRef.current = view;
  const frame = useRef(null);
  const fingers = useRef(new Map());
  const pinch = useRef(null);

  const fitted = ({ z, x, y }) => {
    const box = frame.current?.getBoundingClientRect();
    const zoom = Math.min(MAX_ZOOM, Math.max(1, z));
    if (!box || zoom === 1) return { z: 1, x: 0, y: 0 };
    return { z: zoom, x: Math.min(0, Math.max(box.width * (1 - zoom), x)), y: Math.min(0, Math.max(box.height * (1 - zoom), y)) };
  };
  /** Zoom to `z`, keeping the point (fx, fy) of the frame where it is. */
  const zoomAround = (z, fx, fy, from = viewRef.current) => {
    const zoom = Math.min(MAX_ZOOM, Math.max(1, z));
    const px = (fx - from.x) / from.z;
    const py = (fy - from.y) / from.z;
    setView(fitted({ z: zoom, x: fx - px * zoom, y: fy - py * zoom }));
  };
  const zoomBy = (factor) => {
    const box = frame.current.getBoundingClientRect();
    zoomAround(viewRef.current.z * factor, box.width / 2, box.height / 2);
  };

  const local = (event) => {
    const box = frame.current.getBoundingClientRect();
    return [event.clientX - box.left, event.clientY - box.top];
  };
  const onPointerDownCapture = (event) => {
    if (event.pointerType === 'mouse') return;
    fingers.current.set(event.pointerId, local(event));
    if (fingers.current.size === 2) {
      const [a, b] = [...fingers.current.values()];
      pinch.current = { from: viewRef.current, mid: [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], far: Math.hypot(a[0] - b[0], a[1] - b[1]) || 1 };
      onTakeOver();
      event.stopPropagation();
    }
  };
  const onPointerMoveCapture = (event) => {
    if (!fingers.current.has(event.pointerId)) return;
    fingers.current.set(event.pointerId, local(event));
    const p = pinch.current;
    if (!p) return;
    // Until every finger is up, nothing colors: the finger left after a pinch only lifts off.
    event.stopPropagation();
    if (fingers.current.size < 2) return;
    const [a, b] = [...fingers.current.values()];
    const mid = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
    const z = Math.min(MAX_ZOOM, Math.max(1, (p.from.z * Math.hypot(a[0] - b[0], a[1] - b[1])) / p.far));
    // The spot that was between the fingers stays between them, wherever they go.
    const px = (p.mid[0] - p.from.x) / p.from.z;
    const py = (p.mid[1] - p.from.y) / p.from.z;
    setView(fitted({ z, x: mid[0] - px * z, y: mid[1] - py * z }));
  };
  const onPointerEndCapture = (event) => {
    if (!fingers.current.delete(event.pointerId)) return;
    if (!pinch.current) return;
    event.stopPropagation();
    if (!fingers.current.size) pinch.current = null;
  };

  return {
    frame,
    zoom: view.z,
    zoomOf: () => viewRef.current.z,
    zoomIn: () => zoomBy(STEP),
    zoomOut: () => zoomBy(1 / STEP),
    frameHandlers: {
      onPointerDownCapture,
      onPointerMoveCapture,
      onPointerUpCapture: onPointerEndCapture,
      onPointerCancelCapture: onPointerEndCapture,
    },
    // While fingers pinch the page follows them at once; a button glides.
    stageStyle: { transform: `translate(${view.x}px, ${view.y}px) scale(${view.z})`, transition: pinch.current ? 'none' : undefined },
  };
}
