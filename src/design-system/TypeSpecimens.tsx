import { useLayoutEffect, useRef, useState, type ReactNode } from 'react';

type Specimen = { role: string; label: string; usage: string; sample: ReactNode; dark?: boolean };

const groups: { title: string; items: Specimen[] }[] = [
  { title: 'Headings', items: [
    { role: 'display', dark: true, label: 'Display', sample: 'Olga Feldman', usage: 'Portfolio name. Scales from 44 to 128 px and fits the bio column on laptops.' },
    { role: 'page', label: 'h2.type-page', sample: <>Branding projects<br />PROJECTS</>, usage: 'Portfolio section titles and art page titles. Uppercase, 1.75 × body.' },
    { role: 'subheading', label: 'Art section', sample: 'ARTIST STATEMENT', usage: 'Sections within the artist bio and project texts. 1.375 × body.' },
    { role: 'list', label: 'List title', sample: 'FREQUENCIES', usage: 'Project and exhibition listings. 1.125 × body.' },
    { role: 'artwork', label: 'Artwork title', sample: '004. As Above So Below.', usage: 'Gallery captions and artwork detail overlays. 1.125 × body.' },
  ] },
  { title: 'Reading & credits', items: [
    { role: 'lead', label: 'Introduction', sample: 'brand designer, art director, AI workflow', usage: 'Professional line below the portfolio name. Geologica at 1.125 × body, with 24–32 px of space above.' },
    { role: 'body', label: 'Body & links', sample: <>Read the <a href="/about">artist bio</a>.</>, usage: 'Paragraphs, contact details and links. Prose links are underlined.' },
    { role: 'metadata', label: 'Metadata', sample: '2024 | Israel', usage: 'Dates, media, locations, contact labels and artwork descriptions. Body size at 65% opacity.' },
    { role: 'cv', dark: true, label: 'CV entry', sample: <dl className="portfolio-cv"><dt>2023–present</dt><dd><strong>Senior Brand Designer</strong> Panda Trading System</dd></dl>, usage: 'Dates and employers use weight 200, roles use 700. Uses a 16 px base on short laptops.' },
  ] },
  { title: 'Navigation & labels', items: [
    { role: 'menu', label: 'Navigation', sample: 'Projects', usage: 'Desktop navigation, wordmark and return links on art detail pages.' },
    { role: 'menu-large', label: 'Expanded navigation', sample: 'Exhibitions', usage: 'Menu overlay below 1024 px. 1.375 × body.' },
    { role: 'menu-small', label: 'Compact navigation', sample: '← Back to art', usage: 'Return link to the art site and the design-system index. Uses the caption size.' },
    { role: 'label', label: 'Label', sample: 'Selected CV', usage: 'Small headings for Selected CV and Contact.' },
    { role: 'caption', label: 'Caption', sample: 'Exploration', usage: 'Commercial project tiles. Size is 80% of body, with a 13 px minimum.' },
    { role: 'number', label: 'Index number', sample: '001', usage: 'Logo card numbers. Caption size with equal-width digits.' },
  ] },
];

function metrics(element: HTMLElement) {
  const css = getComputedStyle(element);
  const size = parseFloat(css.fontSize);
  const round = (n: number) => Number(n.toFixed(3));
  const tracking = parseFloat(css.letterSpacing) || 0;
  return [css.fontFamily.split(',')[0].replace(/["']/g, ''), css.fontWeight,
    round(size) + ' px', round(parseFloat(css.lineHeight) / size) + ' line height',
    round(tracking / size) + ' em tracking'].join(' · ');
}

export function TypeSpecimens() {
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
    <p>Geologica sets headings, introductions and navigation. Inter sets running text, credits and labels. Body text steps from 16 px on phones to 17 px on tablets, 18 px on laptops and 20 px on wide desktops. Each specimen shows its font settings at this viewport.</p>
    {groups.map(group => <div key={group.title} className="ds-type-group">
      <h3 className="type-label">{group.title}</h3>
      {group.items.map(({ role, label, usage, sample, dark }) => {
        const Sample = role === 'body' ? 'p' : 'div';
        return <figure className="ds-type-row" key={role}>
          <figcaption>{label}<span>{usage}</span></figcaption>
          <div className={dark ? 'ds-type-panel portfolio-page' : undefined}>
            <Sample className={'type-' + role} data-type={role}>{sample}</Sample>
            <small className="type-caption">{specs[role]}</small>
          </div>
        </figure>;
      })}
    </div>)}
  </div>;
}
