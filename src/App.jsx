import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Book from './components/Book.jsx';
import Cover from './components/Cover.jsx';
import Contents from './components/Contents.jsx';
import Bookmark from './components/Bookmark.jsx';
import PageFace from './components/PageFace.jsx';
import CrayonBox from './components/CrayonBox.jsx';
import Spiral from './components/Spiral.jsx';
import Dialog from './components/Dialog.jsx';
import Home from './components/Home.jsx';
import Shelf from './components/Shelf.jsx';
import Gallery from './components/Gallery.jsx';
import PageThumb from './components/PageThumb.jsx';
import SketchThumb from './components/SketchThumb.jsx';
import { ToolRack } from './components/ToolRack.jsx';
import DrawTray from './components/DrawTray.jsx';
import Sheet from './components/Sheet.jsx';
import Sketch from './components/Sketch.jsx';
import BackButton from './components/BackButton.jsx';
import TurnPhone from './components/TurnPhone.jsx';
import Splash from './components/Splash.jsx';
import Settings from './components/Settings.jsx';
import Confetti from './components/Confetti.jsx';
import LessonGuide from './components/LessonGuide.jsx';
import IdeaBubble from './components/IdeaBubble.jsx';
import { IDEAS, nextIdea } from './ideas.js';
import { lessonOf } from './lessons.js';
import { PAGES } from './pages.js';
import { PICTURE_PAGES, loadPictureBooks, picturesOf } from './picturePages.js';
import { BOOKS, BOOK_IDS } from './books.js';
import { CRAYONS, GLITTER, canUndo, cleanPage, coloredPageIds, colorFor, isPageDone, paintPart, restoreBook, undoOnPage } from './book.js';
import { DEFAULT_SIZE, addStroke, clearSketch, isBlank, moveStamp, newSketch, redoStroke, undoStroke } from './sketches.js';
import { DEFAULT_COLOR } from './palette.js';
import { deleteSketch, loadSketches, saveSketch } from './sketchStore.js';
import { spreadColor } from './drawingDom.js';
import { sparkleOver, splashAt } from './fillFeedback.js';
import { savePicture } from './savePicture.js';
import { LITTLE_BRUSHES, LITTLE_SIZE } from './brushes.js';
import ParentGate from './components/ParentGate.jsx';
import NameDialog from './components/NameDialog.jsx';
import { music, say, sfx } from './audio.js';
import { store } from './storage.js';
import { currentTheme, saveTheme } from './theme.js';

const PAINT_SECONDS = 0.55;
const COVER_MS = 950;
const SAVED_MS = 1500;
const reducedMotion = () => window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;

const Glyph = ({ d }) => (
  <svg
    viewBox="0 0 24 24"
    width="24"
    height="24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <path d={d} />
  </svg>
);
const ICONS = {
  clean: 'M4 20h16M7.5 16.5 4 13l8.5-8.5a2 2 0 0 1 2.8 0l3.2 3.2a2 2 0 0 1 0 2.8L11 18H8.5M9 8l7 7',
  share: 'M12 15V4M8 8l4-4 4 4M5 13v5.5A1.5 1.5 0 0 0 6.5 20h11a1.5 1.5 0 0 0 1.5-1.5V13',
  undo: 'M9 14 4 9l5-5M4 9h10.5a5.5 5.5 0 0 1 0 11H11',
  redo: 'M15 14l5-5-5-5M20 9H9.5a5.5 5.5 0 0 0 0 11H13',
  remove: 'M4 7h16M9 7V4.5h6V7M6.5 7l1 13h9l1-13M10 11v6M14 11v6',
  done: 'M5 12.5l4.5 4.5L19 7.5',
  gear: 'M12 8.5a3.5 3.5 0 1 1 0 7 3.5 3.5 0 0 1 0-7zM12 2.5v3M12 18.5v3M2.5 12h3M18.5 12h3M5.3 5.3l2.1 2.1M16.6 16.6l2.1 2.1M5.3 18.7l2.1-2.1M16.6 7.4l2.1-2.1',
  keep: 'M4 5.5A1.5 1.5 0 0 1 5.5 4h13A1.5 1.5 0 0 1 20 5.5v13a1.5 1.5 0 0 1-1.5 1.5h-13A1.5 1.5 0 0 1 4 18.5zM12 15.5s-4-2.4-4-5a2 2 0 0 1 4-.8 2 2 0 0 1 4 .8c0 2.6-4 5-4 5z',
};
const LITTLE_TABS = ['brushes', 'pals', 'stickers', 'scenes', 'ideas'];
/**
 * The tool as little hands have it: one of their brushes, thick (only the paintbrush's thickness can be changed,
 * owner's ask), on one of their tabs, no mirror.
 */
