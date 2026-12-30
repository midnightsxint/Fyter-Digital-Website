import 'dotenv/config';
import { releaseMode } from './server/release';
import { compressedPublicAssets } from './server/publicAssets';
import { requireDurableIntake } from './server/storage';
import express, { type Request, type Response, type NextFunction } from 'express';
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { isIP } from 'node:net';
import { createInquiryHandler, isApprovedProductionOrigin, isIndexingEnabled } from './server/handler';
import { findRoute, normalizePathname } from './src/config/routes';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
// Distinguish bundled dist/server.js (no package.json beside it) from repo-root server.ts
const isBundledInDist =
  !fs.existsSync(path.join(__dirname, 'package.json')) && fs.existsSync(path.join(__dirname, 'index.html'));
const DIST_DIR = isBundledInDist ? __dirname : path.join(__dirname, 'dist');
const ROOT_DIR = isBundledInDist ? path.resolve(__dirname, '..') : __dirname;
// npm start must always use the validated build, even without a host-provided NODE_ENV.
if (isBundledInDist) process.env.NODE_ENV = 'production';
const isProd = process.env.NODE_ENV === 'production';
const PORT = Number.parseInt(process.env.PORT ?? '3000', 10);

function applySecurityHeaders(req: Request, res: Response, isIndexableRoute: boolean) {
  const isStrictProdRelease =
    isProd && Boolean(process.env.FYTER_RELEASE_MODE && process.env.FYTER_RELEASE_MODE !== 'review');
  res.setHeader('X-Content-Type-Options', 'nosniff');
  if (isStrictProdRelease) {
    res.setHeader('X-Frame-Options', 'SAMEORIGIN');
  }
  res.setHeader('Cross-Origin-Resource-Policy', isStrictProdRelease ? 'same-origin' : 'cross-origin');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=(), payment=()');

  // Strict CSP compatible with actual assets and Vite dev mode inline module scripts in dev only
  if (isProd) {
    const frameAncestors = isStrictProdRelease
      ? "frame-ancestors 'self'"
      : "frame-ancestors 'self' https://aistudio.google.com https://makersuite.google.com";
    res.setHeader(
      'Content-Security-Policy',
      [
        "default-src 'self'",
        "script-src 'self'",
        "style-src 'self' 'unsafe-inline'",
        "img-src 'self' data:",
        "font-src 'self'",
        "connect-src 'self'",
        "media-src 'self'",
        "worker-src 'none'",
        'frame-src https://www.youtube-nocookie.com',
        "object-src 'none'",
        "base-uri 'self'",
        "form-action 'self'",
        frameAncestors,
      ].join('; '),
    );
  }

  const indexingAllowed = isIndexingEnabled(process.env) && isIndexableRoute;
  if (!indexingAllowed) {
    res.setHeader('X-Robots-Tag', 'noindex, nofollow, noarchive');
  }

  // Prevent caching of API or preview HTML inconsistently
  if (req.path.startsWith('/api/')) {
    res.setHeader('Cache-Control', 'no-store');
  }
}

