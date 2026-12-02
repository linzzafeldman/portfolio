import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import useEmblaCarousel from 'embla-carousel-react';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import { type Logo, showBuyButtonByDefault } from '../portfolioLogos';

export function LogoDialog({ logo, number, onDismiss }: { logo: Logo; number: string; onDismiss: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [viewport, carousel] = useEmblaCarousel({
    loop: true,
    breakpoints: { '(prefers-reduced-motion: reduce)': { duration: 0 } },
  });
  const [active, setActive] = useState(0);

  useLayoutEffect(() => {
    const element = dialog.current!;
    element.showModal();
    return () => element.close();
  }, []);

  useEffect(() => {
    if (!carousel) return;
    const update = () => setActive(carousel.selectedScrollSnap());
    update();
    carousel.on('select', update).on('reInit', update);
    return () => { carousel.off('select', update).off('reInit', update); };
  }, [carousel]);

  const thumbnail = `/portfolio/logos/${logo.id}.webp`;
  const slides = [
    { src: logo.blackSrc || thumbnail, label: 'Black background', alt: logo.description, tone: 'black', preview: !logo.blackSrc },
    { src: logo.whiteSrc || thumbnail, label: 'White background', alt: logo.description, tone: 'white', preview: !logo.whiteSrc },
    ...(logo.mockups ?? []).map((image, index) => ({
      ...image, label: `Mockup ${index + 1}`, tone: 'mockup', preview: false,
    })),
  ];

  return (
    <dialog
      ref={dialog}
      className="logo-dialog"
      aria-labelledby="logo-dialog-title"
      onCancel={event => { event.preventDefault(); onDismiss(); }}
      onClick={event => { if (event.target === event.currentTarget) onDismiss(); }}
      onKeyDown={event => {
        if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
          event.preventDefault();
          if (event.key === 'ArrowLeft') carousel?.scrollPrev();
          else carousel?.scrollNext();
        }
      }}
    >
      <div className="logo-dialog-panel">
        <button type="button" className="logo-close" aria-label="Close logo" onClick={onDismiss}>
          <X aria-hidden="true" />
        </button>
        <div className="logo-dialog-copy">
          <h2 id="logo-dialog-title" className="type-label">Logo {number}</h2>
          <div>
            <span className="type-caption">client</span>
            <h3 className="logo-client">{logo.client || 'Company name'}</h3>
          </div>
          <div className="logo-brand">
            <span className="type-caption">brand</span>
            <p>{logo.brand || 'Brand name'}</p>
          </div>
          <p>{logo.description}</p>
          <small className="type-caption">Made for {logo.studio || '[Studio name]'}</small>
          <button
            type="button"
            className="logo-buy-button"
            disabled
            style={{ visibility: (logo.showBuyButton ?? showBuyButtonByDefault) ? 'visible' : 'hidden' }}
          >You can buy this logo</button>
        </div>
        <div className="logo-gallery" role="region" aria-label="Logo gallery" aria-roledescription="carousel">
          <div className="logo-gallery-viewport" ref={viewport}>
            <div className="logo-gallery-track">
              {slides.map((slide, index) => (
                <div key={index} className="logo-slide" data-tone={slide.tone} aria-hidden={index !== active}>
                  <img src={slide.src} alt={slide.alt} data-preview={slide.preview ? (logo.tone ?? 'dark') : undefined} />
                </div>
              ))}
            </div>
          </div>
          <div className="logo-gallery-controls" data-tone={slides[active].tone}>
            <button type="button" className="logo-control" aria-label="Previous image" onClick={() => carousel?.scrollPrev()}><ChevronLeft aria-hidden="true" /></button>
            <span className="type-caption" aria-live="polite" aria-atomic="true">
              {active + 1} / {slides.length}<span className="logo-slide-label"> · {slides[active].label}</span>
            </span>
            <button type="button" className="logo-control" aria-label="Next image" onClick={() => carousel?.scrollNext()}><ChevronRight aria-hidden="true" /></button>
          </div>
        </div>
      </div>
    </dialog>
  );
}
