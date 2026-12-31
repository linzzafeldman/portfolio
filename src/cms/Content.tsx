import { displayDetails } from './projectDetails';
import { useRef } from 'react';
import { MapPin } from 'lucide-react';
import { Home } from '../components/Home';
import { WorksGallery } from '../components/WorksGallery';
import { ExhibitionDetail } from '../components/ExhibitionDetail';
import { ArtIndexRow } from '../components/ArtIndexRow';
import { ProjectGallery } from '../components/ProjectGallery';
import { PortfolioLogos } from '../components/PortfolioLogos';
import { DotGrid } from '../components/DotGrid';
import { DotPatternCanvas } from '../components/DotPatternCanvas';
import { useDotReadingMask } from '../components/useDotReadingMask';
import { safeHref, type Section } from './model';
import { InlineText } from './RichText';
import { media } from './assets';

function Paragraphs({ body, lead = false }: { body: string; lead?: boolean }) {
  return body
    .split(/\n\s*\n/)
    .filter(Boolean)
    .map((p, i) => {
      if (p.startsWith('## '))
        return (
          <h3 key={i} className="type-subheading">
            {p.slice(3)}
          </h3>
        );
      return (
        <p key={i} className={lead && i === 0 ? 'type-lead' : undefined}>
          <InlineText text={p} />
        </p>
      );
    });
}

type Intro = Extract<Section, { kind: 'intro' }>;

function PortfolioContacts({ s, showLocation = false }: { s: Intro; showLocation?: boolean }) {
  return (
    <div className="portfolio-contact">
      {showLocation && s.location?.trim() && (
        <p className="portfolio-location">
          <MapPin aria-hidden="true" size="1.1em" strokeWidth={1.75} />
          {s.location}
        </p>
      )}
      {s.email && <a className="portfolio-email" href={'mailto:' + s.email}>{s.email}</a>}
      {s.phone && (
        <p className="portfolio-phone">
          <a href={safeHref(s.href)}>{s.phone}</a> <span>{s.note}</span>
        </p>
      )}
    </div>
  );
}

export function PortfolioFooter({ s }: { s: Intro }) {
  if (!s.email && !s.phone) return null;
  return (
    <footer className="site-frame portfolio-footer">
      <div className="portfolio-section">
        <h2 className="type-page">{s.contactTitle}</h2>
        <PortfolioContacts s={s} />
      </div>
    </footer>
  );
}

function PortfolioIntro({ s }: { s: Intro }) {
  const cvHref = safeHref(s.cvHref?.trim() ?? '');
  const bio = useRef<HTMLDivElement>(null);
  const stage = useRef<HTMLElement>(null);
  const mode = s.dotAnimation ?? 'Cloud';
  useDotReadingMask(stage, bio);
  return (
    <section id="intro" className="portfolio-hero" ref={stage} data-dim-copy="true">
      {mode === 'Cloud' || mode === 'Lens' ? <DotGrid mode={mode} copy={bio} /> :
        mode !== 'off' && <DotPatternCanvas mode={mode} />}
      <div className="portfolio-intro site-frame">
        <div ref={bio} className="portfolio-bio">
          <div className="portfolio-profile">
            <h1 className="type-display">{s.title}</h1>
            <div>
              <p className="portfolio-summary type-lead">{s.summary}</p>
              {s.specialties?.trim() && <p className="portfolio-specialties type-cv">{s.specialties}</p>}
            </div>
            <div className="portfolio-description">
              <Paragraphs body={s.body ?? ''} />
            </div>
            {s.tools?.trim() && (
              <div className="portfolio-tools">
                {s.toolsTitle && <h2>{s.toolsTitle}</h2>}
                <p className="type-cv">{s.tools}</p>
              </div>
            )}
          </div>
          <PortfolioContacts s={s} showLocation />
          <div className="portfolio-actions">
            <a className="portfolio-art-link type-menu-small" href={cvHref} target="_blank" rel="noopener noreferrer"
              aria-disabled={!cvHref || undefined} role={cvHref ? undefined : 'link'}>
              {s.cvTitle} <span aria-hidden="true">↗</span>
            </a>
            {s.email && (
              <a className="type-menu-small" href={'mailto:' + s.email}>
                {s.contactLabel} <span aria-hidden="true">↗</span>
              </a>
            )}
          </div>
        </div>
        <div className="portfolio-portrait">
          {s.image && <img src={media(s.image)} alt={s.alt} width={1024} height={1024} />}
        </div>
      </div>
    </section>
  );
}

