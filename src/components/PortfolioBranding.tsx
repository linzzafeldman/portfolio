import { useRef, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { brandingProjects as projects, type BrandingProject } from '../portfolioBranding';
import { CarouselControls, PortfolioDialog, usePortfolioCarousel } from './PortfolioCarousel';

// Two cards alone cannot wrap while the next card is partially visible.
const cards = projects.length === 2 ? [...projects, ...projects] : projects;

function ScreenGallery({ images, title }: { images: BrandingProject['cover']; title: string }) {
  const viewport = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);
  const dragStart = useRef<number | null>(null);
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
            {image ? <img src={image.src} alt={image.alt} loading="lazy" /> : <span className="type-subheading">{title}</span>}
          </div>
        ))}
      </div>
      {images.length > 1 && <CarouselControls onPrevious={() => step(-1)} onNext={() => step(1)} item="image" />}
    </div>
  );
}

function BrandingDialog({ project, onDismiss }: { project: BrandingProject; onDismiss: () => void }) {
  // Dragging inside a page belongs to that page's image gallery.
  const { viewport, carousel, active } = usePortfolioCarousel('start', false);
  const pageNav = useRef<HTMLElement>(null);
  const pages = [{ title: 'Contents', text: '', images: project.cover }, ...project.sections];
  function goToPage(index: number) {
    pageNav.current?.focus({ preventScroll: true });
    carousel?.scrollTo(index);
  }

  return (
    <PortfolioDialog className="branding-dialog" titleId="branding-project-title" closeLabel="Close project" carousel={carousel} onDismiss={onDismiss}>
      <header className="branding-project-header type-caption">
        <span id="branding-project-title" className="type-label">Branding {project.number}</span>
        <div className="branding-running-credits" data-visible={active > 0}>
          <span>client · {project.client}</span><span>brand · {project.brand}</span>
        </div>
      </header>
      <div className="branding-pages" ref={viewport}>
        <div className="logo-gallery-track">
          {pages.map((page, i) => (
            <div key={page.title} className="branding-page" ref={el => { if (el) el.inert = i !== active; }}>
              {i === 0 ? (
                <div className="logo-dialog-copy branding-contents">
                  <div><span className="type-caption">client</span><h3 className="logo-client">{project.client}</h3></div>
                  <div className="logo-brand"><span className="type-caption">brand</span><p>{project.brand}</p></div>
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
              <ScreenGallery title={i === 0 ? project.brand : page.title} images={page.images} />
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

export function PortfolioBranding() {
  const { viewport, carousel, active } = usePortfolioCarousel('start');
  const [project, setProject] = useState<BrandingProject | null>(null);
  return (
    <>
      <div className="branding-gallery" role="region" aria-label="Branding projects" aria-roledescription="carousel">
        <div className="branding-viewport" ref={viewport}>
          <div className="branding-track">
            {cards.map((card, i) => (
              <div className="branding-slide" key={i} aria-hidden={i !== active && i !== (active + 1) % cards.length}>
                <button
                  type="button" className="branding-card" data-tone={card.tone}
                  aria-haspopup="dialog" aria-label={`Open ${card.brand}, project ${card.number}`}
                  tabIndex={i === active ? 0 : -1}
                  onClick={event => {
                    event.currentTarget.focus({ preventScroll: true });
                    setProject(card);
                  }}
                >
                  <span className="type-page">{card.brand}</span>
                  <span className="portfolio-logo-number type-number">{card.number}</span>
                </button>
              </div>
            ))}
          </div>
        </div>
        <CarouselControls onPrevious={() => carousel?.scrollPrev()} onNext={() => carousel?.scrollNext()} item="project" />
      </div>
      {project && <BrandingDialog project={project} onDismiss={() => setProject(null)} />}
    </>
  );
}
