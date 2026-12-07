import { useEffect, useRef, useState, type ComponentProps } from 'react';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import { ScreenGallery } from './ProjectGallery';
import type { Gallery } from './Gallery';
import '../styles/portfolio.css';
import '../styles/works-gallery.css';

export function WorksGallery({ artworks }: ComponentProps<typeof Gallery>) {
  const dialog = useRef<HTMLDialogElement>(null);
  const catalog = useRef<HTMLElement>(null);
  const [workIndex, setWorkIndex] = useState(0);
  const [open, setOpen] = useState(false);
  const work = artworks[workIndex];
  const views = work.images ?? [work.imageUrl!];

  function selectWork(index: number) {
    setWorkIndex((index + artworks.length) % artworks.length);
  }

  useEffect(() => {
    if (location.hash === '#works') catalog.current?.scrollIntoView();
  }, []);

  return <>
    <section ref={catalog} id="works" className="work-catalog" aria-label="Artworks">
      {artworks.map((art, i) => <button key={art.id} type="button" aria-haspopup="dialog"
        onClick={event => {
          event.currentTarget.focus({ preventScroll: true });
          selectWork(i);
          setOpen(true);
          dialog.current?.showModal();
        }}>
        <img src={art.images?.[0] ?? art.imageUrl} alt="" loading="lazy" />
        <span className="type-artwork">{art.title}</span>
        <span className="type-metadata">{art.description}</span>
        {art.images && art.images.length > 1 && <span className="type-caption">{art.images.length} views</span>}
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
        <button type="button" className="logo-close" aria-label="Close" onClick={() => dialog.current?.close()}><X /></button>
        <div className="work-copy" aria-live="polite">
          <h3 id="work-title" className="type-artwork">{work.title}</h3>
          <p className="type-metadata">{work.description}</p>
        </div>
        <div className="work-media">
          {open && <ScreenGallery key={work.id} title={work.title} showThumbnails
            images={views.map((src, i) => ({ src, alt: work.title + ' View ' + (i + 1) }))} />}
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
