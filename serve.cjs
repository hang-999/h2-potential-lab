// Optional HTTP preview of the same files used by the offline edition.
const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');

const types = {
  '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript',
  '.json': 'application/json', '.md': 'text/plain; charset=utf-8', '.txt': 'text/plain',
  '.ipynb': 'application/json', '.csv': 'text/csv', '.png': 'image/png',
  '.webp': 'image/webp', '.pdf': 'application/pdf', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml', '.woff': 'font/woff',
  '.woff2': 'font/woff2', '.zip': 'application/zip'
};
const publicPath = /^(?:index\.html|COURSE-REVIEW\.html|[\w.\-\u3400-\u9fff]+\.md|fullbook\/(?:COVERAGE\.md|coverage\.json|README\.md)|prep\/LICENSE-MolSSI\.txt|reading-src\/README\.md|(?:fullbook\/(?:assets|resources|figures)|prep\/notebooks|reading\/gnn|downloads)\/.+)$/u;
const root = __dirname + path.sep;
const server = http.createServer((request, response) => {
  if (!['GET', 'HEAD'].includes(request.method)) return response.writeHead(405).end();
  let name;
  try {
    name = decodeURIComponent(new URL(request.url, 'http://localhost').pathname).slice(1);
  } catch {
    return response.writeHead(400).end();
  }
  if (!name || name.endsWith('/')) name += 'index.html';
  if (!publicPath.test(name) || /[\\:\x00]/.test(name) || name.split('/').includes('..')) return response.writeHead(404).end();
  const file = path.resolve(root, name);
  if (!file.startsWith(root)) return response.writeHead(404).end();
  fs.stat(file, (error, stat) => {
    if (error || !stat.isFile()) return response.writeHead(404).end();
    response.writeHead(200, {'Content-Type': types[path.extname(file)] || 'application/octet-stream',
      'Content-Length': stat.size, 'Cache-Control': 'no-cache'});
    if (request.method === 'HEAD') return response.end();
    fs.createReadStream(file).on('error', () => response.destroy()).pipe(response);
  });
});
const port = Number(process.env.MLIP_PREVIEW_PORT || 4185);
server.listen(port, '127.0.0.1', () => console.log('MLIP Lab http://127.0.0.1:' + port));
