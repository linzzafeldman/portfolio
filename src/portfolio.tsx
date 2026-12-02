import { useLayoutEffect, useRef } from 'react';
import { createRoot } from 'react-dom/client';
import { DotGrid } from './components/DotGrid';
import { Navigation } from './components/Navigation';
import { PortfolioLogos } from './components/PortfolioLogos';
import './imageInteractions';
import './index.css';
import './styles/globals.css';
import './styles/portfolio.css';

const sections = [
  { id: 'branding', label: 'Branding', title: 'Branding projects', slots: ['GET IT', 'NOTIX'] },
  { id: 'ai-workflow', label: 'AI workflow', title: 'AI workflow', slots: ['Exploration', 'Development', 'Output'] },
  { id: 'packaging', label: 'Packaging', title: 'Packaging', slots: ['NMP cookware', 'Russian Bread'] },
  { id: 'logos', label: 'Logos', title: 'Logos' },
];

const sectionLinks = sections.map(({ id, label }) => ({ id, label: label.toUpperCase(), href: '#' + id }));

function Portfolio() {
  const bio = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    document.getElementById(window.location.hash.slice(1))?.scrollIntoView();
  }, []);

  return (
    <>
      <Navigation
        links={sectionLinks}
        homeHref="#intro"
        mobileBreakpoint={1040}
        endLink={
          <a className="portfolio-art-link" href="/">
            <span aria-hidden="true">←</span> BACK TO ART
          </a>
        }
      />
      <main className="portfolio">
        <section id="intro" className="portfolio-hero" aria-labelledby="portfolio-title">
          <DotGrid mode="Cloud" copy={bio} hoverRadiusScale={1.3} />
          <div className="portfolio-intro portfolio-content max-w-7xl mx-auto px-8">
            <div ref={bio} className="portfolio-bio">
              <p className="portfolio-label">Design portfolio</p>
              <h1 id="portfolio-title">Olga Feldman</h1>
              <p className="portfolio-summary">brand designer, art director, AI workflow</p>
              <h2 className="portfolio-label">Selected CV</h2>
              <dl className="portfolio-cv">
                <dt>2023–present</dt><dd><strong>Senior Brand Designer</strong> Panda Trading System</dd>
                <dt>2022–2023</dt><dd><strong>Senior Brand Designer</strong> GET IT Business Consulting</dd>
                <dt>2019–2022</dt><dd><strong>Independent Art Director and Graphic Designer</strong></dd>
                <dt>2018–2019</dt><dd><strong>Art Director</strong> Coruna Branding</dd>
                <dt>2016–2018</dt><dd><strong>Art Director</strong> Jekyll&amp;Hyde</dd>
                <dt>2013–2016</dt><dd><strong>Graphic Designer</strong> Studio Dezzza</dd>
              </dl>
              <h2 className="portfolio-label">Contact</h2>
              <a className="portfolio-email" href="mailto:linzza.feldman@gmail.com">linzza.feldman@gmail.com</a>
              <p className="portfolio-phone"><a href="https://wa.me/972534819449">+972 53 481 9449</a> <span>WhatsApp only</span></p>
            </div>
            <img className="portfolio-portrait" src="/portfolio/olga-feldman.webp" alt="Olga Feldman" width={1024} height={1024} />
          </div>
        </section>
        <div className="portfolio-content max-w-7xl mx-auto px-8">
          {sections.map(({ id, title, slots }) => (
            <section id={id} key={id} className="portfolio-section" aria-labelledby={id + '-title'}>
              <h2 id={id + '-title'}>{title}</h2>
              {slots ? (
                <div className="portfolio-gallery" style={{ gridTemplateColumns: `repeat(${slots.length}, minmax(0, 1fr))` }}>
                  {slots.map(slot => <div key={slot} className="portfolio-placeholder"><span>{slot}</span></div>)}
                </div>
              ) : <PortfolioLogos />}
            </section>
          ))}
        </div>
      </main>
    </>
  );
}

createRoot(document.getElementById('root')!).render(<Portfolio />);
