import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import brands from '../content/ecosystem-brands.json' with { type: 'json' };
import { ecosystem } from '../content/ecosystem.mjs';

test('card contrast variants are intact and reused on clear dark glass only when eligible', () => {
  const cards = new Map([...ecosystem.body.matchAll(/data-ecosystem-id="([^"]+)"[\s\S]*?<\/article>/g)].map(([html,id])=>[id,html]));
  const ring = JSON.parse(ecosystem.body.match(/data-brand-marks="([^"]+)"/)[1].replaceAll('&quot;','"'));
  assert.deepEqual(Object.entries(brands).filter(([,b])=>b.cardDark).map(([id])=>id).sort(),['daisyui','embla-carousel','gsap','isorouter-core','motion','xstate']);
  assert.deepEqual(Object.entries(brands).filter(([,b])=>b.cardTone).map(([id,b])=>[id,b.cardTone]).sort(),[['anime-js','black'],['date-fns','dark-mono'],['dexie','white'],['fflate','black'],['instantsearch-js','black'],['mermaid','white'],['pagefind','black'],['radix-colors','black'],['sentry-browser','black'],['socket-io-client','black'],['three-js','black'],['web-awesome','black']]);
  assert.deepEqual(Object.entries(brands).filter(([,b])=>b.cardLightSurface).map(([id])=>id).sort(),['apollo-client', 'backbone', 'cypress', 'form-io', 'playwright', 'quill', 'tabulator', 'vite-pwa', 'yjs', 'zustand-vanilla']);
  for (const [id,brand] of Object.entries(brands)) {
    if (brand.cardDark) {
      const {path,sha256}=brand.cardDark;
      assert.equal(createHash('sha256').update(readFileSync(new URL('../site'+path,import.meta.url))).digest('hex'),sha256);
      if (brand.carousel!==false) assert.equal(ring[path],brand.cardTone==='black'?'monochrome':brand.cardTone==='dark-mono'?'white-mono':brand.cardLightSurface?'light-circle':'dark'); else assert.ok(!Object.hasOwn(ring,path));
      assert.ok(!Object.hasOwn(ring,brand.path));
      assert.match(cards.get(id),/data-card-variant="dark"/);
      assert.match(cards.get(id),/data-card-variant="light"/);
    }
    if (brand.cardTone) assert.match(cards.get(id),new RegExp('data-card-tone="'+brand.cardTone+'"'));
  }
});