export function Content({ section: s, position, galleryLabel }: {
  section: Section; position: number; galleryLabel?: string;
}) {
  switch (s.kind) {
    case 'guide':
      return null; // DesignSystem renders its interactive chapters.
    case 'text':
      return (
        <section className="site-frame">
          <div
            className={
              s.layout === 'columns' ? 'mt-16 pt-16 border-t border-black art-bio-section' : 'mt-6'
            }
          >
            {s.title && (
              <h2 className={s.layout === 'columns' ? 'mb-8 type-subheading' : 'mb-12 type-page'}>
                {s.title}
              </h2>
            )}
            <div className="max-w-2xl space-y-6">
              <Paragraphs body={s.body} />
            </div>
          </div>
        </section>
      );
    case 'image':
      return (
        <figure className="site-frame cms-figure">
          {s.title && <h2 className="type-subheading">{s.title}</h2>}
          {s.image && <img src={media(s.image)} alt={s.alt} loading="lazy" />}
          {s.caption && <figcaption>{s.caption}</figcaption>}
        </figure>
      );
    case 'works':
      return (
        <div className="site-frame art-detail">
          {s.title && <h2 className="type-page">{s.title}</h2>}
          {s.works.length > 0 && (
            <WorksGallery
              galleryLabel={galleryLabel || s.title}
              artworks={s.works.map((work, i) => ({
                ...work,
                id: String(i),
                images: work.images.map(media),
              }))}
            />
          )}
        </div>
      );
    case 'project':
      return (
        <section className="site-frame art-detail">
          <a className="inline-block mb-12 type-menu-small" href="/projects">
            {s.back}
          </a>
          <div className="mb-12">
            <h2 className="mb-4 type-page">{s.title}</h2>
            <p className="mb-2 type-metadata">{displayDetails(s)}</p>
            <div className="max-w-2xl mt-6 space-y-6">
              <Paragraphs body={s.body} />
            </div>
          </div>
        </section>
      );
    case 'index':
      return (
        <section className="site-frame">
          <h2 className="mb-12 type-page">{s.title}</h2>
          <div className="art-index">
            {s.items.map((item, i) => (
              <ArtIndexRow
                key={i}
                {...item}
                metadata={displayDetails(item)}
                href={safeHref(item.href)}
                image={media(item.image)}
                id={'card-' + position + '-' + i}
              />
            ))}
          </div>
        </section>
      );
    case 'exhibition':
      return (
        <ExhibitionDetail
          {...s}
          cover={media(s.cover)}
          coverAlt={s.alt}
          gallery={s.gallery.map(media)}
          photoCredit={s.credit}
        >
          <Paragraphs body={s.body} lead />
        </ExhibitionDetail>
      );
    case 'contact': {
      const links = (named: boolean) =>
        s.links
          .filter((link) => Boolean(link.label) === named)
          .map((link, i) => (
            <div key={i}>
              {link.label && <p className="type-metadata mb-2">{link.label}</p>}
              {link.note && <p>{link.note}</p>}
              <a
                href={safeHref(link.href)}
                target={/^https?:/.test(link.href) ? '_blank' : undefined}
                rel="noopener noreferrer"
              >
                {link.text}
              </a>
            </div>
          ));
      return (
        <section className="site-frame">
          <h2 className="mb-12 type-page">{s.title}</h2>
          <div className="art-contact">
            <div>
              <Paragraphs body={s.body} />
            </div>
            <div className="space-y-6 pt-12 border-t border-black">{links(true)}</div>
            <div className="space-y-4 pt-12 border-t border-black">
              <h3 className="type-metadata mb-4">{s.linksTitle}</h3>
              {links(false)}
            </div>
          </div>
        </section>
      );
    }
    case 'slideshow':
      return s.slides.length ? (
        <Home
          slides={s.slides.map((slide, i) => ({
            id: i + 1,
            src: media(slide.src),
            mobile: media(slide.mobile),
          }))}
        />
      ) : null;
    case 'intro':
      return <PortfolioIntro s={s} />;
    case 'cases':
      return (
        <div className="site-frame">
          <section className="portfolio-section" id={s.anchor}>
            <h2 className="type-page">{s.title}</h2>
            {!!s.projects.length && (
              <ProjectGallery
                section={s.label}
                projects={s.projects.map((p, index) => {
                  const workflow = s.anchor === 'ai-workflow';
                  const sections = workflow
                    ? p.sections.filter(item => item.text.trim() || item.images.some(image => image?.src || image?.caption?.trim()))
                    : p.sections;
                  const credits = workflow ? p.credits.filter(c => c.text.trim()) : p.credits;
                  return {
                    ...p,
                    number: String(index + 1).padStart(3, '0'),
                    credits: credits.map(c => [c.label, c.text] as [string, string]),
                    sections,
                    cardOnly: workflow && !sections.length && !credits.length && !p.cover.some(image => image?.src),
                  };
                })}
              />
            )}
          </section>
        </div>
      );
    case 'logos':
      return (
        <div className="site-frame">
          <section className="portfolio-section" id={s.anchor}>
            <h2 className="type-page">{s.title}</h2>
            <PortfolioLogos logos={s.logos} />
          </section>
        </div>
      );
  }
}
