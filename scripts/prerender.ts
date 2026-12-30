import type { Manifest } from 'vite';
import { isInquiry } from '../src/App';
import { COMPANY } from '../src/config/company';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { renderRouteHtml } from '../src/entry-server';
import { NOT_FOUND_META, ROUTES, buildJsonLd, getSitemapRoutes, type RouteMeta } from '../src/config/routes';
import { isApprovedProductionOrigin, isIndexingEnabled } from '../server/handler';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');
const DIST_DIR = path.join(ROOT_DIR, 'dist');

function escapeHtmlAttr(value: string): string {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('"', '&quot;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;');
}

function buildHeadTags(route: RouteMeta, productionOrigin: string | null, indexingAllowed: boolean): string {
  const robotsValue = indexingAllowed && route.indexable ? 'index, follow' : 'noindex, nofollow, noarchive';
  const tags: string[] = [
    `<meta name="fyter-indexing" content="${indexingAllowed ? 'enabled' : 'disabled'}" />`,
    `<meta name="twitter:title" content="${escapeHtmlAttr(route.ogTitle ?? route.title)}" />`,
    `<meta name="twitter:description" content="${escapeHtmlAttr(route.description)}" />`,
    `<meta name="robots" content="${robotsValue}" />`,
    `<meta property="og:title" content="${escapeHtmlAttr(route.ogTitle ?? route.title)}" />`,
    `<meta property="og:description" content="${escapeHtmlAttr(route.description)}" />`,
  ];

  if (productionOrigin && route.indexable) {
    const canonical = new URL(route.path, productionOrigin).href;
    tags.push(`<link rel="canonical" href="${escapeHtmlAttr(canonical)}" />`);
    tags.push(`<meta property="og:url" content="${escapeHtmlAttr(canonical)}" />`);
  }

  const jsonLd = buildJsonLd(route, productionOrigin);
  for (const schema of jsonLd) {
    const data = JSON.stringify(schema).replaceAll('<', '\\u003c');
    tags.push(`<script type="application/ld+json">${data}</script>`);
  }

  return tags.join('\n    ');
}

function applyTemplate(
  template: string,
  route: RouteMeta,
  appHtml: string,
  productionOrigin: string | null,
  indexingAllowed: boolean,
): string {
  let html = template
    .replace(/<meta name="twitter:(title|description)"[^>]*>/g, '')
    .replaceAll(
      'content="/og-fyter-digital.png"',
      `content="${COMPANY.productionOrigin}/og-fyter-digital.png"`,
    );
  // Replace title, description, robots, and placeholders cleanly
  html = html.replace(/<title>[\s\S]*?<\/title>/, `<title>${escapeHtmlAttr(route.title)}</title>`);
  html = html.replace(
    /<meta name="description" content="[^"]*"\s*\/>/,
    `<meta name="description" content="${escapeHtmlAttr(route.description)}" />`,
  );
  html = html.replace(/<meta name="robots" content="[^"]*"\s*\/>/, '');
  html = html.replace(/<meta property="og:title" content="[^"]*"\s*\/>/, '');
  html = html.replace(/<meta property="og:description" content="[^"]*"\s*\/>/, '');
  html = html.replace('<!--ssr-head-->', () => buildHeadTags(route, productionOrigin, indexingAllowed));
  html = html.replace('<!--ssr-html-->', () => appHtml);
  return html;
}

// Follow static imports only. Dynamic imports such as dialogs should stay on demand.
function routePreloads(route: RouteMeta, manifest: Manifest, template: string): string {
  if (route.path === '/') return '';
  const module = route.id === 'demo-service' ? 'ServiceDemoPage'
    : route.id === 'demo-municipal' ? 'MunicipalDemoPage'
    : isInquiry(route.path) ? 'Inquiries' : 'Interior';
  const seen = new Set<string>();
  const tags = new Set<string>();
  function visit(key: string) {
    if (seen.has(key)) return;
    seen.add(key);
    const chunk = manifest[key];
    if (!chunk) throw Error(`Missing route bundle in Vite manifest: ${key}`);
    if (!template.includes(`"/${chunk.file}"`)) {
      tags.add(`<link rel="modulepreload" crossorigin href="/${chunk.file}">`);
    }
    for (const css of chunk.css ?? []) {
      if (!template.includes(`"/${css}"`)) tags.add(`<link rel="stylesheet" href="/${css}">`);
    }
    for (const dependency of chunk.imports ?? []) visit(dependency);
  }
  visit(`src/routes/${module}.tsx`);
  return [...tags].join('\n    ');
}

