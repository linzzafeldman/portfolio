import { useEffect, useId, useLayoutEffect, useRef, useState, useSyncExternalStore } from 'react';
import { Play } from 'lucide-react';
import { cardCoverSource, type PortfolioProject } from '../portfolioProject';
import { CarouselControls, PortfolioDialog, usePortfolioCarousel } from './PortfolioCarousel';

// Keep cover selection aligned with the square card layout in portfolio.css.
const squareCardMedia = '(width <= 64em), (hover: none) and (pointer: coarse) and (width <= 85.5em)';
function subscribeToCardLayout(notify: () => void) {
  const media = window.matchMedia(squareCardMedia);
  media.addEventListener('change', notify);
  return () => media.removeEventListener('change', notify);
}
const usesSquareLayout = () => window.matchMedia(squareCardMedia).matches;

export function ScreenGallery({ images, title, showThumbnails = false }: {
  images: PortfolioProject['cover'];
  title: string;
  showThumbnails?: boolean;
}) {
  const viewport = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);
  const dragStart = useRef<number | null>(null);
  useLayoutEffect(() => {
    const strip = viewport.current;
    const image = strip?.children[active]?.querySelector<HTMLImageElement | HTMLVideoElement>('img, video');
    const gallery = strip?.parentElement;
    if (!image || !strip || !gallery || !showThumbnails) return;
    const update = () => {
      // Size the dialog from the available height, even when its current width limits the image.
      const [width, height] = image instanceof HTMLVideoElement
        ? [image.videoWidth, image.videoHeight]
        : [image.naturalWidth, image.naturalHeight];
      if (width && height) {
        const ideal = width * Math.min(1, strip.getBoundingClientRect().height / height);
        gallery.style.setProperty('--work-image-width', Math.ceil(ideal) + 'px');
      }
    };
    update();
    const ready = image instanceof HTMLVideoElement ? 'loadedmetadata' : 'load';
    image.addEventListener(ready, update);
    const observer = new ResizeObserver(update);
    observer.observe(strip);
    return () => {
      observer.disconnect();
      image.removeEventListener(ready, update);
    };
  }, [active, images.length, showThumbnails]);
  function step(direction: number) {
    const el = viewport.current;
    if (!el || images.length < 2) return;
    const next = (active + direction + images.length) % images.length;
    el.scrollTo({ left: next * el.clientWidth });
  }
  return (
    <div className="branding-images" role="region" aria-label={title + ' images'} aria-roledescription="carousel"
      onKeyDown={event => {
        if (images.length < 2 || (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight')) return;
        event.stopPropagation();
        event.preventDefault();
        step(event.key === 'ArrowLeft' ? -1 : 1);
      }}
    >
      <div className="branding-image-strip" ref={viewport}
        onPointerDown={event => {
          if (!event.isPrimary || event.button !== 0 || images.length < 2 || event.target instanceof HTMLVideoElement) return;
          dragStart.current = event.clientX;
          event.currentTarget.setPointerCapture(event.pointerId);
        }}
        onPointerCancel={() => { dragStart.current = null; }}
        onPointerUp={event => {
          if (!event.isPrimary || dragStart.current === null) return;
          const distance = event.clientX - dragStart.current;
          dragStart.current = null;
          if (Math.abs(distance) >= 40) step(distance < 0 ? 1 : -1);
        }}
        onScroll={event => {
          const el = event.currentTarget;
          if (el.clientWidth) setActive(Math.round(el.scrollLeft / el.clientWidth));
        }}
      >
        {images.map((image, i) => (
          <div className="branding-image" key={i} aria-hidden={i !== active}>
            {image?.video
              ? i === active && <video src={image.src} aria-label={image.alt} controls autoPlay muted loop playsInline />
              : image ? <img src={image.src} alt={image.alt} loading="lazy" /> : <span className="type-subheading">{title}</span>}
          </div>
        ))}
      </div>
      {images.length > 1 && <CarouselControls onPrevious={() => step(-1)} onNext={() => step(1)} item="image" />}
      {showThumbnails && images.length > 1 && (
        <div className="work-thumbnails" role="group" aria-label="Views of this artwork">
          {images.map((image, index) => image && (
            <button key={index} type="button" aria-current={index === active ? 'true' : undefined}
              aria-label={'Show view ' + (index + 1) + ' of ' + images.length + (image.video ? ' (video)' : '')}
              onClick={() => {
                const el = viewport.current;
                if (el) el.scrollTo({ left: index * el.clientWidth, behavior: 'instant' });
              }}>
              {image.video
                ? <><video src={image.src} muted playsInline preload="metadata" /><Play aria-hidden="true" /></>
                : <img src={image.src} alt="" />}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

function ProjectImages({ images }: { images: PortfolioProject['cover'] }) {
  return images.map((image, index) => {
    const media = !image?.src
      ? <div key={index} className="portfolio-project-media media-placeholder" aria-hidden="true" />
      : image.video
      ? <video key={index} className="portfolio-project-media" src={image.src} aria-label={image.alt} controls playsInline preload="metadata" />
      : <img key={index} className="portfolio-project-media" src={image.src} alt={image.alt} />;
    return image?.caption ? (
      <figure key={index}>
        {media}
        <figcaption className="type-caption">{image.caption}</figcaption>
      </figure>
    ) : media;
  });
}

function CreditText({ value }: { value: string }) {
  const lines = value.split('\n').map(line => line.trim()).filter(Boolean);
  if (!lines.length || !lines.every(line => line.startsWith('• '))) return value;
  return <ul>{lines.map((line, i) => <li key={i}>{line.slice(2)}</li>)}</ul>;
}

function ProjectDialog({ section, project, onDismiss }: { section: string; project: PortfolioProject; onDismiss: () => void }) {
  const sectionId = useId();

  return (
    <PortfolioDialog title={section + ' ' + project.number + ' · ' + project.name} closeLabel="Close project" onDismiss={onDismiss}>
      <ProjectImages images={project.cover} />
      <div className="portfolio-project-intro">
        <dl className="portfolio-dialog-credits">
          {project.credits.map(([label, value]) => (
            <div key={label} data-credit={label}>
              <dt className="type-caption">{label}</dt>
              <dd className="type-subheading"><CreditText value={value} /></dd>
            </div>
          ))}
        </dl>
        {!!project.sections.length && <nav className="portfolio-contents" aria-label="Project contents">
          <h3 className="type-label">Contents</h3>
          <ol>{project.sections.map((item, i) => (
            <li key={item.title}><button type="button" onClick={() => {
              const heading = document.getElementById(sectionId + i);
              heading?.focus({ preventScroll: true });
              heading?.scrollIntoView({ block: 'start' });
            }}>{item.title}</button></li>
          ))}</ol>
        </nav>}
      </div>
      {project.sections.map((item, i) => (
        <section key={item.title} className="portfolio-dialog-section">
          <h3 className="type-subheading" id={sectionId + i} tabIndex={-1}>{item.title}</h3>
          {item.text && <p>{item.text}</p>}
          <ProjectImages images={item.images} />
        </section>
      ))}
    </PortfolioDialog>
  );
}

export function ProjectGallery({ section, projects }: { section: string; projects: PortfolioProject[] }) {
  const useMobileCover = useSyncExternalStore(subscribeToCardLayout, usesSquareLayout, () => false);
  // Up to three cards fit in the viewport. Embla needs spare slides to wrap the track.
  const cards = projects.length <= 3 ? [...projects, ...projects] : projects;
  const { viewport, carousel, active } = usePortfolioCarousel('start');
  const [project, setProject] = useState<PortfolioProject | null>(null);
  const [visible, setVisible] = useState<number[]>([0]);
  useEffect(() => {
    if (!carousel) return;
    const update = () => setVisible(carousel.slidesInView());
    update();
    carousel.on('slidesInView', update).on('reInit', update);
    return () => { carousel.off('slidesInView', update).off('reInit', update); };
  }, [carousel]);
  return (
    <>
      <div className="branding-gallery" role="region" aria-label={section} aria-roledescription="carousel">
        <div className="branding-viewport" ref={viewport}>
          <div className="branding-track">
            {cards.map((card, i) => {
              const cover = (useMobileCover && card.mobileCardCover) || cardCoverSource(card);
              return (
                <div className="branding-slide" key={i} aria-hidden={i !== active && !visible.includes(i)}>
                  <button
                    type="button" className="branding-card" data-tone={card.tone}
                    data-dimmed={card.darkenCard ?? !!card.showArtworkPreviews}
                    disabled={card.cardOnly}
                    aria-haspopup={card.cardOnly ? undefined : 'dialog'}
                    aria-label={card.cardOnly ? card.name : `Open ${card.name}, project ${card.number}`}
                    tabIndex={i === active ? 0 : -1}
                    onClick={event => {
                      event.currentTarget.focus({ preventScroll: true });
                      setProject(card);
                    }}
                  >
                    {card.showArtworkPreviews && cover && (
                      <img className="branding-card-cover" src={cover} alt="" loading="lazy" style={{ objectPosition: card.coverPosition }} />
                    )}
                    <span className="type-page">{card.name}</span>
                    <span className="portfolio-logo-number type-number">{card.number}</span>
                  </button>
                </div>
              );
            })}
          </div>
        </div>
        <CarouselControls onPrevious={() => carousel?.scrollPrev()} onNext={() => carousel?.scrollNext()} item="project" />
      </div>
      {project && <ProjectDialog section={section} project={project} onDismiss={() => setProject(null)} />}
    </>
  );
}
