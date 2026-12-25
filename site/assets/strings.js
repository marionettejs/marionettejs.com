// "Show the strings": reads a running Marionette app through its public API and
// draws who owns what. It never touches the app's own DOM or source.
//
// createStrings is serialised into the Backstage preview, so it must stay
// self-contained: no imports and no references to this module's scope. Without
// watch, nothing is attached to the app until someone asks to see the strings.
export function createStrings({ root, surface, rootName = 'root', onBeat = () => {}, ignore = () => false, watch = true, locate = () => ({}), reveal = () => {} }) {
  const context = {};
  const known = new Map();
  const pending = { rendered: new Set(), added: new Set(), destroyed: 0 };
  const isApplication = owner => typeof owner.getChildApps === 'function';
  const isRegion = owner => typeof owner.show === 'function' && 'currentView' in owner;
  const isList = owner => typeof owner.getEmptyRegion === 'function';
  let layer, frame, beatTimer, resizeObserver, watching = false, started = false, stopped = false;

  const nameOf = view => view.el?.classList?.[0] || view.el?.localName || 'view';

  function describe(owner, extra = {}) {
    if (isApplication(owner)) {
      const view = owner.getView?.();
      return { kind: 'Application', name: owner.getName?.() || 'root', owner, ...extra,
        children: view ? [describe(view)] : [] };
    }
    if (isRegion(owner)) {
      return { kind: 'Region', name: 'app', owner, ...extra,
        children: owner.currentView ? [describe(owner.currentView)] : [] };
    }
    const node = { kind: isList(owner) ? 'CollectionView' : 'View', name: nameOf(owner), owner, ...extra };
    if (isList(owner)) {
      const empty = owner.getEmptyRegion()?.currentView;
      node.children = [...owner.children].map(child => describe(child, { row: true }));
      if (empty) node.children.push(describe(empty));
    } else {
      node.children = Object.entries(owner.getRegions()).map(([name, region]) => describe(region, { name }));
    }
    return node;
  }

  // Child Applications own a View that is displayed inside someone else's Region.
  function applicationViews() {
    const found = new Map();
    const visit = app => {
      const view = app.getView();
      if (view) found.set(view, app);
      Object.values(app.getChildApps()).forEach(visit);
    };
    if (isApplication(root)) visit(root);
    return found;
  }

  function observe(owner) {
    const events = isRegion(owner) ? ['show', 'empty']
      : isApplication(owner) ? ['start', 'stop']
      : isList(owner) ? ['add:child', 'remove:child', 'filter', 'sort', 'destroy:children'] : [];
    for (const name of events) owner.on(name, schedule, context);
    if (!isRegion(owner) && !isApplication(owner)) {
      owner.on('render', () => { pending.rendered.add(owner); schedule(); }, context);
      owner.on('destroy', () => { pending.destroyed += ignore(owner) ? 0 : 1; known.delete(owner); schedule(); }, context);
    }
  }

  function sync() {
    const tree = describe(root);
    const visible = new Set();
    const visit = (node, parent) => {
      visible.add(node.owner);
      if (!known.has(node.owner)) {
        known.set(node.owner, { kind: node.kind, renders: 0 });
        observe(node.owner);
        if (node.kind.endsWith('View')) pending.added.add(node.owner);
      }
      Object.assign(known.get(node.owner), { name: node.name, row: node.row, parent });
      node.children.forEach(child => visit(child, node.owner));
    };
    visit(tree, null);
    if (isApplication(root)) {
      const watchApps = app => {
        visible.add(app);
        if (!known.has(app)) { known.set(app, { kind: 'Application', name: app.getName() }); observe(app); }
        Object.values(app.getChildApps()).forEach(watchApps);
      };
      watchApps(root);
    }
    for (const [owner, record] of known) {
      record.visible = visible.has(owner);
      // A filtered row may come back. A discarded Region or child app must
      // never hold on to its former parent through the observer.
      if (!record.visible && !record.kind.endsWith('View')) {
        owner.off?.(null, null, context);
        known.delete(owner);
      }
    }
  }

  const views = () => [...known].filter(([, { kind }]) => kind.endsWith('View')).map(([owner, record]) => ({ owner, ...record }));

  // Everything that happened in one short beat is reported as one change.
  function beat() {
    beatTimer = undefined;
    if (stopped) return;
    sync();
    for (const owner of pending.rendered) {
      if (known.has(owner)) known.get(owner).renders++;
    }
    const added = [...pending.added].filter(owner => known.has(owner));
    const rendered = [...pending.rendered].filter(owner => known.has(owner) && !pending.added.has(owner));
    const touched = { added, rendered, destroyed: pending.destroyed };
    pending.added = new Set(); pending.rendered = new Set(); pending.destroyed = 0;
    draw(touched);
    if (added.length || touched.destroyed || rendered.some(owner => !ignore(owner))) {
      const live = views().filter(({ owner }) => !ignore(owner));
      const counted = rendered.filter(owner => !ignore(owner));
      onBeat({ ...touched, rendered: counted, live, first: !started,
        kept: live.length - added.length - counted.length });
      started = live.length > 0;
    }
  }
  function schedule() {
    if (!beatTimer && !stopped) beatTimer = setTimeout(beat, 40);
  }

  function clipped(el, bounds) {
    const box = el.getBoundingClientRect();
    let { left, top, right, bottom } = box;
    for (let parent = el.parentElement; parent && parent !== surface; parent = parent.parentElement) {
      if (getComputedStyle(parent).overflowY === 'visible') continue;
      const edge = parent.getBoundingClientRect();
      left = Math.max(left, edge.left); right = Math.min(right, edge.right);
      top = Math.max(top, edge.top); bottom = Math.min(bottom, edge.bottom);
    }
    if (right - left < 2 || bottom - top < 6) return null;
    return { x: left - bounds.left, y: top - bounds.top, width: right - left, height: bottom - top };
  }

  // The trace lives in a separate strip. Only borders sit over the live app.
  let panel, roots, branches, link, detail, selection, target, pendingElement;
  const make = (tag, cls, parent) => {
    const el = document.createElement(tag);
    el.className = cls;
    parent.append(el);
    return el;
  };
  const buttons = (container, choices) => {
    const signature = JSON.stringify(choices.map(item => [item.key, item.title]));
    if (signature !== container.dataset.signature) {
      container.dataset.signature = signature;
      const last = container.contains(document.activeElement) && document.activeElement.dataset.key;
      container.replaceChildren();
      for (const item of choices) {
        const button = make('button', 'strings-node', container);
        button.type = 'button';
        button.textContent = item.title;
        button.dataset.key = item.key;
        const choose = () => {
          if (selection !== item.key) { selection = item.key; draw(); }
        };
        let hover;
        button.addEventListener('pointerenter', e => {
          if (e.pointerType === 'mouse') hover = setTimeout(() => { if (button.isConnected) choose(); }, 110);
        });
        button.addEventListener('pointerleave', () => clearTimeout(hover));
        button.addEventListener('focus', choose);
        button.addEventListener('click', choose);
        if (last === item.key) button.focus({ preventScroll:true });
      }
    }
    if (container.scrollWidth > container.clientWidth) container.tabIndex = 0;
    else container.removeAttribute('tabindex');
  };
  function draw({ added = [], rendered = [] } = {}) {
    if (!layer) return;
    const bounds = surface.getBoundingClientRect();
    const apps = applicationViews();
    const rows = new Map();
    const byView = new Map();
    const records = [];
    // Walk parents before children, even after a Region has replaced its View.
    function visit(node, parent, slot = '') {
      if (!node.kind.endsWith('View')) {
        for (const child of node.children) visit(child, parent, node.kind === 'Region' && parent ? node.name : '');
        return;
      }
      const { owner, name, kind, row } = node;
      if (!owner.el?.isConnected) return;
      const place = clipped(owner.el, bounds);
      if (!place) return;
      const key = (parent?.key || '') + '/' + (row ? 'row' : slot || name);
      const app = apps.get(owner);
      const title = !parent ? (app ? name : 'app') : row ? name : slot || name;
      // An Application owns its displayed View. The containing Region is
      // still the host, including for a child Application such as note.
      let group;
      if (app) {
        const appName = app === root ? rootName : app.getName();
        group = { owner:app, name:appName, slot, kind:'Application', place, key:key + '/application', parent, title:appName };
        group.root = group;
        byView.set(group.key, group);
      }
      const item = { owner, name, slot, kind, place, key, parent:group || parent, title:app ? name + ' view' : title, row };
      const primary = !parent || name === 'queue' || (!isApplication(root) && !parent.parent);
      item.root = group || (primary ? item : parent.root);
      if (row && rows.has(key)) {
        records.push(item);
        return;
      }
      if (row) rows.set(key, item);
      byView.set(key, item);
      records.push(item);
      node.children.forEach(child => visit(child, item));
    }
    visit(describe(root));
    // A phone can switch panes and move focus in the same turn. Resolve
    // that element against the updated layout, not the previous pane.
    if (pendingElement) {
      const match = records.findLast(item => item.owner.el.contains(pendingElement));
      pendingElement = undefined;
      if (match) { selection = match.key; target = match.owner; }
    }
    if (target && !records.some(item => item.owner === target)) target = undefined;
    const choices = [...byView.values()];
    const primary = choices.filter(item => item.root === item);
    const selected = records.find(item => item.key === selection && item.owner === target) || byView.get(selection) || primary[0];
    if (!selected) {
      layer.replaceChildren(); panel.hidden = true;
      return;
    }
    panel.hidden = false;
    selection = selected.key;
    const active = selected.root;
    buttons(roots, primary);
    const siblings = choices.filter(item => item.root === active && item !== active);
    branches.hidden = !siblings.length;
    buttons(branches, siblings);
    for (const b of roots.children) b.setAttribute('aria-pressed', String(b.dataset.key === active.key));
    for (const b of branches.children) b.setAttribute('aria-pressed', String(b.dataset.key === selection));
    const { owner, kind, name, slot } = selected;
    const info = locate({ owner, kind, name, slot });
    const count = kind === 'CollectionView' ? ' · ' + owner.children.length + ' rows' : '';
    const region = slot ? ' · Region ' + slot : '';
    detail.textContent = (info.symbol || name) + ' · ' + kind + count + region;
    link.textContent = (info.file || 'Source') + (info.line ? ' L' + info.line : '');
    link.onclick = () => reveal(info);
    layer.replaceChildren();
    for (const item of new Set([active, selected])) {
      const box = make('div', 'strings-box', layer);
      const {x,y,width,height} = item.place;
      box.style.cssText = `left:${x}px;top:${y}px;width:${width}px;height:${height}px`;
      box.dataset.rank = item === selected ? 'selected' : 'parent';
      if (added.includes(item.owner) || rendered.includes(item.owner)) box.dataset.change = 'render';
    }
    // Route the string along the outside edge. Its two bends sit on the
    // inspector rule and the selected View's border, clear of the text.
    const node = panel.querySelector('.strings-branches [aria-pressed=true]') || roots.querySelector('[aria-pressed=true]');
    if (!node || surface === document.body) return;
    const origin = node.getBoundingClientRect();
    const {x,y,width} = selected.place;
    const right = x + width / 2 > bounds.width * .53;
    const track = right ? bounds.width + 7 : -7;
    const end = right ? x + width : x;
    const start = Math.max(8, Math.min(bounds.width-8, origin.left - bounds.left + 4));
    const rule = origin.bottom - bounds.top - 1;
    const svg = document.createElementNS('http://www.w3.org/2000/svg','svg');
    svg.setAttribute('class','strings-wire');
    const path = document.createElementNS(svg.namespaceURI,'path');
    // Use the outside margin and the header rule when approaching
    // readiness. Crossing the header itself would run through the clock.
    const route = name === 'readiness'
      ? `V ${panel.offsetHeight} H ${end} V ${y+1}`
      : `V ${y+1} H ${end}`;
    path.setAttribute('d',`M ${start} ${rule-6} V ${rule} H ${track} ${route}`);
    const pin = document.createElementNS(svg.namespaceURI,'circle');
    pin.setAttribute('cx',end); pin.setAttribute('cy',y+1); pin.setAttribute('r','3.5');
    svg.append(path,pin);
    layer.append(svg);
  }

  function follow(event) {
    if (panel.contains(event.target)) return;
    pendingElement = event.target;
    redraw();
  }

  const redraw = () => {
    if (frame || !layer) return;
    frame = requestAnimationFrame(() => { frame = undefined; draw(); });
  };

  function startWatching() {
    if (watching) return;
    watching = true;
    sync();
    schedule();
  }

  if (watch) startWatching();
  return {
    show() {
      if (layer) return;
      startWatching();
      layer = document.createElement('div');
      layer.className = 'strings-layer';
      layer.setAttribute('aria-hidden', 'true');
      panel = document.createElement('div');
      panel.className = 'strings-panel';
      panel.setAttribute('role','group');
      panel.setAttribute('aria-label','Live ownership and source');
      surface.prepend(panel);
      roots = make('div','strings-roots',panel);
      branches = make('div','strings-branches',panel);
      const readout = make('div','strings-readout',panel);
      detail = make('span','strings-detail',readout);
      link = make('button','strings-source',readout);
      link.type = 'button';
      for (const type of ['focusin','pointerdown']) surface.addEventListener(type, follow, true);
      surface.append(layer);
      surface.toggleAttribute('data-strings', true);
      resizeObserver = new ResizeObserver(redraw);
      resizeObserver.observe(surface);
      addEventListener('scroll', redraw, { capture: true, passive: true });
      draw();
    },
    hide() {
      if (!layer) return;
      cancelAnimationFrame(frame); frame = undefined;
      resizeObserver.disconnect();
      removeEventListener('scroll', redraw, { capture: true });
      for (const type of ['focusin','pointerdown']) surface.removeEventListener(type, follow, true);
      layer.remove(); panel.remove();
      layer = panel = roots = branches = detail = link = target = undefined;
      pendingElement = undefined;
      surface.toggleAttribute('data-strings', false);
    },
    // The same tree as indented lines, for people and agents reading text.
    outline() {
      const apps = applicationViews();
      const lines = [];
      const visit = ({ kind, name, owner, children }, depth, slot) => {
        const isView = kind.endsWith('View');
        if (isView) {
          const app = apps.get(owner);
          if (app) {
            const appName = app === root ? rootName : app.getName();
            lines.push('  '.repeat(depth++) + (slot ? slot + ': ' : '') + '[Application ' + appName + ']');
          }
          lines.push(['  '.repeat(depth), !app && slot ? slot + ': ' : '',
            name === owner.el?.localName ? `${kind} <${name}>` : `${kind} .${name}`,
            kind === 'CollectionView' ? ` (${owner.children.length} rows)` : ''].join(''));
        }
        else if (kind === 'Region' && !children.length) lines.push(`${'  '.repeat(depth)}${name}: empty Region`);
        // Rows repeat, so one stands for all of them.
        const shown = kind === 'CollectionView' ? children.slice(0, 1) : children;
        shown.forEach(child => visit(child, depth + (isView ? 1 : 0), kind === 'Region' ? name : ''));
      };
      visit(describe(root), 0, '');
      return lines;
    },
    stop() {
      this.hide();
      stopped = true;
      clearTimeout(beatTimer);
      for (const owner of known.keys()) owner.off?.(null, null, context);
      known.clear();
    },
  };
}

