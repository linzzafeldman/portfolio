import { useEffect, useRef, type RefObject } from 'react';

interface DotGridProps {
  mode: 'Lens' | 'Cloud';
  copy: RefObject<HTMLElement>;
  dim?: boolean;
  playing?: boolean;
  preview?: boolean;
}

// A stationary base grid. Only the displacement and highlight are attenuated under copy.
export function DotGrid({ mode, copy, dim = true, playing = true, preview = false }: DotGridProps) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const point = useRef({ x: 0, y: 0, amount: 0 });
  const clock = useRef(1.4);
  useEffect(() => {
    const surface = canvas.current!;
    const host = surface.parentElement!;
    const ctx = surface.getContext('2d');
    if (!ctx) return;
    const motion = matchMedia('(prefers-reduced-motion: no-preference)');
    const pos = point.current;
    let width = 0, height = 0, frame = 0, previous = 0;
    let targetX = pos.x, targetY = pos.y, targetAmount = pos.amount;
    let left = 0, right = 0, top = 0, bottom = 0;
    const cloud = mode === 'Cloud';
    const pitch = cloud ? 22 : 36;
    let visible = false;
    function motionStrengthAt(x: number, y: number) {
      if (!dim) return 1;
      const edgeX = Math.max(left - x, x - right);
      const edgeY = Math.max(top - y, y - bottom);
      const outside = Math.hypot(Math.max(0, edgeX), Math.max(0, edgeY));
      if (!cloud) return .2 + .8 * Math.min(1, outside / 48);

      // Negative inside the text bounds, positive outside, including around corners.
      const distance = outside + Math.min(0, Math.max(edgeX, edgeY));
      const t = Math.max(0, Math.min(1, (distance + 80) / 200));
      return .5 + .5 * t * t * (3 - 2 * t);
    }
    function draw() {
      const reach = cloud ? Math.min(260, width * .598) : 260;
      ctx!.clearRect(0, 0, width, height);
      for (let y = pitch / 2; y < height; y += pitch) {
        for (let x = pitch / 2; x < width; x += pitch) {
          const dx = x - pos.x, dy = y - pos.y;
          const distance = Math.hypot(dx,dy);
          const influence = Math.max(0, 1 - distance / reach);
          const amount = pos.amount * motionStrengthAt(x, y);
          let px = x, py = y;
          const light = (cloud ? influence : influence ** .6) * amount;
          if (cloud) {
            const row = (y - pitch / 2) / pitch;
            const col = (x - pitch / 2) / pitch;
            px += light * (-dx * .4 + 13 * Math.sin(row * 3 + col + clock.current));
            py += light * (-dy * .8 + 19 * Math.cos(col / 3 + row + clock.current));
          } else if (distance > .5) {
            const shift = 100 * influence ** 1.5 * amount / distance;
            px += dx * shift;
            py += dy * shift;
          }
          ctx!.fillStyle = 'rgba(255,255,255,' + (.25 + .75 * light) + ')';
          ctx!.beginPath();
          ctx!.arc(px, py, (cloud ? 1 : .75) + 1.5*light, 0, Math.PI*2);
          ctx!.fill();
        }
      }
    }
    function resize() {
      const bounds = host.getBoundingClientRect();
      const text = copy.current!.getBoundingClientRect();
      width = host.clientWidth; height = host.clientHeight;
      left = text.left - bounds.left; right = text.right - bounds.left;
      top = text.top - bounds.top; bottom = text.bottom - bounds.top;
      const dpr = Math.min(2, devicePixelRatio || 1);
      surface.width = Math.round(width*dpr); surface.height = Math.round(height*dpr);
      ctx!.setTransform(dpr, 0, 0, dpr, 0, 0);
      if (preview && !pos.x && !pos.y) {
        pos.x = targetX = width * .72; pos.y = targetY = height * .55; pos.amount = targetAmount = 1;
      }
      draw();
    }
    function advance(now: number) {
      const dt = Math.min(64, previous ? now - previous : 16);
      previous = now;
      clock.current += dt / 1000;
      const follow = 1 - Math.exp(-dt/110);
      pos.x += (targetX-pos.x)*follow; pos.y += (targetY-pos.y)*follow;
      pos.amount += (targetAmount-pos.amount)*(1-Math.exp(-dt/300));
      draw();
      if ((cloud && targetAmount > 0) || Math.abs(targetX-pos.x)+Math.abs(targetY-pos.y) > .2 || Math.abs(targetAmount-pos.amount) > .002) {
        frame = requestAnimationFrame(advance);
      } else {
        frame = previous = 0;
      }
    }
    function start() { if (playing && visible && !document.hidden && !frame) frame = requestAnimationFrame(advance); }
    function move(event: PointerEvent) {
      if (!playing || (!preview && (!motion.matches || event.pointerType === 'touch'))) return;
      const bounds = host.getBoundingClientRect();
      targetX = event.clientX - bounds.left; targetY = event.clientY - bounds.top;
      if (pos.amount < .003) { pos.x = targetX; pos.y = targetY; }
      targetAmount = 1;
      start();
    }
    function leave() { if (playing) { targetAmount = 0; start(); } }
    function reset() {
      cancelAnimationFrame(frame); frame = previous = 0;
      pos.amount = targetAmount = 0; draw();
    }
    function sync() {
      cancelAnimationFrame(frame);
      frame = previous = 0;
      if (targetAmount || pos.amount) start();
    }
    const visibility = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; sync(); });
    visibility.observe(host);
    document.addEventListener('visibilitychange', sync);
    resize();
    const observer = new ResizeObserver(resize);
    observer.observe(host); observer.observe(copy.current!);
    host.addEventListener('pointermove',move);
    host.addEventListener('pointerdown',move);
    host.addEventListener('pointerleave',leave);
    motion.addEventListener('change',reset);
    return () => {
      cancelAnimationFrame(frame); observer.disconnect(); visibility.disconnect();
      document.removeEventListener('visibilitychange', sync);
      host.removeEventListener('pointermove',move);
      host.removeEventListener('pointerdown',move);
      host.removeEventListener('pointerleave',leave);
      motion.removeEventListener('change',reset);
    };
  }, [mode, copy, dim, playing, preview]);
  return <canvas className="dot-grid-canvas" data-pattern={mode} ref={canvas} aria-hidden="true"/>;
}
