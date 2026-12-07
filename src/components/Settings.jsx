import { useEffect, useRef } from 'react';

/**
 * Settings, for grown-ups (behind the grown-ups question): sound, the lullaby, night, calm mode (fewer moving
 * things) and more tools (off: little hands, the big simple tray for 2 to 4). Each is a big switch with a picture.
 */
export default function Settings({ settings, onChange, onClose }) {
  const close = useRef(null);
  useEffect(() => {
    close.current?.focus({ preventScroll: true });
    const onKey = (event) => event.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);
  const rows = [
    ['sound', 'Sounds', 'M11 5 6 9H3v6h3l5 4zM15.5 8.5a5 5 0 0 1 0 7M18.5 5.5a9 9 0 0 1 0 13'],
    ['music', 'Music', 'M9 18V6l10-2v12M9 18a2.5 2.5 0 1 1-5 0 2.5 2.5 0 0 1 5 0zM19 16a2.5 2.5 0 1 1-5 0 2.5 2.5 0 0 1 5 0z'],
    ['night', 'Night', 'M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z'],
    ['calm', 'Calm: fewer moving things', 'M4 12c3-4 5-4 8 0s5 4 8 0'],
    ['moreTools', 'More tools (for 5 and up)', 'M4 20l8-8M14 4l6 6-8 8-6-6zM15 3l6 6'],
  ];
  return (
    <div className="scrim" onClick={onClose}>
      <div className="dialog settings" role="dialog" aria-labelledby="settings-title" onClick={(event) => event.stopPropagation()}>
        <h2 id="settings-title">Settings</h2>
        <ul className="settings-list">
          {rows.map(([key, name, icon]) => (
            <li key={key}>
              <button className={`setting ${settings[key] ? 'on' : ''}`} role="switch" aria-checked={Boolean(settings[key])} onClick={() => onChange(key, !settings[key])}>
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  <path d={icon} fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
                <span>{name}</span>
                <span className="switch" aria-hidden="true" />
              </button>
            </li>
          ))}
        </ul>
        <p className="settings-note">Everything stays on this device. No ads, no accounts.</p>
        <button ref={close} className="round yes settings-done" onClick={onClose} aria-label="Done">
          <svg viewBox="0 0 40 40" aria-hidden="true">
            <path d="M10 21l7 7 13-15" stroke="currentColor" strokeWidth="5" fill="none" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </button>
      </div>
    </div>
  );
}
