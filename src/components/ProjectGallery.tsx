import { useEffect, useId, useLayoutEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import type { PortfolioProject } from '../portfolioProject';
import { CarouselControls, PortfolioDialog, usePortfolioCarousel } from './PortfolioCarousel';

export function ScreenGallery({ images, title, showThumbnails = false }: {
  images: PortfolioProject['cover'];
  title: string;
  showThumbnails?: boolean;
}) {
  const viewport = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);
  const dragStart = useRef<number | null>(null);
  const activeImage = useRef<HTMLImageElement>(null);
  useLayoutEffect(() => {
    const image = activeImage.current;
    const gallery = viewport.current?.parentElement;
    if (!image || !gallery || !showThumbnails || images.length < 2) return;
    const update = () => gallery.style.setProperty('--work-image-width', image.getBoundingClientRect().width + 'px');
    update();
    const observer = new ResizeObserver(update);
    observer.observe(image);
    return () => observer.disconnect();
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
          if (!event.isPrimary || event.button !== 0 || images.length < 2) return;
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
            {image ? <img ref={showThumbnails && i === active ? activeImage : undefined} src={image.src} alt={image.alt} loading="lazy" /> : <span className="type-subheading">{title}</span>}
          </div>
        ))}
      </div>
      {images.length > 1 && <CarouselControls onPrevious={() => step(-1)} onNext={() => step(1)} item="image" />}
      {showThumbnails && images.length > 1 && (
        <div className="work-thumbnails" role="group" aria-label="Views of this artwork">
          {images.map((image, index) => image && (
            <button key={index} type="button" aria-current={index === active ? 'true' : undefined}
              aria-label={'Show view ' + (index + 1) + ' of ' + images.length}
              onClick={() => {
                const el = viewport.current;
                if (el) el.scrollTo({ left: index * el.clientWidth, behavior: 'instant' });
              }}>
              <img src={image.src} alt="" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

function ProjectDialog({ section, project, onDismiss }: { section: string; project: PortfolioProject; onDismiss: () => void }) {
  const titleId = useId();
  // Dragging inside a page belongs to that page's image gallery.
  const { viewport, carousel, active } = usePortfolioCarousel('start', false);
  const pageNav = useRef<HTMLElement>(null);
  const overview = project.showArtworkPreviews
    ? [...project.cover, ...project.sections.flatMap(section => section.images)].filter(image => image !== null)
    : project.cover;
  const pages = [{ title: 'Contents', text: '', images: overview }, ...project.sections];
  function goToPage(index: number) {
    pageNav.current?.focus({ preventScroll: true });
    carousel?.scrollTo(index);
  }

  return (
    <PortfolioDialog className="branding-dialog" titleId={titleId} closeLabel="Close project" carousel={carousel} onDismiss={onDismiss}>
      <header className="branding-project-header type-caption">
        <span id={titleId} className="type-label">{section} {project.number}</span>
        <div className="branding-running-credits" data-visible={active > 0}>
          {project.credits.map(([label, value]) => <span key={label}>{label} · {value}</span>)}
        </div>
      </header>
      <div className="branding-pages" ref={viewport}>
        <div className="logo-gallery-track">
          {pages.map((page, i) => (
            <div key={page.title} className="branding-page" ref={el => { if (el) el.inert = i !== active; }}>
              {i === 0 ? (
                <div className="logo-dialog-copy branding-contents">
                  {project.credits.map(([label, value], index) => index === 0 ? (
                    <div key={label}><span className="type-caption">{label}</span><h3 className="logo-client">{value}</h3></div>
                  ) : (
                    <div className="logo-brand" key={label}><span className="type-caption">{label}</span><p>{value}</p></div>
                  ))}
                  <nav aria-label="Project contents">
                    <h3 className="logo-client">Contents</h3>
                    <ol>
                      {project.sections.map((section, index) => (
                        <li key={section.title}><button className="type-list" type="button" onClick={() => goToPage(index + 1)}>
                          <span className="type-number">{String(index + 1).padStart(2, '0')}</span>{section.title}
                        </button></li>
                      ))}
                    </ol>
                  </nav>
                </div>
              ) : (
                <div className="branding-section-copy">
                  <h3 className="type-subheading">{page.title}</h3>
                  <p>{page.text || '[Section text]'}</p>
                </div>
              )}
              <ScreenGallery title={i === 0 ? project.name : page.title} images={page.images}
                showThumbnails={project.showArtworkPreviews && page.images.every(Boolean)} />
            </div>
          ))}
        </div>
      </div>
      <nav className="branding-page-nav" aria-label="Project pages" ref={pageNav} tabIndex={-1}>
        <button className="branding-page-link" type="button" onClick={() => carousel?.scrollPrev()}>
          <ChevronLeft aria-hidden="true" />
          <span>{pages[(active - 1 + pages.length) % pages.length].title}</span>
        </button>
        <span className="type-number" aria-live="polite" aria-label={pages[active].title}>{active + 1} / {pages.length}</span>
        <button className="branding-page-link" type="button" onClick={() => carousel?.scrollNext()}>
          <span>{pages[(active + 1) % pages.length].title}</span>
          <ChevronRight aria-hidden="true" />
        </button>
      </nav>
    </PortfolioDialog>
  );
}

export function ProjectGallery({ section, projects }: { section: string; projects: PortfolioProject[] }) {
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
            {cards.map((card, i) => (
              <div className="branding-slide" key={i} aria-hidden={i !== active && !visible.includes(i)}>
                <button
                  type="button" className="branding-card" data-tone={card.tone}
                  aria-haspopup="dialog" aria-label={`Open ${card.name}, project ${card.number}`}
                  tabIndex={i === active ? 0 : -1}
                  onClick={event => {
                    event.currentTarget.focus({ preventScroll: true });
                    setProject(card);
                  }}
                >
                  {card.showArtworkPreviews && card.cover[0] && (
                    <img className="branding-card-cover" src={card.cover[0].src} alt="" loading="lazy" />
                  )}
                  <span className="type-page">{card.name}</span>
                  <span className="portfolio-logo-number type-number">{card.number}</span>
                </button>
              </div>
            ))}
          </div>
        </div>
        <CarouselControls onPrevious={() => carousel?.scrollPrev()} onNext={() => carousel?.scrollNext()} item="project" />
      </div>
      {project && <ProjectDialog section={section} project={project} onDismiss={() => setProject(null)} />}
    </>
  );
}
