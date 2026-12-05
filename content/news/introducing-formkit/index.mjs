import { readFileSync } from 'node:fs';
import { marked } from 'marked';
import { escapeHtml as escape } from '../../../scripts/html.mjs';

const assetPath = '/assets/news/introducing-formkit/';
const markdown = readFileSync(new URL('article.md', import.meta.url), 'utf8');
const results = [
  ['Synced list', '147.1 → 137.4', '4.07 → 3.19'],
  ['Carbon', '196.4 → 179.4', '6.26 → 4.50'],
  ['Kitchen Sink', '572.6 → 486.6', '32.81 → 20.43'],
];
const table = `<figure class="news-break">
  <div class="news-comparison-table" role="region" aria-label="Form benchmark results" tabindex="0">
    <table>
      <thead><tr><th scope="col">Example</th><th scope="col">Cold-ready (ms)</th><th scope="col">Live JS heap (MB)</th></tr></thead>
      <tbody>${results.map(([example, time, heap]) => '<tr><th scope="row">' + escape(example) + '</th><td>' + escape(time) + '</td><td>' + escape(heap) + '</td></tr>').join('')}</tbody>
    </table>
  </div>
  <figcaption>Vue → Marionette. Lower is better. Heap measured after the tested workflow. <a href="${assetPath}benchmark-notes.md">Benchmark notes and full results</a>.</figcaption>
</figure>`;
const article = marked.parse(markdown).replace('<!-- formkit-results -->', table).replaceAll('<pre>', '<pre tabindex="0">');

export const introduceFormKit = {
  title: 'Introducing @mnjs/formkit',
  description: 'FormKit inputs, schema, and validation in ordinary Marionette Views. Give the form one job and keep the screen yours.',
  path: '/news/introducing-formkit/',
  categories: ['Release'],
  date: '2026-12-04',
  dateLabel: 'December 4, 2026',
  linkLabel: 'Read the announcement',
  image: {
    src: assetPath + 'hero.png',
    displaySrc: assetPath + 'hero.webp',
    width: 1440,
    height: 810,
    alt: 'FormKit for Marionette, now on npm. The two logos sit beside a wireframe showing a form within a larger screen.',
  },
};
const { title, description, categories, date, dateLabel, image } = introduceFormKit;

export const introduceFormKitPage = {
  ...introduceFormKit,
  title: title + ' — Marionette',
  headline: title,
  active: 'news',
  article: true,
  author: { '@type': 'Person', name: 'Paul Falgout', url: 'https://github.com/paulfalgout' },
  body: `<article class="news-article news-release news-benchmark-feature formkit-announcement">
    <header class="news-article-heading">
      <a class="study-back" href="/news/">← News</a>
      <div class="news-meta"><ul class="news-tags" aria-label="Categories">${categories.map(category => '<li>' + escape(category) + '</li>').join('')}</ul></div>
      <h1>${escape(title)}</h1>
      <p class="news-lede">${escape(description)}</p>
      <p class="news-byline">Paul Falgout · <time datetime="${escape(date)}">${escape(dateLabel)}</time></p>
    </header>
    <figure class="news-hero"><img src="${escape(image.displaySrc)}" width="${image.width}" height="${image.height}" alt="${escape(image.alt)}"></figure>
    <div class="news-reading news-story-reading"><div class="news-prose">${article}</div></div>
  </article>`,
};
