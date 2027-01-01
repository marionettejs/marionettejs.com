import { View } from '/vendor/marionette.js';

// Decorative carousel adopts static markup; only this owner manages motion.
const shuffle = items => {
  const result = [...items];
  for (let i = result.length - 1; i > 0; --i) {
    const j = Math.floor(Math.random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
};

export class EcosystemBrands extends View {
  get template() { return false; }

  ui() { return { tiles: '[data-brand-tile]' }; }
  initialize({ pauseControl }) {
    this.active = true;
    this.tiles = [...this.getUI('tiles')];
    // All URLs originate from the finite server-rendered, vetted brand manifest.
    this.markSurfaces = JSON.parse(this.el.dataset.brandMarks);
    this.marks = Object.keys(this.markSurfaces);
    this.motion = matchMedia('(prefers-reduced-motion: reduce)');
    this.inView = false;
    this.paused = false;
    this.cursor = 0;
    // The toolbar control is outside the decorative header but has the same owner.
    this.pause = pauseControl;
    this.onPause = () => this.toggleMotion();
    this.pause.addEventListener('click', this.onPause);
    this.pause.hidden = false;
    this.onMotion = () => this.refreshMotion();
    this.observer = new IntersectionObserver(([entry]) => {
      if (!this.active) return;
      this.inView = entry.isIntersecting && entry.intersectionRatio >= .15;
      this.refreshMotion();
    }, { threshold: 0.15 });
    this.observer.observe(this.el);
    this.motion.addEventListener('change', this.onMotion);
    document.addEventListener('visibilitychange', this.onMotion);
    this.bag = shuffle(this.marks);
    for (const tile of this.tiles) this.setMark(tile, this.bag.shift());
    this.refreshMotion();
  }
  setMark(tile, mark) {
    tile.querySelector('img').setAttribute('src', mark);
    tile.dataset.surface = this.markSurfaces[mark];
  }
  toggleMotion() {
    this.paused = !this.paused;
    this.refreshMotion();
  }
  refreshMotion() {
    if (!this.active) return;
    const reduced = this.motion.matches;
    this.pause.hidden = reduced;
    const label = this.paused ? 'Resume motion' : 'Pause motion';
    this.pause.setAttribute('aria-label', label);
    this.pause.title = label;
    this.pause.querySelector('[data-pause-icon]').toggleAttribute('hidden', this.paused);
    this.pause.querySelector('[data-resume-icon]').toggleAttribute('hidden', !this.paused);
    if (this.paused || reduced || document.hidden || !this.inView) this.stopMotion();
    else if (!this.timer && !this.transition) this.schedule();
  }
  schedule() {
    this.timer = setTimeout(() => {
      this.timer = undefined;
      this.advance();
    }, 7200);
  }
  advance() {
    if (!this.active) return;
    const visible = this.tiles.filter(tile => tile.getClientRects().length);
    if (!visible.length) { this.schedule(); return; }
    const tile = visible[this.cursor++ % visible.length];
    const used = new Set(this.tiles.map(item => item.querySelector('img').getAttribute('src')));
    if (!this.bag.length) this.bag = shuffle(this.marks);
    let next = this.bag.findIndex(mark => !used.has(mark));
    if (next < 0) { this.bag = shuffle(this.marks.filter(mark => !used.has(mark))); next = 0; }
    const mark = this.bag.splice(next, 1)[0];
    if (!mark) { this.schedule(); return; }
    tile.dataset.phase = 'out';
    this.transition = setTimeout(() => {
      this.setMark(tile, mark);
      tile.dataset.phase = 'in';
      this.transition = setTimeout(() => {
        this.transition = undefined;
        delete tile.dataset.phase;
        this.refreshMotion();
      }, 760);
    }, 480);
  }
  stopMotion() {
    clearTimeout(this.timer);
    clearTimeout(this.transition);
    this.timer = this.transition = undefined;
    for (const tile of this.tiles) delete tile.dataset.phase;
  }
  onBeforeDestroy() {
    this.active = false;
    this.stopMotion();
    this.pause.removeEventListener('click', this.onPause);
    this.pause.hidden = true;
    this.observer.disconnect();
    this.motion.removeEventListener('change', this.onMotion);
    document.removeEventListener('visibilitychange', this.onMotion);
  }
}


// Adopt the crawlable static directory rather than rebuilding its cards.
export class EcosystemDirectory extends View {
  get template() { return false; }

  ui() {
    return {
      brands: '[data-ecosystem-brands]',
      pause: '[data-brand-pause]',
      form: '[data-ecosystem-search]',
      query: '#ecosystem-query',
      categories: '[data-ecosystem-category]',
      count: '[data-ecosystem-count]',
      empty: '[data-ecosystem-empty]',
      featured: '[data-ecosystem-featured]',
      viewSwitch: '[data-ecosystem-view-switch]',
      viewButtons: '[data-ecosystem-view]',
      results: '#catalog',
      resultsHeading: '.ecosystem-results-head',
      groups: '[data-ecosystem-group]',
    };
  }

  createState() { return { category: 'all', query: '', view: 'cards' }; }

  events() {
    return {
      'submit @ui.form': 'onSubmitSearch',
      'input @ui.query': 'onSearch',
      'reset @ui.form': 'onResetSearch',
      'click @ui.categories': 'onCategory',
      'click @ui.viewButtons': 'onLayout',
    };
  }
  initialize() {
    // Existing non-empty el is already UI-bound by View before initialize.
    const brands = this.getUI('brands')[0];
    if (brands) this.brands = new EcosystemBrands({ el: brands, pauseControl: this.getUI('pause')[0] });
    this.form = this.getUI('form')[0];
    this.query = this.getUI('query')[0];
    this.links = [...this.getUI('categories')];
    this.count = this.getUI('count')[0];
    this.empty = this.getUI('empty')[0];
    this.featured = this.getUI('featured')[0];
    this.viewSwitch = this.getUI('viewSwitch')[0];
    this.viewButtons = [...this.getUI('viewButtons')];
    this.results = this.getUI('results')[0];
    this.resultsHeading = this.getUI('resultsHeading')[0];
    this.allowed = new Set(this.links.map(link => link.dataset.ecosystemCategory));
    this.groups = [...this.getUI('groups')].map(group => ({
      id: group.dataset.ecosystemGroup,
      name: group.querySelector('h2').textContent,
      group,
      grid: group.querySelector('.ecosystem-grid'),
      groupCount: group.querySelector('[data-ecosystem-group-count]'),
    }));
    this.groupById = new Map(this.groups.map(group => [group.id, group]));
    this.cards = this.groups.flatMap(({ id: primary, grid }) =>
      [...grid.querySelectorAll('[data-ecosystem-card]')].map(card => {
        const memberships = card.dataset.ecosystemCategories.split(' ');
        const name = card.querySelector('h3').textContent;
        const categoryNames = memberships.map(id => this.groupById.get(id).name).join(' ');
        return { card, primary, memberships, name,
          text: `${categoryNames} ${card.textContent} ${card.dataset.keywords}`.toLowerCase() };
      }));
    this.cards.sort((a, b) => a.name.localeCompare(b.name, 'en'));
    this.restore = this.restore.bind(this);
    this.onPageHide = event => { if (!event.persisted) this.destroy(); };
    addEventListener('pagehide', this.onPageHide);
    addEventListener('popstate', this.restore);
    this.restore();
    this.form.hidden = false;
    this.viewSwitch.hidden = false;
  }
  onBeforeDestroy() {
    this.brands?.destroy();
    this.el.removeAttribute('data-ecosystem-mounted');
    removeEventListener('pagehide', this.onPageHide);
    removeEventListener('popstate', this.restore);
  }
  onSubmitSearch(event) { event.preventDefault(); }
  onSearch({ delegateTarget }) {
    this.getState().query = delegateTarget.value;
    this.update('replaceState');
  }
  onResetSearch(event) {
    event.preventDefault();
    Object.assign(this.getState(), { category: 'all', query: '' });
    this.query.value = '';
    this.update('pushState');
    this.query.focus();
  }
  onCategory(event) {
    if (event.button || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    this.getState().category = event.delegateTarget.dataset.ecosystemCategory;
    this.update('pushState');
    this.revealResults();
  }
  // Only deliberate category navigation reveals the filtered results. Search,
  // layout changes and history restoration never force the document to scroll.
  revealResults() {
    const heading = this.resultsHeading;
    const rect = heading.getBoundingClientRect();
    const first = this.results.querySelector('[data-ecosystem-card]:not([hidden])');
    const firstRect = first?.getBoundingClientRect();
    const margin = 16, bottom = window.innerHeight - margin;
    const headingVisible = rect.top >= margin && rect.bottom <= bottom;
    const firstVisible = !firstRect || (firstRect.top >= margin &&
      firstRect.top + Math.min(firstRect.height, 48) <= bottom);
    if (headingVisible && firstVisible) return;
    heading.scrollIntoView({
      block: 'start',
      inline: 'nearest',
      behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth',
    });
  }
  onLayout({ delegateTarget }) {
    this.getState().view = delegateTarget.dataset.ecosystemView;
    this.update('pushState');
  }
  apply() {
    const { category, query, view } = this.getState();
    this.results.dataset.view = view;
    for (const button of this.viewButtons) button.setAttribute('aria-pressed', String(button.dataset.ecosystemView === view));
    const tokens = query.toLowerCase().trim().split(/\s+/).filter(Boolean);
    // Rehome the same card nodes only when the category changes, never on input.
    if (category !== this.appliedCategory) {
      const destinations = new Map(this.groups.map(group => [group.id, []]));
      for (const item of this.cards) {
        const destination = category !== 'all' && item.memberships.includes(category) ? category : item.primary;
        destinations.get(destination).push(item.card);
      }
      for (const { id, grid } of this.groups) {
        // Remove nothing: each card belongs to exactly one destination. Keep
        // already correctly positioned nodes in place and move the rest.
        let cursor = grid.firstElementChild;
        for (const card of destinations.get(id)) {
          if (card === cursor) cursor = cursor.nextElementSibling;
          else grid.insertBefore(card, cursor);
        }
      }
      this.appliedCategory = category;
    }
    let visible = 0;
    const counts = new Map(this.groups.map(group => [group.id, 0]));
    for (const item of this.cards) {
      const { card, primary, memberships, text } = item;
      const match = (category === 'all' || memberships.includes(category)) && tokens.every(token => text.includes(token));
      card.hidden = !match;
      if (match) {
        const groupId = category === 'all' ? primary : category;
        counts.set(groupId, counts.get(groupId) + 1);
        visible++;
      }
    }
    for (const { id, group, groupCount } of this.groups) {
      group.hidden = counts.get(id) === 0;
      groupCount.textContent = counts.get(id);
    }
    for (const link of this.links) {
      const id = link.dataset.ecosystemCategory;
      if (id === category) link.setAttribute('aria-current', 'true');
      else link.removeAttribute('aria-current');
      // Open in another tab retains search, category, and layout.
      const url = new URL(location.href);
      if (id === 'all') url.searchParams.delete('category');
      else url.searchParams.set('category', id);
      if (query.trim()) url.searchParams.set('q', query.trim());
      else url.searchParams.delete('q');
      url.hash = id === 'all' ? 'catalog' : `category-${id}`;
      link.href = url;
    }
    this.count.textContent = `${visible} ${visible === 1 ? 'entry' : 'entries'}`;
    this.empty.hidden = visible !== 0;
    if (this.featured) this.featured.hidden = category !== 'all' || tokens.length !== 0;
  }
  update(method) {
    const { category, query, view } = this.getState();
    const url = new URL(location.href);
    if (category === 'all') url.searchParams.delete('category');
    else url.searchParams.set('category', category);
    if (query.trim()) url.searchParams.set('q', query.trim());
    else url.searchParams.delete('q');
    if (view === 'list') url.searchParams.set('view', 'list');
    else url.searchParams.delete('view');
    url.hash = '';
    if (url.href !== location.href) history[method](null, '', url);
    this.apply();
  }
  restore() {
    const { searchParams } = new URL(location.href);
    const selected = searchParams.get('category');
    const state = this.getState();
    state.category = this.allowed.has(selected) ? selected : 'all';
    state.query = searchParams.get('q') || '';
    state.view = searchParams.get('view') === 'list' ? 'list' : 'cards';
    this.query.value = state.query;
    this.apply();
  }
}

const catalog = document.querySelector('[data-ecosystem]');
if (catalog && !catalog.hasAttribute('data-ecosystem-mounted')) {
  new EcosystemDirectory({ el: catalog });
  catalog.setAttribute('data-ecosystem-mounted', '');
}
