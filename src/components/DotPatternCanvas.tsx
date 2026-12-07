import { useEffect, useRef } from 'react';
import { drawPattern, type Pattern } from '../design-system/dotPatterns';

export function DotPatternCanvas({ mode, playing }: { mode: Pattern; playing?: boolean }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const clock = useRef(1.4);
  const pointer = useRef({ x: .72, y: .55 });

  useEffect(() => {
    const surface = canvas.current!;
    const host = surface.parentElement!;
    const motion = matchMedia('(prefers-reduced-motion: no-preference)');
    const isPlaying = () => playing ?? motion.matches;
    const ctx = surface.getContext('2d');
    if (!ctx) return;
    let width = 0, height = 0, frame = 0, previous = 0, visible = false;
    function paint() {
      drawPattern(ctx!, width, height, mode, clock.current, { x: pointer.current.x * width, y: pointer.current.y * height });
    }
    function tick(now: number) {
      if (previous) clock.current += Math.min(.05, (now - previous) / 1000);
      previous = now;
      paint();
      frame = requestAnimationFrame(tick);
    }
    function sync() {
      cancelAnimationFrame(frame);
      previous = 0;
      paint();
      if (isPlaying() && visible && !document.hidden) frame = requestAnimationFrame(tick);
    }
    function resize() {
      width = host.clientWidth;
      height = host.clientHeight;
      const ratio = Math.min(window.devicePixelRatio || 1, 2);
      surface.width = Math.round(width * ratio);
      surface.height = Math.round(height * ratio);
      ctx!.setTransform(ratio, 0, 0, ratio, 0, 0);
      paint();
    }
    function move(event: PointerEvent) {
      if (!isPlaying()) return;
      const box = host.getBoundingClientRect();
      pointer.current = { x: (event.clientX - box.left) / box.width, y: (event.clientY - box.top) / box.height };
    }
    host.addEventListener('pointermove', move);
    host.addEventListener('pointerdown', move);
    motion.addEventListener('change', sync);
    resize();
    const size = new ResizeObserver(resize);
    size.observe(host);
    const observer = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; sync(); });
    observer.observe(host);
    document.addEventListener('visibilitychange', sync);
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      size.disconnect();
      host.removeEventListener('pointermove', move);
      host.removeEventListener('pointerdown', move);
      motion.removeEventListener('change', sync);
      document.removeEventListener('visibilitychange', sync);
    };
  }, [playing, mode]);

  return <canvas ref={canvas} className="dot-grid-canvas dot-reading-mask" data-pattern={mode} aria-hidden="true" />;
}
