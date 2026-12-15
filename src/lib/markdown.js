// Plain Markdown copies of every public page, built from the same content files as the HTML pages.
// They exist so AI assistants and other text readers can fetch a page's facts without the site chrome.
// Each copy names its normal web page; /sitemap.md lists them all and /llms.txt points to that list.
import { site, services, offers, cases, insights, technologies, industries, products, productAiLabels, productRole, pages, pickCases, casesForTech, insightsFor, techKeywords, longDate } from './content.js';

const abs = (p) => new URL(p, site.url).href;
/** Where the Markdown copy of a page lives: /ai-agents/ -> /ai-agents/index.md, / -> /index.md */
export const mdPath = (p) => `${p}index.md`;
const mdUrl = (p) => abs(mdPath(p));
const t = (s = '') => String(s).replace(/\*/g, '').replace(/[ \t]+/g, ' ').trim();
const line = (s = '') => t(s).replace(/\s*\n+\s*/g, ' ');
const built = new Date().toISOString().slice(0, 10);
const revision = (process.env.COMMIT_REF || process.env.GITHUB_SHA || '').slice(0, 7);

const has = (l) => Array.isArray(l) && l.length > 0;
const bullets = (items = []) => items.map((i) => `- ${line(i)}`).join('\n');
const pairs = (items = [], a = 'title', b = 'text') => items.map((i) => `### ${line(i[a])}\n\n${t(i[b])}`).join('\n\n');
const section = (title, body) => (body ? `## ${line(title)}\n\n${body}` : '');
const faqBlock = (faqs = []) => (has(faqs) ? section('Questions and answers', faqs.map((f) => `### ${line(f.question)}\n\n${t(f.answer)}`).join('\n\n')) : '');
const linkList = (title, entries) => (has(entries) ? section(title, entries.map((e) => `- [${line(e.title)}](${mdUrl(e.path)})${e.note ? `: ${line(e.note)}` : ''}`).join('\n')) : '');
const caseLinks = (slugs, title = 'Related client work') =>
  linkList(title, pickCases(slugs).map((c) => ({ title: c.name, path: `/case-studies/${c.slug}/`, note: c.headline })));
const serviceLinks = (slugs = [], title = 'Related services') =>
  linkList(title, slugs.map((s) => [...services, ...offers].find((x) => x.slug === s)).filter(Boolean).map((s) => ({ title: s.title, path: `/${s.slug}/`, note: s.description })));
const readingLinks = (items, title = 'Related reading') =>
  linkList(title, items.map((a) => ({ title: a.title, path: `/insights/${a.slug}/`, note: a.description })));
const contactBlock = () =>
  section('Contact', [`- Book a scoping call: ${abs('/contact/')}`, `- Email: ${site.email}`, `- Phone: ${site.phone}`, `- ${site.responsePromise}`].join('\n'));

function doc({ title, path, description, purpose, updated, parts }) {
  const meta = [
    `- Web page: ${abs(path)}`,
    `- Purpose: ${purpose}`,
    `- Language: English`,
    `- Content updated: ${updated || built}`,
    ...(revision ? [`- Source revision: ${revision}`] : []),
    `- Maintained by: ${site.name} (${site.email})`,
    `- All pages in Markdown: ${abs('/sitemap.md')}`,
  ].join('\n');
  return [`# ${line(title)}`, description ? `> ${line(description)}` : '', meta, ...parts].filter(Boolean).join('\n\n') + '\n';
}

