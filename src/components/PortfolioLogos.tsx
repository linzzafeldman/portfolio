import { useState } from 'react';
import { visibleLogos } from '../portfolioLogos';
import { LogoDialog } from './LogoDialog';

const cards = visibleLogos.map((logo, index) => ({
  logo,
  number: String(index + 1).padStart(3, '0'),
}));

export function PortfolioLogos() {
  const [selected, setSelected] = useState<(typeof cards)[number] | null>(null);
  return (
    <>
      <ol className="portfolio-gallery portfolio-logos">
        {cards.map(card => (
          <li key={card.logo.id} data-tone={card.logo.tone}>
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
              <img src={`/portfolio/logos/${card.logo.id}.webp`} alt={card.logo.description} width={960} height={720} loading="lazy" />
              <span className="portfolio-logo-number type-number">{card.number}</span>
            </button>
          </li>
        ))}
      </ol>
      {selected && <LogoDialog {...selected} onDismiss={() => setSelected(null)} />}
    </>
  );
}
