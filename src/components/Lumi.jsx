/**
 * Lumi the firefly from Lumipals (the same drawing), who brings ideas and shows the steps. `isTalking` opens
 * her mouth a little.
 */
export default function Lumi({ isTalking = false, className = '' }) {
  return (
    <svg viewBox="0 0 100 110" className={`lumi ${className}`} aria-hidden="true">
      <ellipse cx="22" cy="44" rx="17" ry="11" transform="rotate(-28 22 44)" fill="#cfe9e2" stroke="rgba(74, 52, 38, 0.35)" strokeWidth="1.5" />
      <ellipse cx="78" cy="44" rx="17" ry="11" transform="rotate(28 78 44)" fill="#cfe9e2" stroke="rgba(74, 52, 38, 0.35)" strokeWidth="1.5" />
      <path d="M42 32Q36 16 28 12M58 32Q64 16 72 12" fill="none" stroke="#7d6e63" strokeWidth="3" strokeLinecap="round" />
      <circle cx="27" cy="11" r="5.5" fill="#ffd45e" />
      <circle cx="73" cy="11" r="5.5" fill="#ffd45e" />
      <circle className="lumi-glow" cx="50" cy="92" r="20" fill="#ffe27a" opacity=".45" />
      <ellipse cx="50" cy="92" rx="18" ry="12" fill="#ffd45e" />
      <ellipse cx="46" cy="89" rx="7" ry="4" fill="#fff6c9" />
      <circle cx="50" cy="58" r="30" fill="#f2a67e" />
      <ellipse cx="42" cy="42" rx="12" ry="7" fill="#f8b991" />
      <circle cx="29" cy="68" r="6" fill="#ff7a6a" opacity=".55" />
      <circle cx="71" cy="68" r="6" fill="#ff7a6a" opacity=".55" />
      <ellipse cx="38" cy="54" rx="6" ry="8" fill="#3b1a08" />
      <ellipse cx="62" cy="54" rx="6" ry="8" fill="#3b1a08" />
      <circle cx="40" cy="51" r="2.2" fill="#fff" />
      <circle cx="64" cy="51" r="2.2" fill="#fff" />
      {isTalking ? (
        <path d="M42 65q8 12 16 0z" fill="#7a2e1c" stroke="#3b1a08" strokeWidth="2.5" strokeLinejoin="round" />
      ) : (
        <path d="M41 66q9 9 18 0" fill="none" stroke="#3b1a08" strokeWidth="4" strokeLinecap="round" />
      )}
    </svg>
  );
}
