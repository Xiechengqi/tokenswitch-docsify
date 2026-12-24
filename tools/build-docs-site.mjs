#!/usr/bin/env node
/**
 * Stage docs/ into a GitHub Pages site that history-mode docsify can serve.
 *
 * docsify renders client-side, so a deep link only works if the host answers
 * *something* at that path. The usual trick is a 404.html fallback, but GitHub
 * Pages serves it with a 404 status — good enough for a human, fatal for a
 * crawler, which drops the page. So every route also gets a real directory
 * index (200), and 404.html stays only as a safety net for stale URLs.
 *
 * Also emits robots.txt and a sitemap.xml of the real, trailing-slash URLs,
 * with `lastmod` from git.
 *
 * Usage: node tools/build-docs-site.mjs [outDir]   (default: _site)
 */

import { execFileSync } from 'node:child_process';
import {
  cpSync,
  mkdirSync,
  readdirSync,
  readFileSync,
  rmSync,
  statSync,
  writeFileSync,
} from 'node:fs';
import { dirname, join, relative, resolve } from 'node:path';
/* Vendored so the Pages deploy workflow needs no `npm install` step
 * (marked v17, MIT — see tools/vendor/marked.LICENSE.md). */
import { marked } from './vendor/marked.esm.js';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const DOCS = join(ROOT, 'docs');
const OUT = resolve(ROOT, process.argv[2] ?? '_site');
const ORIGIN = 'https://docs.tokenswitch.org';

/** docsify machinery, not addressable pages. */
const NON_PAGES = new Set(['_sidebar.md', '_navbar.md', '_coverpage.md']);

/** A retired page is a stub that exists only so an old URL keeps resolving. */
const RETIRED_MARKER = '本页已下线';

function walk(dir) {
  const out = [];
  for (const entry of readdirSync(dir)) {
    if (entry.startsWith('.') || entry === 'node_modules' || entry === '_media')
      continue;
    const full = join(dir, entry);
    if (statSync(full).isDirectory()) out.push(...walk(full));
    else if (entry.endsWith('.md')) out.push(full);
  }
  return out;
}

/** ISO commit time of a file, or null when there is no history to read. */
function lastCommitIso(file) {
  try {
    const out = execFileSync('git', ['log', '-1', '--format=%cI', '--', file], {
      cwd: ROOT,
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'ignore'],
    }).trim();
    return out || null;
  } catch {
    return null;
  }
}

rmSync(OUT, { recursive: true, force: true });
mkdirSync(OUT, { recursive: true });
cpSync(DOCS, OUT, { recursive: true });

const shell = readFileSync(join(DOCS, 'index.html'), 'utf8');
writeFileSync(join(OUT, '404.html'), shell);

const routes = [{ route: '/', file: join(DOCS, 'README.md') }];
for (const file of walk(DOCS)) {
  const rel = relative(DOCS, file).split('\\').join('/');
  if (NON_PAGES.has(rel.split('/').pop()) || rel === 'README.md') continue;
  const route = `/${rel.replace(/(?:README)?\.md$/, '').replace(/\/$/, '')}`;
  routes.push({ route, file });
}
routes.sort((a, b) => a.route.localeCompare(b.route));

/* --- Static prerender -------------------------------------------------------
 * docsify is client-rendered, which makes every route a blank page to any
 * agent that does not execute JavaScript — and most do not. Since the build
 * already writes a real directory index per route, render the markdown into
 * that shell at build time: agents and crawlers get full content in the
 * initial HTML, and humans still get docsify (it re-renders the same markdown
 * over the prerendered markup once it boots). */

function stripMarkdownComments(md) {
  return md.replace(/<!--[\s\S]*?-->/g, '');
}

