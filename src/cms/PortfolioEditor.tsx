import { Fields, RowActions, type Uploads } from './Fields';
import { useId, type ReactNode } from 'react';
import { cardCoverSource } from '../portfolioProject';
import { newWorkflowProject } from '../portfolioAiWorkflow';
import { names, useT } from './i18n';
import type { Section, SiteCase, SiteLogo } from './model';
import { newDesignProject, newLogo } from './Templates';

export type PortfolioSelection = { section: number; item?: number };
type Translate = ReturnType<typeof useT>;

export function sectionName(section: Section, t: Translate) {
  if (section.kind === 'intro') return t(...names.intro);
  if ('label' in section && section.label) return section.label;
  return ('title' in section && section.title) || t(...names[section.kind]);
}

function itemName(item: SiteCase | SiteLogo, index: number, t: Translate) {
  if ('name' in item) return item.name || t('Проект', 'Project') + ' ' + (index + 1);
  return item.description || item.brand || item.client || t('Логотип', 'Logo') + ' ' + (index + 1);
}

export function PortfolioMenu({ sections, selection, select, busy, expanded, disclosure }: {
  sections: Section[];
  selection?: PortfolioSelection;
  select: (section: number, item?: number) => void;
  busy: boolean;
  expanded: Record<string, boolean>;
  disclosure: (id: string, label: string) => ReactNode;
}) {
  const t = useT();
  return (
    <ul className="catalog-pages portfolio-pages">
      {sections.map((section, i) => {
        const active = selection?.section === i;
        const items = section.kind === 'cases' ? section.projects : section.kind === 'logos' ? section.logos : [];
        const label = sectionName(section, t).toUpperCase();
        const listId = 'portfolio-items-' + i;
        return (
          <li key={i}>
            <div className="nav-row">
              <button disabled={busy} aria-current={active && selection.item === undefined ? 'page' : undefined}
                onClick={() => select(i)}>
                {label}
              </button>
              {items.length > 0 && disclosure(listId, label)}
            </div>
            {items.length > 0 && (
              <ul className="catalog-pages portfolio-items" id={listId} aria-label={label} hidden={!expanded[listId]}>
                {items.map((item, j) => (
                  <li key={j}>
                    <button disabled={busy} aria-current={active && selection.item === j ? 'page' : undefined}
                      onClick={() => select(i, j)}>
                      {section.kind === 'logos' ? String(j + 1).padStart(3, '0') : itemName(item, j, t)}
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </li>
        );
      })}
    </ul>
  );
}

function addProjectLabel(anchor: string, t: Translate) {
  switch (anchor) {
    case 'branding': return t('Добавить проект по брендингу', 'Add branding project');
    case 'ai-workflow': return t('Добавить проект AI Workflow', 'Add AI workflow project');
    case 'packaging': return t('Добавить проект по упаковке', 'Add packaging project');
    default: return t('Добавить дизайн-проект', 'Add design project');
  }
}

function DesignProjectEditor({ project, squareDesktopCover, update, uploads, error }: {
  project: SiteCase;
  squareDesktopCover: boolean;
  update: (project: SiteCase) => void;
  uploads: Uploads;
  error: (code: string) => void;
}) {
  const t = useT();
  const positionsId = useId();
  const cardCover = cardCoverSource(project);
  function field(key: keyof SiteCase, value = project[key]) {
    return <Fields field={key} value={value} uploads={uploads} error={error}
      captionedImages={squareDesktopCover && key === 'sections'}
      squareDesktopCover={key === 'cardCover' && squareDesktopCover}
      fallbackCover={key === 'mobileCardCover' ? cardCover : undefined} update={next =>
      update({ ...project, ...(key === 'cover' ? { cardCover } : {}), [key]: next })
    } />;
  }
  return (
    <>
      <section className="block inside">
        <h2>{t('Оформление карточки', 'Card appearance')}</h2>
        <div className="card-fields">
          <label>
            {t('Заголовок', 'Title')}
            <input value={project.name} onChange={event => update({ ...project, name: event.target.value })} />
          </label>
        </div>
        <div className="card-fields">
          {field('cardCover', cardCover)}
          {field('mobileCardCover', project.mobileCardCover ?? '')}
          <label>
            {t(...names.coverPosition)}
            <input list={positionsId} value={project.coverPosition ?? 'center'}
              onChange={event => update({ ...project, coverPosition: event.target.value })} />
            <datalist id={positionsId}>
              {['left top', 'center top', 'right top', 'left center', 'center', 'right center',
                'left bottom', 'center bottom', 'right bottom'].map(position =>
                <option key={position} value={position} />)}
            </datalist>
          </label>
        </div>
        <div className="card-fields">
          {field('tone')}
          {field('showArtworkPreviews', project.showArtworkPreviews ?? false)}
          {field('darkenCard', project.darkenCard ?? !!project.showArtworkPreviews)}
        </div>
      </section>
      <section className="block inside">
        <h2>{t('Контент проекта', 'Project content')}</h2>
        {squareDesktopCover && <p>{t(
          'Загрузите файл в готовый блок, чтобы сохранить его подпись. В каждом разделе можно добавить ещё изображения или видео.',
          'Upload a file into an existing entry to keep its caption. You can add more images or videos to each section.',
        )}</p>}
        {field('credits')}
        {field('cover')}
        {field('sections')}
      </section>
    </>
  );
}

export function PortfolioSectionEditor({ section, itemIndex, selectItem, update, uploads, error }: {
  section: Section;
  itemIndex?: number;
  selectItem: (item?: number) => void;
  update: (section: Section) => void;
  uploads: Uploads;
  error: (code: string) => void;
}) {
  const t = useT();
  const label = sectionName(section, t);
  function collection<T extends SiteCase | SiteLogo>(
    field: 'logos' | 'projects', items: T[], updateItems: (items: T[]) => void, create: () => T, addLabel: string,
    renderItem?: (item: T, update: (next: T) => void) => ReactNode,
  ) {
    if (itemIndex !== undefined && items[itemIndex]) {
      const item = items[itemIndex];
      const updateItem = (next: T) => updateItems(items.map((value, i) => i === itemIndex ? next : value));
      return (
        <>
          <button onClick={() => selectItem()}>← {label}</button>
          <h1>{itemName(item, itemIndex, t)}</h1>
          <div className={renderItem ? undefined : 'block inside'}>
            <RowActions index={itemIndex} length={items.length}
              move={delta => {
                const next = items.slice();
                const target = itemIndex + delta;
                [next[itemIndex], next[target]] = [next[target], next[itemIndex]];
                updateItems(next);
                selectItem(target);
              }}
              remove={() => {
                updateItems(items.filter((_, i) => i !== itemIndex));
                selectItem();
              }}
            />
            {renderItem ? renderItem(item, updateItem) : (
              <Fields field={field} value={item} uploads={uploads} error={error} update={updateItem} />
            )}
          </div>
        </>
      );
    }
    return (
      <>
        <h1>{label}</h1>
        <details className="block">
          <summary>{t('Настройки раздела', 'Section settings')}</summary>
          <div className="inside">
            {Object.entries(section).filter(([key]) => key !== field && key !== 'kind').map(([key, value]) => (
              <Fields key={key} field={key} value={value} uploads={uploads} error={error}
                update={next => update({ ...section, [key]: next })} />
            ))}
          </div>
        </details>
        <ul className="portfolio-index">
          {items.map((item, i) => <li key={i}><button onClick={() => selectItem(i)}>{itemName(item, i, t)}</button></li>)}
        </ul>
        <button onClick={() => {
          updateItems([...items, create()]);
          selectItem(items.length);
        }}>+ {addLabel}</button>
      </>
    );
  }
  if (section.kind === 'cases') {
    return collection('projects', section.projects, projects => update({ ...section, projects }),
      section.anchor === 'ai-workflow' ? newWorkflowProject : newDesignProject, addProjectLabel(section.anchor, t),
      (project, updateProject) => (
        <DesignProjectEditor project={project} squareDesktopCover={section.anchor === 'ai-workflow'}
          update={updateProject} uploads={uploads} error={error} />
      ));
  }
  if (section.kind === 'logos') {
    return collection('logos', section.logos, logos => update({ ...section, logos }),
      newLogo, t('Добавить логотип', 'Add logo'));
  }
  return (
    <>
      <h1>{label}</h1>
      <div className="block inside">
        <Fields field={section.kind} value={section} update={update} uploads={uploads} error={error} />
      </div>
    </>
  );
}