const serviceDoc = (e) => ({
  path: `/${e.slug}/`, title: e.metaTitle || e.title, description: e.description, topic: 'Services',
  purpose: `What Techlio's ${line(e.title)} service covers, how it is delivered and common questions`,
  body() {
    return doc({ ...this, parts: [
      e.answer && section('In short', t(e.answer)),
      t(e.intro),
      has(e.pains) && section(e.painsTitle || 'Problems this solves', bullets(e.pains)),
      has(e.offerings) && section(e.offerTitle || 'What is included', [t(e.offerIntro), pairs(e.offerings)].filter(Boolean).join('\n\n')),
      has(e.examples) && section(e.examplesTitle || 'Examples', pairs(e.examples)),
      has(e.why) && section(e.whyTitle || 'Why Techlio', pairs(e.why)),
      has(e.techs) && linkList(e.techsTitle || 'Technologies used', e.techs.map((s) => technologies.find((x) => x.slug === s)).filter(Boolean).map((x) => ({ title: x.name, path: `/technologies/${x.slug}/`, note: x.description }))),
      caseLinks(e.cases),
      faqBlock(e.faqs),
      readingLinks(insightsFor({ services: [e.slug], limit: 3 })),
      contactBlock(),
    ] });
  },
});

const offerDoc = (e) => ({
  path: `/${e.slug}/`, title: e.metaTitle || e.title, description: e.description, topic: 'Fixed-scope offers',
  purpose: `Scope, steps and deliverables of the ${line(e.title)} offer`,
  body() {
    return doc({ ...this, parts: [
      e.answer && section('In short', t(e.answer)),
      t(e.intro),
      has(e.audience) && section(e.audienceTitle || 'Who it is for', [t(e.audienceIntro), pairs(e.audience)].filter(Boolean).join('\n\n')),
      has(e.pains) && section(e.painsTitle || 'Signs you need it', bullets(e.pains)),
      has(e.steps) && section(e.stepsTitle || 'Steps', [t(e.stepsIntro), e.steps.map((s) => `### ${line(s.title)}${s.when ? ` (${line(s.when)})` : ''}\n\n${t(s.text)}`).join('\n\n')].filter(Boolean).join('\n\n')),
      has(e.deliverables) && section(e.deliverablesTitle || 'Deliverables', bullets(e.deliverables)),
      has(e.why) && section(e.whyTitle || 'Why Techlio', pairs(e.why)),
      caseLinks(e.cases),
      faqBlock(e.faqs),
      readingLinks(insightsFor({ services: [e.slug], limit: 3 })),
      contactBlock(),
    ] });
  },
});

const techDoc = (e) => ({
  path: `/technologies/${e.slug}/`, title: e.metaTitle || e.name, description: e.description, topic: 'Technologies',
  purpose: `What Techlio builds with ${line(e.name)} and when it fits`,
  body() {
    return doc({ ...this, parts: [
      e.answer && section('In short', t(e.answer)),
      has(e.builds) && section(`What Techlio builds with ${line(e.short || e.name)}`, pairs(e.builds)),
      has(e.fits) && section('When it fits', bullets(e.fits)),
      has(e.approach) && section(`How Techlio runs ${line(e.short || e.name)} projects`, pairs(e.approach)),
      has(e.watch) && section('What to watch for', bullets(e.watch)),
      caseLinks(casesForTech(e), 'Client work that uses it'),
      serviceLinks(e.services),
      faqBlock(e.faqs),
      readingLinks(insightsFor({ slugs: e.insights || [], keywords: techKeywords(e), limit: 3 })),
      contactBlock(),
    ] });
  },
});

const industryDoc = (e) => ({
  path: `/industries/${e.slug}/`, title: e.metaTitle || e.name, description: e.description, topic: 'Industries',
  purpose: `Techlio's work, typical problems and client examples in ${line(e.name)}`,
  body() {
    return doc({ ...this, parts: [
      e.answer && section('In short', t(e.answer)),
      has(e.problems) && section('Problems we are asked to solve', bullets(e.problems)),
      caseLinks(e.cases, 'Client work in this industry'),
      serviceLinks(e.services),
      faqBlock(e.faqs),
      readingLinks(insightsFor({ slugs: e.insights || [], limit: 3 })),
      contactBlock(),
    ] });
  },
});

