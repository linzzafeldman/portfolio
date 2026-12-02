import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react';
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

type Carousel = ReturnType<typeof usePortfolioCarousel>['carousel'];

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

export function PortfolioDialog({ className, titleId, closeLabel, carousel, onDismiss, children }: {
  className: string;
  titleId: string;
  closeLabel: string;
  carousel: Carousel;
  onDismiss: () => void;
  children: ReactNode;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  useLayoutEffect(() => {
    const element = dialog.current!;
    element.showModal();
    return () => element.close();
  }, []);

  return (
    <dialog
      ref={dialog}
      className={`portfolio-dialog ${className}`}
      aria-labelledby={titleId}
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
      <div className={`${className}-panel`}>
        <button type="button" className="logo-close" aria-label={closeLabel} onClick={onDismiss}><X aria-hidden="true" /></button>
        {children}
      </div>
    </dialog>
  );
}
