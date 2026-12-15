import { Haptics, ImpactStyle } from '@capacitor/haptics';
import { isNativeApp } from './lib/platform.js';
import { sfx } from './audio.js';

const PRESSABLE = 'button, [role="button"], [role="radio"], [role="tab"], [role="switch"]';

/**
 * Buttons that feel like buttons (owner: "it's a game, it's an app, it should feel like I'm clicking on a button"):
 * the moment a finger lands on one it sinks in (`.pressed`), and on letting go it springs back with a little bounce
 * (`.released`), with a soft click and, in the iPhone app, a light tap of the phone. Done here for every button at
 * once, because iPhones show `:active` only late or not at all.
 */
export function installPressFeel() {
  // Without any touch listener on the page, iPhones don't apply :active to what's pressed.
  document.addEventListener('touchstart', () => {}, { passive: true });
  let held = null;
  const letGo = () => {
    if (!held) return;
    const button = held;
    held = null;
    button.classList.remove('pressed');
    button.classList.remove('released');
    void button.offsetWidth; // start the bounce again even if the last one is still playing
    button.classList.add('released');
    setTimeout(() => button.classList.remove('released'), 400);
  };
  document.addEventListener(
    'pointerdown',
    (e) => {
      const button = e.target instanceof Element ? e.target.closest(PRESSABLE) : null;
      if (!button || button.disabled || button.getAttribute('aria-disabled') === 'true') return;
      // A picture's parts are buttons for screen readers, but they must stay put under the finger: shrinking one
      // before the tap is read made the tap find a neighbor near the edges of a page.
      if (button instanceof SVGElement) return;
      held = button;
      button.classList.add('pressed');
      sfx.press();
      if (isNativeApp) Haptics.impact({ style: ImpactStyle.Light }).catch(() => {});
    },
    { passive: true, capture: true },
  );
  for (const type of ['pointerup', 'pointercancel']) document.addEventListener(type, letGo, { passive: true, capture: true });
}
