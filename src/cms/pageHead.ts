import type { SitePage } from './model';

export function pageHead(html: string, page: Pick<SitePage, 'title' | 'description'>) {
  const escape = (value: string) =>
    value
      .replaceAll('&', '&amp;')
      .replaceAll('<', '&lt;')
      .replaceAll('>', '&gt;')
      .replaceAll('"', '&quot;');
  const title = escape(page.title);
  const description = escape(page.description);
  return html
    .replace(/<title>[^<]*<\/title>/i, () => '<title>' + title + '</title>')
    .replace(
      /(<meta\s+(?:name|property)="(?:og:title|twitter:title)"\s+content=")[^"]*/gi,
      (_, prefix) => prefix + title,
    )
    .replace(
      /(<meta\s+(?:name|property)="(?:description|og:description|twitter:description)"\s+content=")[^"]*/gi,
      (_, prefix) => prefix + description,
    );
}
