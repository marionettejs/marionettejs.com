import { readFileSync } from 'node:fs';
import { marked } from 'marked';
import { escapeHtml as escape } from '../../../scripts/html.mjs';
import { colorMarkup, javascriptParts } from '../../../site/assets/code-colors.js';

const assetPath = '/assets/news/ecosystem-was-already-there/';
const diagram = {
  badges: `<figure class="ecosystem-spot ecosystem-spot-discovery"><img src="${assetPath}spot-discovery.webp" width="1536" height="1024" style="display:block;width:100%;height:auto;max-width:100%" loading="lazy" decoding="async" alt="Two Marionette astronauts discover a globe covered in JavaScript tools. One asks, Wait, it’s all JavaScript? The other replies, Always has been."></figure>`,
  history: `<figure class="ecosystem-spot ecosystem-spot-history"><img src="${assetPath}spot-history.webp" width="1536" height="1024" style="display:block;width:100%;height:auto;max-width:100%" loading="lazy" decoding="async" alt="A grinning Marionette mascot with wild white hair drives a DeLorean time machine."></figure>`,
  catalog: `<figure class="ecosystem-spot ecosystem-spot-toolbox"><img src="${assetPath}spot-toolbox.webp" width="1536" height="1024" style="display:block;width:100%;height:auto;max-width:100%" loading="lazy" decoding="async" alt="Two Marionette mascots celebrate a red toolbox filled with a bar chart, calendar, gear and paintbrush."></figure>`
};
const markdown = readFileSync(new URL('article.md', import.meta.url), 'utf8');
const blocks = [...markdown.matchAll(/```js\n([\s\S]*?)\n```/g)].map(match => match[1]);
let codeIndex = 0; const used = new Set();
const article = marked.parse(markdown).replace(/<!-- element:([\w-]+) -->/g, (_, name) => {
  if (!diagram[name] || used.has(name)) throw new Error('Unexpected article element: ' + name);
  used.add(name); return diagram[name];
}).replace(/<pre><code class="language-js">[\s\S]*?<\/code><\/pre>/g, () => {
  if (codeIndex >= blocks.length) throw new Error('Unexpected code block');
  const text = blocks[codeIndex++];
  return `<pre class="ecosystem-article-code" tabindex="0" aria-label="Chart.js example using the Marionette View lifecycle"><code>${colorMarkup(javascriptParts(text))}</code></pre>`;
});
if (used.size !== Object.keys(diagram).length || codeIndex !== blocks.length) throw new Error('Missing article element');

export const ecosystemWasAlreadyThere = {
  title: 'The ecosystem was already there',
  description: 'Marionette has the libraries you need to build serious applications. Explore 100+ libraries and tools and the View lifecycle that makes many of them fit directly.',
  path: '/news/the-ecosystem-was-already-there/', categories: ['Story'],
  date: '2027-01-01', dateLabel: 'January 1, 2027', linkLabel: 'Read the story',
  image: { src: assetPath + 'hero.png', displaySrc: assetPath + 'hero.webp', width: 1672, height: 941, alt: 'An illustrative row of colorful framework adapters sits on a display. A red cable plugs directly into a Marionette device, its indicator illuminated.' },
  socialImage: { src: assetPath + 'social.png', width: 1200, height: 630, alt: 'The ecosystem was already there. Framework adapters on display and a direct red connection to Marionette.' }
};
const { title, description, categories, date, dateLabel, image } = ecosystemWasAlreadyThere;
export const ecosystemWasAlreadyTherePage = {
  ...ecosystemWasAlreadyThere, title: title + ' — Marionette', headline: title, active: 'news', article: true,
  author: { '@type': 'Person', name: 'Paul Falgout', url: 'https://github.com/paulfalgout' },
  body: `<link rel="stylesheet" href="${assetPath}article.css?v=b36550fffd1b"><article class="news-article news-ecosystem-feature">
    <header class="news-article-heading"><a class="study-back" href="/news/">← News</a><div class="news-meta"><ul class="news-tags" aria-label="Categories">${categories.map(category => '<li>' + escape(category) + '</li>').join('')}</ul></div><h1>${escape(title)}<span>.</span></h1><p class="news-lede">${escape(description)}</p><p class="news-byline">Paul Falgout · <time datetime="${escape(date)}">${escape(dateLabel)}</time></p></header>
    <figure class="news-hero"><img src="${escape(image.displaySrc)}" width="${image.width}" height="${image.height}" alt="${escape(image.alt)}"></figure>
    <div class="news-reading news-story-reading"><div class="news-prose">${article}</div></div>
  </article>`
};
