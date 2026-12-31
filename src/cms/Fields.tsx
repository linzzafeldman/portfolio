import { useId, useRef, type ReactNode } from 'react';
import { useT, names } from './i18n';
import { media } from './assets';
import { isArtCatalogue, safeHref } from './model';
import { formatExhibitionDates, splitExhibitionDates } from './exhibitionDates';
import { splitDetails } from './projectDetails';
import { arrayItem } from './Templates';
import { patternGroups } from '../design-system/dotPatterns';

export type Uploads = Map<string, { file: File; url: string }>;
type Props = {
  field: string;
  value: any;
  update: (value: any) => void;
  uploads: Uploads;
  parent?: string;
  catalogPath?: string;
  duplicateLinks?: Set<string>;
  openCardPage?: (href: string) => (() => void) | undefined;
  squareDesktopCover?: boolean;
  captionedImages?: boolean;
  fallbackCover?: string;
  removeMedia?: () => void;
  error: (code: string) => void;
};
const mediaFields = ['image', 'cover', 'cardCover', 'mobileCardCover', 'src', 'mobile', 'blackSrc', 'whiteSrc', 'gallery', 'images'];

const addLabels: Record<string, [string, string]> = {
  gallery: ['Добавить фотографию', 'Add photograph'],
  works: ['Добавить работу', 'Add artwork'],
  cv: ['Добавить место работы', 'Add work experience'],
  credits: ['Добавить участника', 'Add credit'],
  cover: ['Добавить изображение или видео', 'Add image or video'],
  sections: ['Добавить раздел проекта', 'Add project section'],
  images: ['Добавить изображение или видео', 'Add image or video'],
  mockups: ['Добавить мокап', 'Add mockup'],
  projects: ['Добавить дизайн-проект', 'Add design project'],
  logos: ['Добавить логотип', 'Add logo'],
};

function imageSizeHint(field: string, parent: string, squareDesktopCover: boolean, t: ReturnType<typeof useT>) {
  const size = (width: number, height: number, ratio: string) =>
    t('Рекомендуем', 'Recommended') + ` ${width} × ${height} ` + t('пикселей', 'px') + ` (${ratio}).`;
  if (field === 'mobileCardCover')
    return size(1600, 1600, '1:1') + ' ' + t('Без отдельного файла используется основная обложка.', 'Leave empty to use the main cover.');
  if (field === 'cardCover') return squareDesktopCover ? size(1600, 1600, '1:1') : size(2400, 1000, '12:5');
  if (field === 'image' && parent === 'items') return size(1600, 800, '2:1');
  if (field === 'image' && parent === 'intro') return size(1024, 1024, '1:1') + ' ' + t('Портрет обрезается по кругу.', 'The portrait is cropped to a circle.');
  if (field === 'mobile') return size(1080, 1920, '9:16');
  if (field === 'src' && parent === 'slides') return size(1920, 1080, '16:9');
  if (field === 'image' && parent === 'guide-header') return size(1600, 600, '8:3');
  if (field === 'image' && parent === 'logos') return size(960, 720, '4:3');
  if (field === 'blackSrc' || field === 'whiteSrc' || (field === 'src' && parent === 'mockups'))
    return size(1600, 1600, '1:1');
  return t(
    'Рекомендуем 2400 пикселей по длинной стороне. Сохраняйте исходные пропорции, например 2400 × 1600 (3:2).',
    'Recommended long edge: 2400 px. Keep the original aspect ratio, for example 2400 × 1600 (3:2).',
  );
}

const extensions: Record<string, string> = {
  'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp',
  'image/gif': 'gif', 'image/avif': 'avif', 'video/mp4': 'mp4',
};

function addFile(file: File, allowVideo: boolean, uploads: Uploads) {
  const ext = extensions[file.type];
  if (!ext || (ext === 'mp4' && !allowVideo) || !file.size || file.size > 25 * 1024 * 1024) return;
  return storeUpload(file, ext, uploads);
}

function storeUpload(file: File, ext: string, uploads: Uploads) {
  const path = '/uploads/' + crypto.randomUUID() + '.' + ext;
  uploads.set(path, { file, url: URL.createObjectURL(file) });
  return path;
}

function openRow(row: Element | null) {
  if (!(row instanceof HTMLDetailsElement)) return;
  row.open = true;
  row.scrollIntoView({ block: 'nearest' });
  row.querySelector('summary')?.focus({ preventScroll: true });
}

