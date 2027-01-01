import assert from 'node:assert/strict';
import test from 'node:test';
import { Renderer, Marked } from 'marked';
import { javascriptParts, colorMarkup } from '../site/assets/code-colors.js';
import { renderColoredCode } from '../scripts/code-colors.mjs';
import { headingSource, listSource, ideaSource, sentenceEventsSource, startupSource, interactionSource } from '../site/assets/hero-code.js';
import { openingHeroRig } from '../content/hero-code.mjs';
import { readSnapshot, readSupplementalPages, renderMarkdown } from '../scripts/library-docs.mjs';
import { publication, publishedTitles } from '../scripts/published-docs.mjs';
import { readingNavigation, syncedSupplementalPages } from '../scripts/reading-navigation.mjs';

const decode = html => html.replace(/&(?:amp|lt|gt|quot|#39);/g, entity =>
  ({ '&amp;': '&', '&lt;': '<', '&gt;': '>', '&quot;': '"', '&#39;': "'" })[entity]);
const plain = markup => decode(markup.replace(/<span class="syntax-[a-z]+">|<\/span>/g, ''));
const snippets = html => [...html.matchAll(/<pre><code(?: [^>]*)?>([\s\S]*?)<\/code><\/pre>/g)].map(m => plain(m[1]));

test('homepage teaching fragments are not parsed as complete programs and lose no source text', () => {
  const frames = [headingSource(), startupSource(), listSource(), ideaSource(), sentenceEventsSource(), interactionSource('panel'), interactionSource('list')];
  for (const { before, methods, after } of frames) {
    for (const text of [before, ...methods.flatMap(({ label, lines }) => [label, ...lines]), after]) {
      const parts = javascriptParts(text);
      assert.equal(parts.map(part => part.text).join(''), text);
      assert.equal(plain(colorMarkup(parts)), text);
    }
  }
  const markup = openingHeroRig();
  assert.match(markup, /syntax-keyword">const<\/span>/);
  assert.match(markup, /syntax-string">`&lt;h1&gt;/);
  assert.match(markup, /data-focus="true"/);
  assert.match(markup, /syntax-comment">\/\/ A View renders its state/);
});

test('colored source is escaped; unsupported or escaped blocks still use the stock renderer', () => {
  const renderer = new Renderer();
  renderer.code = renderColoredCode;
  const marked = new Marked({ renderer });
  const source = 'const name = "</code><script>test</script>"; // comment & copy\n';
  const fence = '```js\n' + source + '```';
  const markup = marked.parse(fence);
  assert.deepEqual(snippets(markup), [source]);
  assert.doesNotMatch(markup, /<script>/);
  assert.match(markup, /syntax-keyword/);
  assert.match(markup, /syntax-string/);
  assert.match(markup, /syntax-comment/);
  for (const lang of ['diff', 'text', 'md', 'xml"onmouseover="x']) {
    const token = { lang, text: 'x < y', escaped: false };
    assert.equal(renderColoredCode(token), new Renderer().code(token));
  }
  const escaped = { lang: 'js', text: 'x &lt; y', escaped: true };
  assert.equal(renderColoredCode(escaped), new Renderer().code(escaped));
});

test('all supported code blocks in the actual published reading corpus preserve original text', async () => {
  const directory = new URL('../content/library-docs/', import.meta.url).pathname;
  const { manifest, pages: archive } = await readSnapshot(directory);
  const supplemental = await readSupplementalPages(new URL('../content/supplemental-docs/', import.meta.url).pathname, archive, syncedSupplementalPages(publication));
  const sourcePages = [...archive, ...supplemental];
  const pages = publishedTitles(readingNavigation(sourcePages, publication), sourcePages);
  let total = 0, colored = 0;
  for (const page of pages) {
    const stock = renderMarkdown(page, pages, manifest);
    const highlighted = renderMarkdown(page, pages, manifest, renderColoredCode);
    assert.deepEqual(snippets(highlighted.html), snippets(stock.html), page.source);
    assert.deepEqual(highlighted.headings, stock.headings, page.source);
    total += snippets(stock.html).length;
    colored += (highlighted.html.match(/<pre><code[^>]*>(?:(?!<\/code><\/pre>)[\s\S])*?<span class="syntax-/g) || []).length;
  }
  assert.ok(total >= 100, total);
  assert.ok(colored >= 100, colored);
  console.log(`${total} reading-corpus code blocks: unchanged text; ${colored} colored blocks.`);
});
