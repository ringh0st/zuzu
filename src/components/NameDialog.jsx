import { useEffect, useRef, useState } from 'react';
import { sfx } from '../audio.js';
import { NAME_MAX, cleanName, madeUpName } from '../names.js';

/**
 * Naming a drawing on the wall: type a name, or roll the dice for a made-up one ("Sparkly Rocket"). ✓ keeps it,
 * ✗ leaves it as it was; an empty name goes back to the day it was made.
 */
export default function NameDialog({ name, children, onSave, onCancel }) {
  const [text, setText] = useState(name ?? '');
  const field = useRef(null);
  useEffect(() => {
    field.current?.focus({ preventScroll: true });
    const escape = (event) => event.key === 'Escape' && onCancel();
    window.addEventListener('keydown', escape);
    return () => window.removeEventListener('keydown', escape);
  }, [onCancel]);
  const save = (event) => {
    event.preventDefault();
    onSave(cleanName(text));
  };
  return (
    <div className="scrim" onClick={onCancel}>
      <form className="dialog name-dialog" role="dialog" aria-labelledby="name-title" onClick={(event) => event.stopPropagation()} onSubmit={save}>
        <div className="name-picture" aria-hidden="true">
          {children}
        </div>
        <h2 id="name-title">Name your picture</h2>
        <div className="name-row">
          <input
            ref={field}
            className="name-field"
            value={text}
            maxLength={NAME_MAX}
            placeholder="My picture"
            aria-label="The picture's name"
            autoComplete="off"
            enterKeyHint="done"
            onChange={(event) => setText(event.target.value)}
          />
          <button
            type="button"
            className="icon-btn dice"
            aria-label="Make up a name"
            onClick={() => {
              sfx.pick(Math.floor(Math.random() * 8));
              setText(madeUpName());
            }}
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" aria-hidden="true">
              <rect x="4" y="4" width="16" height="16" rx="4" />
              <g fill="currentColor" stroke="none">
                <circle cx="8.5" cy="8.5" r="1.4" />
                <circle cx="12" cy="12" r="1.4" />
                <circle cx="15.5" cy="15.5" r="1.4" />
              </g>
            </svg>
          </button>
        </div>
        <div className="dialog-buttons">
          <button type="button" className="round no" onClick={onCancel} aria-label="Cancel">
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M7 7l10 10M17 7 7 17" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" />
            </svg>
          </button>
          <button type="submit" className="round yes" aria-label="Keep this name">
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M5 12.5 10 17l9-10" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </button>
        </div>
      </form>
    </div>
  );
}
