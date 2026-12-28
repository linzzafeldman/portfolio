import type { Pattern } from '../design-system/dotPatterns';
import type { ArtworkDetails } from './projectDetails';
import type { PortfolioProject } from '../portfolioProject';
import type { Logo } from '../portfolioLogos';

export type Picture = { src: string; alt: string; video?: boolean };
export type SiteCase = Omit<PortfolioProject, 'credits' | 'number'> & {
  credits: { label: string; text: string }[];
};
export type SiteLogo = Logo & { image: string };
export type SpecimenGroup = {
  title: string;
  specimens: {
    role: string;
    label: string;
    usage: string;
    sample: string;
    dark: boolean;
    job?: string;
    company?: string;
  }[];
};
export type GuideSection = { kind: 'guide'; anchor: string; title: string } & (
  | { variant: 'header'; image: string; alt: string; body: string }
  | { variant: 'palette'; body: string; swatches: { label: string; colour: string }[] }
  | { variant: 'type'; body: string; groups: SpecimenGroup[] }
  | {
      variant: 'links';
      body: string;
      afterword: string;
      samples: { label: string; text: string; href: string; body: string }[];
    }
  | {
      variant: 'layout';
      diagrams: { label: string }[];
      body: string;
      afterword: string;
      modes: { name: string; range: string; size: string; description: string }[];
    }
  | {
      variant: 'blocks';
      cvTitle: string;
      dates: string;
      job: string;
      company: string;
      image: string;
      workTitle: string;
      caption: string;
      examples: { title: string; body: string }[];
    }
  | { variant: 'motion'; body: string; cloudNote: string; maskNote: string; sourceText: string }
);
export type Section =
  | GuideSection
  | { kind: 'text'; title: string; body: string; layout: string }
  | { kind: 'image'; title: string; image: string; alt: string; caption: string }
  | { kind: 'works'; title: string; works: { title: string; description: string; images: string[] }[] }
  | ({ kind: 'project'; back: string; title: string; body: string } & ArtworkDetails)
  | {
      kind: 'exhibition';
      back: string;
      title: string;
      dates: string;
      dateRange?: { start: string; end: string };
      location: string;
      curator: string;
      cover: string;
      alt: string;
      body: string;
      gallery: string[];
      credit: string;
    }
  | {
      kind: 'index';
      title: string;
      items: ({ title: string; href: string; image: string; description: string } & ArtworkDetails)[];
    }
  | {
      kind: 'contact';
      title: string;
      body: string;
      linksTitle: string;
      links: { label: string; note: string; text: string; href: string }[];
    }
  | { kind: 'slideshow'; slides: { src: string; mobile: string }[] }
  | {
      kind: 'intro';
      dotAnimation?: Pattern | 'off';
      title: string;
      summary: string;
      specialties?: string;
      body: string;
      location: string;
      cvTitle: string;
      cvHref: string;
      contactLabel: string;
      cv: { dates: string; role: string; company: string }[];
      toolsTitle: string;
      tools: string;
      contactTitle: string;
      email: string;
      phone: string;
      href: string;
      note: string;
      image: string;
      alt: string;
    }
  | { kind: 'cases'; title: string; label: string; anchor: string; projects: SiteCase[] }
  | { kind: 'logos'; title: string; label: string; anchor: string; logos: SiteLogo[] };

export interface SitePage {
  path: string;
  label: string;
  title: string;
  description: string;
  menu: boolean;
  dark: boolean;
  brand?: string;
  jumpLabel?: string;
  back?: string;
  sections: Section[];
}
export interface Site {
  version: 1;
  brand: string;
  pages: SitePage[];
}

export function isArtCatalogue(path: string) {
  return path === '/projects' || path === '/exhibitions';
}

export function withCatalogueCard(catalogue: SitePage, page: SitePage): SitePage {
  const indexes = catalogue.sections.filter(section => section.kind === 'index');
  if (indexes.some(index => index.items.some(card => card.href === page.path))) return catalogue;

  const card = { title: page.label, href: page.path, image: '', metadata: '', description: '' };
  const first = indexes[0];
  const sections: Section[] = first
    ? catalogue.sections.map(section => section === first ? { ...first, items: [...first.items, card] } : section)
    : [...catalogue.sections, { kind: 'index', title: catalogue.label, items: [card] }];
  return { ...catalogue, sections };
}

export function duplicateCardLinks(catalogue: SitePage) {
  const seen = new Set<string>();
  const duplicates = new Set<string>();
  for (const section of catalogue.sections) {
    if (section.kind !== 'index') continue;
    for (const card of section.items) {
      const href = card.href.trim().replace(/\/$/, '');
      if (seen.has(href)) duplicates.add(href);
      seen.add(href);
    }
  }
  return duplicates;
}

export function safeHref(value: string) {
  if (/^(?:\/(?![\/\\])|#|https?:\/\/|mailto:|tel:)/i.test(value) && !/[\u0000-\u001f\\]/.test(value))
    return value;
  return undefined;
}

export function validate(site: Site) {
  const paths = new Set<string>();
  if (site.version !== 1 || !site.pages.some((p) => p.path === '/')) throw Error('page');
  for (const p of site.pages) {
    if (paths.has(p.path)) throw Error('page');
    paths.add(p.path);
    const issue = pageIssue(p);
    if (issue) throw Error(issue.code);
  }
}

export function pageIssue(p: SitePage): { code: string; section?: number } | undefined {
  if (!p.label.trim() || !p.title.trim()) return { code: 'page' };
  const anchors = new Set<string>();
  for (const [section, s] of p.sections.entries()) {
    if ('anchor' in s) {
      if (!/^[a-z][a-z0-9-]*$/.test(s.anchor) || anchors.has(s.anchor) || s.anchor === 'intro')
        return { code: 'anchor', section };
      anchors.add(s.anchor);
    }
    if (
      s.kind === 'works' &&
      s.works.some((w) => !w.title.trim() || !w.images.length || w.images.some((i) => !i))
    )
      return { code: 'work', section };
    if (s.kind === 'slideshow' && s.slides.some((slide) => !slide.src)) return { code: 'slide', section };
    if (s.kind === 'image' && !s.image) return { code: 'image', section };
    if (s.kind === 'index' && s.items.some((item) => !safeHref(item.href))) return { code: 'link', section };
  }
}

export const newPagePath = (path: string) =>
  /^\/(?:pages|projects|exhibitions)\/[a-z0-9]+(?:-[a-z0-9]+)*$/.test(path);
