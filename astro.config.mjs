import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import { readdirSync, readFileSync } from 'node:fs';

// Articles carry a real "updated" date, so the sitemap reports it. Other pages have no reliable date and report none.
const insightsDir = new URL('./content/insights/', import.meta.url);
const articleDates = Object.fromEntries(
  readdirSync(insightsDir)
    .filter((f) => f.endsWith('.json'))
    .map((f) => JSON.parse(readFileSync(new URL(f, insightsDir), 'utf8')))
    .filter((a) => a.slug && /^\d{4}-\d{2}-\d{2}$/.test(String(a.updated || a.date || '')))
    .map((a) => [`/insights/${a.slug}/`, `${a.updated || a.date}T00:00:00.000Z`]),
);

export default defineConfig({
  site: 'https://techlio.co',
  trailingSlash: 'always',
  // The stylesheet is written into each page so the first paint does not wait on a second request.
  build: { inlineStylesheets: 'always' },
  integrations: [
    sitemap({
      filter: (page) => !page.includes('/admin'),
      serialize(item) {
        const date = articleDates[new URL(item.url).pathname];
        return date ? { ...item, lastmod: date } : item;
      },
    }),
  ],
});
