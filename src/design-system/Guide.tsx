import { useEffect, useState } from 'react';
import logo from '../../favicon.svg';
import { Gallery } from '../components/Gallery';
import { Content } from '../cms/Content';
import { InlineText } from '../cms/RichText';
import { safeHref } from '../cms/model';
import { media } from '../cms/assets';
import type { GuideSection, SitePage } from '../cms/model';
import { TypeSpecimens } from './TypeSpecimens';
import { DotLab } from './DotLab';
import './system.css';

function Chapter({ s }: { s: GuideSection }) {
  switch (s.variant) {
    case 'palette':
      return (
        <>
          <h2 className="type-page">{s.title}</h2>
          <p>{s.body}</p>
          <div className="ds-swatches">
            {s.swatches.map(({ label, colour: hex }) => (
              <figure key={label}>
                <i style={{ backgroundColor: hex }} />
                <figcaption className="type-caption">
                  {label}
                  <small className="type-caption">{hex}</small>
                </figcaption>
              </figure>
            ))}
          </div>
        </>
      );
    case 'type':
      return (
        <>
          <h2 className="type-page">{s.title}</h2>
          <TypeSpecimens groups={s.groups} body={s.body} />
        </>
      );
    case 'links':
      return (
        <>
          <h2 className="type-page">{s.title}</h2>
          <p>{s.body}</p>
          <div className="ds-pair">
            {s.samples.map((item, i) => (
              <div key={i} className={'ds-sample' + (i ? ' portfolio-page' : '')}>
                <h3 className="type-label">{item.label}</h3>
                <a
                  className={i ? 'portfolio-art-link type-menu-small' : 'type-menu'}
                  href={safeHref(item.href)}
                >
                  {item.text}
                </a>
                {item.body && (
                  <p>
                    <InlineText text={item.body} />
                  </p>
                )}
              </div>
            ))}
          </div>
          <p>{s.afterword}</p>
        </>
      );
    case 'layout':
      return (
        <>
          <h2 className="type-page">{s.title}</h2>
          <p>{s.body}</p>
          <p className="ds-current-mode">Current layout · </p>
          <div className="ds-modes">
            {s.modes.map(({ name, range, size: body, description: layout }) => (
              <div key={name}>
                <h3 className="type-label">{name}</h3>
                <p className="type-caption">
                  {range} · {body}
                </p>
                <p>{layout}</p>
              </div>
            ))}
          </div>
          <div className="ds-diagrams" aria-label="Section layouts at this viewport">
            {[
              { label: 'Split intro', grid: 'ds-intro-grid', tiles: 2 },
              { label: 'Branding & packaging', grid: 'portfolio-gallery', tiles: 2 },
              { label: 'AI workflow', grid: 'portfolio-gallery portfolio-workflow', tiles: 3 },
              { label: 'Logos', grid: 'portfolio-gallery portfolio-logos', tiles: 6 },
            ].map(({ label, grid, tiles }, i) => (
              <figure key={label}>
                <div aria-hidden="true" className={grid}>
                  {Array.from({ length: tiles }, (_, i) => (
                    <i key={i} />
                  ))}
                </div>
                <figcaption className="type-caption">{s.diagrams[i]?.label || label}</figcaption>
              </figure>
            ))}
          </div>
          <p>{s.afterword}</p>
        </>
      );
    case 'blocks':
      return (
        <>
          <h2 className="type-page">{s.title}</h2>
          <dl className="ds-rows">
            {s.examples.map(({ title, body }) => (
              <div key={title}>
                <dt>{title}</dt>
                <dd>{body}</dd>
              </div>
            ))}
          </dl>
          <div className="ds-pair">
            <div className="ds-artwork">
              <Gallery
                artworks={[
                  { id: 'sample', title: s.workTitle, description: s.caption, imageUrl: media(s.image) },
                ]}
              />
            </div>
            <div className="ds-sample portfolio-page">
              <h3 className="type-label">{s.cvTitle}</h3>
              <dl className="portfolio-cv type-cv">
                <dt>{s.dates}</dt>
                <dd>
                  <strong>{s.job}</strong> {s.company}
                </dd>
              </dl>
            </div>
          </div>
        </>
      );
    case 'motion':
      return (
        <>
          <h2 className="type-page">{s.title}</h2>
          <p>{s.body}</p>
          <DotLab {...s} />
        </>
      );
    case 'header':
      return (
        <header className="ds-intro">
          <div>
            <h1 className="type-display">{s.title}</h1>
            <p className="type-lead">{s.body}</p>
          </div>
          {s.image && <img src={media(s.image)} alt={s.alt} />}
        </header>
      );
  }
}

export default function DesignSystem({ page }: { page: SitePage }) {
  const [active, setActive] = useState('');
  const chapters = page.sections
    .map((s, i) => ({ s, i, id: 'anchor' in s ? s.anchor : 'chapter-' + i }))
    .filter(({ s }) => s.kind !== 'guide' || s.variant !== 'header');
  useEffect(() => {
    const update = () => {
      const selected = chapters
        .filter(
          (c) =>
            (document.getElementById(c.id)?.getBoundingClientRect().top ?? Infinity) <=
            innerHeight * 0.35,
        )
        .pop();
      setActive((selected || chapters[0])?.id || '');
    };
    document.getElementById(location.hash.slice(1))?.scrollIntoView();
    update();
    window.addEventListener('scroll', update, { passive: true });
    return () => window.removeEventListener('scroll', update);
  }, [page]);
  const motion = chapters.find(({ s }) => s.kind === 'guide' && s.variant === 'motion');
  return (
    <div className="ds" id="top">
      <header className="ds-bar">
        <div className="site-frame">
          <a className="ds-brand type-menu" href="/">
            <img src={logo} alt="" />
            {page.brand}
          </a>
          {motion && (
            <a className="type-menu-small" href={'#' + motion.id}>
              {page.jumpLabel}
            </a>
          )}
        </div>
      </header>
      <main className="site-frame">
        {page.sections.map((s, i) =>
          s.kind === 'guide' && s.variant === 'header' ? <Chapter key={i} s={s} /> : null,
        )}
        <div className="ds-layout">
          <nav className="ds-index" aria-label="Design system sections">
            {chapters.map(({ s, id }) => (
              <a
                className="type-menu-small"
                key={id}
                href={'#' + id}
                aria-current={active === id ? 'location' : undefined}
              >
                {('title' in s && s.title) || s.kind}
              </a>
            ))}
          </nav>
          <div className="ds-chapters">
            {chapters.map(({ s, id, i }) => (
              <section key={id} id={id}>
                {s.kind === 'guide' ? <Chapter s={s} /> : <Content section={s} position={i} />}
              </section>
            ))}
          </div>
        </div>
      </main>
      <footer className="site-frame">
        <a className="type-menu-small" href="#top">
          {page.back}
        </a>
      </footer>
    </div>
  );
}
