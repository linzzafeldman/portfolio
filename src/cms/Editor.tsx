import { useEffect, useRef, useState } from 'react';
import { Fields, RowActions, type Uploads } from './Fields';
import { type Site, type SitePage, type Section, isArtCatalogue, newPagePath, duplicateCardLinks, withCatalogueCard } from './model';
import { publish, openSite, type Snapshot } from './github';
import { sectionTemplate } from './Templates';
import { PortfolioMenu, PortfolioSectionEditor, sectionName, type PortfolioSelection } from './PortfolioEditor';
import { errors, names, useT } from './i18n';
import { PageForm, renamePage, SearchResults } from './PageTools';
import { changedPages, Preview, PublishReview } from './DraftTools';

type Revision = { site: Site; path: string; selection?: PortfolioSelection; renamed: Map<string, string> };

function sectionOptions(page: SitePage): Section['kind'][] {
  const has = (kind: Section['kind']) => page.sections.some(section => section.kind === kind);
  const options: Section['kind'][] = ['text', 'image'];
  if (page.path === '/design-system') return ['text', 'image', 'guide'];
  if (page.path === '/portfolio') {
    if (!has('intro')) options.push('intro');
    options.push('cases', 'logos');
    return options;
  }
  if (page.path.startsWith('/projects/') && !has('project')) options.push('project');
  if (page.path.startsWith('/exhibitions/') && !has('exhibition')) options.push('exhibition');
  if (page.path.startsWith('/pages/') ||
      (isArtCatalogue(page.path) && !has('index'))) options.push('index');
  options.push('works', 'slideshow', 'contact');
  return options;
}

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
  const [query, setQuery] = useState('');
  const [renaming, setRenaming] = useState(false);
  const [renamed, setRenamed] = useState(() => new Map<string, string>());
  const [panel, setPanel] = useState<'preview' | 'review'>();
  const past = useRef<Revision[]>([]);
  const future = useRef<Revision[]>([]);
  const editing = useRef<Element | null>(null);
  const main = useRef<HTMLElement>(null);
  const alert = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (error) alert.current?.scrollIntoView({ block: 'center' });
  }, [error]);
  const uploads = useRef<Uploads>(new Map());
  const page = site.pages.find((p) => p.path === path)!;
  const catalogPath = path.match(/^\/(projects|exhibitions)\//)?.[1];
  const catalog = catalogPath && site.pages.find(p => p.path === '/' + catalogPath);
  const duplicates = isArtCatalogue(path) ? duplicateCardLinks(page) : undefined;
  const listed = catalog && catalog.sections.some(s => s.kind === 'index' && s.items.some(card => card.href === path));
  const artPage = page !== portfolio && path !== '/design-system';
  const availableKinds = sectionOptions(page);
  const sectionKind = availableKinds.includes(kind) ? kind : availableKinds[0];
  const changes = changedPages(base.site, site, renamed);
  const dirty = changes.length > 0;
  const selectedSection = portfolioSelection && portfolio?.sections[portfolioSelection.section];
  const anchor = selectedSection && 'anchor' in selectedSection ? selectedSection.anchor : undefined;
  const defaultGroup = catalogPath || (isArtCatalogue(path) ? path.slice(1) : 'pages');
  useEffect(() => {
    if (window.matchMedia('(max-width: 700px)').matches || window.scrollY > 100)
      main.current?.scrollIntoView({ block: 'start' });
  }, [path, adding, portfolioSelection]);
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
    setQuery('');
    setRenaming(false);
    setPanel(undefined);
    if (address !== '/portfolio' && address !== '/design-system') setArtOpen(true);
    const parent = address.match(/^\/(projects|exhibitions)\//)?.[1];
    if (parent) expand('/' + parent, true);
    setPortfolioSelection(undefined);
    expand(address, true);
    setPath(address);
    setAdding(false);
    setError('');
  }
  function fixIssue(address: string, section?: number) {
    if (address === '/portfolio' && section !== undefined) {
      selectPortfolio(section);
      return;
    }
    selectPage(address);
    requestAnimationFrame(() => {
      const block = document.getElementById(section === undefined ? 'page-settings' : 'editor-section-' + section);
      if (block instanceof HTMLDetailsElement) {
        block.open = true;
        block.scrollIntoView({ block: 'start' });
        block.querySelector('summary')?.focus({ preventScroll: true });
      }
    });
  }
  function draftLabel(address: string) {
    if (changes.some(change => change.page.path === address)) return <small>{t('Черновик', 'Draft')}</small>;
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
        {draftLabel(item.path)}
      </button>
    );
  }
  function revision(): Revision {
    return { site, path, selection: portfolioSelection, renamed };
  }
  function change(next: Site) {
    const focus = document.activeElement;
    const textField = focus instanceof HTMLTextAreaElement ||
      (focus instanceof HTMLInputElement && focus.type === 'text');
    // A continuous edit in one text field is one undo step.
    if (!textField || editing.current !== focus) {
      past.current.push(revision());
      if (past.current.length > 80) past.current.shift();
    }
    editing.current = textField ? focus : null;
    future.current = [];
    setSite(next);
    setSent(false);
    setError('');
  }
  function restore(from: Revision[], to: Revision[]) {
    const previous = from.pop();
    if (!previous) return;
    to.push(revision());
    editing.current = null;
    setSite(previous.site);
    setRenamed(previous.renamed);
    selectPage(previous.path);
    setPortfolioSelection(previous.selection);
    setSent(false);
  }
  function resetHistory() {
    setRenamed(new Map());
    past.current = [];
    future.current = [];
    editing.current = null;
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
      resetHistory();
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
      resetHistory();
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
  function create(group: string, address: string, label: string) {
    const first = sectionTemplate(
      group === 'projects' ? 'project' : group === 'exhibitions' ? 'exhibition' : 'text',
    );
    if ('title' in first) first.title = label;
    const sections = [first];
    if (group === 'projects') sections.push(sectionTemplate('works'));
    const created: SitePage = {
      path: address, label, title: label, description: '',
      menu: group === 'pages', dark: false, sections,
    };
    const parentPath = '/' + group;
    const parent = site.pages.find(p => p.path === parentPath);
    if (isArtCatalogue(parentPath) && !parent) {
      setError('missingCatalogue');
      return;
    }
    const pages = site.pages.map(p => p === parent && isArtCatalogue(parentPath) ? withCatalogueCard(p, created) : p);
    change({ ...site, pages: [...pages, created] });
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
    const remaining = new Map(renamed);
    remaining.delete(path);
    setRenamed(remaining);
    selectPage(catalog ? catalog.path : '/');
  }
  function sectionActions(s: Section, i: number) {
    const managed = artPage && (s.kind === 'project' || s.kind === 'exhibition' ||
      (isArtCatalogue(path) && s.kind === 'index'));
    return (
      <RowActions
        index={i}
        length={page.sections.length}
        move={(d) => {
          const list = page.sections.slice();
          [list[i], list[i + d]] = [list[i + d], list[i]];
          edit({ sections: list });
        }}
        remove={managed && page.sections.filter(section => section.kind === s.kind).length === 1
          ? undefined : () => edit({ sections: page.sections.filter((_, j) => j !== i) })}
        duplicate={managed ? undefined : () => {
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
        <input type="search" value={query} disabled={busy}
          aria-label={t('Поиск по страницам и портфолио', 'Search pages and portfolio')}
          placeholder={t('Страница, проект, логотип…', 'Page, project, logo…')}
          onChange={event => setQuery(event.target.value)} />
        <nav className="page-navigation" aria-label={t('Страницы сайта', 'Site pages')}>
          {query.trim() ? (
            <SearchResults pages={site.pages} query={query} select={(address, selection) => {
              if (selection) selectPortfolio(selection.section, selection.item);
              else selectPage(address);
            }} />
          ) : <>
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
                setRenaming(false);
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
                  Design Portfolio {draftLabel(portfolio.path)}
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
            Design System {draftLabel('/design-system')}
          </button>
          </>}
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
      <main ref={main} onBlur={() => { editing.current = null; }}>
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
          <div className="draft-actions">
            <button disabled={busy || adding || !past.current.length} onClick={() => restore(past.current, future.current)}
              title={t('Отменить последнее изменение', 'Undo last change')}>↶ {t('Отменить', 'Undo')}</button>
            <button disabled={busy || adding || !future.current.length} onClick={() => restore(future.current, past.current)}>
              ↷ {t('Вернуть', 'Redo')}
            </button>
            <button disabled={busy || adding} onClick={() => setPanel('preview')}>{t('Предпросмотр', 'Preview')}</button>
            <button className="primary" disabled={busy || adding || !dirty} onClick={() => setPanel('review')}>
              {t('К публикации', 'Review changes')}{dirty && ' · ' + changes.length}
            </button>
          </div>
        </div>
        {panel === 'preview' && <Preview site={site} path={path} anchor={anchor} uploads={uploads.current} close={() => setPanel(undefined)} />}
        {panel === 'review' && <PublishReview site={site} changes={changes} close={() => setPanel(undefined)}
          select={fixIssue} publish={() => { setPanel(undefined); save(); }} />}
        {error && (
          <div ref={alert} role="alert" className="error">
            {t(...(errors[error] || errors.github))}{' '}
            {error === 'conflict' && (
              <button onClick={reload}>{t('Загрузить версию GitHub', 'Reload GitHub version')}</button>
            )}
          </div>
        )}
        <fieldset disabled={busy} className="editor-body">
          {adding ? (
            <PageForm pages={site.pages} group={defaultGroup} submit={create}
              cancel={() => { setAdding(false); setError(''); }} />
          ) : page === portfolio && portfolioSelection ? (
            <PortfolioSectionEditor key={portfolioSelection.section + '/' + (portfolioSelection.item ?? '')}
              section={page.sections[portfolioSelection.section]} itemIndex={portfolioSelection.item}
              selectItem={item => selectPortfolio(portfolioSelection.section, item)}
              update={next => updateSection(portfolioSelection.section, next)}
              uploads={uploads.current} error={setError} />
          ) : (
            <div key={path}>
              {catalog && <button className="back-link" onClick={() => selectPage(catalog.path)}>← {catalog.label}</button>}
              <h1>{page.label}</h1>
              <p className="address">{page.path}</p>
              <details className="block" id="page-settings">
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
                  {newPagePath(page.path) && (renaming ? (
                    <PageForm current={page} pages={site.pages} group={defaultGroup}
                      cancel={() => setRenaming(false)} submit={(_, address) => {
                        const previous = new Map(renamed);
                        const original = previous.get(path) ?? path;
                        previous.delete(path);
                        if (original !== address) previous.set(address, original);
                        setRenamed(previous);
                        change(renamePage(site, path, address));
                        selectPage(address);
                      }} />
                  ) : (
                    <div className="page-actions">
                      <button onClick={() => setRenaming(true)}>{t('Изменить адрес', 'Change address')}</button>
                      <button onClick={removePage}>{t('Удалить страницу', 'Delete page')}</button>
                    </div>
                  ))}
                </div>
              </details>
              {catalog && !listed && (
                <button onClick={() => edit(withCatalogueCard(catalog, page), catalog)}>
                  {t('Показать страницу в каталоге', 'List page in catalogue')}
                </button>
              )}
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
                <details className="block" key={i} id={'editor-section-' + i} open={(isArtCatalogue(path) && s.kind === 'index') ||
                  (page.sections.length === 1 && s.kind !== 'slideshow')}>
                  <summary>
                    <span>{('title' in s && s.title) || t(...names[s.kind])}</span>
                    <small>{t(...names[s.kind])}</small>
                  </summary>
                  <div className="inside">
                    {sectionActions(s, i)}
                    <Fields
                      field={s.kind}
                      catalogPath={s.kind === 'index' ? page.path : undefined}
                      duplicateLinks={duplicates}
                      openCardPage={isArtCatalogue(path) ? href => {
                        const target = site.pages.find(p => p.path === href && p.path.startsWith(path + '/'));
                        return target ? () => selectPage(target.path) : undefined;
                      } : undefined}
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
                  <select value={sectionKind} onChange={(e) => setKind(e.target.value as Section['kind'])}>
                    {availableKinds.map((k) => (
                      <option key={k} value={k}>
                        {t(...names[k])}
                      </option>
                    ))}
                  </select>
                </label>
                <button onClick={event => {
                  const container = event.currentTarget.closest('.add-section')!;
                  edit({ sections: [...page.sections, sectionTemplate(sectionKind)] });
                  if (page === portfolio) selectPortfolio(page.sections.length);
                  else requestAnimationFrame(() => {
                    const block = container.previousElementSibling;
                    if (block instanceof HTMLDetailsElement) {
                      block.open = true;
                      block.scrollIntoView({ block: 'start' });
                      block.querySelector<HTMLElement>('input:not([hidden]), textarea')?.focus({ preventScroll: true });
                    }
                  });
                }}>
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
