// Markdown copy of each public page, e.g. /ai-agents/index.md. See src/lib/markdown.js.
import { docs } from '../lib/markdown.js';

export function getStaticPaths() {
  return docs.map((d) => ({ params: { md: `${d.path}index`.replace(/^\//, '') }, props: { path: d.path } }));
}

export function GET({ props }) {
  const d = docs.find((x) => x.path === props.path);
  return new Response(d.body(), { headers: { 'content-type': 'text/markdown; charset=utf-8' } });
}
