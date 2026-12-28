import type { Section, SiteCase, SiteLogo } from './model';

const picture = { src: '', alt: '', video: false };
export function newDesignProject(): SiteCase {
  return {
    name: '',
    tone: 'dark',
    showArtworkPreviews: true,
    darkenCard: false,
    credits: [],
    cover: [],
    sections: [],
  };
}
export function newLogo(): SiteLogo {
  return {
    id: crypto.randomUUID(),
    description: '',
    image: '',
    client: '',
    brand: '',
    studio: '',
    tone: 'dark',
    blackSrc: '',
    whiteSrc: '',
    mockups: [],
    showBuyButton: true,
  };
}
export function arrayItem(field: string, parent: string): unknown {
  switch (field) {
    case 'samples':
      return { label: '', text: '', href: '/', body: '' };
    case 'diagrams':
      return { label: '' };
    case 'groups':
      return { title: '', specimens: [] };
    case 'specimens':
      return { role: 'body', label: '', usage: '', sample: '', dark: false };
    case 'examples':
      return { title: '', body: '' };
    case 'swatches':
      return { label: '', colour: '#ffffff' };
    case 'modes':
      return { name: '', range: '', size: '', description: '' };
    case 'works':
      return { title: '', description: '', images: [] };
    case 'items':
      return { title: '', href: '', image: '', metadata: '', description: '' };
    case 'slides':
      return { src: '', mobile: '' };
    case 'cv':
      return { dates: '', role: '', company: '' };
    case 'links':
      return { label: '', note: '', text: '', href: '' };
    case 'credits':
      return { label: '', text: '' };
    case 'projects':
      return newDesignProject();
    case 'sections':
      return { title: '', text: '', images: [] };
    case 'logos':
      return newLogo();
    case 'images':
      return parent === 'works' ? '' : { ...picture };
    case 'gallery':
      return '';
    default:
      return { ...picture };
  }
}
export function sectionTemplate(kind: Section['kind']): Section {
  switch (kind) {
    case 'guide':
      return {
        kind,
        variant: 'links',
        anchor: 'chapter-' + crypto.randomUUID().slice(0, 6),
        title: '',
        body: '',
        afterword: '',
        samples: [],
      };
    case 'text':
      return { kind, title: '', body: '', layout: 'columns' };
    case 'image':
      return { kind, title: '', image: '', alt: '', caption: '' };
    case 'project':
      return { kind, title: '', back: '← BACK TO PROJECTS', year: '', medium: '', body: '' };
    case 'works':
      return { kind, title: '', works: [] };
    case 'index':
      return { kind, title: '', items: [] };
    case 'exhibition':
      return {
        kind,
        title: '',
        back: '← BACK TO EXHIBITIONS',
        dates: '',
        location: '',
        curator: '',
        cover: '',
        alt: '',
        body: '',
        gallery: [],
        credit: '',
      };
    case 'contact':
      return { kind, title: '', body: '', linksTitle: 'Links', links: [] };
    case 'slideshow':
      return { kind, slides: [] };
    case 'intro':
      return {
        kind,
        title: '',
        summary: '',
        specialties: '',
        body: '',
        location: '',
        cvTitle: 'View full CV',
        cvHref: '',
        contactLabel: 'Get in touch',
        cv: [],
        toolsTitle: 'Tools',
        tools: '',
        contactTitle: 'Contact',
        email: '',
        phone: '',
        href: '',
        note: '',
        image: '',
        alt: '',
      };
    case 'cases':
      return {
        kind,
        title: '',
        label: '',
        anchor: 'section-' + crypto.randomUUID().slice(0, 8),
        projects: [],
      };
    case 'logos':
      return {
        kind,
        title: '',
        label: '',
        anchor: 'logos-' + crypto.randomUUID().slice(0, 8),
        logos: [],
      };
  }
}
