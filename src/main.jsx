import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './styles.css';
import App from './App.jsx';
import { applyTheme, currentTheme } from './theme.js';
import { installPaint } from './paint.js';
import { installPressFeel } from './pressFeel.js';
import { loadKeptPictures } from './keptPictures.js';

applyTheme(currentTheme());
installPressFeel();
// The pictures kept from an earlier start first (a moment, while the launch picture still shows), so nothing has
// to be painted again.
const kept = loadKeptPictures();
import { startAutoUpdate } from './lib/autoUpdate.js';
import { isNativeApp } from './lib/platform.js';

// A copy opened from the Home Screen updates itself when it comes back on screen (every color is saved).
// (Not in the iPhone/iPad app: its pages come with the app, and App Store updates bring new ones.)
if (import.meta.env.PROD && !isNativeApp) startAutoUpdate({ isBusy: () => false, reloadedKey: 'coloring.reloadedFor' });

kept.then(() => {
  installPaint();
  createRoot(document.getElementById('root')).render(
    <StrictMode>
      <App />
    </StrictMode>,
  );
});
