import { useEffect, useRef, useState, type ReactNode } from 'react';
import { errors, useT } from './i18n';
import { duplicateCardLinks, isArtCatalogue, pageIssue, type Site, type SitePage } from './model';
import type { Uploads } from './Fields';

export function changedPages(base: Site, draft: Site, renamed: Map<string, string>) {
  const original = new Map(base.pages.map(page => [page.path, page]));
  const changes: { page: SitePage; oldPath?: string; status: 'added' | 'edited' | 'deleted' | 'renamed' }[] = [];
  for (const page of draft.pages) {
    const oldPath = renamed.get(page.path);
    if (oldPath && original.has(oldPath) && !draft.pages.some(p => p.path === oldPath) &&
        !original.has(page.path)) {
      changes.push({ page, oldPath, status: 'renamed' });
      original.delete(oldPath);
      continue;
    }
    const previous = original.get(page.path);
    original.delete(page.path);
    if (!previous) changes.push({ page, status: 'added' });
    else if ((page.path === '/' && draft.brand !== base.brand) ||
      (page !== previous && JSON.stringify(page) !== JSON.stringify(previous))) {
      changes.push({ page, status: 'edited' });
    }
  }
  for (const page of original.values()) changes.push({ page, status: 'deleted' });
  return changes;
}

function Modal({ close, title, children, preview = false }: {
  close: () => void; title: string; children: ReactNode; preview?: boolean;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const element = dialog.current!;
    element.showModal();
    return () => element.close();
  }, []);
  return (
    <dialog className={preview ? 'draft-preview' : 'draft-review'} aria-label={title} ref={dialog} onCancel={close}>
      {children}
    </dialog>
  );
}

export function Preview({ site, path, anchor, uploads, close }: {
  site: Site; path: string; anchor?: string; uploads: Uploads; close: () => void;
}) {
  const t = useT();
  const [mobile, setMobile] = useState(false);
  const title = t('Предпросмотр', 'Preview');
  return (
    <Modal title={title} close={close} preview>
      <div className="preview-controls">
        <button aria-pressed={!mobile} onClick={() => setMobile(false)}>{t('Компьютер', 'Desktop')}</button>
        <button aria-pressed={mobile} onClick={() => setMobile(true)}>{t('Телефон', 'Phone')}</button>
        <button className="primary" onClick={close}>{t('К редактированию', 'Back to editor')}</button>
      </div>
      <iframe title={title} className={mobile ? 'phone' : ''} src="/?cms-preview"
        onLoad={event => {
          const frame = event.currentTarget.contentWindow;
          if (!frame || frame.location.search !== '?cms-preview') return;
          const draft = JSON.parse(JSON.stringify(site), (key, value) => {
            // Download links are inert in the preview. Keep the same path as the published page.
            if (key === 'cvHref') return value;
            const file = uploads.get(value);
            return file ? file.url + '#' + value : value;
          });
          frame.postMessage({ type: 'cms-preview', site: draft, path, anchor }, location.origin);
        }} />
    </Modal>
  );
}

export function PublishReview({ site, changes, close, publish, select }: {
  site: Site; changes: ReturnType<typeof changedPages>; close: () => void;
  publish: () => void; select: (path: string, section?: number) => void;
}) {
  const t = useT();
  const title = t('Перед публикацией', 'Review changes');
  const labels = {
    renamed: t('Смена адреса', 'Address change'),
    added: t('Новая', 'New'), edited: t('Изменена', 'Edited'), deleted: t('Удаление', 'Deletion'),
  };
  const issues = site.pages.flatMap(page => {
    const issue = pageIssue(page);
    if (issue) return [{ page, section: issue.section, message: t(...errors[issue.code]) }];
    if (isArtCatalogue(page.path) && duplicateCardLinks(page).size) {
      const section = page.sections.findIndex(s => s.kind === 'index');
      return [{ page, section, message: t(...errors.duplicateCard) }];
    }
    return [];
  });
  return (
    <Modal title={title} close={close}>
      <h2>{title}</h2>
      <p>{t('На сайте обновятся все перечисленные страницы.', 'All listed pages will be published together.')}</p>
      <ul>
        {changes.map(({ page, status, oldPath }) => (
          <li key={page.path}>
            <div>{page.label || page.path}<small>{oldPath && oldPath + ' → '}{page.path}</small></div>
            <span className={status === 'deleted' ? 'field-error' : ''}>{labels[status]}</span>
          </li>
        ))}
      </ul>
      {issues.map(({ page, message, section }) => (
        <div className="error" key={page.path}>
          <strong>{page.label || page.path}</strong>
          {section !== undefined && ' · ' + t('Раздел ', 'Section ') + (section + 1)}
          <p>{message}</p>
          <button onClick={() => select(page.path, section)}>{t('Исправить', 'Fix issue')}</button>
        </div>
      ))}
      <div className="review-actions">
        <button onClick={close}>{t('К редактированию', 'Back to editor')}</button>
        <button disabled={!!issues.length} className="primary" onClick={publish}>{t('Опубликовать', 'Publish')}</button>
      </div>
    </Modal>
  );
}
