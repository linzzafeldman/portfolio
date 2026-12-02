import { CarouselControls, PortfolioDialog, usePortfolioCarousel } from './PortfolioCarousel';
import { type Logo, showBuyButtonByDefault } from '../portfolioLogos';

export function LogoDialog({ logo, number, onDismiss }: { logo: Logo; number: string; onDismiss: () => void }) {
  const { viewport, carousel, active } = usePortfolioCarousel();

  const thumbnail = `/portfolio/logos/${logo.id}.webp`;
  const slides = [
    { src: logo.blackSrc || thumbnail, label: 'Black background', alt: logo.description, tone: 'black', preview: !logo.blackSrc },
    { src: logo.whiteSrc || thumbnail, label: 'White background', alt: logo.description, tone: 'white', preview: !logo.whiteSrc },
    ...(logo.mockups ?? []).map((image, index) => ({
      ...image, label: `Mockup ${index + 1}`, tone: 'mockup', preview: false,
    })),
  ];

  return (
    <PortfolioDialog className="logo-dialog" titleId="logo-dialog-title" closeLabel="Close logo" carousel={carousel} onDismiss={onDismiss}>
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
        <CarouselControls onPrevious={() => carousel?.scrollPrev()} onNext={() => carousel?.scrollNext()} item="image" tone={slides[active].tone}>
          <span className="type-caption" aria-live="polite" aria-atomic="true">
            {active + 1} / {slides.length}<span className="logo-slide-label"> · {slides[active].label}</span>
          </span>
        </CarouselControls>
      </div>
    </PortfolioDialog>
  );
}
