import { useState } from 'react';
import type { SiteLogo } from '../cms/model';
import { LogoDialog } from './LogoDialog';

export function PortfolioLogos({ logos }: { logos: SiteLogo[] }) {
  const cards = logos.map((logo, index) => ({
    logo,
    number: String(index + 1).padStart(3, '0'),
  }));

  const [selected, setSelected] = useState<(typeof cards)[number] | null>(null);
  return (
    <>
      <ol className="portfolio-gallery portfolio-logos">
        {cards.map(card => (
          <li key={card.number} data-tone={card.logo.tone}>
            <button
              className="portfolio-logo-trigger"
              type="button"
              aria-haspopup="dialog"
              aria-label={`Open logo ${card.number} — ${card.logo.description}`}
              onClick={event => {
                event.currentTarget.focus({ preventScroll: true });
                setSelected(card);
              }}
            >
              <img src={card.logo.image} alt={card.logo.description} width={960} height={720} loading="lazy" />
              <span className="portfolio-logo-number type-number">{card.number}</span>
            </button>
          </li>
        ))}
      </ol>
      {selected && <LogoDialog {...selected} onDismiss={() => setSelected(null)} />}
    </>
  );
}
