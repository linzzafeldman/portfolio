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
void start();