export const stringsStyle = `
.strings-layer { position:absolute; inset:0; pointer-events:none; z-index:7; overflow:visible; }
.strings-wire { position:absolute; top:0; left:0; width:100%; height:100%; overflow:visible; }
.strings-wire path { stroke:#f55e51; stroke-width:1.5px; stroke-linejoin:round; fill:none; }
.strings-wire circle { fill:#fff4dd; stroke:#c53125; stroke-width:2px; }
.strings-box { position:absolute; box-sizing:border-box; box-shadow:inset 0 0 0 2px #126664; }
.strings-box[data-rank=selected] { outline:2px solid #cf3021; outline-offset:-1px; box-shadow:0 0 0 2px #fff8; }
.strings-panel { position:relative; z-index:6; background:#222427; color:#fff; border-top:1px solid #5b5b60; padding:0 13px; font:13px/1.3 ui-monospace,Consolas,monospace; container:trace / inline-size; text-align:left; }
.strings-panel[hidden],.strings-panel [hidden] { display:none; }
.strings-panel button { color:inherit; cursor:pointer; background:none; border:0; padding:0; font:inherit; min-height:40px; border-radius:0; margin:0; white-space:nowrap; }
.strings-panel button:focus-visible { outline:2px solid white; outline-offset:-2px; }
.strings-roots,.strings-branches,.strings-readout { display:flex; gap:16px; align-items:center; overflow:auto; scrollbar-width:thin; }
.strings-panel .strings-node { display:flex; align-items:center; gap:8px; }
.strings-node::before { content:''; width:7px; height:7px; border:1px solid currentColor; }
.strings-node[aria-pressed=true] { color:#ff978d; }
.strings-node[aria-pressed=true]::before { background:currentColor; }
.strings-branches { border-top:1px solid #484a50; color:#dedde1; }
.strings-branches .strings-node::before { border-width:0 0 1px 1px; margin-top:-6px; background:none; }
.strings-readout { justify-content:space-between; gap:8px; border-top:1px solid #484a50; }
.strings-readout .strings-source { text-decoration:underline; text-underline-offset:4px; color:#ffb1a9; }
.strings-detail { overflow-wrap:anywhere; }
@container trace (min-width:740px) {
 .strings-readout { position:absolute; top:0; right:14px; border:0; gap:24px; max-width:58%; }
 .strings-roots { max-width:40%; }
}
@container trace (max-width:420px) {
 .strings-readout { font-size:11px; min-height:50px; }
 .strings-roots,.strings-branches { font-size:12px; gap:12px; }
}
@media(prefers-reduced-motion:no-preference) {
 .strings-box[data-change] { animation:trace-render .45s ease-out; }
 @keyframes trace-render { from {background:#ec642828} }
}
`;
