import { useEffect, useMemo, useRef, useState, type ReactNode, type RefObject } from 'react';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import '../styles/exhibition-detail.css';
import { formatExhibitionDates, splitExhibitionDates } from '../cms/exhibitionDates';

// Choose row breaks that keep justified rows close to the target thumbnail height.
function previewWidths(ratios: number[], width: number, target: number, gap: number) {
  if (!width) return [];
  const cost = Array<number>(ratios.length + 1).fill(Infinity);
  const next = Array<number>(ratios.length);
  cost[ratios.length] = 0;
  for (let start = ratios.length - 1; start >= 0; start--) {
    let sum = 0;
    for (let end = start; end < ratios.length; end++) {
      sum += ratios[end];
      const height = (width - (end - start) * gap) / sum;
      if (end > start && height < target / 2) break;
      const score = (height - target) ** 2 + cost[end + 1];
      if (score < cost[start]) {
        cost[start] = score;
        next[start] = end + 1;
      }
    }
  }
  const widths: number[] = [];
  for (let start = 0; start < ratios.length; start = next[start]) {
    const row = ratios.slice(start, next[start]);
    const height = (width - (row.length - 1) * gap) / row.reduce((a, b) => a + b, 0);
    for (const ratio of row) widths.push(Math.floor(height * ratio));
  }
  return widths;
}

function ExhibitionLightbox({ dialog, label, src, alt, step, position }: {
  dialog: RefObject<HTMLDialogElement>;
  label: string;
  src: string;
  alt: string;
  step?: (direction: number) => void;
  position?: string;
}) {
  useEffect(() => {
    const element = dialog.current;
    return () => element?.close();
  }, [dialog]);
  return (
    <dialog ref={dialog} className="exhibition-lightbox" aria-label={label}
      onClick={event => { if (event.target === event.currentTarget) dialog.current?.close(); }}
      onKeyDown={event => {
        if (step && (event.key === 'ArrowLeft' || event.key === 'ArrowRight')) {
          event.preventDefault();
          step(event.key === 'ArrowLeft' ? -1 : 1);
        }
      }}>
      <button type="button" className="exhibition-close" aria-label="Close photo" onClick={() => dialog.current?.close()}><X /></button>
      <div className="exhibition-photo">
        <img src={src} alt={alt} />
        {step && <>
          <button type="button" className="exhibition-prev" aria-label="Previous photo" onClick={() => step(-1)}><ChevronLeft /></button>
          <button type="button" className="exhibition-next" aria-label="Next photo" onClick={() => step(1)}><ChevronRight /></button>
        </>}
      </div>
      {position && <span className="exhibition-position type-number" aria-live="polite">{position}</span>}
    </dialog>
  );
}

function ExhibitionGallery({ gallery, photoLabel, photoCredit }: {
  gallery: string[];
  photoLabel: string;
  photoCredit?: string;
}) {
  const grid = useRef<HTMLDivElement>(null);
  const [layout, setLayout] = useState({ width: 0, target: 176, gap: 12 });
  const [ratios, setRatios] = useState(() => gallery.map(() => 1));
  const widths = useMemo(() => previewWidths(ratios, layout.width, layout.target, layout.gap), [ratios, layout]);
  const singleRowWidth = ratios.reduce((sum, ratio) => sum + ratio * layout.target, 0) + (gallery.length - 1) * layout.gap;
  useEffect(() => {
    const element = grid.current!;
    const observer = new ResizeObserver(([entry]) => {
      const style = getComputedStyle(element);
      const width = entry.contentRect.width;
      const target = parseFloat(style.getPropertyValue('--row-height'));
      const gap = parseFloat(style.columnGap);
      setLayout(old => old.width === width && old.target === target && old.gap === gap ? old : { width, target, gap });
    });
    observer.observe(element);
    return () => observer.disconnect();
  }, []);
  const [active, setActive] = useState(0);
  const dialog = useRef<HTMLDialogElement>(null);
  const step = (direction: number) => setActive(index => (index + direction + gallery.length) % gallery.length);

  return (
    <section className="exhibition-gallery" aria-label="Exhibition photographs">
      {photoCredit && <p className="type-caption">{photoCredit}</p>}
      <div className="exhibition-gallery-grid" ref={grid}>
        {gallery.map((src, index) => (
          <button type="button" key={index} className="exhibition-tile"
            style={gallery.length > 1 ? {
              flexBasis: widths[index],
              flexGrow: ratios[index],
              maxWidth: singleRowWidth < layout.width ? ratios[index] * layout.target : undefined,
            } : undefined}
            aria-label={'Open ' + photoLabel.toLowerCase() + ' ' + (index + 1)} aria-haspopup="dialog"
            onClick={event => {
              event.currentTarget.focus({ preventScroll: true });
              setActive(index);
              dialog.current?.showModal();
            }}>
            <img src={src} loading="lazy" decoding="async" alt="" onLoad={event => {
              const image = event.currentTarget;
              const ratio = image.naturalWidth / image.naturalHeight;
              setRatios(previous => previous.map((value, i) => i === index ? ratio : value));
            }} />
          </button>
        ))}
      </div>
      <ExhibitionLightbox dialog={dialog} label="Photo viewer" src={gallery[active]} alt={photoLabel + ' ' + (active + 1)}
        step={gallery.length > 1 ? step : undefined} position={`${active + 1} / ${gallery.length}`} />
    </section>
  );
}

interface ExhibitionDetailProps {
  title: string;
  dates: string;
  location: string;
  curator?: string;
  cover: string;
  coverAlt?: string;
  back?: string;
  gallery: string[];
  photoLabel?: string;
  photoCredit?: string;
  children: ReactNode;
}

export function ExhibitionDetail({
  title, dates, location, curator, cover, coverAlt, gallery,
  photoLabel = 'Exhibition photograph', photoCredit, children, back = '← BACK TO EXHIBITIONS',
}: ExhibitionDetailProps) {
  const coverDialog = useRef<HTMLDialogElement>(null);
  const { start, end } = splitExhibitionDates(dates);
  const posterAlt = coverAlt || title + ' exhibition poster';
  return (
    <article className="site-frame">
      <a href="/exhibitions" className="inline-block mb-12 type-menu-small hover:opacity-50 transition-opacity text-black">
        {back}
      </a>
      <header>
        <h2 className="mb-2 type-page">{title}</h2>
        {(dates || location) && (
          <p className="type-metadata">{[formatExhibitionDates(start, end), location].filter(Boolean).join(' | ')}</p>
        )}
        {curator && <p className="mt-6 type-caption">Curated by {curator}</p>}
      </header>
      <div className="exhibition-intro">
        {cover && (
          <button type="button" className="exhibition-cover" aria-haspopup="dialog"
            aria-label={'Enlarge exhibition poster: ' + title}
            onClick={event => {
              event.currentTarget.focus({ preventScroll: true });
              coverDialog.current?.showModal();
            }}>
            <img src={cover} alt={posterAlt} />
          </button>
        )}
        <div>{children}</div>
      </div>
      {cover && <ExhibitionLightbox dialog={coverDialog} label={title + ' exhibition poster'} src={cover} alt={posterAlt} />}
      {gallery.length > 0 && <ExhibitionGallery key={gallery.join('|')} gallery={gallery} photoLabel={photoLabel} photoCredit={photoCredit} />}
    </article>
  );
}
