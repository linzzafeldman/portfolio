import { PortfolioDialog } from './PortfolioCarousel';
import { type Logo, showBuyButtonByDefault } from '../portfolioLogos';

export function LogoDialog({ logo, number, onDismiss }: { logo: Logo; number: string; onDismiss: () => void }) {
  const thumbnail = `/portfolio/logos/${logo.id}.webp`;
  const slides = [
    { src: logo.blackSrc || thumbnail, label: 'Black background', alt: logo.description, tone: 'black', preview: !logo.blackSrc },
    { src: logo.whiteSrc || thumbnail, label: 'White background', alt: logo.description, tone: 'white', preview: !logo.whiteSrc },
    ...(logo.mockups ?? []).map((image, index) => ({
      ...image, label: `Mockup ${index + 1}`, tone: 'mockup', preview: false,
    })),
  ];

  return (
    <PortfolioDialog title={'Logo ' + number} closeLabel="Close logo" onDismiss={onDismiss}>
      <div className="logo-dialog-copy">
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
      {slides.map(slide => (
        <figure key={slide.label} className="portfolio-logo-view">
          <div className="logo-slide" data-tone={slide.tone}>
            <img src={slide.src} alt={slide.alt} data-preview={slide.preview ? (logo.tone ?? 'dark') : undefined} />
          </div>
          <figcaption className="type-caption">{slide.label}</figcaption>
        </figure>
      ))}
    </PortfolioDialog>
  );
}