const caseDoc = (c) => ({
  path: `/case-studies/${c.slug}/`, title: `${c.name} case study: ${c.categories[0]}`, description: c.headline, topic: 'Case studies',
  purpose: `What Techlio built for ${c.name}, the stack and the reported results`,
  body() {
    const facts = [
      `- Client: ${c.name}`,
      `- Industry: ${line(c.industry)}`,
      has(c.categories) && `- Work: ${c.categories.map(line).join(', ')}`,
      has(c.services) && `- Service areas: ${c.services.map(line).join(', ')}`,
      c.duration && `- Duration: ${line(c.duration)}`,
      has(c.team) && `- Team: ${c.team.map(line).join(', ')}`,
      has(c.stack) && `- Stack: ${c.stack.map(line).join(', ')}`,
      c.liveUrl && `- Client website: ${c.liveUrl}`,
    ].filter(Boolean).join('\n');
    return doc({ ...this, parts: [
      section('Project facts', facts),
      c.overview && section('Overview', t(c.overview)),
      has(c.metrics) && section('Numbers', c.metrics.map((m) => `- ${line(m.value)}: ${line(m.label)}`).join('\n')),
      has(c.challenges) && section('Challenges', pairs(c.challenges)),
      has(c.solutions) && section('What Techlio built', pairs(c.solutions)),
      c.architecture && section('Architecture', t(c.architecture)),
      has(c.results) && section('Results', bullets(c.results)),
      contactBlock(),
    ] });
  },
});

const productDoc = (p) => ({
  path: `/portfolio/${p.slug}/`, title: p.title, description: p.summary, topic: 'Product portfolio',
  purpose: `What was built for this ${p.category.toLowerCase()} product and the stack used`,
  body() {
    return doc({ ...this, parts: [
      section('Project facts', [`- Sector: ${p.category}`, `- Role: ${productRole}`, `- AI scope: ${productAiLabels[p.ai]}`, `- Stack: ${p.stack.join(', ')}`].join('\n')),
      section('What was built', bullets(p.built)),
      section('How it works', p.flow.map((f, i) => `${i + 1}. ${line(f)}${p.flowNotes?.[i] ? ': ' + line(p.flowNotes[i]) : ''}`).join('\n')),
      contactBlock(),
    ] });
  },
});

const insightDoc = (a) => ({
  path: `/insights/${a.slug}/`, title: a.title, description: a.description, topic: 'Insights', updated: a.updated || a.date,
  purpose: `${line(a.category || 'Article')} by ${a.author}${a.authorRole ? `, ${a.authorRole}` : ''}. Published ${longDate(a.date)}`,
  body() {
    return doc({ ...this, parts: [
      a.answer && section('In short', t(a.answer)),
      ...(a.sections || []).map((s) => section(s.heading, [t(s.text), has(s.bullets) && bullets(s.bullets)].filter(Boolean).join('\n\n'))),
      faqBlock(a.faqs),
      has(a.sources) && section('Sources', a.sources.map((s) => `- [${line(s.title)}](${s.url})`).join('\n')),
      serviceLinks(a.related),
      readingLinks(insightsFor({ services: a.related || [], exclude: a.slug, limit: 3, fill: true }), 'Keep reading'),
      contactBlock(),
    ] });
  },
});

const legalDoc = (key, path) => {
  const p = pages[key];
  return {
    path, title: p.title, description: line(p.intro), topic: 'Company', purpose: `${p.title} of ${site.name}`,
    body() {
      return doc({ ...this, description: '', parts: [p.updated && `Last updated: ${p.updated}`, t(p.intro), ...(p.sections || []).map((s) => section(s.heading, t(s.body)))] });
    },
  };
};

const listing = (path, title, description, topic, purpose, groups) => ({
  path, title, description, topic, purpose,
  body() {
    return doc({ ...this, parts: [...groups().map((g) => linkList(g.title, g.entries)), contactBlock()] });
  },
});
const entry = (d) => ({ title: d.title, path: d.path, note: d.description });

const serviceDocs = services.map(serviceDoc);
const offerDocs = offers.map(offerDoc);
const techDocs = technologies.map(techDoc);
const industryDocs = industries.map(industryDoc);
const caseDocs = cases.map(caseDoc);
const insightDocs = insights.map(insightDoc);
const productDocs = products.map(productDoc);

