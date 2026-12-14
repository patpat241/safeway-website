import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';

const routes = new Map([
  ['/', 'index.html'],
  ['/index.html', 'index.html'],
  ['/styles.css', 'styles.css'],
  ['/product-sections.css', 'product-sections.css'],
  ['/responsive.css', 'responsive.css'],
  ['/contrast.css', 'contrast.css'],
  ['/app.js', 'app.js'],
  ...[
    'home.png',
    'session-history.png',
    'settings.png',
    'community-map.png',
    'community-report.png',
    'my-reports.png',
    'session-details.png',
    'trip-map.png',
    'home-new.png',
    'community-map-new.png',
    'community-details-new.png',
    'my-reports-new.png',
    'session-history-new.png',
    'session-detail-new.png',
    'trip-map-new.png',
    'settings-new.png',
    'alert-detail-new.png',
  ].map((name) => [`/assets/app-screenshots/${name}`, `assets/app-screenshots/${name}`]),
  ...[
    'analytics.png',
    'alerts-and-sessions.png',
    'users.png',
    'hazard-map.png',
  ].map((name) => [`/assets/dashboard-screenshots/${name}`, `assets/dashboard-screenshots/${name}`]),
]);

const server = createServer(async (request, response) => {
  try {
    const pathname = new URL(request.url, 'http://localhost').pathname;
    const file = routes.get(pathname);
    if (!file) {
      response.writeHead(404);
      response.end('Not found');
      return;
    }
    const content = await readFile(new URL(`./${file}`, import.meta.url));
    const extension = file.split('.').at(-1);
    const contentType = extension === 'html'
      ? 'text/html; charset=utf-8'
      : extension === 'css'
        ? 'text/css; charset=utf-8'
        : extension === 'js'
          ? 'text/javascript; charset=utf-8'
          : 'image/png';
    response.writeHead(200, { 'content-type': contentType });
    response.end(content);
  } catch {
    response.writeHead(500);
    response.end('Could not load index.html');
  }
});

const port = Number(process.env.PORT || 4173);
server.listen(port, '127.0.0.1', () => {
  console.log(`SAFEWAY preview available at http://127.0.0.1:${port}`);
});
