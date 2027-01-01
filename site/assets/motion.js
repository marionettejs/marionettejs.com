import { View, Region, html } from './demo-setup.js';

let rig;
let rigLifetime;
const hero = document.querySelector('[data-home-hero]');
const closing = document.querySelector('.night-closing');
let ambientLightPosition;
const scene = document.querySelector('.ownership-scene');
const description = document.querySelector('#phase-description');
const command = document.querySelector('#story-command');
const controls = [...document.querySelectorAll('[data-phase][type="button"]')];
const play = document.querySelector('.sequence-play');
const toggle = document.querySelector('.motion-toggle');
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const finePointer = matchMedia('(hover: hover) and (pointer: fine)');
let paused = false;
let frame = 0;
let pointerX = 0;
let pointerY = 0;
let invitationPointer = null;
let playback = 0;
let phase = 0;
const eventOutput = document.querySelector('#lifecycle-events');
const region = scene && new Region({ el:scene.querySelector('.lifecycle-slot') });
const events = [];
let previous = null;
let ghostTimer = 0;
function clearGhost() {
  clearTimeout(ghostTimer);
  scene?.querySelector('.lifecycle-ghost')?.remove();
}
function record(name, event) {
  events.push(`${name}: ${event}`);
  eventOutput.textContent = events.join(' → ');
}
const Card = View.extend({
  templateContext() { return this.options; },
  template:({ name, number }) => html`<span>VIEW / ${number}</span><strong>${name}</strong><div class="skeleton"><i></i><i></i><i></i></div><small>rendered → attached</small>`
});
const NotesView = Card.extend({ className:'diagram-view old-view' });
const TasksView = Card.extend({ className:'diagram-view new-view' });
function createCard(next) {
  const view = next === 0 ? new NotesView({name:'NotesView',number:'01'}) : new TasksView({name:'TasksView',number:'02'});
  for (const event of ['render', 'attach', 'destroy']) view.on(event, () => record(view.options.name, event));
  view.el.dataset.viewId = view.cid;
  return view;
}
function reflectRegion() {
  const view = region.currentView;
  phase = view ? (view instanceof NotesView ? 0 : 1) : 2;
  scene.dataset.phase = String(phase);
  scene.dataset.regionId = region.cid;
  scene.dataset.currentView = view?.cid || '';
  scene.dataset.attached = String(!!view?.isAttached());
  scene.dataset.destroyed = String(!!previous?.isDestroyed());
  scene.dataset.previousView = previous?.cid || '';
  const message = view ? `${view.options.name} rendered and attached.` : 'The Region is empty and ready for another View.';
  const cleanup = previous?.isDestroyed() ? `${previous.options.name} destroyed. ` : '';
  description.textContent = cleanup + message;
  scene.setAttribute('aria-label', `Live Marionette lifecycle: ${cleanup}${message}`);
  scene.querySelector('[data-receipt]').textContent = cleanup.trim();
  for (const button of controls) button.setAttribute('aria-pressed', String(Number(button.dataset.phase) === phase));
}
region?.on('before:empty', (_, view) => {
  previous = view;
  if (paused || reduced.matches || document.hidden) return;
  // This decorative copy has no View instance, event handlers, or Region ownership.
  const ghost = view.el.cloneNode(true);
  ghost.removeAttribute('data-view-id');
  ghost.classList.add('lifecycle-ghost');
  ghost.setAttribute('aria-hidden', 'true');
  ghost.inert = true;
  scene.append(ghost);
  ghost.addEventListener('animationend', () => ghost.remove(), {once:true});
  ghostTimer = setTimeout(() => ghost.remove(), 850);
});
region?.on('show', reflectRegion);
region?.on('empty', () => {
  if (!region.isSwappingView()) reflectRegion();
});
function selectPhase(next) {
  if (next === phase && region.hasView()) return;
  if (next === 2 && !region.hasView()) return;
  clearGhost();
  events.length = 0;
  previous = null;
  command.textContent = next === 2 ? 'region.empty();' : `region.show(${next === 0 ? 'notes' : 'tasks'});`;
  if (next === 2) region.empty();
  else region.show(createCard(next));
}
// Replace the readable, no-JavaScript illustration with the actual owned View.
if (region) {
  scene.classList.add('lifecycle-live');
  region.show(createCard(0));
  eventOutput.hidden = false;
}
function stopPlayback() {
  clearTimeout(playback);
  playback = 0;
  if (play) {
    play.textContent = 'Play the lifecycle ▷';
    play.setAttribute('aria-label', 'Play the lifecycle');
  }
}
function advance() {
  selectPhase(phase + 1);
  if (phase === 2) stopPlayback();
  else playback = setTimeout(advance, 2400);
}
function render() {
  frame = 0;
  if (opening?.classList.contains('interactive-opening')) connectThread();
  const off = paused || reduced.matches || document.hidden;
  document.documentElement.classList.toggle('motion-off', off);
  if (hero) {
    // The hero and closing section share the same viewport field and scroll position.
    // Reuse the existing event-driven frame; no second animation or reset.
    const box = off ? null : hero.getBoundingClientRect();
    const travel = off ? 0 : (80 - box.top) / Math.max(box.height, 1);
    const progress = Math.max(0, Math.min(1, travel));
    // Continue drifting through the space between sections, so the glow
    // reaches the centered closing message instead of drifting past it.
    const closingBox = !off && progress === 1 && closing?.getBoundingClientRect();
    const onward = closingBox ? Math.max(0, Math.min(1, -box.bottom / Math.max(1, closingBox.top - box.bottom - innerHeight * .45))) : 0;
    const blend = onward * onward * (3 - 2 * onward);
    // Drift within the shorter closing section as it scrolls through
    // the viewport; the texture stays fixed while the red center moves.
    const closingTravel = closingBox ? Math.max(0, Math.min(1, (innerHeight * .65 - closingBox.top) / (innerHeight * .8))) : 0;
    const closingX = 28 + closingTravel * 44;
    const closingAnchor = .20 + closingTravel * .48;
    const closingY = closingBox ? Math.max(0, Math.min(100, (closingBox.top + closingBox.height * closingAnchor) / innerHeight * 100)) : 44;
    const heroX = 32 + progress * 40;
    const heroY = 68 - progress * 24;
    const x = (heroX + (closingX - heroX) * blend).toFixed(2);
    const y = (heroY + (closingY - heroY) * blend).toFixed(2);
    const position = `${x},${y}`;
    if (position !== ambientLightPosition) {
      document.documentElement.style.setProperty('--hero-light-x', `${x}%`);
      document.documentElement.style.setProperty('--hero-light-y', `${y}%`);
      // A little more red behind the closing message.
      const redGlow = blend ? `rgba(158,73,67,${((28 + blend * 16) / 255).toFixed(5)})` : '#9e49431c';
      document.documentElement.style.setProperty('--hero-red-glow', redGlow);
      ambientLightPosition = position;
    }
  }
  rig?.style.setProperty('--rig-tilt', `${off ? 0 : pointerX * 10}deg`);
  rig?.style.setProperty('--rig-y', `${off ? 0 : pointerY * 6}px`);
  let starTilt = 0;
  let starPresence = 0;
  if (!off && finePointer.matches && innerWidth > 760 && invitationPointer) {
    const box = invitationMark.parentElement.getBoundingClientRect();
    const dx = invitationPointer.x - (box.left + box.width / 2);
    const dy = invitationPointer.y - (box.top + box.height / 2);
    starPresence = Math.max(0, 1 - Math.hypot(dx, dy) / 240);
    starTilt = -Math.max(-1, Math.min(1, dx / 80)) * 24 * starPresence;
  }
  invitationMark?.style.setProperty('--star-tilt', `${starTilt}deg`);
  invitationMark?.style.setProperty('--star-scale', String(1 + starPresence * .045));
  invitationMark?.style.setProperty('--star-light', String(1 + starPresence * .18));
}
function requestRender() {
  if (!frame) frame = requestAnimationFrame(render);
}
function refreshMotion() {
  const off = paused || reduced.matches;
  if (off) { stopPlayback(); clearGhost(); invitationPointer = null; }
  toggle.disabled = reduced.matches;
  toggle.setAttribute('aria-pressed', String(off));
  toggle.textContent = reduced.matches ? 'Reduced motion enabled' : paused ? 'Restore motion' : 'Reduce motion';
  if (play) play.disabled = off;
  document.documentElement.classList.toggle('motion-off', off);
  requestRender();
}
for (const button of controls) button.addEventListener('click', () => {
  stopPlayback();
  selectPhase(Number(button.dataset.phase));
});
play?.addEventListener('click', () => {
  if (playback) { stopPlayback(); return; }
  selectPhase(0);
  play.textContent = 'Stop playback □';
  play.setAttribute('aria-label', 'Stop playback');
  playback = setTimeout(advance, 2400);
});
toggle.addEventListener('click', () => { paused = !paused; refreshMotion(); });
addEventListener('scroll', requestRender, { passive:true });
addEventListener('resize', requestRender);
document.addEventListener('visibilitychange', () => {
  if (document.hidden) { stopPlayback(); invitationPointer = null; }
  requestRender();
});
reduced.addEventListener('change', refreshMotion);
addEventListener('pagehide', event => {
  stopPlayback(); clearGhost(); cancelAnimationFrame(frame); frame = 0;
  if (!event.persisted) {
    region?.off(); region?.destroy(); rigLifetime?.abort(); heroMountObserver.disconnect();
  }
});
addEventListener('pageshow', requestRender);
for (const button of controls) button.disabled = false;
description?.setAttribute('aria-live', 'polite');
description?.setAttribute('aria-atomic', 'true');
toggle.hidden = false;
refreshMotion();