function firstHeading(md) {
  const m = md.match(/^#\s+(.+)$/m);
  return m ? m[1].replace(/[`*_\[\]()#]/g, '').trim() : null;
}

function firstParagraphText(md) {
  const lines = md.split('\n');
  for (const line of lines) {
    const t = line.trim();
    if (!t || t.startsWith('#') || t.startsWith('|') || t.startsWith('-') ||
        t.startsWith('```') || t.startsWith('!') || t.startsWith('>') ||
        t.startsWith('<!--') || /^\[.*\]\(/.test(t)) continue;
    return t
      .replace(/!\[([^\]]*)\]\([^)]*\)/g, '$1')
      .replace(/\[([^\]]*)\]\([^)]*\)/g, '$1')
      .replace(/[`*_]/g, '')
      .trim();
  }
  return null;
}

function escapeHtml(s) {
  return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

function renderMarkdown(md) {
  /* Media is referenced relative to the site root in the source; inside
   * nested route directories the bare `_media/...` would resolve against the
   * route, so root-anchor it before rendering. */
  const normalized = stripMarkdownComments(md)
    .replace(/\]\(_media\//g, '](/_media/')
    .replace(/src="_media\//g, 'src="/_media/');
  return marked.parse(normalized, { gfm: true });
}

const sidebarHtml = renderMarkdown(readFileSync(join(DOCS, '_sidebar.md'), 'utf8'));

function pageShell({ route, file }) {
  const md = readFileSync(file, 'utf8');
  const contentHtml = renderMarkdown(md);
  const h1 = firstHeading(stripMarkdownComments(md));
  const para = firstParagraphText(stripMarkdownComments(md));
  const title = h1 ? `${h1} — TokenSwitch 文档` : 'TokenSwitch 文档';
  const description = (para ?? 'TokenSwitch 文档').slice(0, 160);
  const canonical = `${ORIGIN}${route === '/' ? '/' : `${route}/`}`;
  const retired = md.includes(RETIRED_MARKER);

  let html = shell;
  html = html.replace(/<title>[^<]*<\/title>/, `<title>${escapeHtml(title)}</title>`);
  /* The shell formats these meta tags multi-line (one attribute per line),
   * so match attribute order-insensitively across newlines. */
  html = html.replace(
    /(<meta\s+name="description"\s+content=")[^"]*("[\s\S]*?\/>)/,
    `$1${escapeHtml(description)}$2`,
  );
  html = html.replace(
    /<link rel="canonical" href="[^"]*" \/>/,
    `<link rel="canonical" href="${canonical}" />`,
  );
  html = html.replace(
    /(<meta property="og:title" content=")[^"]*(" \/>)/,
    `$1${escapeHtml(title)}$2`,
  );
  html = html.replace(
    /(<meta property="og:url" content=")[^"]*(" \/>)/,
    `$1${canonical}$2`,
  );
  html = html.replace(
    /(<meta\s+property="og:description"\s+content=")[^"]*("[\s\S]*?\/>)/,
    `$1${escapeHtml(description)}$2`,
  );
  /* The raw markdown source is served by Pages at the same path plus .md —
   * advertise it so agents can pick the format they parse best. */
  const mdSource = route === '/' ? '/README.md' : `${route}.md`;
  html = html.replace(
    '</head>',
    `  <link rel="alternate" type="text/markdown" href="${mdSource}" />\n</head>`,
  );
  if (retired) {
    html = html.replace('</head>', '  <meta name="robots" content="noindex" />\n</head>');
  }

  /* Mimic docsify's rendered structure closely enough that vue.css already
   * applies before boot; docsify replaces all of it once it loads. The nav
   * duplicate is deliberate: plain HTML links are how an agent that never
   * executes JavaScript reaches every other page. */
  const prerendered = [
    // Docsify 4 adopts the first <nav> as its top bar. Keep the prerendered
    // sidebar out of that lookup or the live sidebar and its search stay empty.
    `<aside class="sidebar"><div class="sidebar-nav" role="navigation">${sidebarHtml}</div></aside>`,
    `<main class="content"><article class="markdown-section">${contentHtml}</article></main>`,
  ].join('\n');
  html = html.replace('<div id="app"></div>', `<div id="app">${prerendered}</div>`);
  return html;
}

writeFileSync(join(OUT, 'index.html'), pageShell(routes[0]));
for (const { route, file } of routes) {
  if (route === '/') continue;
  const dir = join(OUT, route.slice(1));
  mkdirSync(dir, { recursive: true });
  writeFileSync(join(dir, 'index.html'), pageShell({ route, file }));
}

/* Retired stubs still get a directory index — old links must not break — but
 * they are not sitemap material: asking a crawler to index a tombstone spends
 * crawl budget and puts a dead end in the results. `docs/index.html` also marks
 * them `noindex` once their content is rendered. */
const urls = routes
  .filter(({ file }) => !readFileSync(file, 'utf8').includes(RETIRED_MARKER))
  .map(({ route, file }) => {
    const loc = `${ORIGIN}${route.endsWith('/') ? route : `${route}/`}`;
    const lastmod = lastCommitIso(file);
    return [
      '  <url>',
      `    <loc>${loc}</loc>`,
      ...(lastmod ? [`    <lastmod>${lastmod}</lastmod>`] : []),
      '  </url>',
    ].join('\n');
  })
  .join('\n');

writeFileSync(
  join(OUT, 'sitemap.xml'),
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`,
);

/* No Disallow for *.md: docsify fetches those over XHR, and a crawler that is
 * told to skip them renders a blank page. */
/* llms.txt for the docs site: agents disproportionately read docs pages, and
 * the file is the index they check first. Non-retired pages only. */
const llmsLines = [
  '# TokenSwitch 文档',
  '',
  '> TokenSwitch 是开源的 Claude Code / Codex / Gemini token 共享网络。tokenswitch-client 跑在 卖家的 Linux 机器上并持有上游凭据。tokenswitch-router 在各区域提供 Token Market 按量交易、Share Market 拼车与 Client Market 在线工作区租用。',
  '',
  '## Pages',
  '',
];
for (const { route, file } of routes) {
  const md = readFileSync(file, 'utf8');
  if (md.includes(RETIRED_MARKER)) continue;
  const h1 = firstHeading(stripMarkdownComments(md)) ?? route;
  const loc = `${ORIGIN}${route === '/' ? '/' : `${route}/`}`;
  llmsLines.push(`- [${h1}](${loc})`);
}
llmsLines.push(
  '',
  '## Notes',
  '',
  '- 每个页面的原始 markdown 可在相同路径加 .md 后缀获取（如 /intro/architecture.md）。',
  '- 官网与机器可读文件: https://tokenswitch.org/llms.txt',
  '',
);
writeFileSync(join(OUT, 'llms.txt'), llmsLines.join('\n'));

writeFileSync(
  join(OUT, 'robots.txt'),
  `User-agent: *\nAllow: /\n\nSitemap: ${ORIGIN}/sitemap.xml\n`,
);

const indexed = urls.split('<loc>').length - 1;
console.log(
  `docs-site: ${routes.length} routes (${indexed} in sitemap, ${routes.length - indexed} retired) -> ${relative(ROOT, OUT)}`,
);
