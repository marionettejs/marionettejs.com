import { marked } from 'marked';
import { escapeHtml as escape } from '../../scripts/html.mjs';
import { installerPreview } from '../../scripts/agent-setup.mjs';

// Private Christmas proof. Confirm publication approval and date after the npm smoke test.
export const release530Post = installerPreview ? {
  title: 'The frontend framework for coding agents',
  description: 'Marionette 5.3.0 gives your agent a skill, a starting point, and a few more ways to catch its own mistakes.',
  path: '/news/marionette-5-3/',
  categories: ['Release'],
  date: '2026-12-25',
  dateLabel: 'December 25, 2026',
  linkLabel: 'Read the announcement',
  image: {
    src: '/assets/news/marionette-christmas-ai-elves.webp',
    width: 1536, height: 1024,
    alt: 'Three robot elves use red puppet strings to assemble a browser window in a Christmas workshop.'
  },
  author: { '@type': 'Organization', name: 'Marionette project', url: 'https://marionettejs.com' },
  article: true,
  active: 'news'
} : null;

const reading = marked.parse(`’Twas the night before Christmas, and all through the code,<br>
The elves were still working in high reasoning mode.<br>
The skills were installed in the projects with care,<br>
In hopes that the agents would know what went where.

Marionette 5.3.0 is here.

With v5, we made a bet: if agents are going to write more of our frontend code, the framework should give their work a structure we can understand, change, and review. This release makes it easier to put that idea into practice.

## Give your agent a skill.

Marionette 5.0 introduced skills for coding agents. With 5.3, getting your agent up to speed is a single command.

\`\`\`sh
npx marionette@latest skill
\`\`\`

Run it from your repository root to install the skill for Codex and Claude Code. It points your agent to the API contracts, examples and diagnostics for your installed version of Marionette.

## Give it somewhere to start.

\`\`\`sh
npx marionette@latest create my-app
cd my-app
npm install
npm run check
\`\`\`

A working Marionette application with Views, Regions, a Collection, HTML templates and a test. Give your agent a feature to build and make the app your own.

## Give it a way to check its work.

Projects created with this starter enable ESLint wiring checks that catch missing UI bindings and handlers. And when something goes wrong, the installed documentation connects lint rules and runtime diagnostics to the relevant guidance. Existing projects can opt in.

[Try the new demos.](/demos/) Download one and give your agent something to do.

Merry Christmas from Marionette. Pull a few strings.
`).replaceAll('<pre>', '<pre class="news-command" tabindex="0">');

export const release530Page = release530Post && {
  ...release530Post,
  title: `${release530Post.title} — Marionette`,
  headline: release530Post.title,
  body: `<article class="news-article news-release">
    <header class="news-article-heading"><a class="study-back" href="/news/">← News</a><div class="news-meta"><ul class="news-tags" aria-label="Categories"><li>Release</li></ul></div><h1>${escape(release530Post.title)}</h1><p class="news-byline">Marionette project · <time datetime="${escape(release530Post.date)}">${escape(release530Post.dateLabel)}</time></p></header>
    <figure class="news-hero"><img src="${escape(release530Post.image.src)}" width="${release530Post.image.width}" height="${release530Post.image.height}" alt="${escape(release530Post.image.alt)}"></figure>
    <div class="news-reading news-story-reading"><div class="news-prose">${reading}</div></div>
  </article>`
};