const littleTool = (tool) => ({
  ...tool,
  size: tool.brush === 'paint' && tool.kind === 'draw' ? (tool.paintSize ?? 1) : LITTLE_SIZE,
  mirror: false,
  brush: LITTLE_BRUSHES.includes(tool.brush) ? tool.brush : 'crayon',
  ...(LITTLE_TABS.includes(tool.tab) ? {} : { tab: 'brushes', kind: tool.kind === 'bucket' ? 'bucket' : 'draw' }),
});
const FRESH_TOOL = { kind: 'draw', brush: 'crayon', size: DEFAULT_SIZE, shape: 'square', pal: 'waffles', tab: 'brushes', mirror: false };

/**
 * Zuzu: drawing and coloring for 3 to 10 (easy to start, with more to find: brushes, glitter, stickers,
 * backgrounds, the big book's details). Places, each with one way back (a picture of where it goes, top left):
 * - home: four big cards, Draw, Color, Create and My Gallery, with the Pals peeking over them;
 * - Draw: a sheet to draw on with brushes and colors in a tray, Undo, Redo, Clear and Save ("keep it");
 * - Create: the same sheet with a background, Pal stickers, shapes and the mirror;
 * - Color: the coloring books on a shelf; a book is only for choosing; a Pal taken out of it is colored on a
 *   sheet on the desk (tap or slide a finger to fill, or paint by hand on the big book's pages);
 * - My Gallery: two walls, My Drawings and My Pals; a tap opens a picture again (a drawing replays itself).
 */
