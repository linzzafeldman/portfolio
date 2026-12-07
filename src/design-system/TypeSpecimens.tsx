import { useLayoutEffect, useRef, useState } from 'react';

import type { SpecimenGroup } from '../cms/model';
import { InlineText } from '../cms/RichText';
function metrics(element: HTMLElement) {
  const css = getComputedStyle(element);
  const size = parseFloat(css.fontSize);
  const round = (n: number) => Number(n.toFixed(3));
  const tracking = parseFloat(css.letterSpacing) || 0;
  return [css.fontFamily.split(',')[0].replace(/["']/g, ''), css.fontWeight,
    round(size) + ' px', round(parseFloat(css.lineHeight) / size) + ' line height',
    round(tracking / size) + ' em tracking'].join(' · ');
}

export function TypeSpecimens({body,groups}:{body:string; groups:SpecimenGroup[]}) {
  const catalogue = useRef<HTMLDivElement>(null);
  const [specs, setSpecs] = useState<Record<string, string>>({});
  useLayoutEffect(() => {
    const measure = () => {
      const items = catalogue.current!.querySelectorAll<HTMLElement>('[data-type]');
      setSpecs(Object.fromEntries(Array.from(items, el => [el.dataset.type, metrics(el)])));
    };
    measure();
    window.addEventListener('resize', measure);
    return () => window.removeEventListener('resize', measure);
  }, []);

  return <div ref={catalogue} className="ds-type">
    <p>{body}</p>
    {groups.map(group => <div key={group.title} className="ds-type-group">
      <h3 className="type-label">{group.title}</h3>
      {group.specimens.map(({ role, label, usage, sample, dark, job, company }) => {
        const Sample = role === 'body' ? 'p' : 'div';
        return <figure className="ds-type-row" key={role}>
          <figcaption>{label}<span>{usage}</span></figcaption>
          <div className={dark ? 'ds-type-panel portfolio-page' : undefined}>
            <Sample className={'type-' + role} data-type={role}>{role==='cv' ? <dl className="portfolio-cv"><dt>{sample}</dt><dd><strong>{job}</strong> {company}</dd></dl> : <span style={{whiteSpace:'pre-line'}}><InlineText text={sample}/></span>}</Sample>
            <small className="type-caption">{specs[role]}</small>
          </div>
        </figure>;
      })}
    </div>)}
  </div>;
}