const home = {
  path: '/', title: `${site.name}: AI agents, automation and software engineering`, description: pages.home.metaDescription, topic: 'Company',
  purpose: 'Who Techlio is, what it does and where to find each service',
  body() {
    const h = pages.home;
    return doc({ ...this, parts: [
      t(h.heroIntro),
      section('Company facts', [
        `- Name: ${site.name}`,
        site.founded && `- Founded: ${site.founded}`,
        `- Works with clients in: ${site.regions}`,
        ...site.offices.map((o) => `- Office (${o.country}): ${o.address}`),
        ...site.stats.map((s) => `- ${line(s.label)}: ${s.value}`),
        ...site.proof.map((s) => `- ${s.value}: ${line(s.label)}`),
        `- LinkedIn: ${site.linkedin}`,
        site.clutch && `- Clutch profile: ${site.clutch}`,
      ].filter(Boolean).join('\n')),
      linkList('Services', serviceDocs.map(entry)),
      linkList('Fixed-scope offers', offerDocs.map(entry)),
      has(h.process) && section(h.processTitle, [t(h.processIntro), h.process.map((s) => `### ${line(s.title)}: ${line(s.lead)}\n\n${t(s.text)}`).join('\n\n')].join('\n\n')),
      caseLinks(h.featuredCases, 'Featured client work'),
      has(site.reviews) && section('What clients say', site.reviews.map((r) => `- "${line(r.quote)}" ${r.name}, ${r.role}, ${r.company}`).join('\n')),
      faqBlock(h.faqs),
      contactBlock(),
    ] });
  },
};

const about = {
  path: '/about/', title: 'About Techlio', description: pages.about.metaDescription, topic: 'Company', purpose: 'Company background, purpose, values and offices',
  body() {
    const p = pages.about;
    return doc({ ...this, parts: [
      t(p.heroIntro),
      has(p.purpose) && section(p.purposeTitle, pairs(p.purpose)),
      has(p.values) && section(p.valuesTitle, pairs(p.values)),
      has(p.how) && section(p.howTitle, [t(p.howIntro), pairs(p.how)].filter(Boolean).join('\n\n')),
      section('Offices', site.offices.map((o) => `- ${o.country}: ${o.address}`).join('\n')),
      linkList('Services', serviceDocs.map(entry)),
      caseLinks(p.featuredCases, 'Featured client work'),
      contactBlock(),
    ] });
  },
};

const processDoc = {
  path: '/process/', title: 'How Techlio works: process and engagement models', description: pages.process.metaDescription, topic: 'Company',
  purpose: 'The stages of an engagement, the three ways to work with Techlio and how changes reach production',
  body() {
    const p = pages.process;
    return doc({ ...this, parts: [
      t(p.heroIntro),
      has(p.stages) && section('Stages', p.stages.map((s, i) => `${i + 1}. ${line(s)}`).join('\n')),
      has(p.paths) && section(p.pathsTitle, [t(p.pathsIntro), p.paths.map((x) => `### ${line(x.name)}: ${line(x.line)}\n\n${t(x.text)}\n\n- Fits: ${line(x.fit)}\n- Pricing model: ${line(x.model)}\n- More: ${abs(x.href)}`).join('\n\n'), t(p.pathsNote)].filter(Boolean).join('\n\n')),
      has(p.phaseA) && section(p.phaseATitle, [t(p.phaseAIntro), p.phaseA.map((x) => `### ${line(x.title)}\n\n${t(x.text)}${has(x.list) ? `\n\n${bullets(x.list)}` : ''}`).join('\n\n')].filter(Boolean).join('\n\n')),
      has(p.phaseB) && section(p.phaseBTitle, [t(p.phaseBIntro), pairs(p.phaseB)].filter(Boolean).join('\n\n')),
      has(p.principles) && section(p.buildTitle, [t(p.buildIntro), pairs(p.principles)].filter(Boolean).join('\n\n')),
      contactBlock(),
    ] });
  },
};