export default function App() {
  const [book, setBook] = useState(() => restoreBook(store.get('coloring.book', null)));
  const [sketches, setSketches] = useState([]);
  const [paints, setPaints] = useState({}); // crayon painted by hand over big-book pages: { pageId: { strokes, updated } }
  const [bigPages, setBigPages] = useState(null);
  const [hasPictureBooks, setHasPictureBooks] = useState(false);
  const [indexes, setIndexes] = useState(() =>
    Object.fromEntries(BOOK_IDS.map((id) => [id, store.get(id === 'little' ? 'coloring.page' : `coloring.page.${id}`, 0)])),
  );
  // home | shelf | gallery { kind } | book { bookId } | page { pageId, from } | sketch { id, from, replay }
  const [view, setView] = useState({ name: 'home' });
  const [wall, setWall] = useState(() => (store.get('coloring.roomWall', 'drawings') === 'pals' ? 'pals' : 'drawings'));
  const [drawTool, setDrawTool] = useState(FRESH_TOOL);
  const [drawColor, setDrawColor] = useState(() => store.get('coloring.drawColor', DEFAULT_COLOR));
  const [pageTool, setPageTool] = useState({ kind: 'fill', size: 0 });
  const [isCoverOpen, setIsCoverOpen] = useState(false);
  const [crayonId, setCrayonId] = useState(() => store.get('coloring.crayon', 'red'));
  const [isSoundOn, setIsSoundOn] = useState(() => store.get('coloring.sound', true));
  const [isMusicOn, setIsMusicOn] = useState(() => store.get('coloring.music', true));
  const [isCalm, setIsCalm] = useState(() => store.get('coloring.calm', false));
  const [isSplash, setIsSplash] = useState(true); // the opening screen, at every start
  const hideSplash = useCallback(() => setIsSplash(false), []);
  // Little hands (2 to 4) is how the app starts: big, few tools. A grown-up turns on more tools in Settings.
  const [isLittle, setIsLittle] = useState(() => !store.get('coloring.moreTools', false));
  const [theme, setTheme] = useState(currentTheme);
  const [request, setRequest] = useState(null);
  const [celebrate, setCelebrate] = useState(null); // { pageId, id }
  const [pinnedId, setPinnedId] = useState(null);
  const [isCleaning, setIsCleaning] = useState(false);
  const [isRemoving, setIsRemoving] = useState(false); // the wall's pictures show a ✗ to take one off
  const [toRemove, setToRemove] = useState(null); // the picture asked about
  // The grown-ups question before a picture leaves the app (Apple's rule for kids' apps); Settings opens without it
  // (owner: not needed there).
  const [gate, setGate] = useState(null);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [savedAt, setSavedAt] = useState(null);
  // Lumi on the sheet: an idea ({ kind: 'idea', index }) or a lesson ({ kind: 'lesson', id, step }), for one drawing,
  // with how many marks it had when she last spoke (so she can tell something was drawn since).
  const [lumi, setLumi] = useState(null);
  const [cheerAt, setCheerAt] = useState(null);
  const [hasStarted, setHasStarted] = useState(false);
  const taps = useRef(0);
  const svgRef = useRef(null);
  const canvasRef = useRef(null);
  const paintRef = useRef(null);
  const actions = useRef({}); // per page, the order of fills and painted lines this visit, so Undo takes back the last
  const redos = useRef({}); // per drawing, the marks Undo took away (until a new mark is made)
  const [, setRedoCount] = useState(0);
  const bookRef = useRef(book);
  bookRef.current = book;
  const isReduced = useMemo(reducedMotion, []);

  const allPages = useMemo(() => [...PICTURE_PAGES.filter((p) => p.svg), ...PAGES, ...(bigPages ?? [])], [bigPages, hasPictureBooks]); // eslint-disable-line react-hooks/exhaustive-deps
  const pagesOf = (bookId) => (bookId === 'big' ? (bigPages ?? []) : bookId === 'little' ? PAGES : picturesOf(bookId));
  const page = view.name === 'page' ? allPages.find((p) => p.id === view.pageId) : null;
  const sketch = view.name === 'sketch' ? sketches.find((s) => s.id === view.id) : null;
  const mode = sketch?.mode === 'create' ? 'create' : 'draw';
  const doneIds = useMemo(() => new Set(allPages.filter((p) => isPageDone(book, p)).map((p) => p.id)), [book, allPages]);
  const palItems = useMemo(() => {
    const ids = new Set([...coloredPageIds(book), ...Object.keys(paints).filter((id) => paints[id].strokes.length)]);
    return [...ids]
      .map((id) => {
        const p = allPages.find((x) => x.id === id);
        const at = Math.max(book.touched[id] ?? 0, paints[id]?.updated ?? 0);
        return p && { id: `page-${id}`, page: p, colors: book.colors[id], paint: paints[id]?.strokes, isDone: doneIds.has(id), at };
      })
      .filter(Boolean)
      .sort((a, b) => b.at - a.at);
  }, [book, paints, doneIds, allPages]);
  const [isLoaded, setIsLoaded] = useState(false);
  const [toName, setToName] = useState(null);
  const nameSketch = (id, name) =>
    setSketches((all) =>
      all.map((s) => {
        if (s.id !== id) return s;
        const next = { ...s, name: name || undefined };
        saveSketch(next);
        return next;
      }),
    );
  const drawingItems = useMemo(
    () =>
      sketches
        .filter((s) => !isBlank(s))
        .map((s) => ({ id: s.id, sketch: s, at: s.created ?? s.updated }))
        .sort((a, b) => b.at - a.at),
    [sketches],
  );

  useEffect(() => {
    loadSketches().then((saved) => {
      setIsLoaded(true);
      const kept = {};
      for (const record of saved) if (record.id.startsWith('paint-')) kept[record.id.slice(6)] = record;
      setPaints((now) => ({ ...kept, ...now }));
      setSketches((now) => (now.length ? now : saved.filter((record) => !record.id.startsWith('paint-'))));
    });
    // The big book's pages are bigger, so they load on their own once home is up.
    import('./bigPages.js').then((module) => setBigPages(module.BIG_PAGES));
    loadPictureBooks().then(() => setHasPictureBooks(true));
  }, []);
  useEffect(() => store.set('coloring.book', book), [book]);
  useEffect(() => {
    for (const id of BOOK_IDS) store.set(id === 'little' ? 'coloring.page' : `coloring.page.${id}`, indexes[id]);
  }, [indexes]);
  useEffect(() => store.set('coloring.crayon', crayonId), [crayonId]);
  useEffect(() => store.set('coloring.drawColor', drawColor), [drawColor]);
  useEffect(() => store.set('coloring.roomWall', wall), [wall]);
  useEffect(() => {
    store.set('coloring.calm', isCalm);
    document.documentElement.dataset.calm = isCalm ? 'on' : 'off';
  }, [isCalm]);
  useEffect(() => {
    store.set('coloring.moreTools', !isLittle);
    document.documentElement.dataset.little = isLittle ? 'on' : 'off';
  }, [isLittle]);
  useEffect(() => {
    sfx.setOn(isSoundOn);
    store.set('coloring.sound', isSoundOn);
  }, [isSoundOn]);
  useEffect(() => {
    store.set('coloring.music', isMusicOn);
    if (isMusicOn && isSoundOn && hasStarted) music.start();
    else music.stop();
    return () => music.stop();
  }, [isMusicOn, isSoundOn, hasStarted]);

  const start = () => {
    sfx.unlock();
    setHasStarted(true);
  };

  // --- Moving between home, the shelf, the books, the gallery and the sheets ------------------------------
  const go = (next) => {
    sfx.turn();
    setIsRemoving(false);
    setView(next);
  };
  const openPlace = (place) => {
    start();
    if (place === 'draw') return openSketch(null, 'draw', 'home');
    if (place === 'create') return openSketch(null, 'create', 'home');
    if (place === 'color') return go({ name: 'shelf' });
    setPinnedId(null);
    return go({ name: 'gallery' });
  };
  const openBook = (bookId) => {
    if (bookId === 'big' ? !bigPages : bookId !== 'little' && !hasPictureBooks) return;
    start();
    sfx.openCover();
    setIsCoverOpen(isReduced);
    setRequest(null); // a page turn asked for in the other book must not carry over
    setView({ name: 'book', bookId });
    if (!isReduced) setTimeout(() => setIsCoverOpen(true), COVER_MS);
  };
  const openPage = (pageId, from) => {
    start();
    sfx.turn();
    const p = allPages.find((x) => x.id === pageId);
    if (from === 'book') setIndexes((all) => ({ ...all, [p.book]: pagesOf(p.book).indexOf(p) + 1 }));
    setCelebrate(null);
    setView({ name: 'page', pageId, from });
  };
  const openSketch = (existing, sheetMode = 'draw', from = 'gallery') => {
    start();
    sfx.turn();
    const s = existing ?? { ...newSketch(), mode: sheetMode, ...(sheetMode === 'create' ? { scene: 'meadow' } : {}) };
    if (!existing) setSketches((all) => [...all, s]);
    const isCreate = s.mode === 'create';
    // A new Create sheet opens on its backgrounds, so the first thing to choose is the world to draw in.
    setDrawTool((t) => (isCreate ? { ...t, tab: existing ? 'brushes' : 'scenes', kind: existing ? 'draw' : t.kind } : { ...t, tab: 'brushes', kind: t.kind === 'bucket' ? 'bucket' : 'draw', mirror: false }));
    setView({ name: 'sketch', id: s.id, from, replay: Boolean(existing) });
  };
  /** Leaves a sheet: a blank one is thrown away, one with marks is pinned on its wall as the child gets there. */
  const leaveSketch = (to) => {
    if (isBlank(sketch)) {
      setSketches((all) => all.filter((s) => s.id !== sketch.id));
      deleteSketch(sketch.id);
    } else setPinnedId(sketch.id);
    delete redos.current[sketch.id];
    if (to === 'gallery') setWall('drawings');
    go(to === 'gallery' ? { name: 'gallery' } : { name: 'home' });
  };
  const goBack = () => {
    if (view.name === 'shelf' || view.name === 'gallery') return go({ name: 'home' });
    if (view.name === 'book') return go({ name: 'shelf' });
    if (view.name === 'sketch') return leaveSketch(view.from === 'gallery' ? 'gallery' : 'home');
    if (view.from === 'book') {
      setIsCoverOpen(true);
      return go({ name: 'book', bookId: page.book });
    }
    setPinnedId(`page-${view.pageId}`);
    setWall('pals');
    return go({ name: 'gallery' });
  };
  const openWallItem = (item) => (item.page ? openPage(item.page.id, 'gallery') : openSketch(item.sketch));
  /** Save: a little celebration, then the drawing goes up on the wall in My Gallery. */
  const keep = () => {
    if (savedAt) return;
    sfx.finished();
    setSavedAt(performance.now());
    setTimeout(
      () => {
        setSavedAt(null);
        leaveSketch('gallery');
      },
      isReduced ? 300 : SAVED_MS,
    );
  };

  const turnTo = useCallback((to) => setRequest({ to, id: performance.now() }), []);
  const onTurned = useCallback((to) => setIndexes((all) => ({ ...all, [view.bookId]: to })), [view.bookId]);

  const remember = (pageId, kind) => {
    actions.current[pageId] = [...(actions.current[pageId] ?? []), kind];
  };

  // --- Coloring a Pal: filling parts ---------------------------------------------------------------------
  const paint = async (part, x, y) => {
    const svg = svgRef.current;
    if (!page || !svg) return;
    if (part == null) return sfx.tap();
    const color = colorFor(crayonId, taps.current++);
    const wasDone = isPageDone(bookRef.current, page);
    sfx.paint(
      CRAYONS.findIndex((c) => c.id === crayonId),
      PAINT_SECONDS,
    );
    if (color === GLITTER) sfx.twinkle();
    navigator.vibrate?.(8);
    remember(page.id, 'fill');
    const sheet = svg.closest('.sheet-paper');
    splashAt(sheet, x, y, color);
    await spreadColor(svg, part, color, x, y, isReduced ? 0 : PAINT_SECONDS);
    sparkleOver(sheet, svg, part);
    const next = paintPart(bookRef.current, page.id, part, color);
    bookRef.current = next;
    setBook(next);
    if (!wasDone && isPageDone(next, page)) {
      sfx.finished();
      setTimeout(() => sfx.alive(), 250);
      setTimeout(() => sfx.sticker(), 2500);
      setCelebrate({ pageId: page.id, id: performance.now() });
    }
    return undefined;
  };

  // --- Crayon by hand: on big-book pages, and on the Draw and Create sheets -----------------------------------
  const setPagePaint = (pageId, change) => {
    setPaints((all) => {
      const record = { id: `paint-${pageId}`, strokes: change(all[pageId]?.strokes ?? []), updated: Date.now() };
      saveSketch(record);
      return { ...all, [pageId]: record };
    });
  };
  const updateSketch = (change) => {
    setSketches((all) =>
      all.map((s) => {
        if (s.id !== sketch.id) return s;
        const next = change(s);
        saveSketch(next);
        return next;
      }),
    );
  };
  const pickPageColor = () => {
    const color = colorFor(crayonId, taps.current++);
    if (color === GLITTER) sfx.twinkle();
    return color;
  };
  const pickDrawColor = () => {
    if (drawTool.brush === 'glitter') sfx.twinkle();
    return drawColor;
  };
  const addMark = (mark) => {
    redos.current[sketch.id] = [];
    setRedoCount(0);
    updateSketch((s) => addStroke(s, mark));
  };
  const marksNow = () => sketch?.strokes.length ?? 0;
  const lumiHere = lumi && sketch && lumi.sketchId === sketch.id ? lumi : null;
  const lesson = lumiHere?.kind === 'lesson' ? lessonOf(lumiHere.id) : null;
  const showIdea = () => {
    const index = nextIdea(lumiHere?.kind === 'idea' ? lumiHere.index : null);
    sfx.peel();
    say(IDEAS[index].say);
    setLumi({ kind: 'idea', index, sketchId: sketch.id, marks: marksNow() });
  };
  const startLesson = (id) => {
    if (lesson?.id === id) return say(lesson.steps[lumiHere.step].say);
    sfx.turn();
    say(lessonOf(id).steps[0].say);
    setLumi({ kind: 'lesson', id, step: 0, sketchId: sketch.id, marks: marksNow() });
  };
  const nextStep = () => {
    const step = lumiHere.step + 1;
    if (step < lesson.steps.length) {
      sfx.step(step);
      say(lesson.steps[step].say);
      setLumi({ ...lumiHere, step, marks: marksNow() });
      return;
    }
    // The last step: a little celebration, and the guide goes so the drawing is all theirs.
    sfx.finished();
    say(`You drew ${lesson.id === 'lumi' ? 'me' : `a ${lesson.name.toLowerCase()}`}!`);
    setCheerAt(performance.now());
    setTimeout(() => setCheerAt(null), 3000);
    setLumi(null);
  };
  const chooseDrawTool = (next) => {
    sfx.pick(next.kind === 'draw' ? next.size * 3 + 2 : 9);
    setDrawTool(next);
  };
  const choosePageTool = (next) => {
    sfx.pick(next.kind === 'draw' ? next.size * 3 : 9);
    setPageTool(next);
  };
  const chooseDrawColor = (color) => {
    start();
    sfx.pick(Math.abs([...color].reduce((sum, ch) => sum + ch.charCodeAt(0), 0)) % 8);
    setDrawColor(color);
    if (drawTool.kind === 'draw' && (drawTool.brush === 'eraser' || drawTool.brush === 'rainbow')) setDrawTool((t) => ({ ...t, brush: 'crayon' }));
  };

  // --- The tray and the top bar --------------------------------------------------------------------------
  const pick = (id) => {
    start();
    sfx.pick(CRAYONS.findIndex((c) => c.id === id));
    setCrayonId(id);
  };
  const pagePaint = page ? (paints[page.id]?.strokes ?? []) : [];
  const canTakeBack = page ? canUndo(book, page.id) || pagePaint.length > 0 : Boolean(sketch?.strokes.length);
  const canRedo = Boolean(sketch && redos.current[sketch.id]?.length);
  const undo = () => {
    if (page) {
      const last = actions.current[page.id]?.pop() ?? (pagePaint.length ? 'paint' : 'fill');
      if (last === 'paint' && pagePaint.length) setPagePaint(page.id, (strokes) => strokes.slice(0, -1));
      else {
        const { book: next, part } = undoOnPage(book, page.id);
        if (part == null) return;
        setBook(next);
      }
    } else if (sketch?.strokes.length) {
      redos.current[sketch.id] = [...(redos.current[sketch.id] ?? []), sketch.strokes.at(-1)];
      setRedoCount(redos.current[sketch.id].length);
      updateSketch(undoStroke);
    } else return;
    sfx.undo();
  };
  const redo = () => {
    const mark = redos.current[sketch.id]?.pop();
    if (!mark) return;
    setRedoCount(redos.current[sketch.id].length);
    updateSketch((s) => redoStroke(s, mark));
    sfx.pick(5);
  };
  /** Takes a picture off its wall: a drawing is thrown away, a colored page becomes clean again. */
  const removePicture = () => {
    const item = toRemove;
    setToRemove(null);
    sfx.clean();
    if (item.sketch) {
      setSketches((all) => all.filter((s) => s.id !== item.sketch.id));
      deleteSketch(item.sketch.id);
    } else {
      setBook((now) => cleanPage(now, item.page.id));
      if (paints[item.page.id]) setPagePaint(item.page.id, () => []);
    }
  };
  const clean = () => {
    sfx.clean();
    if (page) {
      setBook(cleanPage(book, page.id));
      if (pagePaint.length) setPagePaint(page.id, () => []);
      actions.current[page.id] = [];
    } else if (sketch) {
      redos.current[sketch.id] = [];
      setRedoCount(0);
      updateSketch(clearSketch);
    }
    setCelebrate(null);
    setIsCleaning(false);
  };
  const hasMarks = page ? Boolean(Object.keys(book.colors[page.id] ?? {}).length || pagePaint.length) : Boolean(sketch?.strokes.length);
  const share = () => (page ? savePicture(svgRef.current, page.name, pagePaint) : savePicture(canvasRef.current, '', null, sketch?.scene));
  const passGate = () => {
    setGate(null);
    share();
  };
  const changeSetting = (key, on) => {
    sfx.pick(on ? 6 : 2);
    if (key === 'sound') setIsSoundOn(on);
    else if (key === 'music') setIsMusicOn(on);
    else if (key === 'calm') setIsCalm(on);
    else if (key === 'moreTools') setIsLittle(!on);
    else {
      const next = on ? 'night' : 'day';
      saveTheme(next);
      setTheme(next);
    }
  };

  // Keyboard: arrows turn the book's pages; Enter or Space on a part of the sheet colors it.
  useEffect(() => {
    const onKey = (event) => {
      if (isCleaning) return;
      const index = indexes[view.bookId];
      if (view.name === 'book' && event.key === 'ArrowRight') turnTo(index + 1);
      else if (view.name === 'book' && event.key === 'ArrowLeft') turnTo(index - 1);
      else if (page && (event.key === 'Enter' || event.key === ' ') && event.target.dataset?.r != null) {
        event.preventDefault();
        const box = event.target.getBoundingClientRect();
        paint(Number(event.target.dataset.r), box.left + box.width / 2, box.top + box.height / 2);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  const renderFace = (i, isTop) => {
    const pages = pagesOf(view.bookId);
    const isOpen = isTop && isCoverOpen;
    if (i === 0)
      return (
        <Contents title={BOOKS[view.bookId].contents} pages={pages} book={book} doneIds={doneIds} isOpen={isOpen} isReduced={isReduced} onOpenPage={(n) => openPage(pages[n - 1].id, 'book')} onNext={() => turnTo(1)} />
      );
    const p = pages[i - 1];
    return (
      <PageFace
        page={p}
        number={i}
        colors={book.colors[p.id]}
        isDone={doneIds.has(p.id)}
        isOpen={isOpen}
        onColor={() => openPage(p.id, 'book')}
        onNext={i < pages.length ? () => turnTo(i + 1) : null}
        onBack={() => turnTo(i - 1)}
      />
    );
  };

  const canPaint = Boolean(page && BOOKS[page.book].canPaint);
  const backTo = {
    shelf: 'home',
    gallery: 'home',
    book: 'shelf',
    sketch: view.from === 'gallery' ? 'drawings' : 'home',
    page: view.from === 'book' ? 'book' : 'pals',
  }[view.name];
  const wallItems = wall === 'drawings' ? drawingItems : palItems;
  const recentItems = [...drawingItems.slice(0, 3), ...palItems.slice(0, 3)].sort((a, b) => b.at - a.at).slice(0, 3);
  // With little hands, the tool in hand is always one of theirs (a brush or tab from more tools falls back to the crayon).
  const studioTool = isLittle ? littleTool(drawTool) : drawTool;
  return (
    <div className={`desk at-${view.name} ${sketch ? `studio-${mode}` : ''}`}>
      {isSplash && <Splash onDone={hideSplash} />}
      <TurnPhone />
      <header className="bar">
        <div className="bar-side">
          {view.name === 'home' && (
            <span className="wordmark" aria-hidden="true">
              Zuzu
            </span>
          )}
          {view.name !== 'home' && <BackButton to={backTo} isBeckoning={Boolean(page && celebrate)} onClick={goBack} />}</div>
        <div className="bar-side">
          {view.name === 'home' && (
            <button className="icon-btn" onClick={() => setIsSettingsOpen(true)} aria-label="Settings, for grown-ups" title="Settings">
              <Glyph d={ICONS.gear} />
            </button>
          )}
          {view.name === 'gallery' && wallItems.length > 0 && (
            <button
              className={`icon-btn ${isRemoving ? 'on' : ''}`}
              onClick={() => setIsRemoving((on) => !on)}
              aria-pressed={isRemoving}
              aria-label={isRemoving ? 'Done taking pictures off' : 'Take pictures off the wall'}
              title={isRemoving ? 'Done' : 'Remove pictures'}
            >
              <Glyph d={isRemoving ? ICONS.done : ICONS.remove} />
            </button>
          )}
          {page && hasMarks && (
            <>
              <button className="icon-btn" onClick={() => setGate('share')} aria-label="Save or share the picture" title="Save picture">
                <Glyph d={ICONS.share} />
              </button>
              <button className="icon-btn" onClick={() => setIsCleaning(true)} aria-label="Clean this page" title="Clean page">
                <Glyph d={ICONS.clean} />
              </button>
            </>
          )}
          {sketch && (
            <>
              <button className="icon-btn" onClick={undo} disabled={!canTakeBack} aria-label="Undo" title="Undo">
                <Glyph d={ICONS.undo} />
              </button>
              {/* Little hands get Undo and Keep only: nothing up here can wipe a drawing by a stray tap. */}
              {!isLittle && (
                <>
                  <button className="icon-btn" onClick={redo} disabled={!canRedo} aria-label="Redo" title="Redo">
                    <Glyph d={ICONS.redo} />
                  </button>
                  <button className="icon-btn" onClick={() => setIsCleaning(true)} disabled={!hasMarks} aria-label="Clear the sheet" title="Clear">
                    <Glyph d={ICONS.remove} />
                  </button>
                </>
              )}
              {hasMarks && !isLittle && (
                <button className="icon-btn" onClick={() => setGate('share')} aria-label="Share the picture (grown-ups)" title="Share">
                  <Glyph d={ICONS.share} />
                </button>
              )}
              <button className="icon-btn keep" onClick={keep} disabled={!hasMarks} aria-label="Keep it in My Gallery" title="Save">
                <Glyph d={ICONS.keep} />
              </button>
            </>
          )}
        </div>
      </header>
      <main className="stage">
        {view.name === 'home' && <Home recent={recentItems} onOpen={openPlace} />}
        {view.name === 'shelf' && <Shelf isReady={(id) => (id === 'big' ? Boolean(bigPages) : id === 'little' || picturesOf(id).every((p) => p.svg))} onOpenBook={openBook} />}
        {view.name === 'gallery' && (
          <Gallery
            kind={wall}
            counts={{ drawings: drawingItems.length, pals: palItems.length }}
            items={wallItems}
            pinnedId={pinnedId}
            onWall={(kind) => {
              setIsRemoving(false);
              setWall(kind);
            }}
            onOpenItem={openWallItem}
            isRemoving={isRemoving}
            onRemove={setToRemove}
            onName={setToName}
            isLoading={!isLoaded && wall === 'drawings'}
            onStart={wall === 'drawings' ? () => openSketch(null, 'draw', 'gallery') : () => go({ name: 'shelf' })}
          />
        )}
        {view.name === 'book' && (
          <div className={`book-frame ${view.bookId}`}>
            <Book
              key={view.bookId}
              index={indexes[view.bookId]}
              count={pagesOf(view.bookId).length + 1}
              request={request}
              isReduced={isReduced}
              onTurned={onTurned}
              onTap={() => {}}
              renderFace={renderFace}
            />
            {!isCoverOpen && <Cover bookId={view.bookId} />}
            <Spiral />
            {isCoverOpen && <Bookmark isOut={indexes[view.bookId] > 0} onClick={() => turnTo(0)} />}
          </div>
        )}
        {page && (
          <div className={`sheet-frame ${page.wide ? 'wide' : ''}`} key={page.id}>
            <Sheet
              page={page}
              colors={book.colors[page.id]}
              isDone={doneIds.has(page.id)}
              celebrate={celebrate?.pageId === page.id ? celebrate.id : null}
              svgRef={svgRef}
              onPaint={paint}
              tool={canPaint ? pageTool : null}
              paint={pagePaint}
              pickColor={pickPageColor}
              paintRef={canPaint ? paintRef : null}
              onPaintLine={(line) => {
                remember(page.id, 'paint');
                setPagePaint(page.id, (strokes) => [...strokes, line]);
              }}
            />
          </div>
        )}
        {sketch && (
          <div className={`sheet-frame ${sketch.wide ? 'wide' : ''} ${savedAt ? 'kept' : ''}`} key={sketch.id}>
            <Sketch
              sketch={sketch}
              tool={studioTool}
              pickColor={pickDrawColor}
              canvasRef={canvasRef}
              isReplaying={Boolean(view.replay)}
              onReplayed={() => setView((v) => ({ ...v, replay: false }))}
              onStroke={addMark}
              onMoveStamp={(index, x, y) => updateSketch((s) => moveStamp(s, index, x, y))}
            />
            {lesson && (
              <LessonGuide
                lesson={lesson}
                step={lumiHere.step}
                hasDrawn={marksNow() > lumiHere.marks}
                isWide={Boolean(sketch.wide)}
                onNext={nextStep}
                onSay={() => say(lesson.steps[lumiHere.step].say)}
                onStop={() => {
                  sfx.tap();
                  setLumi(null);
                }}
              />
            )}
            {lumiHere?.kind === 'idea' && (
              <IdeaBubble idea={IDEAS[lumiHere.index]} isSmall={marksNow() > lumiHere.marks} onAnother={showIdea} onClose={() => setLumi(null)} />
            )}
            {(savedAt || cheerAt) && <Confetti key={savedAt ?? cheerAt} />}
          </div>
        )}
      </main>
      {page && (
        <footer className={`tray ${canPaint ? 'with-tools' : ''}`}>
          {canPaint && <ToolRack tool={pageTool} others={['fill']} onTool={choosePageTool} />}
          <CrayonBox crayonId={crayonId} onPick={pick} />
          <button className="undo" onClick={undo} disabled={!canTakeBack} aria-label="Take back the last color">
            <Glyph d={ICONS.undo} />
          </button>
        </footer>
      )}
      {sketch && (
        <DrawTray
          mode={mode}
          tool={studioTool}
          color={drawColor}
          isLittle={isLittle}
          scene={sketch.scene}
          lessonId={lesson?.id ?? null}
          onIdea={showIdea}
          onLesson={startLesson}
          onTool={chooseDrawTool}
          onColor={chooseDrawColor}
          onScene={(scene) => {
            sfx.turn();
            updateSketch((s) => ({ ...s, scene, updated: Date.now() }));
          }}
        />
      )}
      {toName && (
        <NameDialog
          name={toName.sketch.name}
          onCancel={() => setToName(null)}
          onSave={(name) => {
            nameSketch(toName.id, name);
            setToName(null);
          }}
        >
          <SketchThumb sketch={toName.sketch} />
        </NameDialog>
      )}
      {toRemove && (
        <Dialog
          title="Take it off the wall?"
          picture={
            <span className="framed small">
              <span className="frame-paper">
                {toRemove.page ? <PageThumb page={toRemove.page} colors={toRemove.colors} paint={toRemove.paint} /> : <SketchThumb sketch={toRemove.sketch} />}
              </span>
            </span>
          }
          yesLabel="Yes, take it off"
          onYes={removePicture}
          onNo={() => setToRemove(null)}
        />
      )}
      {gate && <ParentGate onPass={passGate} onCancel={() => setGate(null)} />}
      {isSettingsOpen && (
        <Settings
          settings={{ sound: isSoundOn, music: isMusicOn, night: theme === 'night', calm: isCalm, moreTools: !isLittle }}
          onChange={changeSetting}
          onClose={() => setIsSettingsOpen(false)}
        />
      )}
      {isCleaning && (
        <Dialog
          title={page ? 'Clean this page?' : 'Clear the sheet?'}
          picture={<div className="blank-page" />}
          yesLabel={page ? 'Yes, clean it' : 'Yes, clear it'}
          onYes={clean}
          onNo={() => setIsCleaning(false)}
        />
      )}
    </div>
  );
}
