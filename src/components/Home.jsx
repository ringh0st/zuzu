import Lumi from './Lumi.jsx';
import PageThumb from './PageThumb.jsx';
import SketchThumb from './SketchThumb.jsx';
import { stickerUrl } from '../stamps.js';

export const PLACES = [
  { id: 'draw', name: 'Draw', label: 'Draw on a blank sheet' },
  { id: 'color', name: 'Color', label: 'Color the Pals' },
  { id: 'create', name: 'Create', label: 'Create with stickers and backgrounds' },
  { id: 'gallery', name: 'My Gallery', label: 'My Gallery: everything I made' },
];

/**
 * Where Zuzu opens: four places in order of how often they're used. Draw leads, as one big yellow field with Lumi
 * drawing a loop; Color and Create share the row under it, each in its own color with a Pal; My Gallery runs along
 * the bottom on white and shows the child's own latest pictures, so their work is on the first screen too.
 * One word each, and the pictures say it for those who don't read.
 */
export default function Home({ recent = [], onOpen }) {
  return (
    <nav className="home" aria-label="Zuzu">
      {PLACES.map((place) => (
        <button key={place.id} className={`home-card to-${place.id}`} onClick={() => onOpen(place.id)} aria-label={place.label}>
          <span className="home-card-name" aria-hidden="true">
            {place.name}
          </span>
          {place.id === 'gallery' ? <Recent items={recent} /> : <PlaceArt id={place.id} />}
        </button>
      ))}
    </nav>
  );
}

function PlaceArt({ id }) {
  if (id === 'draw')
    return (
      <span className="home-art draw-art" aria-hidden="true">
        <svg viewBox="0 0 300 200" className="draw-loop">
          <path d="M18 160c40-10 52-70 96-70 40 0 22 58-6 52-30-6-8-74 46-86 40-9 66 12 86 30" />
        </svg>
        <Lumi />
      </span>
    );
  if (id === 'color')
    return (
      <span className="home-art color-art" aria-hidden="true">
        <img src={stickerUrl('waffles')} alt="" />
      </span>
    );
  return (
    <span className="home-art create-art" aria-hidden="true">
      <img className="create-pal" src={stickerUrl('mochi')} alt="" />
      <img className="create-sparkle" src={stickerUrl('sparkle')} alt="" />
      <img className="create-bow" src={stickerUrl('balloon')} alt="" />
    </span>
  );
}

/** The latest three pictures (drawings and colored Pals), or empty frames waiting for the first ones. */
function Recent({ items }) {
  return (
    <span className="home-recent" aria-hidden="true">
      {[0, 1, 2].map((i) => {
        const item = items[i];
        return (
          <span key={item?.id ?? i} className={`recent-frame ${item ? '' : 'empty'}`}>
            {item?.page && <PageThumb page={item.page} colors={item.colors} paint={item.paint} />}
            {item?.sketch && <SketchThumb sketch={item.sketch} />}
          </span>
        );
      })}
    </span>
  );
}
