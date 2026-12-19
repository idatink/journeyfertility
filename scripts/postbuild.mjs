// Runs after `vite build`. GitHub Pages has no server-side rewrites, so every
// route gets its own copy of index.html (dist/<route>/index.html) with that
// page's own title, description and canonical URL baked in. Direct visits and
// search engines then see a real page at each address, not a 404.
//
// Also writes sitemap.xml and a 404.html that loads the app.
import { copyFileSync, readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const dist = join(root, 'dist');
const { site, routes } = JSON.parse(
  readFileSync(join(root, 'src/app/lib/routes-meta.json'), 'utf8'),
);

const template = readFileSync(join(dist, 'index.html'), 'utf8');

const escapeHtml = (s) =>
  s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

function pageFor(path) {
  const { title, description } = routes[path];
  const canonical = site + (path === '/' ? '/' : path);
  let html = template
    .replace(/<title>[\s\S]*?<\/title>/, `<title>${escapeHtml(title)}</title>`)
    .replace(
      /<meta\s+name="description"\s+content="[^"]*"\s*\/?>/,
      `<meta name="description" content="${escapeHtml(description)}" />`,
    );
  const extra = [
    `<link rel="canonical" href="${canonical}" />`,
    `<meta property="og:title" content="${escapeHtml(title)}" />`,
    `<meta property="og:description" content="${escapeHtml(description)}" />`,
    `<meta property="og:url" content="${canonical}" />`,
    `<meta property="og:type" content="website" />`,
  ].join('\n    ');
  return html.replace('</head>', `    ${extra}\n  </head>`);
}

const today = new Date().toISOString().slice(0, 10);
const urls = [];

for (const path of Object.keys(routes)) {
  const out = path === '/' ? join(dist, 'index.html') : join(dist, path.slice(1), 'index.html');
  mkdirSync(dirname(out), { recursive: true });
  writeFileSync(out, pageFor(path));
  // Personal pages: real addresses, but nothing for a search engine to index.
  if (path === '/saved' || path === '/you') continue;
  urls.push(`  <url><loc>${site}${path === '/' ? '/' : path}</loc><lastmod>${today}</lastmod></url>`);
}

// The question and support pages are plain HTML in /public. They share the site's styles, font and photos.
const worries = join(dist, 'worries');
mkdirSync(worries, { recursive: true });
writeFileSync(
  join(worries, 'jf.css'),
  ['tokens', 'system', 'art', 'worries'].map((f) => readFileSync(join(root, `src/site/${f}.css`), 'utf8')).join('\n'),
);
for (const [from, to] of [
  ['fonts/arimo-variable.woff2', 'arimo.woff2'],
  ['eggfreezinghero.jpg', 'portrait.jpg'],
  ['photos/story-4.jpg', 'together.jpg'],
  ['embryofreezehero.jpg', 'resting.jpg'],
]) {
  copyFileSync(join(root, 'src/assets', from), join(worries, to));
}
for (const path of ['/egg-freezing-questions/', '/ivf-support/', '/embryo-freezing-questions/']) {
  urls.push(`  <url><loc>${site}${path}</loc><lastmod>${today}</lastmod></url>`);
}

// Unknown addresses load the app, which falls back to the home page.
writeFileSync(join(dist, '404.html'), pageFor('/'));

writeFileSync(
  join(dist, 'sitemap.xml'),
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join('\n')}\n</urlset>\n`,
);

console.log(`postbuild: wrote ${Object.keys(routes).length} route pages, 404.html and sitemap.xml`);
