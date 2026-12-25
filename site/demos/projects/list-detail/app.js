import { View } from 'marionette';
import { html } from '@mnjs/html';
import { TodoCollection, TodoList, TodoFooter } from './todo-views.js';
import { PlanningNotes } from './planning-notes.js';

const filters = {
  active: ({ model }) => !model.get('completed'),
  completed: ({ model }) => model.get('completed'),
};

function filterFromHash() {
  switch (location.hash) {
    case '#/active': return 'active';
    case '#/completed': return 'completed';
    default: return 'all';
  }
}

// Start here: Todos is the root View, which composes three named Regions.
// todo-views.js owns Models and rows; planning-notes.js owns the draft.
const Todos = View.extend({
  initialize() {
    this.collection = new TodoCollection([{ title: 'Finish one small thing' }]);
  },
  template: () => html`
    <section class="todoapp" aria-label="Todo list">
      <h2 class="todos-heading">todos</h2>
      <label class="sr-only" for="new-todo">What needs to be done?</label>
      <input id="new-todo" placeholder="What needs to be done?" autocomplete="off">
      <section class="todo-main">
        <input id="toggle-all" type="checkbox" aria-label="Mark all as complete">
        <label for="toggle-all" class="toggle-all-label" title="Mark all as complete">❯</label>
        <div class="list"></div>
      </section>
      <div class="footer-slot"></div>
    </section>
    <p class="todo-instructions">Double-click to edit a todo · Enter saves · Escape cancels</p>
    <p class="todo-instructions">Made with Marionette. Stored in memory for this run.</p>
    <details class="notes-experiment"><summary>Side experiment: keep a draft while the list changes</summary>
    <p class="fine">Two Regions, two independent Views. Use the button to change the list, or press Enter in the notes input to also check that focus stays there.</p>
    <div class="detail"></div>
    <button id="change-list">Add / remove a test task</button></details>
  `,
  regions: {
    list: '.list',
    notes: '.detail',
    footer: '.footer-slot',
  },
  ui: {
    input: '#new-todo',
    toggleAll: '#toggle-all',
    main: '.todo-main',
    change: '#change-list',
  },
  events: {
    'keydown @ui.input': 'onKeydownNewTodo',
    'change @ui.toggleAll': 'onChangeToggleAll',
  },
  triggers: {
    'click @ui.change': 'click:neighbor',
  },
  childViewEvents: {
    'focus:leaving': 'focusInput',
    'press:enter': 'onPressEnterInNotes',
    'select:filter': 'onSelectFilter',
    'click:clearCompleted': 'onClickClearCompleted',
  },
  collectionEvents: {
    update: 'refreshSummary',
    reset: 'refreshSummary',
    'change:completed': 'onTodoCompletionChanged',
  },
  onClickNeighbor() {
    this.changeNeighbor();
  },
  onPressEnterInNotes() {
    this.changeNeighbor('notes');
  },
  onRender() {
    this.filter = filterFromHash();
    this.list = new TodoList({
      collection: this.collection,
      viewFilter: filters[this.filter],
    });
    this.notes = new PlanningNotes();
    this.showChildView('list', this.list);
    this.showChildView('notes', this.notes);
    this.showChildView('footer', new TodoFooter());
    this.refreshSummary();
  },
  focusInput() {
    this.getUI('input')[0].focus();
  },
  onAttach() {
    this.focusInput();
    this.routeListener = this.onChangeRoute.bind(this);
    window.addEventListener('hashchange', this.routeListener);
    this.onChangeRoute();
  },
  onChangeRoute() {
    const filter = filterFromHash();
    if (this.filter === filter) return;
    this.filter = filter;
    this.list.setFilter(filters[filter]);
    this.refreshSummary();
    this.triggerMethod('change:filter', filter);
  },
  onBeforeDetach() {
    window.removeEventListener('hashchange', this.routeListener);
  },
  onBeforeDestroy() {
    window.removeEventListener('hashchange', this.routeListener);
    this.collection.destroy();
  },
  onKeydownNewTodo(event) {
    if (event.key !== 'Enter') {
      return;
    }
    event.preventDefault();
    const input = event.delegateTarget;
    if (!input.value.trim()) {
      return;
    }
    this.addTodo(input.value.trim());
    input.value = '';
  },
  addTodo(title) {
    return this.collection.add({
      title,
    });
  },
  onSelectFilter(filter) {
    location.hash = filter === 'all' ? '#/' : '#/' + filter;
    this.onChangeRoute();
  },
  onChangeToggleAll() {
    const completed = this.collection.remaining() > 0;
    // Each row still observes its Model. Refresh the shared summary and filter once.
    this.togglingAll = true;
    try {
      this.collection.forEach(todo => todo.set('completed', completed));
    } finally {
      this.togglingAll = false;
    }
    this.refreshAfterCompletion();
  },
  onTodoCompletionChanged() {
    if (!this.togglingAll) this.refreshAfterCompletion();
  },
  refreshAfterCompletion() {
    this.refreshSummary();
    // The CollectionView handles membership changes itself. A Model change can
    // affect the current filter without changing the Collection's membership.
    if (this.filter !== 'all') this.list.filter();
  },
  onClickClearCompleted() {
    this.collection.remove(this.collection.completed());
    this.focusInput();
  },
  refreshSummary() {
    const count = this.collection.length;
    const remaining = this.collection.remaining();
    this.getUI('toggleAll')[0].checked = count > 0 && remaining === 0;
    this.getUI('toggleAll')[0].disabled = !count;
    this.getUI('main')[0].hidden = !count;
    this.getChildView('footer').getState().set({
      count,
      remaining,
      filter: this.filter,
    });
  },
  changeNeighbor(source) {
    if (this.neighbor && this.collection.get(this.neighbor)) {
      this.collection.remove(this.neighbor);
      this.neighbor = null;
    } else {
      this.neighbor = this.addTodo('Take a highly strategic biscuit break');
    }
    this.triggerMethod('change:neighbor', source);
  },
});

export { Todos };
