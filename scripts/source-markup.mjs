import { escapeHtml } from './html.mjs';

export function parsePatch(patch) {
  const files = [];
  for (const line of patch.split('\n')) {
    if (line.startsWith('diff --git')) files.push({ name: line.split(' b/').at(-1), isNew: false, added: 0, removed: 0, lines: [] });
    const file = files.at(-1);
    if (!file || /^(diff|index|---|\+\+\+) /.test(line)) continue;
    if (line.startsWith('new file')) { file.isNew = true; continue; }
    const type = { '+': 'added', '-': 'removed', '@': 'hunk', ' ': 'context' }[line[0]];
    if (!type) continue;
    if (type in file) file[type]++;
    file.lines.push({ type, text: type === 'hunk' ? line.replace(/^@@.*?@@ ?/, '') : line.slice(1) });
  }
  return files;
}

const marks = { added: '+', removed: '−', context: ' ', hunk: '⋯' };
export const diffMarkup = lines => `<pre class="diff" tabindex="0"><code>${lines.map(({ type, text }) =>
  `<span class="diff-${type}"><i>${marks[type]}</i>${escapeHtml(text) || ' '}</span>`).join('')}</code></pre>`;