// A static thread joins the two sections; it needs layout updates, not animation.
const opening = document.querySelector('.opening-act');
const thread = opening?.querySelector('.opening-thread');
const invitationMark = opening?.querySelector('.invitation-thread span');
const invitation = opening?.querySelector('.agent-invitation');
invitation?.addEventListener('pointermove', event => {
  if (!finePointer.matches || paused || reduced.matches || event.pointerType === 'touch') return;
  invitationPointer = { x:event.clientX, y:event.clientY };
  requestRender();
});
invitation?.addEventListener('pointerleave', () => { invitationPointer = null; requestRender(); });
addEventListener('blur', () => { invitationPointer = null; requestRender(); });
finePointer.addEventListener('change', () => { invitationPointer = null; requestRender(); });
function connectThread() {
  if (!opening) return;
  if (innerWidth <= 760) { opening.classList.remove('thread-connected'); return; }
  const cardElement = opening?.querySelector('.demo');
  const bandElement = opening?.querySelector('.hero-bottom');
  // The static fallback has no live rig or connector band. It remains readable
  // while the independent lifecycle illustration starts, even if hero.js fails.
  if (!cardElement || !bandElement) { opening.classList.remove('thread-connected'); return; }
  const bounds = opening.getBoundingClientRect();
  const card = cardElement.getBoundingClientRect();
  const band = bandElement.getBoundingClientRect();
  // Measure the fixed suspension point, not the star's animated bounds.
  const mark = invitationMark.parentElement.getBoundingClientRect();
  const x1 = card.right - bounds.left - (opening.classList.contains('interactive-opening') ? 6 : 22);
  const y1 = (opening.classList.contains('interactive-opening') ? card.top : card.bottom) - bounds.top;
  const x2 = mark.left + mark.width / 2 - bounds.left;
  const y2 = mark.top + (mark.height - invitationMark.offsetHeight) / 2 - bounds.top;
  const bend = band.top + band.height / 2 - bounds.top;
  const radius = 24;
  thread.setAttribute('viewBox', `0 0 ${bounds.width} ${bounds.height}`);
  thread.querySelector('path').setAttribute('d', `M ${x1} ${y1} V ${bend-radius} Q ${x1} ${bend} ${x1-radius} ${bend} H ${x2+radius} Q ${x2} ${bend} ${x2} ${bend+radius} V ${y2}`);
  opening.classList.add('thread-connected');
}
const layoutObserver = new ResizeObserver(connectThread);
if (opening) layoutObserver.observe(opening);
if (invitationMark) layoutObserver.observe(invitationMark);
function bindHeroRig() {
  const next = hero?.querySelector('[data-rig]');
  if (next === rig) return;
  if (rig) layoutObserver.unobserve(rig);
  rigLifetime?.abort();
  rig = next;
  pointerX = pointerY = 0;
  if (rig) {
    rigLifetime = new AbortController();
    rig.addEventListener('pointermove', event => {
      if (!finePointer.matches || paused || reduced.matches) return;
      const box = rig.getBoundingClientRect();
      pointerX = (event.clientX - box.left) / box.width - .5;
      pointerY = (event.clientY - box.top) / box.height - .5;
      requestRender();
    }, { signal: rigLifetime.signal });
    rig.addEventListener('pointerleave', () => {
      pointerX = pointerY = 0; requestRender();
    }, { signal: rigLifetime.signal });
    layoutObserver.observe(rig);
  }
  connectThread();
  requestRender();
}
// Observe only root replacement: code highlights and ordinary app updates do not
// retrigger this. The hero may mount before or after this independent module.
const heroMountObserver = new MutationObserver(bindHeroRig);
if (hero) heroMountObserver.observe(hero, { childList: true });
bindHeroRig();
