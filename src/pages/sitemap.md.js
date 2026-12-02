// /sitemap.md: a readable list of every page and its Markdown copy. The XML sitemap for search engines is separate.
import { contentMap } from '../lib/markdown.js';

export function GET() {
  return new Response(contentMap(), { headers: { 'content-type': 'text/markdown; charset=utf-8' } });
}
