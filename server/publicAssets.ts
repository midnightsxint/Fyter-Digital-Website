import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { gzipSync } from 'node:zlib';
import type { RequestHandler } from 'express';
import { ROUTES } from '../src/config/routes';

// Only static public documents and hashed bundles. Never compress private or user-specific responses.
// Prepare once during startup so requests do not block the event loop on compression.
export function compressedPublicAssets(dist: string): RequestHandler {
  const files = new Map<string, { type: string; bytes: Buffer }>();
  for (const { path } of ROUTES) {
    files.set(path, { type: 'html', bytes: gzipSync(readFileSync(join(dist, path, 'index.html'))) });
  }
  for (const name of readdirSync(join(dist, 'assets'))) {
    const match = /^[\w-]+-[\w-]{8}\.(css|js)$/.exec(name);
    if (match) {
      files.set('/assets/' + name, { type: match[1], bytes: gzipSync(readFileSync(join(dist, 'assets', name))) });
    }
  }
  return (req, res, next) => {
    const asset = files.get(req.path);
    if (!asset || !['GET','HEAD'].includes(req.method)) return next();
    res.vary('Accept-Encoding');
    if (req.headers.range || req.acceptsEncodings('gzip', 'identity') !== 'gzip') return next();
    res.set('Cache-Control', asset.type === 'html' ? 'no-cache' : 'public, max-age=31536000, immutable');
    res.type(asset.type).set('Content-Encoding', 'gzip').send(asset.bytes);
  };
}
