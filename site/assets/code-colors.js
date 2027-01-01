// The homepage displays incomplete JavaScript fragments, so it cannot require a
// successful parse. This small lexical fallback always preserves source text.
const keywords = /^(?:as|async|await|break|case|catch|class|const|continue|debugger|declare|default|delete|do|else|enum|export|extends|false|finally|for|from|function|get|if|implements|import|in|instanceof|interface|let|new|null|of|private|protected|public|readonly|return|set|static|super|switch|this|throw|true|try|type|typeof|undefined|var|void|while|with|yield)$/;
const builtins = /^(?:Array|BigInt|Boolean|Date|Error|JSON|Map|Math|Number|Object|Promise|RegExp|Set|String|Symbol|WeakMap|WeakSet|console|document|fetch|window)$/;

export function wordColor(word) {
  return keywords.test(word) ? 'keyword' : builtins.test(word) ? 'builtin' : undefined;
}

export function coloredParts(source, tokens) {
  let cursor = 0;
  const parts = [];
  for (const { start, end, type } of tokens) {
    if (!type || start === end) continue;
    if (start > cursor) parts.push({ text: source.slice(cursor, start) });
    parts.push({ type, text: source.slice(start, end) });
    cursor = end;
  }
  if (cursor < source.length) parts.push({ text: source.slice(cursor) });
  return parts;
}

function javascriptTokens(source) {
  return [...source.matchAll(/\/\*[\s\S]*?(?:\*\/|$)|\/\/[^\n]*|"(?:\\[\s\S]|[^"\\\n])*"|'(?:\\[\s\S]|[^'\\\n])*'|`(?:\\[\s\S]|[^`\\])*`|[\p{ID_Start}_$][\p{ID_Continue}$\u200c\u200d]*|(?:0[xX][\da-fA-F](?:_?[\da-fA-F])*n?|0[bB][01](?:_?[01])*n?|0[oO][0-7](?:_?[0-7])*n?|(?:\d(?:_?\d)*\.(?:\d(?:_?\d)*)?|\.\d(?:_?\d)*)(?:[eE][+-]?\d(?:_?\d)*)?|\d(?:_?\d)*(?:[eE][+-]?\d(?:_?\d)*|n)?)|=>|\?\.|\?\?|[!=<>+*/%&|^~?:-]+/gu)].map(match => {
    const value = match[0];
    const type = /^(\/\*|\/\/)/.test(value) ? 'comment'
      : /^["'`]/.test(value) ? 'string'
      : /^(?:\d|\.\d)/.test(value) ? 'number'
      : /^[\p{ID_Start}_$]/u.test(value) ? wordColor(value)
      : 'operator';
    return { start: match.index, end: match.index + value.length, type };
  });
}
export const javascriptParts = source => coloredParts(source, javascriptTokens(source));

const escape = text => text.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;');
export const colorMarkup = parts => parts.map(({ type, text }) =>
  type ? `<span class="syntax-${type}">${escape(text)}</span>` : escape(text)).join('');
