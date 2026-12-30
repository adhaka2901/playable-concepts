// Serves dist/ the way the real hosts do. Real files always come first. After that:
//   SITE_FOLDER unset: Cloudflare Pages, index.html for every unknown address.
//   SITE_FOLDER set:   GitHub Pages, page.html for /page, else 404.html with status 404.
import { createReadStream, existsSync, statSync } from 'node:fs';
import { createServer } from 'node:http';
import { extname, join, normalize } from 'node:path';

const root = join(import.meta.dirname, '../../dist');
const folder = process.env.SITE_FOLDER ?? '';
const types = {
  '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.ttf': 'font/ttf',
  '.png': 'image/png', '.ico': 'image/x-icon', '.svg': 'image/svg+xml', '.css': 'text/css',
};

if (!existsSync(join(root, 'index.html'))) throw new Error('No dist/ folder. Build the site first.');
if (folder && !existsSync(join(root, '404.html'))) throw new Error('Run "npm run build:github" first.');

const isFile = (path) => existsSync(path) && statSync(path).isFile();

createServer((request, response) => {
  const path = normalize(decodeURIComponent(new URL(request.url, 'http://x').pathname));
  const send = (file, status = 200) => {
    response.writeHead(status, { 'content-type': types[extname(file)] ?? 'application/octet-stream' });
    createReadStream(file).pipe(response);
  };
  if (!path.startsWith(`${folder}/`)) return response.writeHead(404).end();

  const file = join(root, path.slice(folder.length));
  // Cloudflare never uploads node_modules, so refuse it here too.
  if (isFile(file) && !path.includes('node_modules')) return send(file);
  if (path === `${folder}/`) return send(join(root, 'index.html'));
  if (extname(path)) return response.writeHead(404).end();
  if (!folder) return send(join(root, 'index.html'));
  return isFile(`${file}.html`) ? send(`${file}.html`) : send(join(root, '404.html'), 404);
}).listen(Number(process.env.PORT ?? 4173), () => console.log(`Serving dist/ at ${folder}/`));
