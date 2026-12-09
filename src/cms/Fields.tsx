import { useId, useRef, type ReactNode } from 'react';
import { useT, names } from './i18n';
import { media } from './assets';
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
  squareDesktopCover?: boolean;
  fallbackCover?: string;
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

export function RowActions({
  index,
  length,
  move,
  remove,
  duplicate,
}: {
  index: number;
  length: number;
  move: (offset: number) => void;
  remove: () => void;
  duplicate?: () => void;
}) {
  const t = useT();
  return (
    <div className="row-actions">
      <button
        type="button"
        disabled={!index}
        aria-label={t('Поднять', 'Move up')}
        title={t('Поднять', 'Move up')}
        onClick={() => move(-1)}
      >
        ↑
      </button>
      <button
        type="button"
        disabled={index + 1 === length}
        aria-label={t('Опустить', 'Move down')}
        title={t('Опустить', 'Move down')}
        onClick={() => move(1)}
      >
        ↓
      </button>
      {duplicate && (
        <button type="button" onClick={duplicate}>
          {t('Копировать', 'Duplicate')}
        </button>
      )}
      <button
        type="button"
        onClick={() => {
          if (confirm(t('Удалить этот элемент из черновика?', 'Remove this item from the draft?')))
            remove();
        }}
      >
        {t('Удалить', 'Remove')}
      </button>
    </div>
  );
}

export function Fields(props: Props) {
  const { field, value, update, parent = '', uploads, error } = props;
  const t = useT();
  const hintId = useId();
  const fileInput = useRef<HTMLInputElement>(null);
  const artCatalog = props.catalogPath === '/projects' || props.catalogPath === '/exhibitions';
  const catalogCover = artCatalog && parent === 'items' && field === 'image';
  const fieldName = catalogCover ? 'cover' : field === 'cover' && Array.isArray(value) ? 'introMedia' : field;
  const label = names[fieldName] ? t(...names[fieldName]) : fieldName;
  const projectCards = props.catalogPath === '/projects' && field === 'items';
  if (Array.isArray(value)) {
    let addLabel = addLabels[field] ? t(...addLabels[field]) : t('Добавить', 'Add');
    if (projectCards) addLabel = t('Добавить проект', 'Add project');
    if (props.catalogPath === '/exhibitions' && field === 'items') addLabel = t('Добавить выставку', 'Add exhibition');
    const replace = (i: number, item: unknown) => update(value.map((v, j) => (j === i ? item : v)));
    return (
      <fieldset>
        <legend>
          {label} <small>· {value.length}</small>
        </legend>
        {value.map((item, i) => (
          <details key={i} className="nested">
            <summary>
              {item?.title ||
                item?.name ||
                item?.label ||
                item?.description ||
                item?.alt ||
                (typeof item === 'string' && item.split('/').pop()) ||
                label}{' '}
              <small>{i + 1}</small>
            </summary>
            <RowActions
              index={i}
              length={value.length}
              move={(d) => {
                const next = value.slice();
                [next[i], next[i + d]] = [next[i + d], next[i]];
                update(next);
              }}
              remove={() => update(value.filter((_, j) => i !== j))}
            />
            <Fields {...props} value={item} update={(v) => replace(i, v)} parent={field} />
          </details>
        ))}
        <button type="button" onClick={() => update([...value, arrayItem(field, parent)])}>
          + {addLabel}
        </button>
      </fieldset>
    );
  }
  if (value !== null && typeof value === 'object') {
    const isProject = value.kind === 'project' || projectCards;
    const fields = isProject && typeof value.metadata === 'string' ? splitDetails(value) : value;
    const entries = Object.entries(value.kind === 'intro' ? { dotAnimation: 'Cloud', ...fields } : fields)
      .filter(([k]) => k !== 'kind' && k !== 'id' && k !== 'variant' && !(field === 'projects' && k === 'number'));
    const renderField = ([key, current]: [string, unknown]) => (
      <Fields {...props} key={key} field={key} value={current} parent={value.kind === 'guide' && value.variant === 'header' && key === 'image' ? 'guide-header' : field}
        update={next => update({
          ...fields,
          [key]: next,
          ...(key === 'src' && 'alt' in value ? { video: /\.mp4$/i.test(next) } : {}),
        })}
      />
    );
    // Group existing fields for display while retaining any additional fields from the document.
    let groups: [string, string[]][] = [];
    if (artCatalog && field === 'items') {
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
  if (mediaFields.includes(field)) {
    const cardImage = catalogCover || (field === 'cover' && parent === 'exhibition') || field === 'cardCover' || field === 'mobileCardCover';
    const source = value || props.fallbackCover;
    const upload = source && uploads.get(source);
    const url = source && (upload?.url || media(source));
    const filename = source && (upload?.file.name || source.split('/').pop());
    const allowVideo = field === 'src' || field === 'images';
    const isVideo = /\.mp4$/i.test(value);
    return (
      <div className="media-field" role={cardImage ? 'group' : undefined} aria-label={cardImage ? label : undefined}>
        <label>
          {label}
          <input
            type="file"
            ref={fileInput}
            hidden={cardImage}
            aria-describedby={hintId}
            accept={
              'image/jpeg,image/png,image/webp,image/avif,image/gif' + (allowVideo ? ',video/mp4' : '')
            }
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (!file) return;
              if (cardImage) e.currentTarget.value = '';
              const ext = (
                {
                  'image/jpeg': 'jpg',
                  'image/png': 'png',
                  'image/webp': 'webp',
                  'image/gif': 'gif',
                  'image/avif': 'avif',
                  'video/mp4': 'mp4',
                } as Record<string, string>
              )[file.type];
              if (!ext || (ext === 'mp4' && !allowVideo) || !file.size || file.size > 25 * 1024 * 1024) {
                error('file');
                return;
              }
              const path = '/uploads/' + crypto.randomUUID() + '.' + ext;
              uploads.set(path, { file, url: URL.createObjectURL(file) });
              update(path);
            }}
          />
        </label>
        {cardImage && (
          <>
            <div className="cover-actions">
              <button type="button" aria-describedby={hintId} onClick={() => fileInput.current?.click()}>
                {value ? t('Заменить файл', 'Replace file') : t('Загрузить файл', 'Upload file')}
              </button>
              <button type="button" disabled={!value} onClick={() => update('')}>
                {t('Удалить файл', 'Remove file')}
              </button>
            </div>
            <p className="cover-status" aria-live="polite">
              {value ? filename : source
                ? t('Используется основная обложка', 'Using the main cover') + ' · ' + filename
                : t('Обложка не загружена', 'No cover uploaded')}
            </p>
          </>
        )}
        <small className="image-size-hint" id={hintId}>
          {imageSizeHint(field, parent, props.squareDesktopCover === true, t)}
        </small>
        {url && (
          <div>
            {isVideo ? (
              <video src={url} controls preload="metadata" />
            ) : (
              <img src={url} alt="" loading="lazy" />
            )}
            {!cardImage && <button type="button" onClick={() => update('')}>
              {t('Убрать файл', 'Clear file')}
            </button>}
          </div>
        )}
      </div>
    );
  }
  let input: ReactNode;
  if (['description', 'body', 'text', 'summary', 'tools', 'caption'].includes(field))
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
