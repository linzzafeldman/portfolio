import { lazy, Suspense, useLayoutEffect } from 'react';
import { Navigation } from './components/Navigation';
import { Content, PortfolioFooter } from './cms/Content';
import { type Site, type SitePage } from './cms/model';

const DesignSystem = lazy(() => import('./design-system/Guide'));

export default function App({ site, page }: { site: Site; page: SitePage }) {
  const portfolio = page.path === '/portfolio';
  const intro = portfolio && page.sections.find(s => s.kind === 'intro');
  const links = site.pages
    .filter((p) => p.menu)
    .map((p) => ({ id: p.path, href: p.path, label: p.label }));
  const mobileSections = Object.fromEntries(
    site.pages.map((p) => [
      p.path,
      p.sections.flatMap((s) =>
        s.kind === 'index'
          ? s.items.map((item) => ({ id: item.href, href: item.href, label: item.title }))
          : [],
      ),
    ]),
  );
  const anchors = page.sections.flatMap((s) =>
    'anchor' in s && 'label' in s
      ? [{ id: s.anchor, href: '#' + s.anchor, label: s.label.toUpperCase() }]
      : [],
  );
  const project = page.sections.find(s => s.kind === 'project');
  const galleryLabel = page.path.startsWith('/projects/')
    ? [links.find(link => link.href === '/projects')?.label || 'Projects', project?.title || page.label].join(' | ')
    : page.label;
  const content = page.sections.map((section, i) => (
    <Content key={i} position={i} section={section} galleryLabel={galleryLabel} />
  ));
  useLayoutEffect(() => {
    document.getElementById(location.hash.slice(1))?.scrollIntoView();
  }, [page.path]);
  if (page.path === '/design-system')
    return (
      <Suspense fallback={null}>
        <DesignSystem page={page} />
      </Suspense>
    );
  return (
    <div className={portfolio ? undefined : 'min-h-screen bg-white text-black'}>
      <Navigation
        currentPage={page.path}
        links={portfolio ? anchors : links}
        mobileSections={portfolio ? undefined : mobileSections}
        homeHref={portfolio ? '#intro' : '/'}
        brandLabel={portfolio ? page.brand : site.brand}
        endLink={
          portfolio && (
            <a className="portfolio-art-link type-menu-small" href="/">
              <span aria-hidden="true">←</span> {page.back}
            </a>
          )
        }
      />
      <main
        className={
          (portfolio ? 'portfolio' : 'art-page pt-24 pb-16') +
          (page.sections.length === 1 ? ' single-section' : '')
        }
      >
        {page.dark && !portfolio ? (
          <div className="bg-black text-white min-h-screen -mt-24 -mb-16 pt-24 pb-16">{content}</div>
        ) : (
          content
        )}
      </main>
      {intro && <PortfolioFooter s={intro} />}
    </div>
  );
}
