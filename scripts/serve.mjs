import http from 'node:http';
import fs from 'node:fs/promises';
import path from 'node:path';

const root = path.resolve(process.env.PREVIEW_DIR || 'dist');
const port = Number(process.env.PORT || 4321);
const host = process.env.HOST || '127.0.0.1';

if (host !== '127.0.0.1' && host !== 'localhost' && host !== '::1' && process.env.ALLOW_NON_LOOPBACK !== 'yes') {
  throw new Error(`Refusing to bind preview server to non-loopback host "${host}" without ALLOW_NON_LOOPBACK=yes`);
}

const mime = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.webp': 'image/webp',
  '.avif': 'image/avif',
  '.glb': 'model/gltf-binary',
  '.woff2': 'font/woff2',
  '.xml': 'application/xml; charset=utf-8',
  '.txt': 'text/plain; charset=utf-8',
};

const securityHeaders = {
  'X-Content-Type-Options': 'nosniff',
  'Referrer-Policy': 'strict-origin-when-cross-origin',
  'X-Frame-Options': 'DENY',
  'X-Robots-Tag': 'noindex, nofollow',
  'Cache-Control': 'no-store',
  'Permissions-Policy': 'camera=(), microphone=(), geolocation=(), interest-cohort=()',
};

const server = http.createServer(async (req, res) => {
  try {
    const pathname = decodeURIComponent(new URL(req.url || '/', `http://${host}:${port}`).pathname);
    let file = path.resolve(root, '.' + pathname);
    if (!file.startsWith(root + path.sep) && file !== root) {
      throw new Error('Path traversal blocked');
    }
    const stat = await fs.stat(file);
    if (stat.isDirectory()) {
      file = path.join(file, 'index.html');
    }
    const bytes = await fs.readFile(file);
    const ext = path.extname(file).toLowerCase();
    res.writeHead(200, {
      'Content-Type': mime[ext] || 'application/octet-stream',
      ...securityHeaders,
    });
    res.end(bytes);
  } catch {
    try {
      const notFoundHtml = await fs.readFile(path.join(root, '404.html'));
      res.writeHead(404, {
        'Content-Type': 'text/html; charset=utf-8',
        ...securityHeaders,
      });
      res.end(notFoundHtml);
    } catch {
      res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8', ...securityHeaders });
      res.end('404 Not Found');
    }
  }
});

server.listen(port, host, () => {
  console.log(`Preview http://${host}:${port}`);
});
