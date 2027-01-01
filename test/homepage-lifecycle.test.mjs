import test from 'node:test';
import assert from 'node:assert/strict';
import { home, why } from '../content/pages.mjs';

test('the lifecycle illustration lives only beside the Why ownership explanation', () => {
  assert.doesNotMatch(home.body, /data-story|structure-map|id="lifecycle"|id="ownership"|03 \/ REASONABLE SUPERVISION/);
  assert.match(home.body, /data-home-hero/);
  assert.match(home.body, /href="#playground"/);
  assert.equal([...why.body.matchAll(/id="lifecycle"/g)].length, 1);
  assert.match(why.body, /href="#lifecycle">Try swapping a panel\.<\/a>/);
  assert.match(why.body, /id="agents"[\s\S]+href="#lifecycle"[\s\S]+id="lifecycle"[\s\S]+id="fit"/);
  assert.equal([...why.body.matchAll(/data-phase="[012]" aria-pressed="(?:true|false)" disabled/g)].length, 3);
  assert.match(why.body, /id="lifecycle-events" aria-label="Observed lifecycle events" hidden/);
  assert.match(why.body, /class="sequence-play" aria-label="Play the lifecycle" disabled/);
});
