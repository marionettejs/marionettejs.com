import { runtimeRelease, stableRelease } from '../scripts/release-contract.mjs';
import { demosInvitation } from './examples.mjs';
import { invitation } from './playground.mjs';
export { why } from './why.mjs';
import provenance from './provenance.json' with { type: 'json' };
import { openingHeroRig } from './hero-code.mjs';

if (provenance.packageVersion !== runtimeRelease) throw new Error(`Expected a Marionette 5 package version, received ${provenance.packageVersion}.`);

const releaseMinor = stableRelease.split('.').slice(0, 2).join('.');

export const home = {title:`Marionette — The frontend framework for coding agents`,description:'Marionette is the frontend framework for coding agents. Build JavaScript apps with Views and Regions, trace a feature to its source and direct the next change.',active:'home',body:`
<div class="opening-act"><svg class="opening-thread" aria-hidden="true"><path/></svg>
<section class="night-hero interactive-hero" id="demo" data-home-hero data-release-minor="${releaseMinor}">
  <div class="hero-shell"><div class="night-copy"><p class="eyebrow"><span class="signal-dot"></span> MARIONETTE ${releaseMinor}</p><h1>The frontend framework for <em>coding agents</em></h1><div class="night-intro"><span class="skill-label">Install the skill for your coding agent</span><div class="skill-command"><span class="skill-prompt" aria-hidden="true">$</span><code>npx marionette@latest skill</code></div></div><div class="night-actions hero-choices"><a class="hero-explore" href="/why/">Explore Marionette <span aria-hidden="true"><svg width="12" height="12" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M2 14 14 2M3 2h11v11"/></svg></span></a><a class="hero-equip" href="/docs/agent-start/">Equip your agent →</a></div><div class="hero-answer"><p class="hero-initial-purpose">Your agent learns the patterns.<br>You direct the application.<br>The code stays yours to follow.</p><noscript><p>Enable JavaScript to try the list, changing panels, and async Application.</p></noscript></div></div>
  ${openingHeroRig()}</div>
</section>
${invitation}
</div>
<section class="lifecycle-story" id="lifecycle" aria-labelledby="story-title" data-story>
 <div class="story-layout">
  <div class="story-copy"><p class="eyebrow">01 / A LIFECYCLE, ILLUSTRATED</p><h2 id="story-title">A good entrance.<br><em>A clean exit.</em></h2><p>Ask for a different panel. The Region replaces its View and cleans up the old one. Follow the change below.</p><div class="phase-controls" aria-label="Explore lifecycle stages"><button type="button" data-phase="0" aria-pressed="true" disabled>01 <span>Show</span></button><button type="button" data-phase="1" aria-pressed="false" disabled>02 <span>Replace</span></button><button type="button" data-phase="2" aria-pressed="false" disabled>03 <span>Empty</span></button></div><div class="sequence-actions"><button type="button" class="sequence-play" aria-label="Play the lifecycle" disabled>Play the lifecycle <span aria-hidden="true">▷</span></button><span>Or choose a step above.</span></div><code class="story-command" id="story-command">region.show(notes);</code><p class="phase-description" id="phase-description">The Region renders and attaches its current View.</p><output class="lifecycle-events" id="lifecycle-events" aria-label="Observed lifecycle events" hidden></output><a class="text-link" href="/docs/api/region/">The contract your agent reads →</a></div>
  <div class="ownership-scene" data-phase="0" role="img" aria-label="Lifecycle illustration: a Region displays NotesView.">
   <div class="scene-floor"></div><div class="owner-node"><span class="signal-dot"></span> Region <code>preview</code></div><div class="ownership-thread"></div>
   <div class="lifecycle-slot"><div class="diagram-view old-view"><span>VIEW / 01</span><strong>NotesView</strong><div class="skeleton"><i></i><i></i><i></i></div><small>rendered → attached</small></div></div>
   <div class="empty-boundary"><span>Nothing here.</span><small>The Region is ready for another View.</small></div><div class="exit-receipt"><span>✓</span> <span data-receipt>Previous View destroyed</span></div><span class="scene-label">OWNERSHIP IS A RELATIONSHIP.<br>LEAVING IS PART OF IT.</span>
  </div>
 </div>
</section>
<section class="ownership" id="ownership" aria-labelledby="structure-title">
 <div class="hero-ambient ownership-ambient" aria-hidden="true"><div class="hero-ambient-light"></div><div class="hero-ambient-texture"></div></div>
 <div class="structure-copy"><p class="eyebrow">02 / A PLACE FOR THE WHOLE APPLICATION</p><h2 id="structure-title">Give every part<br><span>a place to work.</span></h2><p>Screens, changing lists, and work that starts and stops with a feature. Each gets a clear owner you can build on. Compose Views, Regions and CollectionViews into an interface you can keep changing.</p><a class="text-link" href="/why/">Build on that structure →</a></div>
 <figure class="structure-map" aria-label="Example application structure: an Application owns a child Application, which displays a screen View. The screen has list and detail Regions. A CollectionView owns the list's row Views. A Behavior adds reusable interaction to the screen.">
  <div class="structure-app"><div class="structure-heading"><span class="signal-dot"></span><strong>Application</strong><small>start → stop</small></div>
   <div class="structure-feature"><div class="structure-feature-heading"><strong>Workspace</strong><span>child Application</span></div>
    <div class="structure-screen"><div class="structure-screen-heading"><strong>View</strong><span>the screen</span></div>
     <div class="structure-regions">
      <div class="structure-region"><span class="structure-region-label">REGION <b>list</b></span><div class="structure-collection"><strong>CollectionView</strong><div class="structure-rows" aria-hidden="true"><span>View <i></i></span><span>View <i></i></span><span>View <i></i></span></div></div></div>
      <div class="structure-region"><span class="structure-region-label">REGION <b>detail</b></span><div class="structure-detail"><strong>View</strong><span aria-hidden="true">A closer look.</span><i aria-hidden="true"></i><i aria-hidden="true"></i></div></div>
     </div>
     <div class="structure-behavior"><span aria-hidden="true">↳</span><strong>Behavior</strong><span>shared interaction</span></div>
    </div>
   </div>
  </div>
  <figcaption><span>State + events</span><span>Keep the pieces talking.</span></figcaption>
 </figure>
</section>
<section class="night-honesty" aria-labelledby="honesty-title"><p class="eyebrow">03 / REASONABLE SUPERVISION</p><h2 id="honesty-title">We’re optimistic<br>about agents.<br><em>We’ve also read<br>the diffs.</em></h2><div><p>An agent can write the next feature. You should be able to follow what changed.</p><p>Marionette makes ownership explicit, gives changes a place to belong, and keeps the structure visible to whoever reads the diff.</p><p>Our RealWorld case study follows an agent-built Conduit application through implementation, review, and a measured comparison with other examples.</p><a class="text-link" href="/case-studies/realworld/">Read the RealWorld case study →</a></div><span class="honesty-mark" aria-hidden="true">*</span></section>
<section class="night-closing" aria-labelledby="v5-title"><p class="eyebrow">YES, THAT MARIONETTE.</p><h2 id="v5-title">A familiar name.<br><em>Fewer strings attached.</em></h2><p>No Backbone, jQuery, or Underscore required.</p><a class="text-link" href="/why/#integrations">Pick your tools <span aria-hidden="true">↗</span></a></section>
${demosInvitation}
<section class="home-support" aria-labelledby="home-support-title">
 <div><p class="eyebrow">OPEN SOURCE / HUMAN MAINTAINED</p><h2 id="home-support-title">A little help behind the strings.</h2><p>Support the maintenance, docs, and releases through GitHub Sponsors.<br>Or put your very specific taste in JavaScript on a T-shirt.</p><a class="text-link" href="/thanks/">Meet the people and tools behind Marionette →</a></div>
 <div class="support-actions"><a class="button" href="https://github.com/sponsors/paulfalgout">Sponsor Marionette <span aria-hidden="true">↗</span></a><a class="text-link" href="https://store.marionettejs.com/">Browse the merch store <span aria-hidden="true">↗</span></a></div>
</section>`};
