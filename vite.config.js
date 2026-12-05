import { readFileSync } from 'node:fs';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

const { version } = JSON.parse(readFileSync(new URL('./version.json', import.meta.url), 'utf8'));

// An id for every build, written to version.json next to the app so an open copy can tell a newer one is out
// (src/lib/autoUpdate.js). The site's deploy passes Zuzu's commit, so rebuilding the same Zuzu reloads nobody.
const BUILD_ID = process.env.ZUZU_BUILD || String(Date.now());
const buildFile = {
  name: 'build-file',
  generateBundle() {
    this.emitFile({ type: 'asset', fileName: 'version.json', source: JSON.stringify({ build: BUILD_ID, version }) });
  },
};

// Zuzu, the Pals coloring book: published at lumipals.app/coloring/ (built by the Lumipals site's deploy) and as an
// iPhone/iPad app (ios/).
export default defineConfig({
  root: new URL('.', import.meta.url).pathname,
  plugins: [react(), buildFile],
  base: './',
  define: { __APP_VERSION__: JSON.stringify(version), __BUILD_ID__: JSON.stringify(BUILD_ID) },
  build: { outDir: new URL('./dist', import.meta.url).pathname, emptyOutDir: true },
});
