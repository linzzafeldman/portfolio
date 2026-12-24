import { createRoot } from 'react-dom/client';
import App from './App';
import { isPage, pages } from './pages';
import type { Site } from './cms/model';
import './imageInteractions';
import './index.css';
import './styles/globals.css';

const root = createRoot(document.getElementById('root')!);

async function start() {
  try {
    const response = await fetch('/content/site.json', { cache: 'no-cache' });
    if (!response.ok) throw Error();
    const site: Site = await response.json();
    function render() {
      let path = location.pathname.replace(/\/index\.html$/, '').replace(/\/$/, '') || '/';
      const alias = path === '/' ? location.hash.slice(1) : path.slice(1);
      if (isPage(alias) && path !== pages[alias].path) {
        path = pages[alias].path;
        history.replaceState(
          null,
          '',
          path + location.search + (location.pathname === '/' ? '' : location.hash),
        );
      }
      const page = site.pages.find((p) => p.path === path);
      document.documentElement.classList.toggle('portfolio-page', path === '/portfolio');
      if (!page) {
        root.render(
          <main className="site-frame">
            <h1>Page not found</h1>
            <a href="/">Olga Feldman · Home</a>
          </main>,
        );
        return;
      }
      document.title = page.title;
      document.querySelector('meta[name="description"]')?.setAttribute('content', page.description);
      root.render(<App key={path} site={site} page={page} />);
    }
    window.addEventListener('hashchange', render);
    window.addEventListener('popstate', render);
    render();
  } catch {
    root.render(
      <main className="site-frame">
        <p>The site could not be loaded.</p>
        <button onClick={() => location.reload()}>Try again</button>
      </main>,
    );
  }
}
// The editor sends a single in-memory snapshot to its same-origin preview frame.
if (window.parent !== window && location.search === '?cms-preview') {
  window.addEventListener('message', event => {
    if (event.source !== window.parent || event.origin !== location.origin || event.data?.type !== 'cms-preview') return;
    const site: Site = event.data.site;
    function show(path: string) {
      const page = site.pages.find(p => p.path === path);
      if (!page) return;
      document.documentElement.classList.toggle('portfolio-page', path === '/portfolio');
      root.render(<App key={path} site={site} page={page} />);
      window.scrollTo(0, 0);
    }
    if (event.data.anchor) history.replaceState(null, '', '#' + event.data.anchor);
    show(event.data.path);
    document.addEventListener('click', event => {
      const link = event.target instanceof Element && event.target.closest('a');
      if (!link || link.getAttribute('href')?.startsWith('#') || event.defaultPrevented) return;
      event.preventDefault();
      if (link.origin === location.origin) show(link.pathname.replace(/\/$/, '') || '/');
    });
  });
} else {
  void start();
}
