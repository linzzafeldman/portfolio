import { useLayoutEffect, useRef } from 'react';
import { createRoot } from 'react-dom/client';
import { DotGrid } from './components/DotGrid';
import { Navigation } from './components/Navigation';
import { ProjectGallery } from './components/ProjectGallery';
import { aiWorkflowStages } from './portfolioAiWorkflow';
import { brandingProjects } from './portfolioBranding';
import { packagingProjects } from './portfolioPackaging';
import { PortfolioLogos } from './components/PortfolioLogos';
import './imageInteractions';
import './index.css';
import './styles/globals.css';
import './styles/portfolio.css';

const sections = [
  { id: 'branding', label: 'Branding', title: 'Branding projects', projects: brandingProjects },
  { id: 'ai-workflow', label: 'AI workflow', title: 'AI workflow', projects: aiWorkflowStages },
  { id: 'packaging', label: 'Packaging', title: 'Packaging', projects: packagingProjects },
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
        brandLabel="DESIGN PORTFOLIO"
        endLink={
          <a className="portfolio-art-link type-menu-small" href="/">
            <span aria-hidden="true">←</span> BACK TO ART
          </a>
        }
      />
      <main className="portfolio">
        <section id="intro" className="portfolio-hero" aria-labelledby="portfolio-title">
          <DotGrid mode="Cloud" copy={bio} />
          <div className="portfolio-intro site-frame">
            <div ref={bio} className="portfolio-bio">
              <h1 className="type-display" id="portfolio-title">Olga Feldman</h1>
              <p className="portfolio-summary type-lead">brand designer, art director, AI workflow</p>
              <h2 className="portfolio-label type-label">Selected CV</h2>
              <dl className="portfolio-cv type-cv">
                <dt>2023–present</dt><dd><strong>Senior Brand Designer</strong> Panda Trading System</dd>
                <dt>2022–2023</dt><dd><strong>Senior Brand Designer</strong> GET IT Business Consulting</dd>
                <dt>2019–2022</dt><dd><strong>Independent Art Director and Graphic Designer</strong></dd>
                <dt>2018–2019</dt><dd><strong>Art Director</strong> Coruna Branding</dd>
                <dt>2016–2018</dt><dd><strong>Art Director</strong> Jekyll&amp;Hyde</dd>
                <dt>2013–2016</dt><dd><strong>Graphic Designer</strong> Studio Dezzza</dd>
              </dl>
              <h2 className="portfolio-label type-label">Tools</h2>
              <p className="portfolio-tools type-cv">
                Adobe Creative Suit (Photoshop, Illustrator, InDesign), Figma.<br />
                AI: Claude Code, Midjourney, Higgsfield, Magnific.
              </p>
              <div className="portfolio-contact">
                <h2 className="portfolio-label type-label">Contact</h2>
                <a className="portfolio-email" href="mailto:linzza.feldman@gmail.com">linzza.feldman@<wbr />gmail.com</a>
                <p className="portfolio-phone"><a href="https://wa.me/972534819449">+972 53 481 9449</a> <span>WhatsApp only</span></p>
              </div>
            </div>
            <div className="portfolio-portrait">
              <img src="/portfolio/olga-feldman.webp" alt="Olga Feldman" width={1024} height={1024} />
            </div>
          </div>
        </section>
        <div className="site-frame">
          {sections.map(({ id, label, title, projects }) => (
            <section id={id} key={id} className="portfolio-section" aria-labelledby={id + '-title'}>
              <h2 className="type-page" id={id + '-title'}>{title}</h2>
              {projects ? <ProjectGallery section={label} projects={projects} /> : <PortfolioLogos />}
            </section>
          ))}
        </div>
      </main>
    </>
  );
}

createRoot(document.getElementById('root')!).render(<Portfolio />);
