import { useId, type ReactNode } from 'react';
import { useT, names } from './i18n';
import { media } from './assets';
import { splitDetails } from './projectDetails';
import { arrayItem } from './Templates';

export type Uploads = Map<string, { file: File; url: string }>;
type Props = {
  field: string;
  value: any;
  update: (value: any) => void;
  uploads: Uploads;
  parent?: string;
  catalogPath?: string;
  error: (code: string) => void;
};
const mediaFields = ['image', 'cover', 'cardCover', 'mobileCardCover', 'src', 'mobile', 'blackSrc', 'whiteSrc', 'gallery', 'images'];

const addLabels: Record<string, [string, string]> = {
  cv: ['Добавить место работы', 'Add work experience'],
  credits: ['Добавить участника', 'Add credit'],
  cover: ['Добавить обложку', 'Add cover'],
  sections: ['Добавить раздел проекта', 'Add project section'],
  images: ['Добавить изображение или видео', 'Add image or video'],
  mockups: ['Добавить мокап', 'Add mockup'],
  projects: ['Добавить дизайн-проект', 'Add design project'],
  logos: ['Добавить логотип', 'Add logo'],
};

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
  const projectCover = (props.catalogPath === '/projects') && parent === 'items' && field === 'image';
  const fieldName = projectCover ? 'cover' : field;
  const label = names[fieldName] ? t(...names[fieldName]) : fieldName;
  const projectCards = props.catalogPath === '/projects' && field === 'items';
  if (Array.isArray(value)) {
    let addLabel = addLabels[field] ? t(...addLabels[field]) : t('Добавить', 'Add');
    if (projectCards) addLabel = t('Добавить проект', 'Add project');
    if (props.catalogPath === '/exhibitions' && field === 'items') addLabel = t('Добавить выставку', 'Add exhibition');
    const replace = (i: number, item: unknown) => update(value.map((v, j) => (j === i ? item : v)));
    return (
      <fieldset className={projectCards ? 'project-cards' : undefined}>
        <legend>
          {label} · {value.length}
        </legend>
        {value.map((item, i) => (
          <details key={i} className="nested">
            <summary>
              {item?.title ||
                item?.name ||
                item?.label ||
                item?.description ||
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
    return (
      <>
        {Object.entries(fields)
          .filter(([k]) => k !== 'kind' && k !== 'id' && k !== 'variant')
          .map(([k, v]) => (
            <Fields
              {...props}
              key={k}
              field={k}
              value={v}
              parent={field}
              update={(n) =>
                update({
                  ...fields,
                  [k]: n,
                  ...(k === 'src' && 'alt' in value ? { video: /\.mp4$/i.test(n) } : {}),
                })
              }
            />
          ))}
      </>
    );
  }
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
    const url = value && (uploads.get(value)?.url || media(value));
    const allowVideo = field === 'src' || field === 'images';
    const isVideo = /\.mp4$/i.test(value);
    return (
      <div className="media-field">
        <label>
          {label}
          <input
            type="file"
            aria-describedby={projectCover || field === 'cardCover' || field === 'mobileCardCover' ? hintId : undefined}
            accept={
              'image/jpeg,image/png,image/webp,image/avif,image/gif' + (allowVideo ? ',video/mp4' : '')
            }
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (!file) return;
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
        {field === 'cardCover' && (
          <small id={hintId}>
            {t(
              'Для компьютера рекомендуем 2400 × 1000 пикселей (12:5).',
              'For desktop, use a 2400 × 1000 px image (12:5).',
            )}
          </small>
        )}
        {field === 'mobileCardCover' && (
          <small id={hintId}>
            {t(
              'Рекомендуем 1600 × 1600 пикселей (1:1). Если файл не выбран, используется основная обложка.',
              'Use a 1600 × 1600 px image (1:1). Leave empty to use the main cover.',
            )}
          </small>
        )}
        {projectCover && (
          <small id={hintId}>
            {t(
              'Рекомендуемый размер: 1600 × 800 пикселей. Соотношение сторон: 2:1.',
              'Recommended size: 1600 × 800 pixels. Aspect ratio: 2:1.',
            )}
          </small>
        )}
        {url && (
          <div>
            {isVideo ? (
              <video src={url} controls preload="metadata" />
            ) : (
              <img src={url} alt="" loading="lazy" />
            )}
            <button type="button" onClick={() => update('')}>
              {t('Убрать файл', 'Clear file')}
            </button>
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
