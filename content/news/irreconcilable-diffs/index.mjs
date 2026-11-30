import { readFileSync } from 'node:fs';
import { marked } from 'marked';
import { escapeHtml as escape } from '../../../scripts/html.mjs';

const backbonePolicy = { label: 'Backbone, CONTRIBUTING.md', href: 'https://github.com/jashkenas/backbone/blob/94260d91dcf4050360f055506271b61f7b24e5e3/CONTRIBUTING.md' };
const launchInterview = { label: 'Paul Falgout, “Introducing Marionette 5”', href: '/news/introducing-marionette-5/' };
const inlineCode = text => escape(text).replace(/`([^`]+)`/g, '<code>$1</code>');
const source = ({ label, href }) => `<a href="${escape(href)}">${escape(label)}</a>`;
const quote = (text, cite, note = '') =>
  `<figure class="news-break news-pullquote"><blockquote><p>${escape(text)}</p></blockquote><figcaption>${source(cite)}${note ? ' · ' + escape(note) : ''}</figcaption></figure>`;
const quotePair = (label, quotes) =>
  `<div class="news-break news-quote-pair" role="group" aria-label="${escape(label)}">${quotes.map(({ text, cite, library }) =>
    `<figure>${library ? `<a class="news-library-logo" href="${escape(library.href)}">${logoImage(library.logo, library.name)}</a>` : ''}<blockquote><p>${escape(text)}</p></blockquote><figcaption>${source(cite)}</figcaption></figure>`).join('')}</div>`;

const timeline = [
  ['Oct 2010', 'Backbone 0.1.0 ships.'],
  ['Dec 2011', 'Marionette 0.1.0 ships, built on Backbone.'],
  ['Oct 2020', 'Work on Marionette 5 begins.'],
  ['Oct 10, 2026', 'Marionette 5 launches without requiring Backbone.'],
  ['Oct 13, 2026', 'Backbone turns sixteen and merges its AI policy.']
];
const libraries = [
  { name: 'Backbone.js', href: 'https://backbonejs.org/', logo: { src: '/assets/news/irreconcilable-diffs/backbone-mark.svg', width: 88, height: 108 } },
  { name: 'Marionette', href: '/', logo: { src: '/assets/mark.svg', width: 280, height: 290 } }
];
const logoImage = ({ src, width, height }, name) => `<img src="${escape(src)}" width="${width}" height="${height}" alt="" loading="lazy" decoding="async"><span>${escape(name)}</span>`;
const floor = [
  ['Never let your tools publish anything on your behalf.', '“Do not publish, release, or deploy without authorization for that action.”'],
  ['A correct finding from an automated scan isn’t, on its own, a reason to open an issue or pull request.', '“Tooling, test, or mutation failures alone do not authorize changes to `src/` or `packages/*/src/`.”'],
  ['Review, understand and polish everything your tools generate before you share it.', '“Declarations, doc markers, and green CI alone do not prove runtime behavior.”']
];
const spectrum = [
  { name: 'Gentoo', when: '2024', stance: 'Bans contributions made with AI tools.', href: 'https://wiki.gentoo.org/wiki/Project:Council/AI_policy' },
  { name: 'Codeberg', stance: 'Restricts hosting projects maintained with heavy LLM use.', href: 'https://blog.codeberg.org/protecting-our-floss-commons-from-llms.html' },
  { name: 'Backbone', stance: 'Reluctantly allows it. Keep it private.', href: 'https://github.com/jashkenas/backbone/pull/4311' },
  { name: 'LLVM', stance: 'Any tool, but review first and label AI-generated work.', href: 'https://llvm.org/docs/AIToolPolicy.html' },
  { name: 'Ghostty', stance: 'Outside contributors must disclose all AI use.', href: 'https://github.com/ghostty-org/ghostty/blob/main/AI_POLICY.md' },
  { name: 'Marionette', stance: 'Agents contribute, and agents are users we design for.', href: '/docs/agent-start/' }
];
const questions = [
  'What’s your scarcest resource: attention, time, or momentum?',
  'Who pays for AI output: the person who generated it, or the people who have to review it?',
  'What evidence would change your mind?'
];

const elements = {
  opening: quotePair('Two opening statements', [
    { text: 'We are very critical of generative AI.', cite: backbonePolicy, library: libraries[0] },
    { text: 'Take my tokens!', cite: { label: 'Marionette 5 launch art', href: '/news/introducing-marionette-5/' }, library: libraries[1] }
  ]),
  timeline: `<figure class="news-break news-timeline"><ol>${timeline.map(([when, what]) =>
    `<li><span class="news-timeline-date">${escape(when)}</span><span>${escape(what)}</span></li>`).join('')}</ol><figcaption>Fifteen years, one family.</figcaption></figure>`,
  floor: `<figure class="news-break news-floor"><div class="news-floor-head"><span>Backbone asks contributors</span><span>Marionette tells its agents</span></div>${floor.map(([backbone, marionette]) =>
    `<div class="news-floor-row"><p><span class="news-floor-label">Backbone</span>${inlineCode(backbone)}</p><p><span class="news-floor-label">Marionette</span>${inlineCode(marionette)}</p></div>`).join('')}<figcaption>Backbone’s rules paraphrased from its ${source({ ...backbonePolicy, label: 'CONTRIBUTING file' })}. Marionette’s quoted from its <a href="https://github.com/marionettejs/marionette/blob/84b3d55c9b0bbc0f98be40edb4670882fef0854f/AGENTS.md">AGENTS.md as of September 2026</a>.</figcaption></figure>`,
  spectrum: `<figure class="news-break news-spectrum"><ol>${spectrum.map(({ name, when, stance, href }) =>
    `<li${name === 'Backbone' || name === 'Marionette' ? ' class="is-family"' : ''}><span class="news-spectrum-name"><a href="${escape(href)}">${escape(name)}</a>${when ? `<span class="news-spectrum-when">${escape(when)}</span>` : ''}</span><span class="news-spectrum-stance">${escape(stance)}</span></li>`).join('')}</ol><figcaption>How a few other projects handle AI.</figcaption></figure>`,
  'private-workflow': quote('In general, consider generative AI part of your private workflow.', backbonePolicy),
  'agents-question': quote('If JavaScript existed but no frameworks had been invented yet, what ecosystem would agents want to work in?', launchInterview, 'on what he asked the agents'),
  addy: quote('Someone decides when the evidence is sufficient to ship.', { label: 'Addy Osmani, “Human judgment doesn’t leave the software factory”', href: 'https://addyosmani.com/blog/human-judgment-doesnt-leave-the-software/' }),
  handoff: `<figure class="news-break news-stats"><dl>${[
    ['44 / 44', 'browser checks passed by a fresh agent that inherited the app, including withheld cases'],
    ['1', 'restart race a later probe found in a separate task, after all 11 of its scored checks passed']
  ].map(([value, label]) => `<div><dt>${escape(value)}</dt><dd>${escape(label)}</dd></div>`).join('')}</dl><figcaption><a href="/news/realworld-agent-maintenance/">Can an agent maintain another agent’s app?</a> · Marionette RealWorld study, October 2026</figcaption></figure>`,
  familiarity: quote('I didn’t want its familiarity with my preferences to influence the answer.', launchInterview, 'on deliberately not asking his daily-driver AI'),
  questions: `<aside class="news-break news-questions" aria-label="Questions for your own project"><p class="eyebrow">ASK YOUR OWN PROJECT</p><ol>${questions.map(text => `<li>${escape(text)}</li>`).join('')}</ol></aside>`
};

const markdown = readFileSync(new URL('article.md', import.meta.url), 'utf8');
const used = new Set();
const article = marked.parse(markdown).replace(/<!-- element:([\w-]+) -->/g, (_, name) => {
  if (!elements[name]) throw new Error(`Unknown article element: ${name}`);
  used.add(name);
  return elements[name];
});
const unused = Object.keys(elements).filter(name => !used.has(name));
if (unused.length) throw new Error(`Article elements not placed: ${unused.join(', ')}`);

export const irreconcilableDiffs = {
  title: 'Irreconcilable Diffs',
  description: 'One library reluctantly allows AI. The other lets it write the release notes.',
  path: '/news/irreconcilable-diffs/',
  categories: ['Story'],
  date: '2026-11-29',
  dateLabel: 'November 29, 2026',
  linkLabel: 'Read the story',
  image: {
    src: '/assets/news/irreconcilable-diffs/hero.png',
    displaySrc: '/assets/news/irreconcilable-diffs/hero.webp',
    width: 1672,
    height: 941,
    alt: 'A diff of family/CONTRIBUTING.md removes “The bot can sit at the kids’ table” and adds “The bot wrote the seating chart.” Caption: Two related libraries. Two different outlooks on AI.'
  },
  socialImage: {
    src: '/assets/news/irreconcilable-diffs/social.png',
    width: 1200,
    height: 630,
    alt: 'Irreconcilable Diffs. A diff of family/CONTRIBUTING.md removes “The bot can sit at the kids’ table” and adds “The bot wrote the seating chart.” Caption: Two related libraries. Two different outlooks on AI.'
  }
};

const { title, description, categories, date, dateLabel, image } = irreconcilableDiffs;

export const irreconcilableDiffsPage = {
  ...irreconcilableDiffs,
  title: title + ' — Marionette',
  headline: title,
  active: 'news',
  article: true,
  author: { '@type': 'Person', name: 'Paul Falgout', url: 'https://github.com/paulfalgout' },
  body: `<article class="news-article news-stances">
    <header class="news-article-heading"><a class="study-back" href="/news/">← News</a><div class="news-meta"><ul class="news-tags" aria-label="Categories">${categories.map(category => '<li>' + escape(category) + '</li>').join('')}</ul></div><h1>${escape(title)}<span>.</span></h1><p class="news-lede">${escape(description)}</p><p class="news-byline">Paul Falgout · <time datetime="${escape(date)}">${escape(dateLabel)}</time></p></header>
    <figure class="news-hero"><img src="${escape(image.displaySrc || image.src)}" width="${image.width}" height="${image.height}" alt="${escape(image.alt)}"></figure>
    <div class="news-reading news-story-reading"><div class="news-prose">${article}</div></div>
  </article>`
};