function main() {
  const templatePath = path.join(DIST_DIR, 'index.html');
  if (!fs.existsSync(templatePath)) {
    throw new Error('dist/index.html missing — run vite build before scripts/prerender.ts');
  }
  const template = fs.readFileSync(templatePath, 'utf-8');
  const productionOrigin = COMPANY.productionOrigin;
  if (
    process.env.FYTER_ALLOW_INDEXING === 'true' &&
    isApprovedProductionOrigin(process.env.FYTER_PUBLIC_ORIGIN) !== productionOrigin
  ) {
    throw Error('Indexing requires the approved company origin.');
  }
  const indexingAllowed = isIndexingEnabled(process.env);

  let revision = process.env.FYTER_BUILD_REVISION || 'local';
  if (fs.existsSync(path.join(ROOT_DIR, '.git'))) {
    try {
      revision = execFileSync('git', ['rev-parse', 'HEAD'], { encoding: 'utf8' }).trim();
      if (
        execFileSync('git', ['status', '--porcelain', '--untracked-files=normal'], { encoding: 'utf8' }).trim()
      )
        revision = 'local';
    } catch {
      revision = 'local';
    }
  }
  if (revision !== 'local' && !/^[0-9a-f]{40}$/.test(revision)) throw Error('Invalid build revision');
  fs.writeFileSync(
    path.join(DIST_DIR, 'build-info.json'),
    JSON.stringify({ productionOrigin, indexingAllowed, revision }),
  );
  const manifestPath = path.join(DIST_DIR, '.vite', 'manifest.json');
  const manifest: Manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
  fs.unlinkSync(manifestPath);
  let prerenderCount = 0;

  for (const route of ROUTES) {
    // Demo routes are lazy-loaded client applications and explicitly noindex.
    const appHtml = route.isDemo ? '' : renderRouteHtml(route.path);
    const preload = routePreloads(route, manifest, template);
    const outHtml = applyTemplate(
      template.replace('</head>', preload + '</head>'),
      route,
      appHtml,
      productionOrigin,
      indexingAllowed,
    );

    const outPath =
      route.path === '/'
        ? path.join(DIST_DIR, 'index.html')
        : path.join(DIST_DIR, route.path.slice(1), 'index.html');

    fs.mkdirSync(path.dirname(outPath), { recursive: true });
    fs.writeFileSync(outPath, outHtml, 'utf-8');
    prerenderCount += 1;
  }

  // Genuine 404 static output
  const notFoundHtml = applyTemplate(
    template,
    NOT_FOUND_META,
    renderRouteHtml('/__not_found__'),
    null,
    false,
  );
  fs.writeFileSync(path.join(DIST_DIR, '404.html'), notFoundHtml, 'utf-8');

  // Sitemap & robots strictly gated by verified HTTPS origin + launch flag
  const sitemapPath = path.join(DIST_DIR, 'sitemap.xml');
  const robotsPath = path.join(DIST_DIR, 'robots.txt');
  if (indexingAllowed && productionOrigin) {
    const urls = getSitemapRoutes()
      .map((r) => `  <url><loc>${productionOrigin}${r.path === '/' ? '/' : r.path}</loc></url>`)
      .join('\n');
    fs.writeFileSync(
      sitemapPath,
      `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`,
      'utf-8',
    );
    fs.writeFileSync(
      robotsPath,
      `User-agent: *\nAllow: /\nDisallow: /api/\nDisallow: /demo/\nSitemap: ${productionOrigin}/sitemap.xml\n`,
      'utf-8',
    );
  } else {
    if (fs.existsSync(sitemapPath)) fs.unlinkSync(sitemapPath);
    fs.writeFileSync(robotsPath, 'User-agent: *\nDisallow: /\n', 'utf-8');
  }

  console.log(
    `Prerendered ${prerenderCount} routes + 404.html (indexing=${indexingAllowed ? 'enabled' : 'disabled'}).`,
  );
}

main();
