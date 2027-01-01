import { parse } from '@babel/parser';
import { Renderer } from 'marked';
import { coloredParts, colorMarkup, javascriptParts, wordColor } from '../site/assets/code-colors.js';

function parsedJavaScript(source, typescript) {
  try {
    const { tokens } = parse(source, {
      sourceType: 'unambiguous', tokens: true, errorRecovery: true,
      plugins: typescript ? ['typescript'] : [],
    });
    return coloredParts(source, tokens.map(token => {
      const label = token.type.label || token.type;
      const text = source.slice(token.start, token.end);
      const type = token.type.keyword ? 'keyword'
        : String(label).startsWith('Comment') ? 'comment'
        : /^(?:string|template|\.\.\.\${|\.\.\.`)$/.test(label) ? 'string'
        : ['num', 'bigint', 'decimal'].includes(label) ? 'number'
        : label === 'name' ? wordColor(text)
        : /^(?:=>|\?\.|\?\?|[!=<>+*/%&|^~?:-]+)$/.test(text) ? 'operator'
        : undefined;
      return { start: token.start, end: token.end, type };
    }));
  } catch {
    // Documentation also uses partial snippets and deliberately invalid examples.
    return javascriptParts(source);
  }
}

function shellParts(source) {
  const tokens = [...source.matchAll(/#[^\n]*|"(?:\\[\s\S]|[^"\\])*"|'[^']*'|\b(?:npm|npx|node|cd|mkdir|git|curl|pnpm|yarn|export|echo|set|source)\b|--?[a-z][\w-]*/g)].map(match => ({
    start: match.index, end: match.index + match[0].length,
    type: match[0][0] === '#' ? 'comment' : /^["']/.test(match[0]) ? 'string' : match[0][0] === '-' ? 'operator' : 'builtin',
  }));
  return coloredParts(source, tokens);
}

function htmlParts(source) {
  const tokens = [...source.matchAll(/<!--[\s\S]*?(?:-->|$)|<\/?[\w:-]+|\/?>(?=[^<]*<|$)|"(?:[^"]*)"|'[^']*'/g)].map(match => ({
    start: match.index, end: match.index + match[0].length,
    type: match[0].startsWith('<!--') ? 'comment' : match[0][0] === '<' ? 'keyword' : /^["']/.test(match[0]) ? 'string' : 'operator',
  }));
  return coloredParts(source, tokens);
}

// Only recognized fenced languages get styled. Plain text, diagrams and diff
// blocks remain exactly as Marked renders them. The existing newline convention
// is also retained when plain source is escaped and wrapped in spans.
export function renderColoredCode(token) {
  const lang = token.lang?.match(/^\S+/)?.[0];
  if (token.escaped || !['js', 'javascript', 'mjs', 'ts', 'typescript', 'sh', 'bash', 'shell', 'html', 'json'].includes(lang)) {
    return Renderer.prototype.code.call(this, token);
  }
  const source = token.text ? token.text.replace(/\n$/, '') + '\n' : '';
  const parts = ['js', 'javascript', 'mjs', 'ts', 'typescript', 'json'].includes(lang)
    ? parsedJavaScript(source, ['ts', 'typescript'].includes(lang))
    : ['sh', 'bash', 'shell'].includes(lang) ? shellParts(source) : htmlParts(source);
  return `<pre><code class="language-${lang}">${colorMarkup(parts)}</code></pre>\n`;
}
