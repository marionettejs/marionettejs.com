import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile, readdir } from 'node:fs/promises';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

test('every built page with the shared site header has the complete primary navigation', async () => {
  const root = fileURLToPath(new URL('../dist/', import.meta.url));
  const pages = await readdir(root, { recursive: true, withFileTypes: true });
  const expected = ['/why/', '/docs/', '/demos/', '/ecosystem/', '/news/', 'https://github.com/marionettejs/marionette'];
  let count = 0;
  for (const file of pages.filter(entry => entry.isFile() && entry.name.endsWith('.html'))) {
    const path = join(file.parentPath, file.name);
    const html = await readFile(path, 'utf8');
    if (!html.includes('class="site-header"')) continue; // standalone source/demo shells deliberately have their own navigation
    const header = html.match(/<header class="site-header">[\s\S]*?<\/header>/);
    assert.ok(header, path);
    const navigation = header[0].match(/<nav aria-label="Main navigation">([\s\S]*?)<\/nav>/);
    assert.ok(navigation, path);
    assert.deepEqual([...navigation[1].matchAll(/href="([^"]+)"/g)].map(match => match[1]), expected, path);
    assert.match(navigation[1], />Why<\/a>/, path);
    assert.match(navigation[1], />Docs<\/a>/, path);
    assert.match(navigation[1], /GitHub <svg aria-hidden="true"/, path);
    count++;
  }
  assert.ok(count > 0, 'shared site pages must be present');
});
