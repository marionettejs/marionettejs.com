import test from 'node:test';
import assert from 'node:assert/strict';
import entries from '../content/ecosystem.json' with { type: 'json' };
import { ecosystem, catalogJson, validateEntries, categories, modes, evidenceKinds, ownershipKinds } from '../content/ecosystem.mjs';

test('every catalog entry has a unique identity, available category, evidence and public source', () => {
  assert.equal(validateEntries(entries), entries);
  assert.equal(catalogJson.schemaVersion, 1);
  assert.equal(catalogJson.entries, entries);
  assert.ok(entries.every(entry => !entry.lifecycle));
  const ids = new Set(entries.map(entry => entry.id));
  assert.equal(ids.size, entries.length);
  for (const entry of entries) {
    assert.ok(categories.some(category => category.id === entry.category));
    assert.ok(Object.hasOwn(modes, entry.mode));
    assert.ok(Object.hasOwn(evidenceKinds, entry.evidence.kind) && Object.hasOwn(ownershipKinds, entry.ownership));
    assert.ok(entry.evidence.checked <= new Date().toISOString().slice(0, 10));
  }
});

test('unknown categories, unsafe URLs, duplicate IDs and unsupported evidence are rejected', () => {
  const entry = entries[0];
  assert.throws(() => validateEntries([entry, entry]), /Duplicate/);
  assert.throws(() => validateEntries([{ ...entry, category: 'missing' }]), /category/);
  for (const categories of [['core','core'],['core','missing'],['data','core'],['core'],null]) assert.throws(()=>validateEntries([{...entry,categories}]),/category/);
  assert.throws(() => validateEntries([{ ...entry, lifecycle: 'sunset' }]), /do not belong/);
  assert.throws(() => validateEntries([{ ...entry, ownership: 'unknown' }]), /evidence status/);
  assert.throws(() => validateEntries([{ ...entry, terms: undefined }]), /terms link/);
  assert.throws(() => validateEntries([{ ...entry, url: '//example.org' }]), /source or evidence/);
  assert.throws(() => validateEntries([{ ...entry, url: 'javascript:alert(1)' }]), /source or evidence/);
  assert.throws(() => validateEntries([{ ...entry, source: 'https://user@example.org' }]), /source or evidence/);
  assert.throws(() => validateEntries([{ ...entry, mode: 'unknown' }]), /integration mode/);
  assert.throws(() => validateEntries([{ ...entry, evidence: { ...entry.evidence, kind: 'example' } }]), /example link/);
  assert.throws(() => validateEntries([{ ...entry, mode: 'imperative', cleanup: undefined }]), /cleanup note/);
});

test('static HTML contains every record, readable categories, contribution policy and a hidden enhancement', () => {
  const { body } = ecosystem;
  assert.equal([...body.matchAll(/data-ecosystem-card(?:\s|>)/g)].length, entries.length - 2);
  assert.doesNotMatch(body, /data-ecosystem-id="(?:marionette|mnjs-adapters)"/);
  assert.match(body, /data-ecosystem-search hidden/);
  assert.match(body, /id="category-rendering"/);
  assert.match(body, /<noscript><div class="ecosystem-secondary"><p>Also in this category/);
  assert.doesNotMatch(body, /data-ecosystem-category="core"/);
  assert.doesNotMatch(body, /class="ecosystem-official">mnjs<\/span>/);
  assert.doesNotMatch(body, /Legacy \/ sunset/);
  assert.match(body, /currently maintained projects/);
  assert.match(body, /aria-live="polite"/);
  assert.match(body, /id="contribute"/);
  assert.match(body, /content\/ecosystem\.json/);
  for (const category of categories.filter(item => item.id !== 'core' && entries.some(entry => entry.category === item.id))) {
    assert.ok(body.includes(`id="category-${category.id}"`));
    assert.ok(body.includes(`?category=${category.id}#category-${category.id}`));
  }
});

test('directory cards provide one canonical guide action; evidence stays in catalog and guides', () => {
  const { body } = ecosystem;
  assert.match(body, /id="ecosystem-title"/);
  assert.match(body, /aria-label="Browse by category"/);
  assert.match(body, /data-ecosystem-featured/);
  assert.match(body, /Other projects are independent/);
  assert.equal([...body.matchAll(/data-ecosystem-group-count(?:\s|>)/g)].length, categories.filter(category => category.id !== 'core' && entries.some(entry => entry.category === category.id)).length);
  assert.doesNotMatch(body, /class="ecosystem-(?:mode|mark|card-top|feature-label)"/);
  const cards = [...body.matchAll(/data-ecosystem-id="([^"]+)"[\s\S]*?<\/article>/g)];
  assert.equal(cards.length, entries.length - 2);
  assert.equal(catalogJson.entries.filter(row => row.ownership === "marionette").length, 10);
  for (const [html, id] of cards) {
    const record = entries.find(row => row.id === id);
    assert.ok(record);
    assert.doesNotMatch(html, /class="ecosystem-official"/, id);
    if (record.ownership === 'marionette') assert.ok(html.includes(id === 'storybook' ? '/assets/ecosystem-brands/storybook.svg' : '/assets/mark.svg'), id);
    assert.doesNotMatch(html, /data-status=|class="ecosystem-status"/, id);
    assert.equal([...html.matchAll(/<a /g)].length, 1, id);
    assert.ok(html.includes(`href="${catalogJson.details.find(detail => detail.packageId === id).url}"`), id);
    assert.doesNotMatch(html, /<details|Integration notes|>Source</, id);
    assert.match(html, /View guide/, id);
  }
});
