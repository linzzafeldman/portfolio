import { useState, type FormEvent } from 'react';
import { errors, useT } from './i18n';
import { newPagePath, type Site, type SitePage } from './model';
import { sectionName, type PortfolioSelection } from './PortfolioEditor';

function suggestedSlug(name: string) {
  const latin = 'a b v g d e yo zh z i y k l m n o p r s t u f kh ts ch sh shch - y - e yu ya'.split(' ');
  const alphabet = 'абвгдеёжзийклмнопрстуфхцчшщъыьэюя';
  return name.toLowerCase().replace(/[а-яё]/g, letter => latin[alphabet.indexOf(letter)])
    .normalize('NFKD').replace(/\p{M}/gu, '').replace(/['’]/g, '')
    .replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
}

export function PageForm({ pages, group, current, submit, cancel }: {
  pages: SitePage[];
  group: string;
  current?: SitePage;
  submit: (group: string, address: string, label: string) => void;
  cancel: () => void;
}) {
  const t = useT();
  const [type, setType] = useState(group);
  const [name, setName] = useState(current?.label ?? '');
  const [custom, setCustom] = useState(current?.path.split('/').pop());
  const slug = custom ?? suggestedSlug(name);
  const address = '/' + type + '/' + slug;
  const taken = pages.some(p => p !== current && p.path === address);
  const invalid = !newPagePath(address) || taken;
  function save(event: FormEvent) {
    event.preventDefault();
    if (invalid || (!current && !name.trim()) || address === current?.path) return;
    submit(type, address, name.trim());
  }
  return (
    <form onSubmit={save} className="page-form">
      {!current && <>
        <h1>{t('Новая страница', 'New page')}</h1>
        <label>
          {t('Тип страницы', 'Page type')}
          <select name="group" value={type} onChange={event => setType(event.target.value)}>
            <option value="pages">{t('Страница в меню', 'Menu page')}</option>
            <option value="projects">{t('Арт-проект', 'Art project')}</option>
            <option value="exhibitions">{t('Выставка', 'Exhibition')}</option>
          </select>
          <small>{type === 'pages' ? t('Появится в главном меню.', 'Will appear in the main menu.')
            : t('Карточка появится в каталоге автоматически.', 'A card will be added to the catalogue automatically.')}</small>
        </label>
        <label>{t('Название', 'Name')}
          <input name="label" required autoFocus value={name} onChange={event => setName(event.target.value)} />
        </label>
      </>}
      <label>
        {t('Адрес страницы', 'Page address')}
        <input name="slug" required autoFocus={!!current} placeholder="my-new-page" value={slug}
          onChange={event => setCustom(event.target.value)} aria-invalid={!!slug && invalid} />
        <small className="address-example">olgafeldman.com{address}</small>
      </label>
      {invalid && (slug || name.trim()) && <p role="alert" className="field-error">
        {taken ? t('Этот адрес уже занят.', 'This address is already in use.') : t(...errors.path)}
      </p>}
      {current && <p>{t('Обновятся ссылки в каталоге и текстах сайта. Старый адрес перестанет открываться.',
        'Catalogue and text links will be updated. The old address will stop working.')}</p>}
      <button className="primary" disabled={invalid || address === current?.path || (!current && !name.trim())}>
        {current ? t('Изменить адрес', 'Change address') : t('Создать', 'Create')}
      </button>{' '}
      <button type="button" onClick={cancel}>{t('Отмена', 'Cancel')}</button>
    </form>
  );
}

// Match a whole internal destination, including links with a fragment or query.
export function renamePage(site: Site, oldPath: string, address: string): Site {
  const link = new RegExp('^(https?://(?:www[.])?olgafeldman[.]com)?' + oldPath + '(?=/?(?:[?#]|$))', 'i');
  const replace = (href: string) => href.replace(link, '$1' + address);
  return JSON.parse(JSON.stringify(site), (key, value) => {
    if (typeof value !== 'string') return value;
    if (key === 'path' || key === 'href') return replace(value);
    return value.replace(/(\[[^\]]+\]\()([^)]+)\)/g, (_, prefix, href) => prefix + replace(href) + ')');
  });
}

export function SearchResults({ pages, query, select }: {
  pages: SitePage[];
  query: string;
  select: (path: string, selection?: PortfolioSelection) => void;
}) {
  const t = useT();
  const results: { label: string; context: string; path: string; selection?: PortfolioSelection }[] = [];
  const matches = (text: string) => text.toLowerCase().includes(query.trim().toLowerCase());
  for (const page of pages) {
    const { path } = page;
    if (matches([page.label, path, page.title].join(' '))) {
      results.push({ label: page.label, context: path, path });
    }
    if (path !== '/portfolio') continue;
    page.sections.forEach((section, i) => {
      const context = sectionName(section, t);
      if (matches(context)) results.push({ label: context, context: 'Design Portfolio', path, selection: { section: i } });
      if (section.kind === 'cases') section.projects.forEach((project, j) => {
        if (matches(project.name)) results.push({ label: project.name, context, path, selection: { section: i, item: j } });
      });
      if (section.kind === 'logos') section.logos.forEach((logo, j) => {
        const number = String(j + 1).padStart(3, '0');
        if (matches([number, logo.brand, logo.client, logo.studio, logo.description].join(' '))) {
          results.push({ label: number + ' · ' + (logo.brand || logo.client || logo.description || context),
            context, path, selection: { section: i, item: j } });
        }
      });
    });
  }
  return (
    <ul className="art-page-list">
      {results.length === 0 && <li>{t('Ничего не найдено', 'No matches')}</li>}
      {results.map(({ label, context, path, selection }, i) => (
        <li key={i}><button onClick={() => select(path, selection)}>{label}<small>{context}</small></button></li>
      ))}
    </ul>
  );
}
