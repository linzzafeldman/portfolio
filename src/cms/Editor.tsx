import { useEffect, useRef, useState } from 'react';
import { Fields, RowActions, type Uploads } from './Fields';
import { type Site, type SitePage, type Section, newPagePath } from './model';
import { publish, openSite, type Snapshot } from './github';
import { sectionTemplate } from './Templates';
import { PortfolioMenu, PortfolioSectionEditor, sectionName, type PortfolioSelection } from './PortfolioEditor';
import { errors, names, useT } from './i18n';

const kinds: Section['kind'][] = [
  'text',
  'image',
  'works',
  'project',
  'exhibition',
  'index',
  'slideshow',
  'contact',
  'intro',
  'cases',
  'logos',
];
type Props = { token: string; initial: Snapshot; logout: () => void };

function artNavigation(pages: SitePage[]) {
  const children = new Map<string, SitePage[]>();
  for (const path of ['/projects', '/exhibitions']) {
    const catalog = pages.find(page => page.path === path);
    if (!catalog) continue;
    const detailPages = pages.filter(page => page.path.startsWith(path + '/'));
    const byPath = new Map(detailPages.map(page => [page.path, page]));
    const links = catalog.sections.flatMap(section =>
      section.kind === 'index' ? section.items.map(item => item.href) : [],
    );
    // Match the published catalogue order and include pages without a card.
    const orderedPaths = new Set([...links, ...byPath.keys()]);
    children.set(path, Array.from(orderedPaths).flatMap(href => byPath.get(href) ?? []));
  }
  const nested = new Set(Array.from(children.values()).flat());
  return pages.filter(page => !nested.has(page) && page.path !== '/portfolio' && page.path !== '/design-system')
    .map(page => ({ page, children: children.get(page.path) ?? [] }));
}