const contact = {
  path: '/contact/', title: 'Contact Techlio', description: pages.contact.metaDescription, topic: 'Company', purpose: 'How to reach Techlio and what happens after you book a scoping call',
  body() {
    const p = pages.contact;
    return doc({ ...this, parts: [
      t(p.heroIntro),
      section('Contact details', [`- Book a scoping call: ${abs('/contact/')}`, `- Email: ${site.email}`, `- Phone: ${site.phone}`, ...site.offices.map((o) => `- Office (${o.country}): ${o.address}`), `- ${site.responsePromise}`].join('\n')),
      faqBlock(p.faqs),
    ] });
  },
};

const careers = {
  path: '/careers/', title: 'Careers at Techlio', description: line(pages.careers.intro), topic: 'Company', purpose: 'How Techlio hires and how to apply',
  body() {
    const p = pages.careers;
    return doc({ ...this, parts: [...(p.sections || []).map((s) => section(s.heading, t(s.body))), `Email: ${site.email}`] });
  },
};

const company = [home, about, processDoc, contact, careers, legalDoc('privacy', '/privacy/'), legalDoc('terms', '/terms/')];

const listings = [
  listing('/case-studies/', 'Techlio case studies', 'Client work by Techlio, with the stack and reported results for each project.', 'Case studies', 'List of every client case study',
    () => [{ title: 'Case studies', entries: caseDocs.map(entry) }, { title: 'Product case studies', entries: productDocs.map(entry) }]),
  listing('/insights/', 'Techlio insights: guides and comparisons', "Practical guides and comparisons on AI agents, automation, RAG, AI security and running AI in production, written by Techlio's engineers.", 'Insights', 'List of every article',
    () => [{ title: 'Articles, newest first', entries: insightDocs.map((d) => ({ ...entry(d), note: `${d.description} (updated ${d.updated})` })) }]),
  listing('/technologies/', 'Technologies Techlio works with', 'The models, frameworks, databases and platforms Techlio builds with, and what it builds on each.', 'Technologies', 'List of every technology page',
    () => [...new Set(technologies.map((x) => x.category))].map((cat) => ({ title: cat, entries: techDocs.filter((d, i) => technologies[i].category === cat).map(entry) }))),
  listing('/industries/', 'Industries Techlio works in', 'Industries where Techlio has delivered client work, with the problems solved and the projects behind them.', 'Industries', 'List of every industry page',
    () => [{ title: 'Industries', entries: industryDocs.map(entry) }]),
];

/** Every public page that has a Markdown copy, in the order the content map lists them. */
export const docs = [...company, ...serviceDocs, ...offerDocs, ...listings, ...techDocs, ...industryDocs, ...caseDocs, ...productDocs, ...insightDocs];

const topics = ['Company', 'Services', 'Fixed-scope offers', 'Technologies', 'Industries', 'Case studies', 'Product portfolio', 'Insights'];

/** /sitemap.md: every page, its Markdown copy and what it answers, grouped by topic. */
export function contentMap() {
  const out = [
    `# ${site.name} content map`,
    `> Every public page on ${site.url.replace('https://', '')} with a direct link to its Markdown copy and a note on what it answers.`,
    [`- Pages listed: ${docs.length}`, `- Language: English`, `- Updated: ${built}`, `- Short guide for AI assistants: ${abs('/llms.txt')}`, `- XML sitemap for search engines: ${abs('/sitemap-index.xml')}`, `- Maintained by: ${site.name} (${site.email})`].join('\n'),
    'Each Markdown copy is built from the same content as its web page and names that page at the top. If a fact is not in these pages, treat it as not stated by Techlio.',
  ];
  for (const topic of topics) {
    const rows = docs.filter((d) => d.topic === topic);
    out.push(`## ${topic}`);
    out.push(rows.map((d) => `- [${line(d.title)}](${mdUrl(d.path)}): ${line(d.purpose)}. Web page: ${abs(d.path)}`).join('\n'));
  }
  return out.join('\n\n') + '\n';
}
