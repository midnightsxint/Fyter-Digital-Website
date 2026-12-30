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
    `<meta name="twitter:title" content="${escapeHtmlAttr(route.title)}" />`,
    `<meta name="twitter:description" content="${escapeHtmlAttr(route.description)}" />`,
    `<meta name="robots" content="${robotsValue}" />`,
    `<meta property="og:title" content="${escapeHtmlAttr(route.ogTitle ?? route.title)}" />`,
    `<meta property="og:description" content="${escapeHtmlAttr(route.description)}" />`,
  ];

  if (productionOrigin && route.indexable) {
    const canonical = `${productionOrigin}${route.path === '/' ? '/' : route.path}`;
    tags.push(`<link rel="canonical" href="${escapeHtmlAttr(canonical)}" />`);
    tags.push(`<meta property="og:url" content="${escapeHtmlAttr(canonical)}" />`);
  }

  const jsonLd = buildJsonLd(route, productionOrigin);
  for (const schema of jsonLd) {
    tags.push(`<script type="application/ld+json">${JSON.stringify(schema)}</script>`);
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
  html = html.replace('<!--ssr-head-->', buildHeadTags(route, productionOrigin, indexingAllowed));
  html = html.replace('<!--ssr-html-->', appHtml);
  return html;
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
  // Start just the route's own lazy modules alongside the entry script.
  const chunks = fs
    .readdirSync(path.join(DIST_DIR, 'assets'))
    .filter((name) => /^[\w-]+-[\w-]{8}\.js$/.test(name));
  let prerenderCount = 0;

  for (const route of ROUTES) {
    // Demo routes are lazy-loaded client applications and explicitly noindex;
    // still emit a route shell with noindex metadata so deep-link refresh works cleanly.
    const appHtml = route.isDemo ? '' : renderRouteHtml(route.path);
    const names = ['/proposal', '/audit', '/contact'].includes(route.path)
      ? ['Inquiries', 'services', 'schemas']
      : route.path === '/' || route.isDemo
        ? []
        : ['Interior', 'services'];
    const preload = chunks
      .filter((file) => names.includes(file.slice(0, -12)))
      .map((file) => `<link rel="modulepreload" crossorigin href="/assets/${file}">`)
      .join('');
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
