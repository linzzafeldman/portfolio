import { useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import logo from '../../favicon.svg';
import { Gallery } from '../components/Gallery';
import artwork from '../images/projects/frequencies/004_OlgaFeldman_AsAboveSoBelow.jpg';
import { DotLab } from './DotLab';
import '../imageInteractions';
import '../index.css';
import '../styles/globals.css';
import '../styles/portfolio.css';
import './system.css';

const index = [
  ['palette', 'Colour'], ['type', 'Typography'], ['links', 'Navigation & links'],
  ['layout', 'Responsive layout'], ['blocks', 'Content blocks'], ['motion', 'Dot grid & motion'],
];
const colours = [
  ['Art canvas', '#FFFFFF'], ['Art ink', '#000000'], ['Portfolio canvas', '#080808'],
  ['Project tile', '#151515'], ['Divider', '#424242'], ['Muted text', '#B3B3B3'], ['Portfolio text', '#DEDEDE'],
];
const blocks = [
  ['Art homepage', 'A full-bleed slideshow begins below the fixed header. Still images and looping video fill the viewport. Slides advance every five seconds, with a crossfade when motion is enabled.'],
  ['Project & exhibition lists', 'Make each row a single link. Set the title in uppercase, then show the year and medium for projects, or dates and place for exhibitions. Follow with a short description and a hairline divider.'],
  ['Artwork gallery', 'Show one work in a square frame, or pair a lead image with detail tiles. Place the title and medium beneath. Selecting a work opens a lightbox with the full image or video.'],
  ['Portfolio intro', 'Pair the name, professional line, CV and contact details with a circular portrait. Place the portrait below the text on phones and alongside it from tablet width.'],
  ['Commercial work', 'Order the sections as Branding projects, AI workflow, Packaging and Logos. Keep the tiles at 4:3. Stack them on phones, pair them on tablets, and show the three workflow stages in one row on desktop.'],
  ['Logo cards', 'Use the responsive logo grid below the commercial sections. Round the corners with --logo-card-radius (0.625 rem / 10 px). Place the three-digit position at the lower left. Centre the logo at 85% scale and ease it to 100% on hover over 300 ms.'],
  ['CV & contact', 'Align dates in a narrow column. Set the role in bold and the company in light Inter, separated by a space. Keep the email and WhatsApp contact together in the commercial intro.'],
];
const work = [{ id: 'as-above', imageUrl: artwork, title: '004. As Above So Below.', description: '50 cm. Acrylic on canvas. 2017.' }];

function DesignSystem() {
  const [active, setActive] = useState('palette');
  useEffect(() => {
    const sections = index.map(([id]) => document.getElementById(id)!);
    const update = () => {
      const selected = sections.filter(el => el.getBoundingClientRect().top <= window.innerHeight * .35).pop();
      setActive((selected || sections[0]).id);
    };
    document.getElementById(location.hash.slice(1))?.scrollIntoView();
    update();
    window.addEventListener('scroll', update, { passive: true });
    return () => window.removeEventListener('scroll', update);
  }, []);
  return <div className="ds" id="top">
    <header className="ds-bar"><div className="site-frame">
      <a className="ds-brand menu-label" href="/"><img src={logo} alt="" /> OLGA FELDMAN</a>
      <a href="#motion" className="menu-label">Motion studies ↓</a>
    </div></header>
    <main className="site-frame">
      <header className="ds-intro">
        <div><h1>Design system</h1><p>The visual language of Olga Feldman’s art website and commercial portfolio.</p></div>
        <img src={artwork} alt="Detail from As Above So Below by Olga Feldman" />
      </header>
      <div className="ds-layout">
        <nav className="ds-index" aria-label="Design system sections">{index.map(([id,title]) =>
          <a key={id} className="menu-label" href={'#'+id} aria-current={active===id ? 'location' : undefined}>{title}</a>)}</nav>
        <div className="ds-chapters">
          <section id="palette"><h2>Colour</h2>
            <p>Art pages use black type on white. The commercial portfolio uses light grey on near-black, with brighter links on hover.</p>
            <div className="ds-swatches">{colours.map(([label,hex]) => <figure key={label}><i style={{background:hex}}/><figcaption>{label}<small>{hex}</small></figcaption></figure>)}</div>
          </section>
          <section id="type"><h2>Typography</h2>
            <p>Geologica carries the headings and navigation. Inter carries paragraphs, captions, dates, contact details and inline links.</p>
            <div className="ds-specimen portfolio-page"><div className="portfolio-intro"><div><span className="ds-caption">Portfolio · Display</span><div className="ds-display-sample">Olga Feldman</div></div></div>
              <p>Geologica 400 · 44–128 px · line height 1.05 · tracking −0.055 em</p></div>
            <dl className="ds-rows">
              <dt>Section heading</dt><dd>Portfolio headings use Geologica 400 at 32–80 px. Keep the project category in sentence case.</dd>
              <dt>Art index heading</dt><dd>Set PROJECTS and EXHIBITIONS in uppercase at 1.75 times the body size with 0.05 em tracking. List titles use 1.125 times the body size.</dd>
              <dt>Menu & wordmark</dt><dd className="menu-label">GEOLOGICA LIGHT · 300 · 0.05 EM</dd>
              <dt>Body & metadata</dt><dd>Inter steps from 16 to 20 px for running text. Limit long art passages to 65 characters per line. Use lower contrast for dates, media and locations.</dd>
            </dl>
          </section>
          <section id="links"><h2>Navigation & links</h2>
            <p>The fixed header pairs the circular mark with the wordmark. Art menu items open pages. Commercial menu items jump to sections, followed by a compact return link.</p>
            <div className="ds-pair">
              <div className="ds-sample"><h3>Art</h3><a className="menu-label" href="/projects">PROJECTS</a><p>Read the <a href="/about">artist bio</a>.</p></div>
              <div className="ds-sample portfolio-page"><h3>Portfolio</h3><a href="/" className="portfolio-art-link menu-label"><span aria-hidden="true">←</span> BACK TO ART</a></div>
            </div>
            <p>Underline links within prose. Art text links fade on hover and menu items reach full opacity. On the dark portfolio, links turn white on hover and keyboard focus. Art and portfolio share a compact menu below 1024 px. From laptop width, section links sit beside the wordmark.</p>
          </section>
          <section id="layout"><h2>Responsive layout</h2>
            <p>Use the width of the browser viewport in CSS pixels. Display and section headings scale fluidly, while body type and column counts change at the three thresholds below.</p>
            <p className="ds-current-mode">Current layout · </p>
            <div className="ds-modes">
              {[
                ['Mobile', 'Below 768 px', '16 px body', 'Stack intro and project tiles. Pair logo cards and gallery thumbnails.'],
                ['Tablet', '768–1023 px', '17 px body', 'Pair the intro, use two project columns and three logo columns. Place artwork details beside the lead image.'],
                ['Laptop', '1024–1919 px', '18 px body', 'Allocate 56% of the intro grid to the bio and 44% to the portrait after the gap. Keep the name on one line and align the bio to the top. On short laptop windows, tighten spacing and set CV text to 16 px so the phone stays in view. Use three workflow columns and four logo columns. Align art index titles, dates and descriptions across each row.'],
                ['Wide desktop', '1920 px and up', '20 px body', 'Expand the site frame from 1280 to 1696 px. Give the intro text more space and show six logo columns.'],
              ].map(([name, range, body, layout]) => <div key={name}><h3>{name}</h3><p>{range} · {body}</p><p>{layout}</p></div>)}
            </div>
            <div className="ds-diagrams" aria-label="Section layouts at this viewport">
              {[
                { label: 'Split intro', grid: 'ds-intro-grid', tiles: 2 },
                { label: 'Branding & packaging', grid: 'portfolio-gallery', tiles: 2 },
                { label: 'AI workflow', grid: 'portfolio-gallery portfolio-workflow', tiles: 3 },
                { label: 'Logos', grid: 'portfolio-gallery portfolio-logos', tiles: 6 },
              ].map(({ label, grid, tiles }) => <figure key={label}>
                <div aria-hidden="true" className={grid}>{Array.from({ length: tiles }, (_, i) => <i key={i} />)}</div>
                <figcaption>{label}</figcaption>
              </figure>)}
            </div>
            <p>Keep header and content edges aligned. Side gutters grow from 16–24 px on phones to 32 px on tablets, 32–56 px on laptops and 64 px on wide screens. Section spacing scales from 40 to 112 px.</p>
          </section>
          <section id="blocks"><h2>Content blocks</h2>
            <dl className="ds-rows">{blocks.map(([title, body])=><div key={title}><dt>{title}</dt><dd>{body}</dd></div>)}</dl>
            <div className="ds-pair">
              <div className="ds-artwork"><Gallery artworks={work}/></div>
              <div className="ds-sample portfolio-page"><h3>Selected CV</h3><dl className="portfolio-cv"><dt>2023–present</dt><dd><strong>Senior Brand Designer</strong> Panda Trading System</dd></dl></div>
            </div>
          </section>
          <section id="motion"><h2>Dot grid & motion</h2><p>Choose a study and move the pointer across the field. On a touch screen, tap to set its centre.</p><DotLab/></section>
        </div>
      </div>
    </main>
    <footer className="site-frame"><a className="menu-label" href="#top">Back to top ↑</a></footer>
  </div>;
}
createRoot(document.getElementById('root')!).render(<DesignSystem/>);
