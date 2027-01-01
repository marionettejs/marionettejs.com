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
<p id="lifecycle" class="legacy-home-anchor">The Region lifecycle illustration is now on <a class="text-link" href="/why/#lifecycle">Why Marionette →</a></p>
<p id="ownership" class="legacy-home-anchor">Explore application ownership on <a class="text-link" href="/why/#agents">Why Marionette →</a></p>
<section class="night-honesty" aria-labelledby="honesty-title"><p class="eyebrow">REASONABLE SUPERVISION</p><h2 id="honesty-title">We’re optimistic<br>about agents.<br><em>We’ve also read<br>the diffs.</em></h2><div><p>An agent can write the next feature. You should be able to follow what changed.</p><p>Marionette makes ownership explicit, gives changes a place to belong, and keeps the structure visible to whoever reads the diff.</p><p>Our RealWorld case study follows an agent-built Conduit application through implementation, review, and a measured comparison with other examples.</p><a class="text-link" href="/case-studies/realworld/">Read the RealWorld case study →</a></div><span class="honesty-mark" aria-hidden="true">*</span></section>
<section class="night-closing" aria-labelledby="v5-title"><div class="hero-ambient" aria-hidden="true"><div class="hero-ambient-light"></div><div class="hero-ambient-texture"></div></div><p class="eyebrow">Yes, That Marionette. Est 2011</p><h2 id="v5-title">A familiar name.<br><em>Fewer strings attached.</em></h2><p>No Backbone, jQuery, or Underscore required.</p><a class="text-link" href="/why/#integrations">Pick your tools <span aria-hidden="true">↗</span></a></section>
${demosInvitation}
<section class="home-support" aria-labelledby="home-support-title">
 <div><p class="eyebrow">OPEN SOURCE / HUMAN MAINTAINED</p><h2 id="home-support-title">A little help behind the strings.</h2><p>Support the maintenance, docs, and releases through GitHub Sponsors.<br>Or put your very specific taste in JavaScript on a T-shirt.</p><a class="text-link" href="/thanks/">Meet the people and tools behind Marionette →</a></div>
 <div class="support-actions"><a class="button" href="https://github.com/sponsors/paulfalgout">Sponsor Marionette <span aria-hidden="true">↗</span></a><a class="text-link" href="https://store.marionettejs.com/">Browse the merch store <span aria-hidden="true">↗</span></a></div>
</section>`};
