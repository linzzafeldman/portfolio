import { useEffect, useRef, useState } from 'react';
import { DotGrid } from '../components/DotGrid';
import { useDotReadingMask } from '../components/useDotReadingMask';
import { drawPattern, patternGroups, type Pattern } from './dotPatterns';

type Family = keyof typeof patternGroups;

function Preview({ mode, playing, dim }: { mode: Pattern; playing: boolean; dim: boolean }) {
  const stage = useRef<HTMLDivElement>(null);
  const copy = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const clock = useRef(1.4);
  const pointer = useRef({ x: .72, y: .55 });
  useDotReadingMask(stage, copy);

  useEffect(() => {
    if (mode === 'Lens' || mode === 'Cloud') return;
    const host = stage.current!;
    const surface = canvas.current!;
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
      if (playing && visible && !document.hidden) frame = requestAnimationFrame(tick);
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
      document.removeEventListener('visibilitychange', sync);
    };
  }, [playing, mode]);

  return <div className="ds-stage" ref={stage} data-dim-copy={dim} onPointerMove={e => {
    if (!playing) return;
    const box = e.currentTarget.getBoundingClientRect();
    pointer.current = { x: (e.clientX - box.left) / box.width, y: (e.clientY - box.top) / box.height };
  }} onPointerDown={e => {
    const box = e.currentTarget.getBoundingClientRect();
    pointer.current = { x: (e.clientX - box.left) / box.width, y: (e.clientY - box.top) / box.height };
  }}>
    {mode === 'Lens' || mode === 'Cloud' ? <DotGrid mode={mode} copy={copy} preview playing={playing} dim={dim} /> :
      <canvas className="dot-reading-mask" ref={canvas} aria-hidden="true" />}
    <div className="ds-stage-copy" ref={copy}><span className="type-label">Motion study</span><h3 className="type-subheading">{mode}</h3></div>
  </div>;
}

export function DotLab() {
  const [family, setFamily] = useState<Family>('Hero grid studies');
  const [mode, setMode] = useState<Pattern>('Cloud');
  const [dim, setDim] = useState(true);
  const [playing, setPlaying] = useState(() => !matchMedia('(prefers-reduced-motion: reduce)').matches);
  useEffect(() => {
    const pref = matchMedia('(prefers-reduced-motion: reduce)');
    const update = () => setPlaying(!pref.matches);
    pref.addEventListener('change', update);
    return () => pref.removeEventListener('change', update);
  }, []);
  const choices = Object.entries(patternGroups[family]) as [Pattern, string][];
  return <div className="ds-lab">
    <div className="ds-family">
      {Object.keys(patternGroups).map(key => <button className="type-menu" key={key} aria-pressed={family === key} onClick={() => {
        setFamily(key as Family);
        setMode(key === 'Radar studies' ? 'Lens' : 'Cloud');
      }}>{key}</button>)}
    </div>
    <div className="ds-choices" role="group" aria-label="Dot pattern">
      {choices.map(([name]) => <button className="type-menu-small" key={name} aria-pressed={name === mode} onClick={() => setMode(name)}>{name}</button>)}
    </div>
    <Preview mode={mode} dim={dim} playing={playing} />
    <div className="ds-playback">
      <label><input type="checkbox" checked={dim} onChange={e => setDim(e.target.checked)} /> Dim beneath text</label>
      <button className="type-menu-small" onClick={() => setPlaying(!playing)}>{playing ? 'Pause motion' : 'Play motion'}</button>
    </div>
    <p aria-live="polite">{choices.find(([name]) => name === mode)?.[1]}</p>
    {mode === 'Cloud' ? (
      <p>The portfolio hero uses Cloud. Its hover radius is 59.8% of the field width, up to 260 px. With dimming enabled, motion and highlights ease from 50% strength at 80 px inside the text block to full strength at 120 px outside. Resting dots keep their brightness.</p>
    ) : (
      <p>The text mask keeps the moving layer at 20% beneath the copy. It reaches full strength 48 px beyond the text block.</p>
    )}
    <p>Monochrome studies adapted from the <a href="https://flora-quetzal.cloudvent.net/design-system/components/">Panda Hero component catalogue</a>.</p>
  </div>;
}
