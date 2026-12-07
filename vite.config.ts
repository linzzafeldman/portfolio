
  import { defineConfig } from 'vite';
  import react from '@vitejs/plugin-react-swc';
  import path from 'path';
  import fs from 'node:fs';
  import type { Site } from './src/cms/model';
  import { pageHead } from './src/cms/pageHead';
  const readContent = () => fs.readFileSync('public/content/site.json', 'utf8');
  const content = () => JSON.parse(readContent()) as Site;
  import { pages } from './src/pages';

  export default defineConfig({
    plugins: [
      react(),
      {
        name: 'original-artwork',
        resolveId(id) { if (id === 'virtual:portfolio-media') return '\0' + id; },
        load(id) {
          if (id !== '\0virtual:portfolio-media') return;
          const files = new Set<string>();
          JSON.parse(readContent(), (_, value) => {
            if (typeof value === 'string' && /^\/src\/(?:images|media)\//.test(value)) files.add(value);
            return value;
          });
          const paths = [...files];
          return paths.map((file, i) => 'import m' + i + ' from ' + JSON.stringify(file + '?url')).join('\n')
            + '\nexport default {' + paths.map((file, i) => JSON.stringify(file) + ':m' + i).join(',') + '}';
        },
      },
      {
        name: 'portfolio-page-entries',
        enforce: 'post',
        transformIndexHtml(html, ctx) {
          // Vite's React refresh preamble is inline during local development.
          if (ctx.server && ctx.path.startsWith('/admin')) {
            return html.replace("script-src 'self';", "script-src 'self' 'unsafe-inline';");
          }
        },
        configureServer(server) {
          // Match the directory index served by GitHub Pages on the clean URL.
          server.middlewares.use((req, _res, next) => {
            const pathname = req.url?.split('?')[0];
            if (pathname === '/portfolio' || pathname === '/design-system' || pathname === '/admin') {
              req.url = req.url!.replace(pathname, pathname + '/index.html');
            }
            next();
          });
        },
        generateBundle(_, bundle) {
          // GitHub Pages serves directory indexes for direct visits and refreshes.
          const index = bundle['index.html'];
          if (index?.type !== 'asset' || typeof index.source !== 'string') {
            this.error('Missing built index.html');
          }
          const template = index.source;
          for (const page of content().pages) {
            const fileName = page.path === '/' ? 'index.html' : page.path.slice(1) + '/index.html';
            const entry = bundle[fileName];
            const source = pageHead(entry?.type === 'asset' && typeof entry.source === 'string' ? entry.source : template, page);
            if (entry?.type === 'asset') entry.source = source;
            else this.emitFile({ type: 'asset', fileName, source });
            const legacy = Object.entries(pages).find(([, original]) => original.path === page.path);
            if (legacy && page.path !== '/' && page.path !== '/' + legacy[0]) {
              this.emitFile({ type: 'asset', fileName: legacy[0] + '/index.html', source });
            }
          }
        },
      },
    ],
    resolve: {
      extensions: ['.js', '.jsx', '.ts', '.tsx', '.json'],
      alias: {
        'vaul@1.1.2': 'vaul',
        'sonner@2.0.3': 'sonner',
        'recharts@2.15.2': 'recharts',
        'react-resizable-panels@2.1.7': 'react-resizable-panels',
        'react-hook-form@7.55.0': 'react-hook-form',
        'react-day-picker@8.10.1': 'react-day-picker',
        'next-themes@0.4.6': 'next-themes',
        'lucide-react@0.487.0': 'lucide-react',
        'input-otp@1.4.2': 'input-otp',
        'embla-carousel-react@8.6.0': 'embla-carousel-react',
        'cmdk@1.1.1': 'cmdk',
        'class-variance-authority@0.7.1': 'class-variance-authority',
        '@radix-ui/react-tooltip@1.1.8': '@radix-ui/react-tooltip',
        '@radix-ui/react-toggle@1.1.2': '@radix-ui/react-toggle',
        '@radix-ui/react-toggle-group@1.1.2': '@radix-ui/react-toggle-group',
        '@radix-ui/react-tabs@1.1.3': '@radix-ui/react-tabs',
        '@radix-ui/react-switch@1.1.3': '@radix-ui/react-switch',
        '@radix-ui/react-slot@1.1.2': '@radix-ui/react-slot',
        '@radix-ui/react-slider@1.2.3': '@radix-ui/react-slider',
        '@radix-ui/react-separator@1.1.2': '@radix-ui/react-separator',
        '@radix-ui/react-select@2.1.6': '@radix-ui/react-select',
        '@radix-ui/react-scroll-area@1.2.3': '@radix-ui/react-scroll-area',
        '@radix-ui/react-radio-group@1.2.3': '@radix-ui/react-radio-group',
        '@radix-ui/react-progress@1.1.2': '@radix-ui/react-progress',
        '@radix-ui/react-popover@1.1.6': '@radix-ui/react-popover',
        '@radix-ui/react-navigation-menu@1.2.5': '@radix-ui/react-navigation-menu',
        '@radix-ui/react-menubar@1.1.6': '@radix-ui/react-menubar',
        '@radix-ui/react-label@2.1.2': '@radix-ui/react-label',
        '@radix-ui/react-hover-card@1.1.6': '@radix-ui/react-hover-card',
        '@radix-ui/react-dropdown-menu@2.1.6': '@radix-ui/react-dropdown-menu',
        '@radix-ui/react-dialog@1.1.6': '@radix-ui/react-dialog',
        '@radix-ui/react-context-menu@2.2.6': '@radix-ui/react-context-menu',
        '@radix-ui/react-collapsible@1.1.3': '@radix-ui/react-collapsible',
        '@radix-ui/react-checkbox@1.1.4': '@radix-ui/react-checkbox',
        '@radix-ui/react-avatar@1.1.3': '@radix-ui/react-avatar',
        '@radix-ui/react-aspect-ratio@1.1.2': '@radix-ui/react-aspect-ratio',
        '@radix-ui/react-alert-dialog@1.1.6': '@radix-ui/react-alert-dialog',
        '@radix-ui/react-accordion@1.2.3': '@radix-ui/react-accordion',
        '@': path.resolve(__dirname, './src'),
      },
    },
    build: {
      target: 'esnext',
      outDir: 'docs',
      rollupOptions: {
        input: ['index.html', 'portfolio/index.html', 'design-system/index.html', 'admin/index.html'],
      },
    },
    server: {
      port: 5173,
      strictPort: true,
      open: true,
    },
  });
