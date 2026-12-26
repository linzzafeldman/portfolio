import { useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import { ScreenGallery } from './ProjectGallery';
import '../styles/portfolio.css';
import '../styles/works-gallery.css';

type Artwork = { id: string; title: string; description?: string }
  & ({ images: string[] } | { imageUrl: string });

function mediaOf(art: Artwork) {
  const sources = 'images' in art ? art.images : [art.imageUrl];
  return sources.map((src, i) => ({
    src, alt: art.title + ' View ' + (i + 1),
    video: /\.mp4(?:[?#]|$)/i.test(src),
  }));
}

export function WorksGallery({ artworks, galleryLabel }: { artworks: Artwork[]; galleryLabel?: string }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const catalog = useRef<HTMLElement>(null);
  const [workIndex, setWorkIndex] = useState(0);
  const [open, setOpen] = useState(false);
  const works = artworks.map(art => ({
    ...art, views: mediaOf(art), description: art.description?.replace(/<br\s*\/?\s*>/gi, '\n'),
  }));
  const work = works[workIndex];

  function selectWork(index: number) {
    setWorkIndex((index + artworks.length) % artworks.length);
  }

  useEffect(() => {
    if (location.hash === '#works') catalog.current?.scrollIntoView();
  }, []);

  return <>
    <section ref={catalog} id="works" className="work-catalog" aria-label="Artworks">
      {works.map((art, i) => <button key={art.id} type="button" aria-haspopup="dialog"
        onClick={event => {
          event.currentTarget.focus({ preventScroll: true });
          selectWork(i);
          setOpen(true);
          dialog.current?.showModal();
        }}>
        {art.views[0].video
          ? <video src={art.views[0].src} poster={art.views[1]?.src} muted loop playsInline preload="metadata"
              onMouseEnter={event => { void event.currentTarget.play().catch(() => {}); }}
              onMouseLeave={event => { event.currentTarget.pause(); event.currentTarget.currentTime = 0; }} />
          : <img src={art.views[0].src} alt="" loading="lazy" />}
        <span className="type-artwork">{art.title}</span>
        {art.description && <span className="type-metadata">{art.description}</span>}
        {art.views.length > 1 && <span className="type-caption">{art.views.length} views</span>}
      </button>)}
    </section>
    <dialog ref={dialog} className="work-viewer" aria-labelledby="work-title"
      onClose={() => setOpen(false)}
      onClick={e => { if (e.target === e.currentTarget) dialog.current?.close(); }}
      onKeyDown={e => {
        if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
          e.preventDefault();
          selectWork(workIndex + (e.key === 'ArrowLeft' ? -1 : 1));
        }
      }}>
      <div className="work-panel">
        <header className="work-header">
          <span className="type-label">{galleryLabel || 'Projects'}</span>
          <button type="button" className="logo-close" aria-label="Close" onClick={() => dialog.current?.close()}><X /></button>
        </header>
        <div className="work-copy" key={work.id}>
          <h3 id="work-title" className="type-artwork" aria-live="polite">{work.title}</h3>
          {work.description?.trim() && <p className="type-metadata">{work.description}</p>}
        </div>
        <div className="work-media">
          {open && <ScreenGallery key={work.id} title={work.title} showThumbnails images={work.views} />}
        </div>
        <nav className="branding-page-nav work-nav" aria-label="Artworks">
          <button className="branding-page-link" type="button" onClick={() => selectWork(workIndex - 1)}>
            <ChevronLeft aria-hidden="true" />
            <span>{artworks[(workIndex - 1 + artworks.length) % artworks.length].title}</span>
          </button>
          <span className="type-number" aria-live="polite">{workIndex + 1} / {artworks.length}</span>
          <button className="branding-page-link" type="button" onClick={() => selectWork(workIndex + 1)}>
            <span>{artworks[(workIndex + 1) % artworks.length].title}</span>
            <ChevronRight aria-hidden="true" />
          </button>
        </nav>
      </div>
    </dialog>
  </>;
}
