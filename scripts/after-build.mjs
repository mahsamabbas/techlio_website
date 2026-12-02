// Runs after the site is built. For each Markdown copy of a page it adds response headers
// (text type, and a pointer telling search engines the normal web page is the main version),
// and it adds a short note about the Markdown content map to the XML sitemaps.
import { readdir, readFile, writeFile, appendFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const dist = path.join(root, 'dist');
const site = JSON.parse(await readFile(path.join(root, 'content/settings/site.json'), 'utf8'));

async function walk(dir) {
  const out = [];
  for (const e of await readdir(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) out.push(...(await walk(p)));
    else out.push(p);
  }
  return out;
}

const files = await walk(dist);
const md = files.filter((f) => f.endsWith('.md')).map((f) => '/' + path.relative(dist, f).split(path.sep).join('/'));
const blocks = md.map((p) => {
  const lines = [p, '  Content-Type: text/markdown; charset=utf-8', '  Cache-Control: public, max-age=3600'];
  if (p.endsWith('/index.md') || p === '/index.md') lines.push(`  Link: <${site.url}${p.replace(/index\.md$/, '')}>; rel="canonical"`);
  return lines.join('\n');
});
await appendFile(path.join(dist, '_headers'), `\n# Markdown copies of pages (added by scripts/after-build.mjs)\n${blocks.join('\n')}\n`);

const note = `<!-- Readable list of every page with Markdown copies: ${site.url}/sitemap.md . Short guide for AI assistants: ${site.url}/llms.txt -->`;
let noted = 0;
for (const f of files.filter((x) => /sitemap-(index|\d+)\.xml$/.test(x))) {
  const xml = await readFile(f, 'utf8');
  if (xml.includes('sitemap.md')) continue;
  const out = xml.replace(/(<(?:urlset|sitemapindex)\b[^>]*>)/, `$1${note}`);
  if (out !== xml) { await writeFile(f, out); noted += 1; }
}
if (!md.length) { console.error('after-build: no Markdown copies found in dist'); process.exit(1); }
console.log(`after-build: headers for ${md.length} Markdown files, note added to ${noted} XML sitemap files`);
