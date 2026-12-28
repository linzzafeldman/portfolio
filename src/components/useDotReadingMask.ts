import { useLayoutEffect, type RefObject } from 'react';

export function useDotReadingMask(stage: RefObject<HTMLElement>, copy: RefObject<HTMLElement>) {
  useLayoutEffect(() => {
    const host = stage.current;
    const text = copy.current;
    if (!host || !text) return;
    const measure = () => {
      const area = host.getBoundingClientRect();
      const box = text.getBoundingClientRect();
      host.style.setProperty('--copy-x', box.left - area.left + box.width / 2 + 'px');
      host.style.setProperty('--copy-y', box.top - area.top + box.height / 2 + 'px');
      host.style.setProperty('--copy-width', box.width + 'px');
      host.style.setProperty('--copy-height', box.height + 'px');
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(host);
    observer.observe(text);
    return () => observer.disconnect();
  }, [stage, copy]);
}
