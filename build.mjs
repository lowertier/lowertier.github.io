// Build the lowertier site into _site/.
// Home page: src/index.html. Docs: content/**/*.md, copied from the lowerTier repository by scripts/sync-docs.sh.
import * as esbuild from 'esbuild';
import { marked } from 'marked';
import { cpSync, existsSync, mkdirSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { dirname, join, posix, relative } from 'node:path';

const ROOT = dirname(new URL(import.meta.url).pathname);
const OUT = join(ROOT, '_site');
const CONTENT = join(ROOT, 'content');
const REPO = 'https://github.com/lowertier/lowerTier';
const BLOB = `${REPO}/blob/main`;
const SITE = 'https://lowertier.github.io';

// Sidebar order. Each entry is a content path without .md.
const NAV = [
  ['Start', ['getting-started', 'configuration', 'commands']],
  ['Connect', ['nat-traversal', 'ethernet', 'proxy-mode', 'routing', 'paths', 'camouflage']],
  ['Manage', ['web-interface', 'remote-management', 'troubleshooting']],
  ['Reference', ['options', 'security', 'design/README']],
];

const escape = (text) => text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const slug = (text) => text.trim().toLowerCase().replace(/<[^>]+>/g, '').replace(/[^\w\- ]/g, '').replace(/ /g, '-');
// Preserve the published URL for the public remote management guide.
const pageUrl = (path) => (path === 'remote-management' ? 'docs/remote-control.html' : path === 'README' ? 'docs/' : path.endsWith('/README') ? `docs/${path.slice(0, -6)}` : `docs/${path}.html`);

function walk(directory) {
  return readdirSync(directory).flatMap((name) => {
    const full = join(directory, name);
    return statSync(full).isDirectory() ? walk(full) : full.endsWith('.md') ? [full] : [];
  });
}

// Dim comments in shell, TOML, and nginx blocks. Quotes are tracked so a # inside a string stays text.
function highlight(code, lang) {
  const html = escape(code);
  if (!['bash', 'sh', 'toml', 'nginx', 'caddyfile', 'text'].includes(lang)) return html;
  if (lang === 'text') return html;
  return html.split('\n').map((line) => {
    let quote = null;
    for (let i = 0; i < line.length; i++) {
      const c = line[i];
      if (quote) { if (c === quote) quote = null; continue; }
      if (c === '"' || c === "'") { quote = c; continue; }
      if (c === '#' && (i === 0 || /\s/.test(line[i - 1]))) {
        return `${line.slice(0, i)}<span class="c">${line.slice(i)}</span>`;
      }
    }
    return line;
  }).join('\n');
}

function rewriteHref(href, fromPath) {
  if (/^[a-z]+:/i.test(href) || href.startsWith('#')) return href;
  const [target, fragment] = href.split('#');
  const resolved = posix.normalize(posix.join(posix.dirname(`docs/${fromPath}.md`), target));
  const hash = fragment ? `#${fragment}` : '';
  const sitePath = resolved.replace(/^docs\//, '');
  const local = sitePath.endsWith('.md') && existsSync(join(CONTENT, sitePath));
  if (local) {
    const page = sitePath.slice(0, -3);
    const url = pageUrl(page);
    const fromUrl = pageUrl(fromPath);
    const fromDir = fromUrl.endsWith('/') ? fromUrl : posix.dirname(fromUrl) + '/';
    let rel = posix.relative(fromDir, url) || './';
    if (url.endsWith('/') && !rel.endsWith('/')) rel += '/';
    return rel + hash;
  }
  return `${resolved.endsWith('/') || !posix.extname(resolved) ? `${REPO}/tree/main` : BLOB}/${resolved}${hash}`;
}

function renderMarkdown(source, path) {
  const renderer = new marked.Renderer();
  const headings = [];
  renderer.heading = function ({ tokens, depth, text }) {
    const html = this.parser.parseInline(tokens);
    const id = slug(text);
    if (depth === 2) headings.push({ id, html });
    return `<h${depth} id="${id}"><a class="anchor" href="#${id}" aria-hidden="true" tabindex="-1">#</a>${html}</h${depth}>\n`;
  };
  renderer.link = function ({ href, title, tokens }) {
    const text = this.parser.parseInline(tokens);
    const url = rewriteHref(href, path);
    const external = /^https?:/.test(url) && !url.startsWith(SITE);
    return `<a href="${escape(url)}"${title ? ` title="${escape(title)}"` : ''}${external ? ' rel="noopener"' : ''}>${text}</a>`;
  };
  renderer.code = ({ text, lang }) => `<pre class="code" data-lang="${escape(lang || '')}"><code>${highlight(text, lang || '')}</code></pre>\n`;
  renderer.table = function (token) {
    const head = token.header.map((cell) => `<th>${this.parser.parseInline(cell.tokens)}</th>`).join('');
    const body = token.rows.map((row) => `<tr>${row.map((cell) => `<td>${this.parser.parseInline(cell.tokens)}</td>`).join('')}</tr>`).join('\n');
    return `<div class="table" tabindex="0" role="region"><table><thead><tr>${head}</tr></thead><tbody>${body}</tbody></table></div>\n`;
  };
  const html = marked.parse(source, { renderer, gfm: true });
  return { html, headings };
}

const BRAND_MARK = '<svg class="brand-mark" viewBox="0 0 24 16" width="24" height="16" aria-hidden="true"><path d="M4 4h7v8h9"/><circle cx="4" cy="4" r="2.6"/><circle cx="20" cy="12" r="2.6"/></svg>';
const GITHUB_MARK = '<svg class="mark" viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path fill="currentColor" d="M12 1C5.923 1 1 5.923 1 12c0 4.867 3.149 8.979 7.521 10.436.55.096.756-.233.756-.522 0-.262-.013-1.128-.013-2.049-2.764.509-3.479-.674-3.699-1.292-.124-.317-.66-1.293-1.127-1.554-.385-.207-.936-.715-.014-.729.866-.014 1.485.797 1.691 1.128.99 1.663 2.571 1.196 3.204.907.096-.715.385-1.196.701-1.471-2.448-.275-5.005-1.224-5.005-5.432 0-1.196.426-2.186 1.128-2.956-.111-.275-.496-1.402.11-2.915 0 0 .921-.288 3.024 1.128a10.193 10.193 0 0 1 2.75-.371c.936 0 1.871.123 2.75.371 2.104-1.43 3.025-1.128 3.025-1.128.605 1.513.221 2.64.111 2.915.701.77 1.127 1.747 1.127 2.956 0 4.222-2.571 5.157-5.019 5.432.399.344.743 1.004.743 2.035 0 1.471-.014 2.654-.014 3.025 0 .289.206.632.756.522C19.851 20.979 23 16.854 23 12c0-6.077-4.922-11-11-11Z"/></svg>';

function shell({ title, description, base, body, current, bodyClass }) {
  const link = (href, label, key) => `<a href="${base}${href}"${current === key ? ' aria-current="page"' : ''}>${label}</a>`;
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${escape(title)}</title>
<meta name="description" content="${escape(description)}">
<meta name="color-scheme" content="light dark">
<meta name="theme-color" content="#ffffff">
<link rel="icon" href="${base}assets/mark.svg" type="image/svg+xml">
<script src="${base}assets/theme.js"></script>
<link rel="stylesheet" href="${base}assets/site.css">
<script src="${base}assets/ui.js" defer></script>
<script src="${base}assets/site.js" defer></script>
</head>
<body class="${bodyClass || ''}">
<a class="skip" href="#main">Skip to content</a>
<header class="bar">
  <a class="wordmark" href="${base}">${BRAND_MARK}<span>lowertier</span></a>
  <nav aria-label="Site">
    ${link('docs/getting-started.html', 'Get started', 'start')}
    ${link('docs/', 'Docs', 'docs')}
    <a href="${REPO}/releases" rel="noopener">Download</a>
    <a class="gh" href="${REPO}" rel="noopener" aria-label="lowertier on GitHub">${GITHUB_MARK}<span>GitHub</span></a>
  </nav>
  <ui-segmented-control class="segmented theme" aria-label="Theme" value="Auto">
    <ui-segmented-control-indicator class="thumb"></ui-segmented-control-indicator>
    <ui-segmented-control-item value="Auto">Auto</ui-segmented-control-item>
    <ui-segmented-control-item value="Light">Light</ui-segmented-control-item>
    <ui-segmented-control-item value="Night">Night</ui-segmented-control-item>
  </ui-segmented-control>
</header>
${body}
<footer class="foot">
  <p><span class="wordmark small">lowertier</span> is free software under the <a href="${BLOB}/LICENSE">LGPL-3.0</a>. It began as a fork of <a href="https://github.com/EasyTier/EasyTier" rel="noopener">EasyTier</a>.</p>
  <p class="quiet">The protocol has not had an external security audit.</p>
</footer>
</body>
</html>
`;
}

function sidebar(base, current) {
  return NAV.map(([group, pages]) => `<p class="group">${group}</p><ul>${pages.map((page) => {
    const source = readFileSync(join(CONTENT, `${page}.md`), 'utf8');
    const title = (source.match(/^# (.*)$/m) || [, page])[1].replace(/`/g, '');
    const short = page === 'design/README' ? 'Design notes' : title;
    return `<li><a href="${base}${pageUrl(page)}"${page === current ? ' aria-current="page"' : ''}>${escape(short)}</a></li>`;
  }).join('')}</ul>`).join('\n');
}

rmSync(OUT, { recursive: true, force: true });
mkdirSync(join(OUT, 'assets'), { recursive: true });
cpSync(join(ROOT, 'src', 'assets'), join(OUT, 'assets'), { recursive: true });

// Bundle @ui-sdk/web primitives and @ui-sdk/core/layer.css locally (no external CDN dependency).
await Promise.all([
  esbuild.build({
    stdin: {
      contents: [
        'import "@ui-sdk/web/segmented-control";',
        'import "@ui-sdk/web/collapsible";',
        'import "@ui-sdk/web/button";',
      ].join('\n'),
      resolveDir: ROOT,
      loader: 'js',
    },
    bundle: true,
    minify: true,
    format: 'iife',
    target: ['es2022'],
    outfile: join(OUT, 'assets', 'ui.js'),
  }),
  esbuild.build({
    entryPoints: [join(ROOT, 'src', 'assets', 'site.css')],
    bundle: true,
    minify: true,
    outfile: join(OUT, 'assets', 'site.css'),
  }),
]);

for (const file of walk(CONTENT)) {
  const path = relative(CONTENT, file).replace(/\.md$/, '').split('\\').join('/');
  const source = readFileSync(file, 'utf8');
  const { html, headings } = renderMarkdown(source, path);
  const title = (source.match(/^# (.*)$/m) || [, path])[1].replace(/`/g, '');
  const url = pageUrl(path);
  const depth = url.split('/').length - 1;
  const base = '../'.repeat(depth);
  const toc = headings.length > 2
    ? `<nav class="toc" aria-label="On this page"><p class="group">On this page</p><ul>${headings.map((h) => `<li><a href="#${h.id}">${h.html.replace(/<[^>]+>/g, '')}</a></li>`).join('')}</ul></nav>`
    : '';
  const firstPara = (source.split('\n').find((line) => line && !line.startsWith('#') && !line.startsWith('|') && !line.startsWith('`')) || '').replace(/[`*[\]]/g, '').replace(/\(([^)]*)\)/g, '');
  const body = `<div class="docs">
  <ui-collapsible class="side" open>
    <ui-collapsible-trigger>
      <button type="button" class="side-trigger">Documentation</button>
    </ui-collapsible-trigger>
    <ui-collapsible-panel class="side-panel">
      <nav aria-label="Documentation">${sidebar(base, path)}</nav>
    </ui-collapsible-panel>
  </ui-collapsible>
  <main id="main" class="prose">
${html}
  </main>
  ${toc}
</div>`;
  const target = join(OUT, url.endsWith('/') ? `${url}index.html` : url);
  mkdirSync(dirname(target), { recursive: true });
  writeFileSync(target, shell({ title: `${title} · lowertier`, description: firstPara.slice(0, 180), base, body, current: path === 'getting-started' ? 'start' : 'docs', bodyClass: 'doc' }));
}

const home = readFileSync(join(ROOT, 'src', 'index.html'), 'utf8');
writeFileSync(join(OUT, 'index.html'), shell({
  title: 'lowertier: a private IP network without a central controller',
  description: 'Route IPv4 and IPv6 across a peer-to-peer mesh with hybrid Noise and TLS 1.3. Opt into Ethernet bridging on Linux and FreeBSD.',
  base: '',
  body: home,
  current: 'home',
  bodyClass: 'home',
}));
writeFileSync(join(OUT, '.nojekyll'), '');
writeFileSync(join(OUT, '404.html'), shell({ title: 'Not found · lowertier', description: 'Page not found.', base: '/', current: '', bodyClass: 'doc',
  body: '<main id="main" class="prose lost"><h1>Not here</h1><p>That page does not exist. Try the <a href="/docs/">documentation</a>.</p></main>' }));
console.log(`built ${walk(CONTENT).length} docs pages into _site/`);

// PEP 503 pages are plain HTML, independent of the documentation shell.
const wheels = Object.entries(JSON.parse(readFileSync(join(ROOT, 'wheels.json'), 'utf8')));
if (!wheels.length) throw new Error('Empty Python index');
const links = wheels.map(([name, sha]) => {
  const match = /^lowertier-(\d+\.\d+\.\d+)-py3-none-[a-z0-9_.]+\.whl$/.exec(name);
  if (!match || !/^[a-f0-9]{64}$/.test(sha)) throw new Error(`Invalid wheel entry: ${name}`);
  const url = `${REPO}/releases/download/v${match[1]}/${name}#sha256=${sha}`;
  return `<a href="${url}" data-requires-python="&gt;=3.9">${name}</a><br>`;
});
const simple = join(OUT, 'simple');
mkdirSync(join(simple, 'lowertier'), { recursive: true });
writeFileSync(join(simple, 'index.html'),
  '<!doctype html><title>Simple index</title>\n<a href="lowertier/">lowertier</a>\n');
writeFileSync(join(simple, 'lowertier', 'index.html'),
  `<!doctype html><title>LowerTier wheels</title>\n${links.join('\n')}\n`);