export function RowActions({
  index,
  length,
  move,
  remove,
  duplicate,
  removeLabel,
  removeQuestion,
}: {
  index: number;
  length: number;
  move: (offset: number) => void;
  remove?: () => void;
  duplicate?: () => void;
  removeLabel?: string;
  removeQuestion?: string;
}) {
  const t = useT();
  const actions = useRef<HTMLDivElement>(null);
  function moveRow(offset: number) {
    const row = actions.current?.closest('details');
    const target = offset < 0 ? row?.previousElementSibling : row?.nextElementSibling;
    move(offset);
    if (row && target instanceof HTMLDetailsElement) {
      row.open = false;
      requestAnimationFrame(() => openRow(target));
    }
  }
  if (length === 1 && !remove && !duplicate) return null;
  return (
    <div className="row-actions" ref={actions}>
      <button
        type="button"
        disabled={!index}
        aria-label={t('Поднять', 'Move up')}
        title={t('Поднять', 'Move up')}
        onClick={() => moveRow(-1)}
      >
        ↑
      </button>
      <button
        type="button"
        disabled={index + 1 === length}
        aria-label={t('Опустить', 'Move down')}
        title={t('Опустить', 'Move down')}
        onClick={() => moveRow(1)}
      >
        ↓
      </button>
      {duplicate && (
        <button type="button" onClick={duplicate}>
          {t('Копировать', 'Duplicate')}
        </button>
      )}
      {remove && <button
        type="button"
        onClick={() => {
          if (confirm(removeQuestion ?? t('Удалить этот элемент из черновика?', 'Remove this item from the draft?')))
            remove();
        }}
      >
        {removeLabel ?? t('Удалить', 'Remove')}
      </button>}
    </div>
  );
}

