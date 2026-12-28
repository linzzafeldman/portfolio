import { pageHead } from './pageHead';
import { newPagePath, validate, duplicateCardLinks, isArtCatalogue, type Site } from './model';

const api = 'https://api.github.com';
const repo = '/repos/linzzafeldman/portfolio';
const branch = 'main';
export type Snapshot = { site: Site; head: string; tree: string };
export class CmsError extends Error {}

async function request(token: string, path: string, method = 'GET', body?: unknown, raw = false) {
  const response = await fetch(api + path, {
    method,
    cache: 'no-store',
    credentials: 'omit',
    redirect: 'error',
    headers: {
      Authorization: 'Bearer ' + token,
      Accept: raw ? 'application/vnd.github.raw+json' : 'application/vnd.github+json',
      ...(body ? { 'Content-Type': 'application/json' } : {}),
    },
    body: body ? JSON.stringify(body) : undefined,
  });
  if (!response.ok) {
    if (response.status === 401 || response.status === 403) throw new CmsError('access');
    if (response.status === 409 || response.status === 422) throw new CmsError('conflict');
    throw new CmsError('github');
  }
  return response.json();
}

export async function openSite(token: string): Promise<Snapshot> {
  if (!token.startsWith('github_pat_')) throw new CmsError('fineToken');
  const [user, repository] = await Promise.all([request(token, '/user'), request(token, repo)]);
  if (user.id !== repository.owner.id || repository.permissions?.push !== true)
    throw new CmsError('owner');
  const commit = await request(token, repo + '/git/ref/heads/' + branch);
  const head = commit.object.sha;
  const [site, details] = await Promise.all([
    request(token, repo + '/contents/public/content/site.json?ref=' + head, 'GET', undefined, true),
    request(token, repo + '/git/commits/' + head),
  ]);
  validate(site);
  return { site, head, tree: details.tree.sha };
}

async function fileBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result).split(',')[1]);
    reader.onerror = () => reject(new CmsError('file'));
    reader.readAsDataURL(file);
  });
}

export async function publish(
  token: string,
  base: Snapshot,
  site: Site,
  files: Map<string, File>,
): Promise<Snapshot> {
  validate(site);
  if (site.pages.some(p => isArtCatalogue(p.path) && duplicateCardLinks(p).size > 0))
    throw new CmsError('duplicateCard');
  const current = await request(token, repo + '/git/ref/heads/' + branch);
  if (current.object.sha !== base.head) throw new CmsError('conflict');
  type Entry = { path: string; mode: '100644'; type: 'blob'; sha: string | null };
  const entries: Entry[] = [];
  const add = (path: string, sha: string | null) =>
    entries.push({ path, sha, type: 'blob', mode: '100644' });
  const blob = async (content: string, encoding = 'utf-8') =>
    (await request(token, repo + '/git/blobs', 'POST', { content, encoding })).sha;
  const json = JSON.stringify(site, null, 2) + '\n';
  const contentSha = await blob(json);
  add('docs/content/site.json', contentSha);
  add('public/content/site.json', contentSha);
  for (const [path, file] of files) {
    if (!json.includes(JSON.stringify(path))) continue;
    if (!/^\/uploads\/[a-f0-9-]+\.(?:jpg|png|webp|gif|avif|mp4|pdf)$/.test(path)) throw new CmsError('file');
    const sha = await blob(await fileBase64(file), 'base64');
    add('public' + path, sha);
    add('docs' + path, sha);
  }
  const oldPages = new Map(base.site.pages.map((page) => [page.path, page]));
  for (const page of site.pages) {
    const previous = oldPages.get(page.path);
    if (previous?.title === page.title && previous.description === page.description) continue;
    if (!previous && !newPagePath(page.path)) throw new CmsError('path');
    const entry = (path: string) => 'docs' + (path === '/' ? '' : path) + '/index.html';
    const template = await request(
      token,
      repo + '/contents/' + entry(previous?.path ?? '/') + '?ref=' + base.head,
    );
    const html = new TextDecoder().decode(
      Uint8Array.from(atob(template.content), (c) => c.charCodeAt(0)),
    );
    add(entry(page.path), await blob(pageHead(html, page)));
  }
  for (const page of base.site.pages) {
    if (!site.pages.some((p) => p.path === page.path) && newPagePath(page.path))
      add('docs' + page.path + '/index.html', null);
  }
  const tree = await request(token, repo + '/git/trees', 'POST', {
    base_tree: base.tree,
    tree: entries,
  });
  const commit = await request(token, repo + '/git/commits', 'POST', {
    message: 'Update portfolio content',
    tree: tree.sha,
    parents: [base.head],
  });
  // A non-fast-forward update fails if another editor published while files were uploading.
  await request(token, repo + '/git/refs/heads/' + branch, 'PATCH', { sha: commit.sha, force: false });
  return { site, head: commit.sha, tree: tree.sha };
}
