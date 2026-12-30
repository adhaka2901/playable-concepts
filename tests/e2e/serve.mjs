// Serves dist/ the way Cloudflare Pages does: real files first, index.html for everything else.
import { createReadStream, existsSync, statSync } from 'node:fs';
import { createServer } from 'node:http';
import { extname, join, normalize } from 'node:path';

const root = join(import.meta.dirname, '../../dist');
const types = {
  '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.ttf': 'font/ttf',
  '.png': 'image/png', '.ico': 'image/x-icon', '.svg': 'image/svg+xml', '.css': 'text/css',
};

if (!existsSync(join(root, 'index.html'))) throw new Error('No dist/ folder. Run "npm run build:web" first.');

createServer((request, response) => {
  const path = normalize(decodeURIComponent(new URL(request.url, 'http://x').pathname));
  // Cloudflare never uploads node_modules, so refuse it here too.
  const file = join(root, path);
  const found = !path.includes('node_modules') && existsSync(file) && statSync(file).isFile();
  if (!found && extname(path)) {
    response.writeHead(404).end();
    return;
  }
  const send = found ? file : join(root, 'index.html');
  response.writeHead(200, { 'content-type': types[extname(send)] ?? 'application/octet-stream' });
  createReadStream(send).pipe(response);
}).listen(Number(process.env.PORT ?? 4173), () => console.log('Serving dist/'));