export function Fields(props: Props) {
  const { field, value, update, parent = '', uploads, error } = props;
  const t = useT();
  const hintId = useId();
  const fileInput = useRef<HTMLInputElement>(null);
  const artCatalog = isArtCatalogue(props.catalogPath ?? '');
  const catalogCover = artCatalog && parent === 'items' && field === 'image';
  const fieldName = catalogCover ? 'cover' : field === 'cover' && Array.isArray(value) ? 'introMedia' : field;
  const introLabels: Record<string, string> = parent === 'intro' ? {
    title: t('Имя', 'Name'),
    summary: t('Должность', 'Job title'),
    specialties: t('Ключевые компетенции', 'Core skills'),
    location: t('Город и страна', 'City and country'),
    cvTitle: t('Текст кнопки резюме', 'CV button text'),
    contactTitle: t('Заголовок внизу страницы', 'Footer heading'),
    href: t('Ссылка на WhatsApp', 'WhatsApp link'),
  } : {};
  const label = introLabels[field] ?? (names[fieldName] ? t(...names[fieldName]) : fieldName);
  const projectCards = props.catalogPath === '/projects' && field === 'items';
  if (Array.isArray(value)) {
    const captioned = props.captionedImages && field === 'images';
    const batch = field === 'gallery' || field === 'images' || field === 'cover' || field === 'mockups';
    const batchVideo = field === 'images' || field === 'cover';
    const catalogueCards = artCatalog && field === 'items';
    const addLabel = addLabels[field] ? t(...addLabels[field]) : t('Добавить', 'Add');
    const replace = (i: number, item: unknown) => update(value.map((v, j) => (j === i ? item : v)));
    return (
      <fieldset>
        <legend>
          {label} <small>· {value.length}</small>
        </legend>
        {value.map((item, i) => {
          const src = typeof item === 'string' ? item : item?.src || item?.image || item?.images?.[0];
          const thumbnail = typeof src === 'string' && src && !/\.mp4$/i.test(src)
            ? uploads.get(src)?.url || media(src) : undefined;
          const fileRow = !captioned && (field === 'gallery' || field === 'images' || field === 'cover' || field === 'mockups') &&
            (typeof item === 'string' || item?.src !== undefined);
          const removeItem = () => update(value.filter((_, j) => i !== j));
          const openPage = catalogueCards && props.openCardPage?.(item.href);
          const duplicate = catalogueCards && props.duplicateLinks?.has(item.href.trim().replace(/\/$/, ''));
          return (
            <details key={i} className="nested" open={duplicate || undefined}>
              <summary>
                {thumbnail && <img className="row-thumbnail" src={thumbnail} alt="" loading="lazy" />}
                {item?.title ||
                  item?.name ||
                  item?.label ||
                  item?.description ||
                  item?.caption ||
                  item?.alt ||
                  (typeof src === 'string' && (uploads.get(src)?.file.name || src.split('/').pop())) ||
                  label}{' '}
                <small>{i + 1}</small>
                {duplicate && <strong className="duplicate-card-note">{t('Повтор ссылки', 'Duplicate link')}</strong>}
              </summary>
              {duplicate && <p className="address">{item.href}</p>}
              <RowActions
                removeLabel={catalogueCards ? t('Удалить карточку', 'Remove card') : undefined}
                removeQuestion={catalogueCards ? t(
                  'Удалить карточку «' + item.title + '» из каталога? Страница сохранится.',
                  'Remove the card “' + item.title + '” from the catalogue? The page will be kept.',
                ) : undefined}
                index={i}
                length={value.length}
                move={(d) => {
                  const next = value.slice();
                  [next[i], next[i + d]] = [next[i + d], next[i]];
                  update(next);
                }}
                remove={fileRow && src ? undefined : removeItem}
              />
              {openPage && !duplicate ? (
                <button type="button" onClick={openPage}>{t('Открыть страницу', 'Open page')}</button>
              ) : (
                <Fields {...props} value={item} update={(v) => replace(i, v)} parent={field}
                  removeMedia={fileRow ? removeItem : undefined} />
              )}
            </details>
          );
        })}
        {catalogueCards ? (
          <small>{t('Новую страницу и её карточку создайте через «Art → Новая страница».',
            'Create a page and its card together under Art → New page.')}</small>
        ) : (
          <div className="array-add">
            <button type="button" onClick={event => {
              const actions = event.currentTarget.parentElement!;
              update([...value, captioned ? { src: '', alt: '', caption: '' } : arrayItem(field, parent)]);
              requestAnimationFrame(() => openRow(actions.previousElementSibling));
            }}>+ {addLabel}</button>
            {batch && <>
              <button type="button" aria-describedby={hintId} onClick={() => fileInput.current?.click()}>
                {t('Загрузить несколько файлов', 'Upload multiple files')}
              </button>
              <small className="image-size-hint" id={hintId}>
                {imageSizeHint('src', field, false, t)}
              </small>
              <input ref={fileInput} type="file" multiple hidden
                accept={Object.keys(extensions).filter(key => batchVideo || key !== 'video/mp4').join(',')}
                onChange={event => {
                  const files = Array.from(event.target.files ?? []);
                  event.target.value = '';
                  if (!files.length) return;
                  const paths: string[] = [];
                  for (const file of files) {
                    const path = addFile(file, batchVideo, uploads);
                    if (!path) {
                      for (const added of paths) {
                        URL.revokeObjectURL(uploads.get(added)!.url);
                        uploads.delete(added);
                      }
                      error('file');
                      return;
                    }
                    paths.push(path);
                  }
                  const pictures = paths.map(src => field === 'gallery' || parent === 'works'
                    ? src : { src, alt: '', video: src.endsWith('.mp4'), ...(captioned ? { caption: '' } : {}) });
                  update([...value, ...pictures]);
                }} />
            </>}
          </div>
        )}
      </fieldset>
    );
  }
  if (value !== null && typeof value === 'object') {
    const isProject = value.kind === 'project' || projectCards;
    const fields = isProject && typeof value.metadata === 'string' ? splitDetails(value) : value;
    const entries = Object.entries(value.kind === 'intro' ? { dotAnimation: 'Cloud', ...fields } : fields)
      .filter(([k]) => k !== 'dateRange' && k !== 'kind' && k !== 'id' && k !== 'variant' && !(field === 'projects' && k === 'number'));
    const renderField = ([key, current]: [string, unknown]) => {
      if (value.kind === 'exhibition' && key === 'dates') {
        const range = value.dateRange ?? splitExhibitionDates(value.dates);
        const changeDate = (part: 'start' | 'end', text: string) => {
          const dateRange = { ...range, [part]: text };
          // Keep the combined string for already deployed versions of the site.
          update({ ...value, dateRange, dates: formatExhibitionDates(dateRange.start, dateRange.end) });
        };
        return (
          <div className="exhibition-dates" key={key}>
            <label>{t('Дата начала', 'Start date')}
              <input value={range.start} placeholder="15.12.2026" onChange={event => changeDate('start', event.target.value)} />
            </label>
            <label>{t('Дата окончания', 'End date')}
              <input value={range.end} placeholder="20.01.2027" onChange={event => changeDate('end', event.target.value)} />
            </label>
            <output>{formatExhibitionDates(range.start, range.end)}</output>
          </div>
        );
      }
      return <Fields {...props} key={key} field={key} value={current} parent={value.kind === 'guide' && value.variant === 'header' && key === 'image' ? 'guide-header' : field}
        update={next => update({
          ...fields,
          [key]: next,
          ...(key === 'src' && 'alt' in value ? { video: /\.mp4$/i.test(next) } : {}),
        })}
      />;
    };
    // Group existing fields for display while retaining any additional fields from the document.
    let groups: [string, string[]][] = [];
    if (value.kind === 'intro') {
      groups = [
        [t('О себе', 'Profile'), ['title', 'summary', 'specialties', 'body', 'toolsTitle', 'tools', 'location']],
        [t('Кнопки', 'Actions'), ['cvTitle', 'cvHref', 'contactLabel']],
        [t('Контакты на первом экране и внизу страницы', 'Intro and footer contacts'), ['contactTitle', 'email', 'phone', 'href', 'note']],
        [t('Портрет и фон', 'Portrait and background'), ['image', 'alt', 'dotAnimation']],
        [t('Материалы для резюме', 'CV materials'), ['cv']],
      ];
    } else if (artCatalog && field === 'items') {
      groups = [
        [t('Текст карточки', 'Card text'), ['title', 'year', 'medium', 'metadata', 'description']],
        [t('Обложка карточки', 'Card cover'), ['image']],
        [t('Ссылка', 'Link'), ['href']],
      ];
    } else if (value.kind === 'project' || value.kind === 'exhibition') {
      groups = [
        [value.kind === 'project' ? t('Сведения о проекте', 'Project details') : t('Сведения о выставке', 'Exhibition details'),
          ['title', 'year', 'medium', 'metadata', 'dates', 'location', 'curator']],
        [t('Обложка выставки', 'Exhibition cover'), ['cover', 'alt']],
        [t('Описание', 'Description'), ['body']],
        [t('Галерея выставки', 'Exhibition gallery'), ['gallery', 'credit']],
        [t('Навигация', 'Navigation'), ['back']],
      ];
    }
    if (!groups.length) return <>{entries.map(renderField)}</>;
    const remaining = new Map(entries);
    return (
      <>
        {groups.map(([heading, keys]) => {
          const visible = keys.filter(key => remaining.delete(key));
          if (value.kind === 'intro' && keys.includes('cv')) return (
            <details key={heading} className="art-field-group">
              <summary>{heading}</summary>
              <small>{t('Эти данные остаются в открытых файлах сайта, но на странице их не видно. PDF загружается отдельно.',
                'These details remain in the public site files but are hidden on the page. Upload the PDF separately.')}</small>
              {visible.map(key => renderField([key, fields[key]]))}
            </details>
          );
          return visible.length > 0 && (
            <section key={heading} className="art-field-group">
              <h3>{heading}</h3>
              {visible.map(key => renderField([key, fields[key]]))}
            </section>
          );
        })}
        {Array.from(remaining).map(renderField)}
      </>
    );
  }
  if (field === 'dotAnimation')
    return (
      <label>
        {label}
        <select value={value} onChange={event => update(event.target.value)}>
          <option value="off">{t('Без анимации', 'Off')}</option>
          {Object.entries(patternGroups).map(([group, patterns]) => (
            <optgroup key={group} label={group}>
              {Object.keys(patterns).map(mode => <option key={mode}>{mode}</option>)}
            </optgroup>
          ))}
        </select>
      </label>
    );
  if (typeof value === 'boolean')
    return (
      <label className="check">
        <input type="checkbox" checked={value} onChange={(e) => update(e.target.checked)} />
        {label}
      </label>
    );
  if (field === 'tone' || field === 'layout') {
    const options =
      field === 'tone'
        ? [
            ['light', t('Светлый', 'Light')],
            ['dark', t('Тёмный', 'Dark')],
          ]
        : [
            ['lead', t('Одна колонка', 'Single column')],
            ['columns', t('Две колонки', 'Two columns')],
          ];
    return (
      <label>
        {label}
        <select value={value} onChange={(e) => update(e.target.value)}>
          {options.map(([v, l]) => (
            <option key={v} value={v}>
              {l}
            </option>
          ))}
        </select>
      </label>
    );
  }
  if (field === 'cvHref') {
    const upload = uploads.get(value);
    const url = upload?.url ?? safeHref(value);
    return (
      <div className="media-field" role="group" aria-label={label}>
        <label>
          {label}
          <input type="file" ref={fileInput} hidden accept="application/pdf,.pdf"
            onChange={async event => {
              const file = event.target.files?.[0];
              event.currentTarget.value = '';
              if (!file) return;
              if (file.size > 25 * 1024 * 1024 || !/\.pdf$/i.test(file.name) ||
                  await file.slice(0, 5).text().catch(() => '') !== '%PDF-') {
                error('cvFile');
                return;
              }
              update(storeUpload(file, 'pdf', uploads));
            }} />
        </label>
        <div className="cv-file-actions">
          <button type="button" aria-describedby={hintId} onClick={() => fileInput.current?.click()}>
            {url ? t('Заменить PDF', 'Replace PDF') : t('Загрузить PDF', 'Upload PDF')}
          </button>
          {url && <>
            <a href={url} download="Olga-Feldman-CV.pdf">{upload?.file.name || 'Olga-Feldman-CV.pdf'}</a>
            <button type="button" onClick={() => update('')}>{t('Убрать с сайта', 'Unlink PDF')}</button>
          </>}
        </div>
        <small className="image-size-hint" id={hintId}>
          {url ? t('После публикации файл будет доступен всем.', 'The file will be public once published.')
            : t('До 25 МБ. Без файла ссылка на резюме неактивна.', 'Up to 25 MB. The CV link is disabled until a file is added.')}
        </small>
      </div>
    );
  }
  if (mediaFields.includes(field)) {
    const source = value || props.fallbackCover;
    const upload = source && uploads.get(source);
    const url = source && (upload?.url || media(source));
    const filename = source && (upload?.file.name || source.split('/').pop());
    const allowVideo = field === 'src' || field === 'images';
    const isVideo = /\.mp4$/i.test(source);
    return (
      <div className="media-field" role="group" aria-label={label}>
        <label>
          {label}
          <input
            type="file"
            ref={fileInput}
            hidden
            aria-describedby={hintId}
            accept={
              'image/jpeg,image/png,image/webp,image/avif,image/gif' + (allowVideo ? ',video/mp4' : '')
            }
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (!file) return;
              e.currentTarget.value = '';
              const path = addFile(file, allowVideo, uploads);
              if (path) update(path);
              else error('file');
            }}
          />
        </label>
        {url ? (
          <div className="media-preview">
            {isVideo ? <video src={url} controls preload="metadata" /> : <img src={url} alt="" loading="lazy" />}
            <div className="media-controls">
              <button type="button" aria-describedby={hintId} onClick={() => fileInput.current?.click()}>
                {t('Изменить', 'Replace')}
              </button>
              {value && (
                <button type="button" onClick={() => props.removeMedia ? props.removeMedia() : update('')}>
                  {t('Удалить', 'Remove')}
                </button>
              )}
            </div>
          </div>
        ) : (
          <button type="button" aria-describedby={hintId} onClick={() => fileInput.current?.click()}>
            {t('Загрузить файл', 'Upload file')}
          </button>
        )}
        {filename && <p className="cover-status" aria-live="polite">
          {!value && t('Используется основная обложка · ', 'Using the main cover · ')}{filename}
        </p>}
        <small className="image-size-hint" id={hintId}>
          {imageSizeHint(field, parent, props.squareDesktopCover === true, t)}
        </small>
      </div>
    );
  }
  let input: ReactNode;
  if (['description', 'body', 'text', 'tools', 'caption'].includes(field) || (field === 'summary' && parent !== 'intro'))
    input = (
      <textarea
        rows={field === 'body' ? 7 : 3}
        value={value ?? ''}
        onChange={(e) => update(e.target.value)}
      />
    );
  else input = <input value={value ?? ''} onChange={(e) => update(e.target.value)} />;
  if (field === 'body')
    return (
      <div>
        <label>
          {label}
          {input}
          <small>
            {t(
              'Пустая строка начинает абзац. Ссылка: [текст](адрес).',
              'Separate paragraphs with a blank line. Link: [text](address).',
            )}
          </small>
        </label>
        <label className="text-import">
          {t('Загрузить текст из файла (.txt, .md)', 'Import text from a file (.txt, .md)')}
          <input
            type="file"
            accept=".txt,.md,text/plain,text/markdown"
            onChange={async (event) => {
              const file = event.target.files?.[0];
              if (!file) return;
              if (file.size > 512 * 1024 || !/\.(?:md|txt)$/i.test(file.name)) {
                error('textFile');
                return;
              }
              try {
                update(await file.text());
              } catch {
                error('textFile');
              }
            }}
          />
        </label>
      </div>
    );
  return (
    <label>
      {label}
      {input}
    </label>
  );
}
