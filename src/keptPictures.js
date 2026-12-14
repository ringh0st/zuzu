/**
 * The painted pieces of the screen, kept on the device once they are made (owner: the opening screen stopped
 * halfway and Home flashed as it came in). Making a watercolor into a picture is slow on an iPhone (it paints the
 * SVG filters), and it was done again at every start, while the opening screen played. Now each picture is kept in
 * IndexedDB under its name and the app's version, read back before the app shows, and made ready to draw, so a
 * later start makes nothing and every picture shows at once. A new version makes them fresh (and clears the old).
 * Never throws: without storage the pictures are simply made again, as before.
 */
import { APP_VERSION } from './appInfo.js';

const DB = 'zuzu-pictures';
const STORE = 'pictures';
const kept = new Map(); // name → object URL
const ready = []; // decoded pictures, held so the browser keeps them ready to draw

let opening = null;
function database() {
  opening ??= new Promise((resolve, reject) => {
    const request = indexedDB.open(DB, 1);
    request.onupgradeneeded = () => request.result.createObjectStore(STORE);
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
  return opening;
}

/** Decodes a picture now, so an <img> of it later draws in the same frame instead of flashing in. */
export function getReady(url) {
  const image = new Image();
  image.src = url;
  ready.push(image);
  return image.decode().catch(() => {});
}

/** Reads every kept picture of this version (and drops older ones). Waits at most `wait` ms. */
export function loadKeptPictures(wait = 400) {
  const reading = (async () => {
    const db = await database();
    const store = db.transaction(STORE, 'readwrite').objectStore(STORE);
    await new Promise((resolve, reject) => {
      const request = store.openCursor();
      request.onsuccess = () => {
        const cursor = request.result;
        if (!cursor) return resolve();
        const [version, ...name] = String(cursor.key).split('|');
        if (version === APP_VERSION) {
          const url = URL.createObjectURL(cursor.value);
          kept.set(name.join('|'), url);
          getReady(url);
        } else cursor.delete();
        cursor.continue();
      };
      request.onerror = () => reject(request.error);
    });
  })().catch(() => {});
  return Promise.race([reading, new Promise((done) => setTimeout(done, wait))]);
}

export const keptPicture = (name) => kept.get(name);

/** Keeps a picture just made, for the next start. */
export async function keepPicture(name, blob) {
  try {
    const db = await database();
    db.transaction(STORE, 'readwrite').objectStore(STORE).put(blob, `${APP_VERSION}|${name}`);
  } catch {
    // made again next time
  }
}