async function startServer() {
  let revision: string | undefined;
  if (isProd) {
    for (const [key, choices] of Object.entries({
      FYTER_TRUST_PROXY: ['0', '1'],
      FYTER_ALLOW_INDEXING: ['true', 'false'],
      FYTER_INTAKE_ENABLED: ['true', 'false'],
      FYTER_LOOPBACK: ['true', 'false'],
    })) {
      const value = process.env[key];
      if (value !== undefined && !choices.includes(value)) throw Error('Invalid release setting ' + key);
    }
    if (!/^\d{1,5}$/.test(process.env.PORT ?? '3000') || PORT < 1 || PORT > 65535)
      throw Error('Invalid listener port');
    if (process.env.FYTER_MAIL_TOKEN || process.env.FYTER_MAIL_APPROVED === 'true')
      throw Error('Mail credentials belong to the private worker');
    const built = JSON.parse(fs.readFileSync(path.join(DIST_DIR, 'build-info.json'), 'utf8'));
    if (/^[0-9a-f]{40}$/.test(built.revision)) revision = built.revision;
    if (process.env.FYTER_EXPECT_REVISION && revision !== process.env.FYTER_EXPECT_REVISION)
      throw Error('Unexpected build revision');
    if (
      built.indexingAllowed !== isIndexingEnabled(process.env) ||
      (built.indexingAllowed &&
        built.productionOrigin !== isApprovedProductionOrigin(process.env.FYTER_PUBLIC_ORIGIN))
    ) {
      throw Error('Indexing configuration changed. Rebuild the static routes before starting.');
    }
  }
  const mode=isProd?releaseMode(process.env,revision):'review';
  const app = express();
  const httpServer = http.createServer(app);
  app.disable('x-powered-by');
  const proxy = process.env.FYTER_TRUST_PROXY === '1';
  if (proxy && process.env.FYTER_LOOPBACK !== 'true') throw Error('Invalid release setting for ingress');
  app.set('trust proxy', proxy ? 'loopback' : false);
  if (process.env.FYTER_INTAKE_ENABLED === 'true') {
    if (!isProd) throw Error('Intake requires the validated server build');
    requireDurableIntake(process.env, ROOT_DIR);
    process.umask(0o077);
  }
  app.use((req, res, next) => {
    if (revision) res.setHeader('X-FYTER-Revision', revision);
    applySecurityHeaders(req, res, Boolean(findRoute(req.path)?.indexable));
    if (process.env.FYTER_INTAKE_ENABLED === 'true' && req.method === 'POST') {
      const forwarded = Object.keys(req.headers).filter(
        (k) => k === 'forwarded' || k.startsWith('x-forwarded-'),
      );
      if (
        proxy
          ? forwarded.some((k) => !['x-forwarded-for', 'x-forwarded-proto'].includes(k)) ||
            req.get('x-forwarded-proto') !== 'https' ||
            !isIP(req.get('x-forwarded-for') || '')
          : forwarded.length > 0
      ) {
        res.status(403).json({ error: 'Invalid ingress.' });
        return;
      }
    }
    next();
  });

  const inquiryHandler = createInquiryHandler({ env: process.env });
  if (
    isProd &&
    process.env.FYTER_INTAKE_ENABLED === 'true' &&
    (!inquiryHandler.isConfigured() ||
      !(isApprovedProductionOrigin(process.env.FYTER_PUBLIC_ORIGIN) || process.env.FYTER_ALLOWED_ORIGINS))
  ) {
    throw Error('Enabled intake requires approved HTTPS origins and a valid destination configuration.');
  }

  // Capture raw body length for strict 32kb enforcement without logging contents.
  app.use(
    express.json({
      limit: '32kb',
      inflate: false,
      verify: (req: Request & { rawBodyBytes?: number }, _res, buf) => {
        req.rawBodyBytes = buf.length;
      },
    }),
  );

  // Handle malformed JSON errors without leaking stack traces or bodies
  app.use(
    (err: Error & { status?: number; type?: string }, _req: Request, res: Response, next: NextFunction) => {
      if (err.type === 'entity.too.large') {
        res.status(413).json({ error: 'Request payload is too large.' });
        return;
      }
      if (err.status === 400 && err.type === 'entity.parse.failed') {
        res.status(400).json({ error: 'Invalid JSON request.' });
        return;
      }
      res.status(err.status === 415 ? 415 : 400).json({ error: 'Unsupported request.' });
    },
  );

  if (mode==='review' && revision && !isIndexingEnabled() && !inquiryHandler.isConfigured()) {
    app.get('/review-revision', (_req, res) => {
      res
        .set('Cache-Control', 'no-store')
        .type('text/plain')
        .send('FYTER Digital private review\n' + revision + '\nIntake and indexing disabled');
    });
  }
  app.get('/api/inquiries/status', (req, res) => {
    applySecurityHeaders(req, res, false);
    const out = inquiryHandler.handleStatus();
    if (out.headers) {
      for (const [k, v] of Object.entries(out.headers)) res.setHeader(k, v);
    }
    res.status(out.status).json(mode==="information"?{configured:false,directOnly:true}:out.body);
  });

  app.post('/api/inquiries', async (req: Request & { rawBodyBytes?: number }, res) => {
    applySecurityHeaders(req, res, false);
    if(mode==='information'){
      res.status(503).json({error:'Please call or email us directly.'});
      return;
    }
    const out = await inquiryHandler.handlePost({
      method: req.method,
      path: req.path,
      headers: req.headers,
      body: req.body,
      rawBodyBytes: req.rawBodyBytes,
      clientIp: req.ip,
    });
    if (out.headers) {
      for (const [k, v] of Object.entries(out.headers)) res.setHeader(k, v);
    }
    res.status(out.status).json(out.body);
  });

  // Robots.txt gated strictly by explicit launch flag + verified HTTPS origin
  app.get('/robots.txt', (req, res) => {
    applySecurityHeaders(req, res, false);
    res.setHeader('Content-Type', 'text/plain; charset=utf-8');
    const origin = isApprovedProductionOrigin(process.env.FYTER_PUBLIC_ORIGIN);
    if (isIndexingEnabled(process.env) && origin) {
      res.send(
        `User-agent: *\nAllow: /\nDisallow: /api/\nDisallow: /demo/\nSitemap: ${origin}/sitemap.xml\n`,
      );
      return;
    }
    res.send('User-agent: *\nDisallow: /\n');
  });

  // Only serve sitemap.xml when indexing is explicitly enabled on an approved HTTPS origin
  app.get('/sitemap.xml', (req, res) => {
    const origin = isApprovedProductionOrigin(process.env.FYTER_PUBLIC_ORIGIN);
    if (!isIndexingEnabled(process.env) || !origin) {
      applySecurityHeaders(req, res, false);
      res.status(404).type('text/plain').send('Not found');
      return;
    }
    const sitemapPath = path.join(DIST_DIR, 'sitemap.xml');
    if (fs.existsSync(sitemapPath)) {
      res.type('application/xml').sendFile(sitemapPath);
      return;
    }
    res.status(404).type('text/plain').send('Not found');
  });

  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const hmrDisabled = process.env.DISABLE_HMR === 'true';
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        allowedHosts: true,
        hmr: !hmrDisabled,
        ws: { server: httpServer },
        watch: hmrDisabled ? null : {},
      },
      appType: 'custom',
    });
    app.use(vite.middlewares);

    app.use('*', async (req, res) => {
      if (req.originalUrl.startsWith('/api/')) {
        res.status(404).json({ error: 'Not found' });
        return;
      }
      const route = findRoute(req.originalUrl);
      const isValidRoute = route !== null;
      applySecurityHeaders(req, res, Boolean(route?.indexable));

      try {
        const templatePath = path.join(ROOT_DIR, 'index.html');
        let template = fs.readFileSync(templatePath, 'utf-8');
        template = await vite.transformIndexHtml(req.originalUrl, template);
        const statusCode = isValidRoute ? 200 : 404;
        res.status(statusCode).set({ 'Content-Type': 'text/html; charset=utf-8' }).end(template);
      } catch (err) {
        vite.ssrFixStacktrace(err as Error);
        res.status(500).set({ 'Content-Type': 'text/plain; charset=utf-8' }).end('Internal server error');
      }
    });
  } else {
    // Never serve the server bundle, the build manifest or direct HTML aliases.
    app.use((req, res, next) => {
      let url: string;
      try {
        url = decodeURIComponent(req.path);
      } catch {
        res.sendStatus(400);
        return;
      }
      if (/\.(?:js|json|map)$/i.test(url) && !/^\/assets\/[\w-]+-[\w-]{8}\.js$/.test(url)) {
        res.sendStatus(404);
        return;
      }
      if (/\.html$/i.test(url)) {
        const target = url.replace(/\/index\.html$/i, '') || '/';
        if (target.startsWith('/') && findRoute(target)) res.redirect(301, findRoute(target)!.path);
        else res.sendStatus(404);
        return;
      }
      next();
    });
    app.use(compressedPublicAssets(DIST_DIR));
    // Serve static assets from dist/
    app.use(
      express.static(DIST_DIR, {
        index: false,
        redirect: false,
        setHeaders(res, filename) {
          if (/[/]assets[/][\w-]+-[\w-]{8}\.(js|css)$/.test(filename))
            res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
        },
      }),
    );

    // Serve prerendered static HTML for known routes, genuine 404 HTML for unknown routes
    app.use('*', (req, res) => {
      if (req.originalUrl.startsWith('/api/')) {
        res.status(404).json({ error: 'Not found' });
        return;
      }
      const cleanPath = normalizePathname(req.originalUrl);
      const route = findRoute(cleanPath);
      applySecurityHeaders(req, res, Boolean(route?.indexable));

      if (!route) {
        const notFoundFile = path.join(DIST_DIR, '404.html');
        if (fs.existsSync(notFoundFile)) {
          res.status(404).sendFile(notFoundFile);
          return;
        }
        res.status(404).type('text/html').send('<h1>We couldn’t find that page.</h1>');
        return;
      }

      const routeHtmlPath =
        cleanPath === '/'
          ? path.join(DIST_DIR, 'index.html')
          : path.join(DIST_DIR, cleanPath.slice(1), 'index.html');

      if (fs.existsSync(routeHtmlPath)) {
        res.status(200).sendFile(routeHtmlPath);
        return;
      }

      const fallbackIndex = path.join(DIST_DIR, 'index.html');
      if (fs.existsSync(fallbackIndex)) {
        res.status(200).sendFile(fallbackIndex);
        return;
      }

      res.status(404).type('text/html').send('<h1>We couldn’t find that page.</h1>');
    });
  }

  app.use((_error: unknown, _req: Request, res: Response, _next: NextFunction) => {
    console.error(JSON.stringify({ event: 'fyter.server.error' }));
    if (!res.headersSent) res.status(500).send('Internal server error');
    else res.end();
  });
  httpServer.listen(PORT, process.env.FYTER_LOOPBACK === 'true' ? '127.0.0.1' : '0.0.0.0', () => {
    console.log(
      `FYTER Digital server running on http://localhost:${PORT} (${isProd ? 'production' : 'development'})`,
    );
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err instanceof Error ? err.message : 'Unknown error');
  process.exit(1);
});
