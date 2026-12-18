import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import { PAGE_TITLE } from './src/seo/copy';
import { robotsTxt, seoFallbackHtml, seoHeadTags, sitemapXml } from './src/seo/html';

/** Puts the shared SEO copy into the HTML shell, and writes crawl files when SITE_URL is set. */
function seo(): Plugin {
  return {
    name: 'seo',
    transformIndexHtml(html) {
      return html
        .replace(/<title>.*?<\/title>/, `<title>${PAGE_TITLE}</title>`)
        .replace('</head>', `    ${seoHeadTags()}\n  </head>`)
        .replace('<div id="root"></div>', `<div id="root">${seoFallbackHtml()}</div>`);
    },
    generateBundle() {
      this.emitFile({ type: 'asset', fileName: 'robots.txt', source: robotsTxt() });
      this.emitFile({ type: 'asset', fileName: 'sitemap.xml', source: sitemapXml() });
    },
    configureServer(server) {
      server.middlewares.use((request, response, next) => {
        if (request.url === '/robots.txt') {
          response.setHeader('Content-Type', 'text/plain');
          response.end(robotsTxt());
          return;
        }
        if (request.url === '/sitemap.xml') {
          response.setHeader('Content-Type', 'application/xml');
          response.end(sitemapXml());
          return;
        }
        next();
      });
    },
  };
}

export default defineConfig({
  base: './', // relative, because GitHub Pages serves the site from a subfolder
  plugins: [react(), seo()],
});
