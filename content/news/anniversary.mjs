import { readFileSync } from 'node:fs';
import { escapeHtml } from '../../scripts/html.mjs';

const candleSource = readFileSync(new URL('../../site/assets/news/anniversary/fifteen-candles.js', import.meta.url), 'utf8');
const candleCode = candleSource.slice(candleSource.indexOf('const Flame'), candleSource.indexOf('const Candles')).trim();

export const anniversary = {
  title: 'Marionette at 15: Who cleans up?',
  description: 'The code got easier to write. Somebody still has to take it down.',
  path: '/news/marionette-at-15/',
  categories: ['Story'],
  date: '2026-12-12T00:00:00+09:00',
  dateLabel: 'December 12, 2026',
  linkLabel: 'Read the story',
  image: {
    src: '/assets/news/anniversary/bakery-fifteen-wicks.webp',
    width: 1672,
    height: 941,
    alt: 'A red velvet cake shaped like the Marionette logo on a cobalt platter, topped with colorful wax candles that spell Happy 15 Birthday.'
  },
  socialImage: {
    src: '/assets/news/anniversary/cake-social.jpg',
    width: 1200,
    height: 630,
    alt: 'A Marionette logo-shaped red velvet cake on a blue platter with 15 lit candles spelling Happy 15 Birthday.'
  }
};

export const anniversaryPage = {
  ...anniversary,
  title: anniversary.title + ' — Marionette',
  headline: anniversary.title,
  active: 'news',
  article: true,
  author: { '@type': 'Person', name: 'Paul Falgout', url: 'https://github.com/paulfalgout' },
  body: `<article class="news-article news-stances">
  <header class="news-article-heading">
    <a class="study-back" href="/news/">← News</a>
    <div class="news-meta"><ul class="news-tags" aria-label="Categories"><li>Story</li></ul></div>
    <h1>Marionette at 15: Who cleans up?</h1>
    <p class="news-lede">The code got easier to write. Somebody still has to take it down.</p>
    <p class="news-byline">Paul Falgout · <time datetime="2026-12-12">December 12, 2026</time></p>
  </header>
  <figure class="news-hero">
    <div class="cake-stage">
      <img src="/assets/news/anniversary/bakery-fifteen-wicks.webp" width="1672" height="941" alt="A red velvet cake shaped like the Marionette logo on a cobalt platter, topped with colorful wax candles that spell Happy 15 Birthday." fetchpriority="high">
      <div id="cake-candles"></div>
    </div>
    <figcaption class="cake-preview-code">
      <div class="cake-instructions">
        <span>Hover or tap to blow out the candles.</span>
        <label class="cake-motion"><input id="pause-candle-flicker" type="checkbox"> Pause flicker</label>
      </div>
      <details>
        <summary>Show code</summary>
        <p>Each flame is a View. Blowing it out empties its Region. The smoke gets its own View and destroys itself when the wisp fades.</p>
        <pre><code>${escapeHtml(candleCode)}</code></pre>
      </details>
    </figcaption>
    <link rel="stylesheet" href="/assets/news/anniversary/letter-candles.css">
    <link rel="stylesheet" href="/assets/news/anniversary/anniversary-comic.css">
    <script type="module" src="/assets/news/anniversary/fifteen-candles.js"></script>
  </figure>
  <div class="news-reading news-story-reading"><div class="news-prose">
    <section aria-labelledby="the-ghost">
      <h2 id="the-ghost">The view that wouldn’t leave</h2>
      <p>In 2011, Derick Bailey <a href="https://lostechies.com/derickbailey/2011/09/15/zombies-run-managing-page-transitions-in-backbone-apps/">wrote about zombie views</a>: leave a screen and the old one would keep listening, as if nobody had told it to go home. Three months later, on <a href="https://github.com/marionettejs/marionette/commit/2730e21eb199edf42b06228095c700c221468215">December 12, 2011</a>, he made Marionette’s first commit. Fifteen years later, a slow response can still show up after you’ve moved on. The bug doesn’t care who wrote the handler.</p>
    </section>
    <section class="anniversary-bet" aria-labelledby="the-bet-title" id="the-bet">
      <h2 id="the-bet-title">Why we’re betting on Marionette for agents</h2>
      <img class="anniversary-comic" src="/assets/news/anniversary/zombie-spot.webp" width="620" height="497" loading="lazy" decoding="async" alt="A Marionette robot fires a pea at a startled cartoon zombie.">
      <p>Marionette makes it easy to see what owns a piece of the app. A Region shows a view and destroys it when another takes its place. When an agent inherits the code, it can see where the change goes and who cleans up. We think that gives Marionette an edge over other frameworks for agent-led development. It’s why we <a href="/news/introducing-marionette-5/">came back to v5</a>.</p>
      <p>We’ve already seen it work: <a href="/news/realworld-agent-maintenance/">a fresh agent inherited a Marionette app</a>, added a feature, and passed all 44 browser checks without rewriting the tests it inherited.</p>
    </section>
    <section class="anniversary-stack" aria-labelledby="year-sixteen-title" id="year-sixteen">
      <h2 id="year-sixteen-title">Year 16: A complete Marionette stack</h2>
      <img class="anniversary-comic" src="/assets/news/anniversary/cake-slice-spot.webp" width="510" height="409" loading="lazy" decoding="async" alt="A comic-book slice of red velvet cake on a blue plate.">
      <p>Next we’re building a complete app with the Marionette tools we’ve been shipping:</p>
      <ul>
        <li><a href="https://www.npmjs.com/package/@mnjs/html"><code>@mnjs/html</code></a> for rendering views with HTML templates</li>
        <li><a href="https://www.npmjs.com/package/@mnjs/router"><code>@mnjs/router</code></a> for navigation</li>
        <li><a href="https://www.npmjs.com/package/@mnjs/formkit"><code>@mnjs/formkit</code></a> for forms</li>
        <li><a href="https://www.npmjs.com/package/@mnjs/test"><code>@mnjs/test</code></a> for checking behavior</li>
        <li><a href="https://www.npmjs.com/package/storybook-marionette-vite">Storybook for Marionette</a> for working on views in isolation</li>
      </ul>
      <p>There’s much more to come.</p>
      <p>We want Marionette to take you from the first screen to a working app. And when you come back six months later with an agent and a new feature in mind, we want you to be glad you built it this way.</p>
      <p>Happy birthday, Marionette. Somebody get the plates.</p>
      <figure class="anniversary-signoff" id="anniversary-signoff">
        <img src="/assets/news/anniversary/anniversary-comic-offset.webp" width="512" height="512" loading="lazy" decoding="async" alt="Marionette: 15 years">
      </figure>
    </section>
  </div></div>
</article>`
};
