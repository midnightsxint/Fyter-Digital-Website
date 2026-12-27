import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { gzipSync, brotliCompressSync, constants } from 'node:zlib';
import type { RequestHandler } from 'express';
import { ROUTES } from '../src/config/routes';

// Only static public documents and hashed bundles. Never compress private or user-specific responses.
// Prepare once during startup so requests do not block the event loop on compression.
export function compressedPublicAssets(dist: string): RequestHandler {
  const encode = (path: string, type: string) => {
    const data = readFileSync(path);
    return {
      type,
      gzip: gzipSync(data),
      br: brotliCompressSync(data, { params: { [constants.BROTLI_PARAM_QUALITY]: 5 } }),
    };
  };
  const files = new Map<string, ReturnType<typeof encode>>();
  for (const { path } of ROUTES) {
    files.set(path, encode(join(dist, path, 'index.html'), 'html'));
  }
  for (const name of readdirSync(join(dist, 'assets'))) {
    const match = /^[\w-]+-[\w-]{8}\.(css|js)$/.exec(name);
    if (match) {
      files.set('/assets/' + name, encode(join(dist, 'assets', name), match[1]));
    }
  }
  return (req, res, next) => {
    const asset = files.get(req.path);
    if (!asset || !['GET', 'HEAD'].includes(req.method)) return next();
    res.vary('Accept-Encoding');
    const coding = req.acceptsEncodings('br', 'gzip', 'identity');
    if (req.headers.range || (coding !== 'br' && coding !== 'gzip')) return next();
    res.set('Cache-Control', asset.type === 'html' ? 'no-cache' : 'public, max-age=31536000, immutable');
    res.type(asset.type).set('Content-Encoding', coding).send(asset[coding]);
  };
}
