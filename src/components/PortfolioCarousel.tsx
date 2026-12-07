import { useEffect, useId, useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import useEmblaCarousel from 'embla-carousel-react';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';

export function usePortfolioCarousel(align: 'start' | 'center' = 'center', watchDrag = true) {
  const [viewport, carousel] = useEmblaCarousel({
    align,
    watchDrag,
    loop: true,
    breakpoints: { '(prefers-reduced-motion: reduce)': { duration: 0 } },
  });
  const [active, setActive] = useState(0);
  useEffect(() => {
    if (!carousel) return;
    const update = () => setActive(carousel.selectedScrollSnap());
    update();
    carousel.on('select', update).on('reInit', update);
    return () => { carousel.off('select', update).off('reInit', update); };
  }, [carousel]);
  return { viewport, carousel, active };
}

export function CarouselControls({ onPrevious, onNext, item, tone, children }: {
  onPrevious: () => void;
  onNext: () => void;
  item: string;
  tone?: string;
  children?: ReactNode;
}) {
  return (
    <div className="logo-gallery-controls" data-tone={tone}>
      <button type="button" className="logo-control" aria-label={`Previous ${item}`} onClick={onPrevious}><ChevronLeft aria-hidden="true" /></button>
      {children}
      <button type="button" className="logo-control" aria-label={`Next ${item}`} onClick={onNext}><ChevronRight aria-hidden="true" /></button>
    </div>
  );
}

export function PortfolioDialog({ title, closeLabel, onDismiss, children }: {
  title: string;
  closeLabel: string;
  onDismiss: () => void;
  children: ReactNode;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  useLayoutEffect(() => {
    const element = dialog.current!;
    element.showModal();
    return () => element.close();
  }, []);

  return (
    <dialog ref={dialog} className="portfolio-dialog" aria-labelledby={titleId}
      onCancel={event => { event.preventDefault(); onDismiss(); }}
      onClick={event => {
        if (event.target !== event.currentTarget) return;
        const rect = event.currentTarget.getBoundingClientRect();
        if (event.clientX < rect.left || event.clientX >= rect.right || event.clientY < rect.top || event.clientY >= rect.bottom) onDismiss();
      }}>
      <header className="portfolio-dialog-bar">
        <h2 className="type-label" id={titleId}>{title}</h2>
        <button type="button" aria-label={closeLabel} onClick={onDismiss}><X aria-hidden="true" /></button>
      </header>
      <div className="portfolio-dialog-body">{children}</div>
    </dialog>
  );
}
