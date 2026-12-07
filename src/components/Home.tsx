import { useEffect, useRef, useState } from 'react';
type Slide = { id: number; src: string; mobile: string };
const storageKey = 'background_cycle_list';
const holdDurationMs = 2800;

function getSlideOrder(slides: Slide[]) {
  const shuffled = [...slides];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }

  // Older visits stored the remaining slides as objects with an id.
  try {
    const saved = JSON.parse(sessionStorage.getItem(storageKey) || '[]');
    const ids = saved.map((entry: number | { id: number }) => typeof entry === 'number' ? entry : entry.id);
    const remaining = slides.filter(slide => ids.includes(slide.id))
      .sort((a, b) => ids.indexOf(a.id) - ids.indexOf(b.id));
    return [...remaining, ...shuffled.filter(slide => !ids.includes(slide.id))];
  } catch {
    return shuffled;
  }
}

export function Home({ slides }: { slides: Slide[] }) {
  const [order] = useState(() => getSlideOrder(slides));
  const [step, setStep] = useState(0);
  const video = useRef<HTMLVideoElement>(null);
  const activeSlide = useRef<HTMLDivElement>(null);
  const current = step % order.length;
  const next = (current + 1) % order.length;
  const previous = step > 0 ? (current + order.length - 1) % order.length : -1;

  useEffect(() => {
    const slide = activeSlide.current!;
    let timer: number;
    let disposed = false;
    const fade = slide.getAnimations()[0];
    const image = slide.querySelector('img');
    Promise.allSettled([fade?.finished, image?.decode()]).then(() => {
      if (!disposed) timer = window.setTimeout(() => setStep(value => value + 1), holdDurationMs);
    });
    return () => {
      disposed = true;
      window.clearTimeout(timer);
    };
  }, [step]);

  useEffect(() => {
    video.current?.play().catch(() => {});
    try {
      const remaining = [...order.slice(next), ...order.slice(0, next)];
      sessionStorage.setItem(storageKey, JSON.stringify(remaining.map(slide => slide.id)));
    } catch {
      // The slideshow also works when browser storage is unavailable.
    }
  }, [order, current, next]);

  return (
    <div className="home-slideshow" aria-hidden="true">
      {order.map((slide, index) => {
        if (index !== current && index !== previous && index !== next) return null;
        const layer = index === current ? 'current' : index === previous ? 'previous' : 'upcoming';
        return (
          <div key={slide.id} ref={index === current ? activeSlide : null} className={`home-slide ${layer}`} data-fade={step > 0}>
            {!/\.mp4(?:[?#]|$)/i.test(slide.src) ? (
              <picture>
                <source media="(width < 48em)" srcSet={slide.mobile || slide.src} />
                <img src={slide.src} alt="" className="w-full h-full object-cover" />
              </picture>
            ) : (
              <video ref={video} src={slide.src} muted loop playsInline preload="auto"
                className="w-full h-full object-cover" />
            )}
          </div>
        );
      })}
    </div>
  );
}
