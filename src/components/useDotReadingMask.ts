import { useLayoutEffect, type RefObject } from 'react';

export function useDotReadingMask(stage: RefObject<HTMLElement>, copy: RefObject<HTMLElement>) {
  useLayoutEffect(() => {
    const host = stage.current;
    const text = copy.current;
    if (!host || !text) return;
    const measure = () => {
      const area = host.getBoundingClientRect();
      const box = text.getBoundingClientRect();
      host.style.setProperty('--copy-left', box.left - area.left + 'px');
      host.style.setProperty('--copy-right', box.right - area.left + 'px');
      host.style.setProperty('--copy-top', box.top - area.top + 'px');
      host.style.setProperty('--copy-bottom', box.bottom - area.top + 'px');
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(host);
    observer.observe(text);
    return () => observer.disconnect();
  }, [stage, copy]);
}
