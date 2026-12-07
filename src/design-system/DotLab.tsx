import { useEffect, useRef, useState } from 'react';
import { DotGrid } from '../components/DotGrid';
import { useDotReadingMask } from '../components/useDotReadingMask';
import { DotPatternCanvas } from '../components/DotPatternCanvas';
import { patternGroups, type Pattern } from './dotPatterns';

import { InlineText } from '../cms/RichText';
type Family = keyof typeof patternGroups;

function Preview({ mode, playing, dim }: { mode: Pattern; playing: boolean; dim: boolean }) {
  const stage = useRef<HTMLDivElement>(null);
  const copy = useRef<HTMLDivElement>(null);
  useDotReadingMask(stage, copy);
  return <div className="ds-stage" ref={stage} data-dim-copy={dim}>
    {mode === 'Lens' || mode === 'Cloud' ? <DotGrid mode={mode} copy={copy} preview playing={playing} dim={dim} /> :
      <DotPatternCanvas mode={mode} playing={playing} />}
    <div className="ds-stage-copy" ref={copy}><span className="type-label">Motion study</span><h3 className="type-subheading">{mode}</h3></div>
  </div>;
}

export function DotLab({cloudNote,maskNote,sourceText}:{cloudNote:string;maskNote:string;sourceText:string}) {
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
      <p>{cloudNote}</p>
    ) : (
      <p>{maskNote}</p>
    )}
    <p><InlineText text={sourceText}/></p>
  </div>;
}
