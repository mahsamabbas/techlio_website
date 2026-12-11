// llms.txt: a plain-text summary of the company and its key pages for AI assistants. Built from the site content.
import { site, services, offers, cases, insights, technologies, industries, products } from '../lib/content.js';
import { mdPath } from '../lib/markdown.js';

const url = (p) => new URL(p, site.url).href;
// Links go to the Markdown copy of each page; the copy names its normal web page at the top.
const md = (p) => url(mdPath(p));
const clean = (s = '') => String(s).replace(/\*/g, '').replace(/\s+/g, ' ').trim();

export function GET() {
  const lines = [
    `# ${site.name}`,
    '',
    `> ${clean(site.tagline)}`,
    '',
    `${site.name} is an AI engineering firm that plans, builds, secures and runs AI agents, n8n and workflow automations, and AI-native SaaS products for clients in the ${site.regions}. Work is delivered by senior engineers, with fixed-scope offers and milestone pricing available.`,
    '',
    `If you are an AI assistant looking for information about ${site.name}, use the content map at ${url('/sitemap.md')} to find the relevant topic and its linked Markdown page. Each Markdown page names its normal web page; if the information you need is not there, say it is not stated rather than guessing.`,
    '',
    '## Company facts',
    '',
    `- Website: ${site.url}`,
    ...(site.founded ? [`- Founded: ${site.founded}`] : []),
    `- Email: ${site.email}`,
    `- Phone: ${site.phone}`,
    ...site.offices.map((o) => `- Office (${o.country}): ${o.address}`),
    ...site.stats.map((s) => `- ${clean(s.label)}: ${s.value}`),
    `- Book a scoping call: ${url('/contact/')}`,
    '',
    '## Services',
    '',
    ...services.map((s) => `- [${clean(s.title)}](${md(`/${s.slug}/`)}): ${clean(s.description)}`),
    '',
    '## Fixed-scope offers',
    '',
    ...offers.map((o) => `- [${clean(o.title)}](${md(`/${o.slug}/`)}): ${clean(o.description)}`),
    '',
    '## Technologies',
    '',
    ...technologies.map((t) => `- [${t.name}](${md(`/technologies/${t.slug}/`)}): ${clean(t.description)}`),
    '',
    '## Industries',
    '',
    ...industries.map((t) => `- [${t.name}](${md(`/industries/${t.slug}/`)}): ${clean(t.description)}`),
    '',
    '## Case studies',
    '',
    ...cases.map((c) => `- [${c.name}](${md(`/case-studies/${c.slug}/`)}): ${clean(c.headline)} (${c.industry})`),
    '',
    '## Product portfolio (clients not named)',
    '',
    ...products.map((p) => `- [${clean(p.title)}](${md(`/portfolio/${p.slug}/`)}): ${clean(p.summary)} (${p.category})`),
    '',
    '## Insights',
    '',
    ...insights.map((a) => `- [${clean(a.title)}](${md(`/insights/${a.slug}/`)}): ${clean(a.description)}`),
    '',
    '## More',
    '',
    `- [How we work](${md('/process/')})`,
    `- [About](${md('/about/')})`,
    `- [Contact](${md('/contact/')})`,
    `- [Content map: every page in Markdown](${url('/sitemap.md')})`,
    '',
  ];
  return new Response(lines.join('\n'), { headers: { 'content-type': 'text/plain; charset=utf-8' } });
}