export function Editor({ token, initial, logout }: Props) {
  const t = useT();
  const [base, setBase] = useState(initial),
    [site, setSite] = useState(initial.site);
  const [path, setPath] = useState('/'),
    [kind, setKind] = useState<Section['kind']>('text');
  const [artOpen, setArtOpen] = useState(true);
  const [expanded, setExpanded] = useState<Record<string, boolean>>({});
  const [portfolioSelection, setPortfolioSelection] = useState<PortfolioSelection>();
  const portfolio = site.pages.find(p => p.path === '/portfolio');
  const [adding, setAdding] = useState(false),
    [busy, setBusy] = useState(false),
    [error, setError] = useState(''),
    [sent, setSent] = useState(false);
  const uploads = useRef<Uploads>(new Map());
  const page = site.pages.find((p) => p.path === path)!;
  const catalogPath = path.match(/^\/(projects|exhibitions)\//)?.[1];
  const catalog = catalogPath && site.pages.find(p => p.path === '/' + catalogPath);
  const dirty = site !== base.site;
  useEffect(() => {
    if (!dirty) return;
    const warn = (event: BeforeUnloadEvent) => {
      event.preventDefault();
      event.returnValue = '';
    };
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, [dirty]);
  useEffect(() => {
    const files = uploads.current;
    return () => {
      for (const item of files.values()) URL.revokeObjectURL(item.url);
    };
  }, []);
  function expand(address: string, open: boolean) {
    setExpanded(previous => ({ ...previous, [address]: open }));
  }
  function disclosure(address: string, label: string, listId = address) {
    const open = !!expanded[address];
    return (
      <button className="nav-toggle" aria-expanded={open} aria-controls={listId}
        aria-label={(open ? t('Свернуть', 'Collapse') : t('Развернуть', 'Expand')) + ' ' + label}
        onClick={() => expand(address, !open)}>
        <span className="nav-chevron" aria-hidden="true" />
      </button>
    );
  }
  function selectPortfolio(section: number, item?: number) {
    selectPage('/portfolio');
    expand('portfolio-items-' + section, true);
    setPortfolioSelection({ section, item });
  }
  function selectPage(address: string) {
    setPortfolioSelection(undefined);
    expand(address, true);
    setPath(address);
    setAdding(false);
    setError('');
  }
  function pageButton(item: SitePage, nested = false) {
    const label = nested
      ? item.label.toLowerCase().replace(/\p{L}/u, letter => letter.toUpperCase())
      : item.label.toUpperCase();
    return (
      <button
        aria-current={!adding && item.path === path ? 'page' : undefined}
        disabled={busy}
        onClick={() => selectPage(item.path)}
      >
        {label}
        <small>{item.path}</small>
      </button>
    );
  }
  function change(next: Site) {
    setSite(next);
    setSent(false);
    setError('');
  }
  function edit(patch: Partial<SitePage>, target = page) {
    change({ ...site, pages: site.pages.map((p) => (p === target ? { ...p, ...patch } : p)) });
  }
  const updateSection = (index: number, s: Section) =>
    edit({ sections: page.sections.map((v, i) => (i === index ? s : v)) });
  function clearDraft() {
    return !dirty || confirm(t('Отбросить неопубликованные изменения?', 'Discard unpublished changes?'));
  }
  async function save() {
    setBusy(true);
    setError('');
    try {
      const next = await publish(
        token,
        base,
        site,
        new Map([...uploads.current].map(([k, v]) => [k, v.file])),
      );
      setBase(next);
      setSite(next.site);
      setSent(true);
    } catch (e) {
      setError(e instanceof Error && errors[e.message] ? e.message : 'github');
    } finally {
      setBusy(false);
    }
  }
  async function reload() {
    if (!clearDraft()) return;
    setBusy(true);
    try {
      const next = await openSite(token);
      setSite(next.site);
      setBase(next);
      selectPage('/');
      setError('');
      setSent(false);
    } catch (e) {
      setError(e instanceof Error && errors[e.message] ? e.message : 'github');
    } finally {
      setBusy(false);
    }
  }
  function create(form: FormData) {
    const group = String(form.get('group')),
      slug = String(form.get('slug')).trim(),
      label = String(form.get('label')).trim();
    const address = '/' + group + '/' + slug;
    if (!label || !newPagePath(address) || site.pages.some((p) => p.path === address)) {
      setError('path');
      return;
    }
    const first = sectionTemplate(
      group === 'projects' ? 'project' : group === 'exhibitions' ? 'exhibition' : 'text',
    );
    if ('title' in first) first.title = label;
    const sections = [first];
    if (group === 'projects') sections.push(sectionTemplate('works'));
    const pages = site.pages.map((p) =>
      p.path === '/' + group
        ? {
            ...p,
            sections: p.sections.map((s) =>
              s.kind === 'index'
                ? {
                    ...s,
                    items: [
                      ...s.items,
                      { title: label, href: address, image: '', metadata: '', description: '' },
                    ],
                  }
                : s,
            ),
          }
        : p,
    );
    change({
      ...site,
      pages: [
        ...pages,
        {
          path: address,
          label,
          title: label,
          description: '',
          menu: group === 'pages',
          dark: false,
          sections,
        },
      ],
    });
    expand('/' + group, true);
    selectPage(address);
  }
  function removePage() {
    if (
      !confirm(
        t(
          'Удалить страницу и её карточки из каталогов при публикации?',
          'Delete this page and its catalogue cards when publishing?',
        ),
      )
    )
      return;
    change({
      ...site,
      pages: site.pages
        .filter((p) => p !== page)
        .map((p) => ({
          ...p,
          sections: p.sections.map((s) =>
            s.kind === 'index' ? { ...s, items: s.items.filter((item) => item.href !== path) } : s,
          ),
        })),
    });
    setPath('/');
  }
  function sectionActions(s: Section, i: number) {
    return (
      <RowActions
        index={i}
        length={page.sections.length}
        move={(d) => {
          const list = page.sections.slice();
          [list[i], list[i + d]] = [list[i + d], list[i]];
          edit({ sections: list });
        }}
        remove={() => edit({ sections: page.sections.filter((_, j) => j !== i) })}
        duplicate={() => {
          const copy = structuredClone(s);
          if ('anchor' in copy) copy.anchor += '-' + crypto.randomUUID().slice(0, 6);
          const list = page.sections.slice();
          list.splice(i + 1, 0, copy);
          edit({ sections: list });
        }}
      />
    );
  }
  return (
    <div className="workspace">
      <aside>
        <h2>{t('Страницы', 'Pages')}</h2>
        <nav className="page-navigation" aria-label={t('Страницы сайта', 'Site pages')}>
          <button
            className="nav-section"
            aria-expanded={artOpen}
            aria-controls="art-pages"
            onClick={() => setArtOpen(!artOpen)}
          >
            Art <span className="nav-chevron" aria-hidden="true" />
          </button>
          <div id="art-pages" hidden={!artOpen}>
            <button
              className="add-page"
              disabled={busy}
              onClick={() => {
                setAdding(true);
                setError('');
              }}
            >
              + {t('Новая страница', 'New page')}
            </button>
            <ul className="art-page-list">
              {artNavigation(site.pages).map(({ page: item, children }) => (
                <li key={item.path}>
                  <div className="nav-row">
                    {pageButton(item)}
                    {children.length > 0 && disclosure(item.path, item.label, 'catalog' + item.path)}
                  </div>
                  {children.length > 0 && (
                    <ul hidden={!expanded[item.path]} id={'catalog' + item.path} className="catalog-pages" aria-label={item.label}>
                      {children.map(child => <li key={child.path}>{pageButton(child, true)}</li>)}
                    </ul>
                  )}
                </li>
              ))}
            </ul>
          </div>
          {portfolio && (
            <>
              <div className="nav-row">
                <button className="nav-section" disabled={busy}
                  aria-current={!adding && path === portfolio.path && !portfolioSelection ? 'page' : undefined}
                  onClick={() => selectPage(portfolio.path)}>
                  Design Portfolio
                </button>
                {disclosure(portfolio.path, 'Design Portfolio', 'portfolio-pages')}
              </div>
              <div id="portfolio-pages" hidden={!expanded[portfolio.path]}>
                <PortfolioMenu sections={portfolio.sections} busy={busy} expanded={expanded} disclosure={disclosure}
                  selection={!adding && path === portfolio.path ? portfolioSelection : undefined}
                  select={selectPortfolio} />
              </div>
            </>
          )}
          <button className="nav-system" disabled={busy}
            aria-current={!adding && path === '/design-system' ? 'page' : undefined}
            onClick={() => selectPage('/design-system')}>
            Design System
          </button>
        </nav>
        <button
          disabled={busy}
          onClick={() => {
            if (clearDraft()) logout();
          }}
        >
          {t('Выйти', 'Sign out')}
        </button>
      </aside>
      <main>
        <div className="publishbar">
          <span role="status">
            {busy
              ? t('Подождите…', 'Working…')
              : dirty
                ? t('Есть неопубликованные изменения', 'Unpublished changes')
                : sent
                  ? t(
                      'Отправлено. GitHub Pages обновляет сайт.',
                      'Published to GitHub. Pages is updating the site.',
                    )
                  : t('Опубликованная версия', 'Published version')}
          </span>
          <button className="primary" disabled={busy || !dirty} onClick={save}>
            {t('Опубликовать', 'Publish')}
          </button>
        </div>
        {error && (
          <div role="alert" className="error">
            {t(...(errors[error] || errors.github))}{' '}
            {error === 'conflict' && (
              <button onClick={reload}>{t('Загрузить версию GitHub', 'Reload GitHub version')}</button>
            )}
          </div>
        )}
        <fieldset disabled={busy} className="editor-body">
          {adding ? (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                create(new FormData(e.currentTarget));
              }}
            >
              <h1>{t('Новая страница', 'New page')}</h1>
              <label>
                {t('Название', 'Name')}
                <input name="label" required autoFocus />
              </label>
              <label>
                {t('Тип страницы', 'Page type')}
                <select name="group">
                  <option value="pages">{t('Страница в меню', 'Menu page')}</option>
                  <option value="projects">{t('Арт-проект', 'Art project')}</option>
                  <option value="exhibitions">{t('Выставка', 'Exhibition')}</option>
                </select>
              </label>
              <label>
                {t('Адрес страницы', 'Page slug')}
                <input name="slug" placeholder="my-new-page" required pattern="[a-z0-9]+(-[a-z0-9]+)*" />
              </label>
              <button className="primary">{t('Создать', 'Create')}</button>{' '}
              <button type="button" onClick={() => setAdding(false)}>
                {t('Отмена', 'Cancel')}
              </button>
            </form>
          ) : page === portfolio && portfolioSelection ? (
            <PortfolioSectionEditor key={portfolioSelection.section + '/' + (portfolioSelection.item ?? '')}
              section={page.sections[portfolioSelection.section]} itemIndex={portfolioSelection.item}
              selectItem={item => selectPortfolio(portfolioSelection.section, item)}
              update={next => updateSection(portfolioSelection.section, next)}
              uploads={uploads.current} error={setError} />
          ) : (
            <div key={path}>
              <h1>{page.label}</h1>
              <p className="address">{page.path}</p>
              <details className="block">
                <summary>{t('Настройки страницы', 'Page settings')}</summary>
                <div className="inside">
                  {(['label', 'title', 'description'] as const).map((key, i) => (
                    <label key={key}>
                      {
                        [
                          t('Название в редакторе и меню', 'Editor and menu name'),
                          t('Заголовок вкладки', 'Browser title'),
                          t('Описание для поиска', 'Search description'),
                        ][i]
                      }
                      <input value={page[key]} onChange={(e) => edit({ [key]: e.target.value })} />
                    </label>
                  ))}
                  <label className="check">
                    <input
                      type="checkbox"
                      checked={page.menu}
                      onChange={(e) => edit({ menu: e.target.checked })}
                    />
                    {t('В главном меню', 'Show in main menu')}
                  </label>
                  {page.path !== '/portfolio' && page.path !== '/design-system' && (
                    <label className="check">
                      <input
                        type="checkbox"
                        checked={page.dark}
                        onChange={(e) => edit({ dark: e.target.checked })}
                      />
                      {t('Тёмная страница', 'Dark page')}
                    </label>
                  )}
                  {page.path === '/' && (
                    <label>
                      {t('Подпись в шапке сайта', 'Site header label')}
                      <input
                        value={site.brand}
                        onChange={(e) => change({ ...site, brand: e.target.value })}
                      />
                    </label>
                  )}
                  {page.brand !== undefined &&
                    (['brand', 'back', ...(page.jumpLabel ? ['jumpLabel' as const] : [])] as const).map(
                      (k) => (
                        <Fields
                          key={k}
                          field={k}
                          value={page[k]}
                          update={(v) => edit({ [k]: v })}
                          uploads={uploads.current}
                          error={setError}
                        />
                      ),
                    )}
                  {newPagePath(page.path) && (
                    <button onClick={removePage}>{t('Удалить страницу', 'Delete page')}</button>
                  )}
                </div>
              </details>
              {catalog && catalog.sections.map((section, sectionIndex) => section.kind === 'index' &&
                section.items.map(({ href, ...card }, cardIndex) => href === path && (
                  <details className="block" key={sectionIndex + '/' + cardIndex}>
                    <summary>{t('Карточка в каталоге', 'Catalogue card')} <small>{card.title}</small></summary>
                    <div className="inside">
                      <Fields field="items" value={card} catalogPath={catalog.path}
                        uploads={uploads.current} error={setError}
                        update={next => edit({ sections: catalog.sections.map((s, i) => i === sectionIndex
                          ? { ...section, items: section.items.map((item, j) => j === cardIndex ? { ...next, href } : item) }
                          : s) }, catalog)}
                      />
                    </div>
                  </details>
                )))}
              <h2>{catalogPath === 'projects' ? t('Контент проекта', 'Project content')
                : catalogPath === 'exhibitions' ? t('Контент выставки', 'Exhibition content')
                : t('Разделы страницы', 'Page sections')}</h2>
              {page.sections.map((s, i) => page === portfolio ? (
                <div className="portfolio-section-row block" key={i}>
                  <button onClick={() => selectPortfolio(i)}>{sectionName(s, t)}</button>
                  {sectionActions(s, i)}
                </div>
              ) : (
                <details className="block" key={i} open={['/projects', '/exhibitions'].includes(page.path) && s.kind === 'index'}>
                  <summary>
                    <span>{('title' in s && s.title) || t(...names[s.kind])}</span>
                    <small>{t(...names[s.kind])}</small>
                  </summary>
                  <div className="inside">
                    {sectionActions(s, i)}
                    <Fields
                      field={s.kind}
                      catalogPath={s.kind === 'index' ? page.path : undefined}
                      value={s}
                      update={(v) => updateSection(i, v)}
                      uploads={uploads.current}
                      error={setError}
                    />
                  </div>
                </details>
              ))}
              <div className="add-section">
                <label>
                  {t('Новый раздел', 'New section')}
                  <select value={kind} onChange={(e) => setKind(e.target.value as Section['kind'])}>
                    {kinds.map((k) => (
                      <option key={k} value={k}>
                        {t(...names[k])}
                      </option>
                    ))}
                  </select>
                </label>
                <button onClick={() => edit({ sections: [...page.sections, sectionTemplate(kind)] })}>
                  + {t('Добавить раздел', 'Add section')}
                </button>
              </div>
            </div>
          )}
        </fieldset>
      </main>
    </div>
  );
}
