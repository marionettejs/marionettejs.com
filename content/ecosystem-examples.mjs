import { escapeHtml as escape } from '../scripts/html.mjs';
import { runnableEvidence } from './ecosystem-runnable-evidence.mjs';

// Local prebuilt runnable examples and exact checked-in source downloads.
// No package installs, external editor or network request is triggered by rendering a guide.
const staticExample = (id, title, description, versions, build = 'Vite 8.3.2 build') => ({
  title, description, versions, build, run: `/ecosystem/${id}/run/`,
  sources: Object.fromEntries(['package.json', 'index.html', 'index.js', 'style.css'].map(name => [name, `/ecosystem/${id}/run/source/${name}.txt`])),
});
const examples = {
  zag: {
    title: 'Marionette + Zag combobox',
    description: 'A keyboard-accessible combobox with a View-owned Zag machine.',
    helper: 'zag-port.js',
    run: '/ecosystem/zag/run/',
  },
  virtual: {
    title: 'Marionette + TanStack Virtual',
    description: 'A measured, keyed list with a View-owned virtualizer.',
    helper: 'virtual-controller.js',
    run: '/ecosystem/tanstack-virtual/run/',
  },
  marionette: staticExample('marionette', "One more book on the shelf", 'Delegated clicks and Region-owned View replacement and retirement.', 'Marionette 5.3.0, @mnjs/html 2.0.0'),
  'mnjs-html': staticExample('mnjs-html', "Shuffle the impossible checklist", 'Keyed element identity and checkbox state through reorder and removal.', 'Marionette 5.3.0, @mnjs/html 2.0.0'),
  'mnjs-data': staticExample('mnjs-data', "Books that update themselves", 'CollectionView updates, insertions, removal and re-entry with an application-owned collection.', 'Marionette 5.3.0, @mnjs/html 2.0.0, @mnjs/data 5.3.0'),
  'mnjs-radio': staticExample('mnjs-radio', "Change the channel, not the wiring", 'A View-owned subscription and request, released when the panel is removed.', 'Marionette 5.3.0, @mnjs/html 2.0.0, @mnjs/radio 5.3.0'),
  'mnjs-utils': staticExample('mnjs-utils', "Unplug the editorial desk", 'Binding, unbinding and rebinding to an event source.', '@mnjs/utils 5.3.0'),
  'floating-ui': staticExample('floating-ui', "Follow the travelling shipping hint", 'A scroll-tracked shipping-details panel that hides when its anchor is fully clipped and returns on scroll, with keyboard dismissal and View-owned position tracking.', 'Marionette 5.3.0, @mnjs/html 2.0.0, Floating UI DOM 1.8.1', 'Vite 8.3.2 build'),
  'three-js': staticExample('three-js', 'Marionette + Three.js', 'A rotating cube in a View-owned WebGL renderer. Requires WebGL support; this tests an older Three.js version and its disposal lifecycle.', 'Marionette 5.3.0, @mnjs/html 2.0.0, Three.js 0.171.0', ''),
  'mnjs-router': staticExample('mnjs-router', "Shop without leaving the page", 'Named Shop and Cart routes with owner retirement, stopping and restarting. Uses the memory driver inside the example, not browser history.', 'Marionette 5.3.0, @mnjs/router 0.3.2', ''),
  dompurify: {
    title: "Give a note a tidy makeover",
    description: 'Choose harmless formatting samples, preview approved formatting and remove/recreate the View. This is not a security certification or exploit test.',
    versions: 'Marionette 5.3.0, @mnjs/html 2.0.0, @mnjs/data 5.3.0, DOMPurify 3.4.16',
    build: 'Vite 8.3.2 build', run: '/ecosystem/dompurify/run/',
    sources: Object.fromEntries(['package.json', 'index.html', 'index.js', 'style.css'].map(name => [name, `/ecosystem/recipes/examples/dompurify/${name}.txt`])),
  },
  fflate: {
    title: "Pack a tiny project ZIP",
    description: 'Create and preview a ZIP from two synthetic text files. We verified the actual ZIP download on the full-size example; embedded generation, preview and cleanup were verified separately. If the iframe download does not start, open the full-size example.',
    versions: 'Marionette 5.3.0, @mnjs/html 2.0.0, fflate 0.8.4',
    build: 'Vite 8.3.2 build', run: '/ecosystem/fflate/run/',
    sources: Object.fromEntries(['package.json', 'index.html', 'index.js', 'style.css'].map(name => [name, `/ecosystem/recipes/examples/fflate/${name}.txt`])),
  },
  rxjs: {
    title: "Find a book, pause for thought",
    description: 'A View-owned debounced book search with detach, mount and destroy controls.',
    versions: 'Marionette 5.3.0, @mnjs/html 2.0.0, RxJS 7.8.2',
    build: 'Vite 8.3.2 build',
    run: '/ecosystem/rxjs/run/',
    sources: Object.fromEntries(['package.json', 'index.html', 'index.js', 'style.css'].map(name => [name, `/ecosystem/recipes/examples/rxjs/${name}.txt`])),
  },
  "xstate": {
    "title": "Post a postcard to the moon",
    "description": "Send a simulated postcard with an actual XState invoked actor. Try cancellation, failure and explicit retry; keyboard focus follows the available action, retirement stops pending work and a fresh owner starts ready.",
    "versions": "Marionette 5.3.0, @mnjs/html 2.0.0, XState 5.33.5",
    "build": "Vite 8.3.2 build",
    "run": "/ecosystem/xstate/run/",
    "sources": {
      "package.json": "/ecosystem/xstate/run/source/package.json.txt",
      "index.html": "/ecosystem/xstate/run/source/index.html.txt",
      "index.js": "/ecosystem/xstate/run/source/index.js.txt",
      "style.css": "/ecosystem/xstate/run/source/style.css.txt"
    }
  },
  "zustand-vanilla": {
    "title": "A board with two moods",
    "description": "Toggle a compact display preference from the View or its external store. A retired View does not observe later changes; a new View reads the current value.",
    "versions": "Marionette 5.3.0, @mnjs/html 2.0.0, Zustand 5.1.1",
    "build": "Vite 8.3.2 build",
    "run": "/ecosystem/zustand-vanilla/run/",
    "sources": {
      "package.json": "/ecosystem/zustand-vanilla/run/source/package.json.txt",
      "index.html": "/ecosystem/zustand-vanilla/run/source/index.html.txt",
      "index.js": "/ecosystem/zustand-vanilla/run/source/index.js.txt",
      "style.css": "/ecosystem/zustand-vanilla/run/source/style.css.txt"
    }
  },
  "fuse-js": {
    "title": "A shelf worth searching",
    "description": "Find books in a small, local list using title and author; remove and remount the View to reset its search.",
    "versions": "Marionette 5.3.0, @mnjs/html 2.0.0, Fuse.js 7.5.0",
    "build": "Vite 8.3.2 build",
    "run": "/ecosystem/fuse-js/run/",
    "sources": {
      "package.json": "/ecosystem/fuse-js/run/source/package.json.txt",
      "index.html": "/ecosystem/fuse-js/run/source/index.html.txt",
      "index.js": "/ecosystem/fuse-js/run/source/index.js.txt",
      "style.css": "/ecosystem/fuse-js/run/source/style.css.txt"
    }
  },
  "dexie": {
    "title": "A shelf that stays in sync",
    "description": "Add and clear books with actual IndexedDB liveQuery and retain them across a reload. Uses a storage-enabled browser origin; if storage is unavailable in an embed, open the full-size example.",
    "versions": "Marionette 5.3.0, @mnjs/html 2.0.0, Dexie 4.4.7",
    "build": "Vite 8.3.2 build",
    "run": "/ecosystem/dexie/run/",
    "sources": {
      "package.json": "/ecosystem/dexie/run/source/package.json.txt",
      "index.html": "/ecosystem/dexie/run/source/index.html.txt",
      "index.js": "/ecosystem/dexie/run/source/index.js.txt",
      "style.css": "/ecosystem/dexie/run/source/style.css.txt"
    }
  },
  "idb": {
    "title": "A note for the next trip",
    "description": "Save a short draft with actual IndexedDB, then remount or reload to recover it. Uses a storage-enabled browser origin; if storage is unavailable in an embed, open the full-size example.",
    "versions": "Marionette 5.3.0, @mnjs/html 2.0.0, idb 8.0.4",
    "build": "Vite 8.3.2 build",
    "run": "/ecosystem/idb/run/",
    "sources": {
      "package.json": "/ecosystem/idb/run/source/package.json.txt",
      "index.html": "/ecosystem/idb/run/source/index.html.txt",
      "index.js": "/ecosystem/idb/run/source/index.js.txt",
      "style.css": "/ecosystem/idb/run/source/style.css.txt"
    }
  },
  "tanstack-query-core": {
    "title": "Refresh the workshop orders",
    "description": "Refresh a simulated local order list. Observe loading, cache retention, cancellation of consumed work on retirement, and fresh re-entry. No real server or remote requests.",
    "versions": "Marionette 5.3.0, @mnjs/html 2.0.0, TanStack Query Core 5.109.0",
    "build": "Vite 8.3.2 build",
    "run": "/ecosystem/tanstack-query-core/run/",
    "sources": {
      "package.json": "/ecosystem/tanstack-query-core/run/source/package.json.txt",
      "index.html": "/ecosystem/tanstack-query-core/run/source/index.html.txt",
      "index.js": "/ecosystem/tanstack-query-core/run/source/index.js.txt",
      "style.css": "/ecosystem/tanstack-query-core/run/source/style.css.txt"
    }
  },
  "chart-js": {
    "title": "Give February a boost",
    "description": "Update February orders in a real canvas chart; destroy and remount the View-owned chart. The values are synthetic.",
    "versions": "Marionette 5.3.0, @mnjs/data 5.3.0, @mnjs/html 2.0.0, Chart.js 4.6.4",
    "build": "Vite 8.3.2 build",
    "run": "/ecosystem/chart-js/run/",
    "sources": {
      "package.json": "/ecosystem/chart-js/run/source/package.json.txt",
      "index.html": "/ecosystem/chart-js/run/source/index.html.txt",
      "index.js": "/ecosystem/chart-js/run/source/index.js.txt",
      "style.css": "/ecosystem/chart-js/run/source/style.css.txt"
    }
  },
  "apache-echarts": {
    "title": "Give February a boost",
    "description": "Update February orders in a real canvas chart and release the chart instance on teardown before remounting. The values are synthetic.",
    "versions": "Marionette 5.3.0, @mnjs/data 5.3.0, @mnjs/html 2.0.0, ECharts 6.1.0",
    "build": "Vite 8.3.2 build",
    "run": "/ecosystem/apache-echarts/run/",
    "sources": {
      "package.json": "/ecosystem/apache-echarts/run/source/package.json.txt",
      "index.html": "/ecosystem/apache-echarts/run/source/index.html.txt",
      "index.js": "/ecosystem/apache-echarts/run/source/index.js.txt",
      "style.css": "/ecosystem/apache-echarts/run/source/style.css.txt"
    }
  },
  "d3": {
    "title": "Give February a boost",
    "description": "Increase synthetic January/February orders from 12,8 to 12,24 and observe proportional HTML bars computed with D3 scales; retire/remount the View-owned chart.",
    "versions": "Marionette 5.3.0, @mnjs/data 5.3.0, @mnjs/html 2.0.0, D3 7.9.2",
    "build": "Vite 8.3.2 build",
    "run": "/ecosystem/d3/run/",
    "sources": {
      "package.json": "/ecosystem/d3/run/source/package.json.txt",
      "index.html": "/ecosystem/d3/run/source/index.html.txt",
      "index.js": "/ecosystem/d3/run/source/index.js.txt",
      "style.css": "/ecosystem/d3/run/source/style.css.txt"
    }
  },
  "tanstack-table": {
    "title": "Put the stockroom in order",
    "description": "Sort a small inventory by stock. The View owns the table reference and responds to keyboard sorting with visible sort state and retained focus.",
    "versions": "Marionette 5.3.0, @mnjs/data 5.3.0, @mnjs/html 2.0.0, TanStack Table Core 9.3.8",
    "build": "Vite 8.3.2 build",
    "run": "/ecosystem/tanstack-table/run/",
    "sources": {
      "package.json": "/ecosystem/tanstack-table/run/source/package.json.txt",
      "index.html": "/ecosystem/tanstack-table/run/source/index.html.txt",
      "index.js": "/ecosystem/tanstack-table/run/source/index.js.txt",
      "style.css": "/ecosystem/tanstack-table/run/source/style.css.txt"
    }
  },
  "tabulator": {
    "title": "Put the stockroom in order",
    "description": "Sort a small inventory in a real table; retire the owned table and start a fresh one on remount.",
    "versions": "Marionette 5.3.0, @mnjs/data 5.3.0, @mnjs/html 2.0.0, Tabulator 6.7.1",
    "build": "Vite 8.3.2 build",
    "run": "/ecosystem/tabulator/run/",
    "sources": {
      "package.json": "/ecosystem/tabulator/run/source/package.json.txt",
      "index.html": "/ecosystem/tabulator/run/source/index.html.txt",
      "index.js": "/ecosystem/tabulator/run/source/index.js.txt",
      "style.css": "/ecosystem/tabulator/run/source/style.css.txt"
    }
  },
  "quill": {
    "title": "Write a note that survives a break",
    "description": "Type and format a local note with Quill’s real toolbar. A new editor restores the formatted in-memory Delta; the retired editor is disabled, detached and releases its owned callback. No reload persistence.",
    "versions": "Marionette 5.3.0, @mnjs/data 5.3.0, @mnjs/html 2.0.0, Quill 2.0.3",
    "build": "Vite 8.3.2 build",
    "run": "/ecosystem/quill/run/",
    "sources": {
      "package.json": "/ecosystem/quill/run/source/package.json.txt",
      "index.html": "/ecosystem/quill/run/source/index.html.txt",
      "index.js": "/ecosystem/quill/run/source/index.js.txt",
      "style.css": "/ecosystem/quill/run/source/style.css.txt"
    }
  },
  "bootstrap": {
    "title": "Two books, two pickup desks",
    "description": "Real Bootstrap cards, responsive grid, tabs and tooltip. Each Region-owned BookCard creates its own component instances, with native keyboard navigation and disposal.",
    "versions": "Marionette 5.3.0, @mnjs/html 2.0.0, Bootstrap 5.3.9, Popper 2.11.8",
    "build": "Vite 8.3.2 build",
    "run": "/ecosystem/bootstrap/run/",
    "sources": {
      "package.json": "/ecosystem/bootstrap/run/source/package.json.txt",
      "index.html": "/ecosystem/bootstrap/run/source/index.html.txt",
      "index.js": "/ecosystem/bootstrap/run/source/index.js.txt",
      "style.css": "/ecosystem/bootstrap/run/source/style.css.txt"
    }
  },
  "morphdom": {
    "title": "Peek into the message archive",
    "description": "Switch between inbox and archive; the same focused toggle survives rerender, and Region removal destroys its owning View.",
    "versions": "Marionette 5.3.0, @mnjs/adapters 5.3.0, Morphdom 2.7.8",
    "build": "Vite 8.3.2 build",
    "run": "/ecosystem/morphdom/run/",
    "sources": {
      "package.json": "/ecosystem/morphdom/run/source/package.json.txt",
      "index.html": "/ecosystem/morphdom/run/source/index.html.txt",
      "index.js": "/ecosystem/morphdom/run/source/index.js.txt",
      "style.css": "/ecosystem/morphdom/run/source/style.css.txt"
    }
  },
  "lit-html": {
    "title": "Count the plot twists",
    "description": "A delegated View event updates the counter without replacing its focused button. Destroy/remount starts a fresh counter.",
    "versions": "Marionette 5.3.0, @mnjs/adapters 5.3.0, lit-html 3.3.3",
    "build": "Vite 8.3.2 build",
    "run": "/ecosystem/lit-html/run/",
    "sources": {
      "package.json": "/ecosystem/lit-html/run/source/package.json.txt",
      "index.html": "/ecosystem/lit-html/run/source/index.html.txt",
      "index.js": "/ecosystem/lit-html/run/source/index.js.txt",
      "style.css": "/ecosystem/lit-html/run/source/style.css.txt"
    }
  },
  "web-awesome": {
    "title": "Put the book club on the clock",
    "description": "A Web Awesome card, button radio group and switch combine reading-session selection and reminders. Native keyboard/pointer, independent preferences and owner teardown/reset verified.",
    "versions": "Marionette 5.3.0, @mnjs/html 2.0.0, Web Awesome 3.16.0",
    "build": "Vite 8.3.2 build",
    "run": "/ecosystem/web-awesome/run/",
    "sources": {
      "package.json": "/ecosystem/web-awesome/run/source/package.json.txt",
      "index.html": "/ecosystem/web-awesome/run/source/index.html.txt",
      "index.js": "/ecosystem/web-awesome/run/source/index.js.txt",
      "style.css": "/ecosystem/web-awesome/run/source/style.css.txt"
    }
  },
  "lit": {
    "title": "Fill the overstuffed book basket",
    "description": "A Lit custom element emits a composed event and receives a reactive quantity from a Marionette-owned model. Destroy/remount disconnects the element and resets the basket.",
    "versions": "Marionette 5.3.0, @mnjs/html 2.0.0, @mnjs/data 5.3.0, Lit 3.3.3",
    "build": "Vite 8.3.2 build",
    "run": "/ecosystem/lit/run/",
    "sources": {
      "package.json": "/ecosystem/lit/run/source/package.json.txt",
      "index.html": "/ecosystem/lit/run/source/index.html.txt",
      "index.js": "/ecosystem/lit/run/source/index.js.txt",
      "style.css": "/ecosystem/lit/run/source/style.css.txt"
    }
  },
  "lucide": {
    "title": "Take a reading break",
    "description": "Two locally bundled SVG icons switch with the View state, with visible labels and a scoped decorative icon slot. Destroy/remount removes and recreates the icons.",
    "versions": "Marionette 5.3.0, @mnjs/html 2.0.0, Lucide 1.98.0",
    "build": "Vite 8.3.2 build",
    "run": "/ecosystem/lucide/run/",
    "sources": {
      "package.json": "/ecosystem/lucide/run/source/package.json.txt",
      "index.html": "/ecosystem/lucide/run/source/index.html.txt",
      "index.js": "/ecosystem/lucide/run/source/index.js.txt",
      "style.css": "/ecosystem/lucide/run/source/style.css.txt"
    }
  },
  "tom-select": {
    "title": "Marionette + Tom Select",
    "description": "Search a short reading list. Change the model from outside the control, destroy the View, then mount it again. Local synthetic form demonstration; no server, external service or broader compatibility/accessibility claim.",
    "run": "/ecosystem/tom-select/run/",
    "versions": "marionette 5.3.0, @mnjs/html 2.0.0, @mnjs/data 5.3.0, tom-select 2.7.0",
    "build": "Vite 8.3.2 build",
    "sources": {
      "package.json": "/ecosystem/recipes/examples/tom-select/package.json.txt",
      "index.html": "/ecosystem/recipes/examples/tom-select/index.html.txt",
      "index.js": "/ecosystem/recipes/examples/tom-select/index.js.txt",
      "style.css": "/ecosystem/recipes/examples/tom-select/style.css.txt"
    }
  },
  "zod": {
    "title": "Pack an imaginary stationery order",
    "description": "Validate a local order with a title and positive whole-number quantity. No data is sent anywhere. Local synthetic form demonstration; no server, external service or broader compatibility/accessibility claim.",
    "run": "/ecosystem/zod/run/",
    "versions": "marionette 5.3.0, @mnjs/html 2.0.0, zod 4.6.7",
    "build": "Vite 8.3.2 build",
    "sources": {
      "package.json": "/ecosystem/recipes/examples/zod/package.json.txt",
      "index.html": "/ecosystem/recipes/examples/zod/index.html.txt",
      "index.js": "/ecosystem/recipes/examples/zod/index.js.txt",
      "style.css": "/ecosystem/recipes/examples/zod/style.css.txt"
    }
  },
  "libphonenumber-js": {
    "title": "Format a fictional phone number",
    "description": "Format a fictional international phone number. This checks numbering-plan validity, not reachability, identity or ownership. Local synthetic form demonstration; no server, external service or broader compatibility/accessibility claim.",
    "run": "/ecosystem/libphonenumber-js/run/",
    "versions": "marionette 5.3.0, @mnjs/html 2.0.0, libphonenumber-js 1.13.19",
    "build": "Vite 8.3.2 build",
    "sources": {
      "package.json": "/ecosystem/recipes/examples/libphonenumber-js/package.json.txt",
      "index.html": "/ecosystem/recipes/examples/libphonenumber-js/index.html.txt",
      "index.js": "/ecosystem/recipes/examples/libphonenumber-js/index.js.txt",
      "style.css": "/ecosystem/recipes/examples/libphonenumber-js/style.css.txt"
    }
  },
  "choices-js": {
    "title": "Pick the clubhouse paint",
    "description": "Search and select a color. Destroy or remount the owning View to reset the widget. Local synthetic selection; no broader compatibility/accessibility claim.",
    "run": "/ecosystem/choices-js/run/",
    "versions": "marionette 5.3.0, @mnjs/html 2.0.0, choices.js 11.2.4",
    "build": "Vite 8.3.2 build",
    "sources": {
      "package.json": "/ecosystem/recipes/examples/choices-js/package.json.txt",
      "index.html": "/ecosystem/recipes/examples/choices-js/index.html.txt",
      "index.js": "/ecosystem/recipes/examples/choices-js/index.js.txt",
      "style.css": "/ecosystem/recipes/examples/choices-js/style.css.txt"
    }
  },
  "cally": {
    "title": "Pick the next project day",
    "description": "Choose a project date in January 2027. The calendar is a native custom element; the selected date is application model state. Local synthetic selection; no broader compatibility/accessibility claim.",
    "run": "/ecosystem/cally/run/",
    "versions": "marionette 5.3.0, @mnjs/html 2.0.0, @mnjs/data 5.3.0, cally 0.10.1",
    "build": "Vite 8.3.2 build",
    "sources": {
      "package.json": "/ecosystem/recipes/examples/cally/package.json.txt",
      "index.html": "/ecosystem/recipes/examples/cally/index.html.txt",
      "index.js": "/ecosystem/recipes/examples/cally/index.js.txt",
      "style.css": "/ecosystem/recipes/examples/cally/style.css.txt"
    }
  },
  "filepond": {
    "title": "Collect a few test files",
    "description": "Select up to three small local synthetic files. Nothing is uploaded; the View owns the picker. Synthetic local file selection and removal only, no external upload; FilePond 5 custom element direct event subscription/disconnection.",
    "run": "/ecosystem/filepond/run/",
    "versions": "marionette 5.3.0, @mnjs/html 2.0.0, filepond 5.0.8",
    "build": "Vite 8.3.2 build",
    "sources": {
      "package.json": "/ecosystem/recipes/examples/filepond/package.json.txt",
      "index.html": "/ecosystem/recipes/examples/filepond/index.html.txt",
      "index.js": "/ecosystem/recipes/examples/filepond/index.js.txt",
      "style.css": "/ecosystem/recipes/examples/filepond/style.css.txt"
    }
  },
  "focus-trap": {
    "title": "Marionette + focus-trap",
    "description": "Open a keyboard editing task, cycle focus, dismiss with Escape, and destroy or remount the owner. Focus returns to the appropriate control.",
    "versions": "Marionette 5.3.0, @mnjs/html 2.0.0, focus-trap 8.2.6",
    "build": "esbuild 0.28.2 build",
    "run": "/ecosystem/focus-trap/run/",
    "sources": {
      "package.json": "/ecosystem/focus-trap/run/source/package.json.txt",
      "index.html": "/ecosystem/focus-trap/run/source/index.html.txt",
      "index.js": "/ecosystem/focus-trap/run/source/index.js.txt",
      "style.css": "/ecosystem/focus-trap/run/source/style.css.txt"
    }
  },
  "a11y-dialog": {
    "title": "Marionette + a11y-dialog",
    "description": "Open a keyboard shortcuts dialog, dismiss via Escape or backdrop, and destroy the owner with focus restored. A new View can open a fresh dialog.",
    "versions": "Marionette 5.3.0, @mnjs/html 2.0.0, a11y-dialog 8.1.5",
    "build": "esbuild 0.28.2 build",
    "run": "/ecosystem/a11y-dialog/run/",
    "sources": {
      "package.json": "/ecosystem/a11y-dialog/run/source/package.json.txt",
      "index.html": "/ecosystem/a11y-dialog/run/source/index.html.txt",
      "index.js": "/ecosystem/a11y-dialog/run/source/index.js.txt",
      "style.css": "/ecosystem/a11y-dialog/run/source/style.css.txt"
    }
  },
  "sortablejs": {
    "title": "A shelf in your order",
    "description": "Reorder a small book list with a real pointer drag or keyboard-friendly Move up button. Retire the sortable instance and remount a fresh list.",
    "versions": "Marionette 5.3.0, @mnjs/html 2.0.0, SortableJS 1.15.7",
    "build": "esbuild 0.28.2 build",
    "run": "/ecosystem/sortablejs/run/",
    "sources": {
      "package.json": "/ecosystem/sortablejs/run/source/package.json.txt",
      "index.html": "/ecosystem/sortablejs/run/source/index.html.txt",
      "index.js": "/ecosystem/sortablejs/run/source/index.js.txt",
      "style.css": "/ecosystem/sortablejs/run/source/style.css.txt"
    }
  },
  "bulma": {
    "title": "At the pickup desk",
    "description": "Bulma columns, cards and tags display two orders. A child View triggers dismissal; its parent Region owns removal, restoration and focus.",
    "versions": "Marionette 5.3.0, @mnjs/html 2.0.0, Bulma 1.0.4",
    "build": "Vite 8.3.2 build",
    "run": "/ecosystem/bulma/run/",
    "sources": {
      "package.json": "/ecosystem/bulma/run/source/package.json.txt",
      "index.html": "/ecosystem/bulma/run/source/index.html.txt",
      "index.js": "/ecosystem/bulma/run/source/index.js.txt",
      "style.css": "/ecosystem/bulma/run/source/style.css.txt"
    }
  },
  "radix-colors": {
    "title": "Give your notes a new mood",
    "description": "Toggle a card between scoped light/dark palettes and verify actual computed colors. The View owns state; Radix provides CSS scales.",
    "versions": "Marionette 5.3.0, @mnjs/html 2.0.0, Radix Colors 3.0.0",
    "build": "Vite 8.3.2 build",
    "run": "/ecosystem/radix-colors/run/",
    "sources": {
      "package.json": "/ecosystem/radix-colors/run/source/package.json.txt",
      "index.html": "/ecosystem/radix-colors/run/source/index.html.txt",
      "index.js": "/ecosystem/radix-colors/run/source/index.js.txt",
      "style.css": "/ecosystem/radix-colors/run/source/style.css.txt"
    }
  },
  "open-props": {
    "title": "Make a little more room",
    "description": "Switch a card between compact and spacious layouts using actual Open Props padding tokens. The View owns state; Open Props supplies CSS variables.",
    "versions": "Marionette 5.3.0, @mnjs/html 2.0.0, Open Props 1.7.23",
    "build": "Vite 8.3.2 build",
    "run": "/ecosystem/open-props/run/",
    "sources": {
      "package.json": "/ecosystem/open-props/run/source/package.json.txt",
      "index.html": "/ecosystem/open-props/run/source/index.html.txt",
      "index.js": "/ecosystem/open-props/run/source/index.js.txt",
      "style.css": "/ecosystem/open-props/run/source/style.css.txt"
    }
  },
  "tailwind-css": {
    "title": "Find your next book",
    "description": "Toggle a responsive reading-list filter with compiled utility classes. Actual 320px single-column and 900px two-column layout verified; the View owns all behavior.",
    "versions": "Marionette 5.3.0, @mnjs/html 2.0.0, Tailwind CSS 4.3.5, @tailwindcss/vite 4.3.5",
    "build": "Vite 8.3.2 build",
    "run": "/ecosystem/tailwind-css/run/",
    "sources": {
      "package.json": "/ecosystem/tailwind-css/run/source/package.json.txt",
      "index.html": "/ecosystem/tailwind-css/run/source/index.html.txt",
      "index.js": "/ecosystem/tailwind-css/run/source/index.js.txt",
      "style.css": "/ecosystem/tailwind-css/run/source/style.css.txt",
      "vite.config.js": "/ecosystem/tailwind-css/run/source/vite.config.js.txt"
    }
  },
  "daisyui": {
    "title": "Ready for the weekend",
    "description": "Check off the charger and switch the actual daisyUI card between compiled light/night themes; progress, badge and button styles follow View-local state.",
    "versions": "Marionette 5.3.0, @mnjs/html 2.0.0, daisyUI 5.8.3, Tailwind CSS 4.3.5, @tailwindcss/vite 4.3.5",
    "build": "Vite 8.3.2 build",
    "run": "/ecosystem/daisyui/run/",
    "sources": {
      "package.json": "/ecosystem/daisyui/run/source/package.json.txt",
      "index.html": "/ecosystem/daisyui/run/source/index.html.txt",
      "index.js": "/ecosystem/daisyui/run/source/index.js.txt",
      "style.css": "/ecosystem/daisyui/run/source/style.css.txt",
      "vite.config.js": "/ecosystem/daisyui/run/source/vite.config.js.txt"
    }
  },
  "swiper": {
    "title": "Tour the tiniest museum",
    "description": "Swiper navigates three tiny exhibits; actual previous/next, end boundaries, instance disposal and a fresh remount verified.",
    "versions": "Marionette 5.3.0, @mnjs/html 2.0.0, Swiper 14.6.0",
    "build": "Vite 8.3.2 build",
    "run": "/ecosystem/swiper/run/",
    "sources": {
      "package.json": "/ecosystem/swiper/run/source/package.json.txt",
      "index.html": "/ecosystem/swiper/run/source/index.html.txt",
      "index.js": "/ecosystem/swiper/run/source/index.js.txt",
      "style.css": "/ecosystem/swiper/run/source/style.css.txt"
    }
  },
  "embla-carousel": {
    "title": "Postcards from nowhere",
    "description": "Embla scrolls through imaginary postcards. Native previous/next controls, actual scroll/selection, View-owned callback cleanup and fresh remount verified.",
    "versions": "Marionette 5.3.0, @mnjs/html 2.0.0, Embla Carousel 8.6.0",
    "build": "Vite 8.3.2 build",
    "run": "/ecosystem/embla-carousel/run/",
    "sources": {
      "package.json": "/ecosystem/embla-carousel/run/source/package.json.txt",
      "index.html": "/ecosystem/embla-carousel/run/source/index.html.txt",
      "index.js": "/ecosystem/embla-carousel/run/source/index.js.txt",
      "style.css": "/ecosystem/embla-carousel/run/source/style.css.txt"
    }
  },
  "gridstack": {
    "title": "Mission control for the moon",
    "description": "Drag or resize a dashboard tile with GridStack. Select any tile for keyboard movement and width controls. The View retains logical layout on redraw and retires the grid.",
    "versions": "Marionette 5.3.0, @mnjs/html 2.0.0, GridStack 14.1.1",
    "build": "Vite 8.3.2 build",
    "run": "/ecosystem/gridstack/run/",
    "sources": {
      "package.json": "/ecosystem/gridstack/run/source/package.json.txt",
      "index.html": "/ecosystem/gridstack/run/source/index.html.txt",
      "index.js": "/ecosystem/gridstack/run/source/index.js.txt",
      "style.css": "/ecosystem/gridstack/run/source/style.css.txt"
    }
  },
  "leaflet": {
    "title": "Send a marker on a tiny trip",
    "description": "Explore a synthetic vector trail with two labeled landmarks, a moving marker, native zoom and Fit route. Actual map/layer disposal and retained location verified, no tiles or remote service.",
    "versions": "Marionette 5.3.0, @mnjs/data 5.3.0, @mnjs/html 2.0.0, Leaflet 1.9.4",
    "build": "Vite 8.3.2 build",
    "run": "/ecosystem/leaflet/run/",
    "sources": {
      "package.json": "/ecosystem/leaflet/run/source/package.json.txt",
      "index.html": "/ecosystem/leaflet/run/source/index.html.txt",
      "index.js": "/ecosystem/leaflet/run/source/index.js.txt",
      "style.css": "/ecosystem/leaflet/run/source/style.css.txt"
    }
  },
  "cytoscape-js": {
    "title": "Follow the project’s trail",
    "description": "Follow a small local project graph. Select a node directly or with the equivalent keyboard-operated step buttons, then retire/remount the graph. This is not a complete accessible graph UI.",
    "versions": "Marionette 5.3.0, @mnjs/html 2.0.0, Cytoscape.js 3.35.1",
    "build": "Vite 8.3.2 build",
    "run": "/ecosystem/cytoscape-js/run/",
    "sources": {
      "package.json": "/ecosystem/cytoscape-js/run/source/package.json.txt",
      "index.html": "/ecosystem/cytoscape-js/run/source/index.html.txt",
      "index.js": "/ecosystem/cytoscape-js/run/source/index.js.txt",
      "style.css": "/ecosystem/cytoscape-js/run/source/style.css.txt"
    }
  },
  "mermaid": {
    "title": "Which way next?",
    "description": "Choose the next step in two fixed, trusted local flowcharts; rapid View replacement leaves retired diagrams untouched. Strict rendering mode; no arbitrary diagram input or support for every diagram family.",
    "versions": "Marionette 5.3.0, @mnjs/data 5.3.0, @mnjs/html 2.0.0, Mermaid 13.0.0",
    "build": "Vite 8.3.2 build",
    "run": "/ecosystem/mermaid/run/",
    "sources": {
      "package.json": "/ecosystem/mermaid/run/source/package.json.txt",
      "index.html": "/ecosystem/mermaid/run/source/index.html.txt",
      "index.js": "/ecosystem/mermaid/run/source/index.js.txt",
      "style.css": "/ecosystem/mermaid/run/source/style.css.txt"
    }
  },
  "interact-js": {
    "title": "Slide the book around",
    "description": "Drag a book within bounds; arrow controls are a non-pointer alternative, destroy/remount resets position. Local browser interaction and View retirement only. Reduced-motion behavior checked for animations; no broader accessibility/runtime compatibility guarantee.",
    "run": "/ecosystem/interact-js/run/",
    "versions": "marionette 5.3.0, @mnjs/html 2.0.0, interactjs 1.10.28",
    "build": "esbuild 0.28.2 build",
    "sources": {
      "package.json": "/ecosystem/interact-js/run/source/package.json.txt",
      "index.html": "/ecosystem/interact-js/run/source/index.html.txt",
      "index.js": "/ecosystem/interact-js/run/source/index.js.txt",
      "style.css": "/ecosystem/interact-js/run/source/style.css.txt"
    }
  },
  "motion": {
    "title": "Send the parcel on its way",
    "description": "Animate a parcel and cancel/reset during animation, destroy/remount retires playback. Local browser interaction and View retirement only. Reduced-motion behavior checked for animations; no broader accessibility/runtime compatibility guarantee.",
    "run": "/ecosystem/motion/run/",
    "versions": "marionette 5.3.0, @mnjs/html 2.0.0, motion 15.1.0",
    "build": "esbuild 0.28.2 build",
    "sources": {
      "package.json": "/ecosystem/motion/run/source/package.json.txt",
      "index.html": "/ecosystem/motion/run/source/index.html.txt",
      "index.js": "/ecosystem/motion/run/source/index.js.txt",
      "style.css": "/ecosystem/motion/run/source/style.css.txt"
    }
  },
  "anime-js": {
    "title": "Three little runners",
    "description": "Animate three staggered tracks, reset/revert, retire animation when the View is removed. Local browser interaction and View retirement only. Reduced-motion behavior checked for animations; no broader accessibility/runtime compatibility guarantee.",
    "run": "/ecosystem/anime-js/run/",
    "versions": "marionette 5.3.0, @mnjs/html 2.0.0, animejs 5.1.0",
    "build": "esbuild 0.28.2 build",
    "sources": {
      "package.json": "/ecosystem/anime-js/run/source/package.json.txt",
      "index.html": "/ecosystem/anime-js/run/source/index.html.txt",
      "index.js": "/ecosystem/anime-js/run/source/index.js.txt",
      "style.css": "/ecosystem/anime-js/run/source/style.css.txt"
    }
  },
  "i18next": {
    "title": "Bonjour, studio!",
    "description": "Switch the language of a small project heading and count. The translation store stays in the application while views come and go. Local example behavior and View ownership only; no server, broad localization/calendar policy or compatibility certification.",
    "run": "/ecosystem/i18next/run/",
    "versions": "marionette 5.3.0, @mnjs/html 2.0.0, i18next 27.2.17",
    "build": "esbuild 0.28.2 build",
    "sources": {
      "package.json": "/ecosystem/i18next/run/source/package.json.txt",
      "index.html": "/ecosystem/i18next/run/source/index.html.txt",
      "index.js": "/ecosystem/i18next/run/source/index.js.txt",
      "style.css": "/ecosystem/i18next/run/source/style.css.txt"
    }
  },
  "date-fns": {
    "title": "Plan a creative retreat",
    "description": "Choose the first and last dates of a project. The result counts calendar dates inclusively, rather than dividing milliseconds by 24 hours. Local example behavior and View ownership only; no server, broad localization/calendar policy or compatibility certification.",
    "run": "/ecosystem/date-fns/run/",
    "versions": "marionette 5.3.0, @mnjs/html 2.0.0, date-fns 4.4.0",
    "build": "esbuild 0.28.2 build",
    "sources": {
      "package.json": "/ecosystem/date-fns/run/source/package.json.txt",
      "index.html": "/ecosystem/date-fns/run/source/index.html.txt",
      "index.js": "/ecosystem/date-fns/run/source/index.js.txt",
      "style.css": "/ecosystem/date-fns/run/source/style.css.txt"
    }
  },
  "day-js": {
    "title": "One meeting, three time zones",
    "description": "See the same meeting instant in three time zones. Changing the display zone does not change the stored timestamp. Local example behavior and View ownership only; no server, broad localization/calendar policy or compatibility certification.",
    "run": "/ecosystem/day-js/run/",
    "versions": "marionette 5.3.0, @mnjs/html 2.0.0, dayjs 1.11.23",
    "build": "esbuild 0.28.2 build",
    "sources": {
      "package.json": "/ecosystem/day-js/run/source/package.json.txt",
      "index.html": "/ecosystem/day-js/run/source/index.html.txt",
      "index.js": "/ecosystem/day-js/run/source/index.js.txt",
      "style.css": "/ecosystem/day-js/run/source/style.css.txt"
    }
  },
  "ui5-web-components": {
    "title": "The emergency cookie",
    "description": "Choose a destination with a real UI5 Select, pack the emergency cookie and enable the UI5 confirmation Button. Keyboard/pointer, disabled-state gating, reset and owner teardown verified. Local system typography, no external fonts.",
    "versions": "Marionette 5.3.0, @mnjs/html 2.0.0, UI5 Web Components 2.29.0",
    "build": "Vite 8.3.2 build",
    "run": "/ecosystem/ui5-web-components/run/",
    "sources": {
      "package.json": "/ecosystem/ui5-web-components/run/source/package.json.txt",
      "index.html": "/ecosystem/ui5-web-components/run/source/index.html.txt",
      "index.js": "/ecosystem/ui5-web-components/run/source/index.js.txt",
      "style.css": "/ecosystem/ui5-web-components/run/source/style.css.txt"
    }
  },
  "mnjs-adapters": {
    "title": "The intergalactic lunch committee",
    "description": "Two independent Views observe one Backbone model through the globally selected Data API. Retire one; the other still observes changes, and remount reads current model state.",
    "versions": "Marionette 5.3.0, @mnjs/html 2.0.0, @mnjs/adapters 5.3.0, Backbone 1.6.1",
    "build": "Vite 8.3.2 build",
    "run": "/ecosystem/mnjs-adapters/run/",
    "sources": {
      "package.json": "/ecosystem/mnjs-adapters/run/source/package.json.txt",
      "index.html": "/ecosystem/mnjs-adapters/run/source/index.html.txt",
      "index.js": "/ecosystem/mnjs-adapters/run/source/index.js.txt",
      "style.css": "/ecosystem/mnjs-adapters/run/source/style.css.txt"
    }
  },
  "mnjs-formkit": {
    "title": "Name that mission",
    "description": "A FormKit required field View rejects an empty mission name, then validates and saves local values on a button or Enter. No native network submission; destroying the form retires its field View.",
    "versions": "Marionette 5.3.0, @mnjs/formkit 0.2.0, FormKit 2.10.0",
    "build": "Vite 8.3.2 build",
    "run": "/ecosystem/mnjs-formkit/run/",
    "sources": {
      "package.json": "/ecosystem/mnjs-formkit/run/source/package.json.txt",
      "index.html": "/ecosystem/mnjs-formkit/run/source/index.html.txt",
      "index.js": "/ecosystem/mnjs-formkit/run/source/index.js.txt",
      "style.css": "/ecosystem/mnjs-formkit/run/source/style.css.txt"
    }
  },
  "ky": {
    "title": "Pick a project, change your mind",
    "description": "Choose between two projects using injected Fetch responses. Cancel the previous request when replacing the application; no real server or network.",
    "versions": "Marionette 5.3.0, @mnjs/data 5.3.0, @mnjs/html 2.0.0, Ky 2.2.0",
    "build": "Vite 8.3.2 build",
    "run": "/ecosystem/ky/run/",
    "sources": {
      "package.json": "/ecosystem/ky/run/source/package.json.txt",
      "index.html": "/ecosystem/ky/run/source/index.html.txt",
      "index.js": "/ecosystem/ky/run/source/index.js.txt",
      "style.css": "/ecosystem/ky/run/source/style.css.txt"
    }
  },
  "yjs": {
    "title": "Two desks, one preference",
    "description": "Synchronize a preference between two local Y.Doc instances; retire the observers and documents. No remote transport.",
    "versions": "Marionette 5.3.0, @mnjs/html 2.0.0, Yjs 13.6.33",
    "build": "Vite 8.3.2 build",
    "run": "/ecosystem/yjs/run/",
    "sources": {
      "package.json": "/ecosystem/yjs/run/source/package.json.txt",
      "index.html": "/ecosystem/yjs/run/source/index.html.txt",
      "index.js": "/ecosystem/yjs/run/source/index.js.txt",
      "style.css": "/ecosystem/yjs/run/source/style.css.txt"
    }
  },
  "apollo-client": {
    "title": "Two workspaces, two projects",
    "description": "Find a project with a local MockLink, switch workspaces and retire the prior subscription; no GraphQL server.",
    "versions": "Marionette 5.3.0, @mnjs/html 2.0.0, Apollo Client 4.3.12, GraphQL 16.14.2, RxJS 7.8.2",
    "build": "Vite 8.3.2 build",
    "run": "/ecosystem/apollo-client/run/",
    "sources": {
      "package.json": "/ecosystem/apollo-client/run/source/package.json.txt",
      "index.html": "/ecosystem/apollo-client/run/source/index.html.txt",
      "index.js": "/ecosystem/apollo-client/run/source/index.js.txt",
      "style.css": "/ecosystem/apollo-client/run/source/style.css.txt"
    }
  },
  "fullcalendar": {
    "title": "A busy January",
    "description": "Add a local event to a January calendar; retire and remount without losing local event data.",
    "versions": "Marionette 5.3.0, @mnjs/data 5.3.0, @mnjs/html 2.0.0, FullCalendar 7.2.0",
    "build": "Vite 8.3.2 build",
    "run": "/ecosystem/fullcalendar/run/",
    "sources": {
      "package.json": "/ecosystem/fullcalendar/run/source/package.json.txt",
      "index.html": "/ecosystem/fullcalendar/run/source/index.html.txt",
      "index.js": "/ecosystem/fullcalendar/run/source/index.js.txt",
      "style.css": "/ecosystem/fullcalendar/run/source/style.css.txt"
    }
  },
  "cropper-js": {
    "title": "Frame an illustration",
    "description": "Frame a locally drawn synthetic illustration by dragging or using native movement and resize buttons, preview the result and retire the View; no image upload.",
    "versions": "Marionette 5.3.0, @mnjs/html 2.0.0, Cropper.js 2.3.1",
    "build": "Vite 8.3.2 build",
    "run": "/ecosystem/cropper-js/run/",
    "sources": {
      "package.json": "/ecosystem/cropper-js/run/source/package.json.txt",
      "index.html": "/ecosystem/cropper-js/run/source/index.html.txt",
      "index.js": "/ecosystem/cropper-js/run/source/index.js.txt",
      "style.css": "/ecosystem/cropper-js/run/source/style.css.txt",
      "sample.svg": "/ecosystem/cropper-js/run/source/sample.svg.txt"
    }
  },
  "uppy": {
    "title": "Pack the mission files",
    "description": "Choose or drop up to three small text files in the real Dashboard, add a generated sample and remove queued files. Nothing uploads.",
    "versions": "Marionette 5.3.0, @mnjs/html 2.0.0, Uppy Core 6.5, Uppy Dashboard 6.0.5",
    "build": "Vite 8.3.2 build",
    "run": "/ecosystem/uppy/run/",
    "sources": {
      "package.json": "/ecosystem/uppy/run/source/package.json.txt",
      "index.html": "/ecosystem/uppy/run/source/index.html.txt",
      "index.js": "/ecosystem/uppy/run/source/index.js.txt",
      "style.css": "/ecosystem/uppy/run/source/style.css.txt"
    }
  },
  "axe-core": {
    "title": "Give that field a name",
    "description": "Try one accessibility rule on a local form. Add a label and run the check again to see the difference. This is a narrow example, not a full accessibility audit. One benign label rule only; no broad accessibility or security audit, no full WCAG compliance claim.",
    "run": "/ecosystem/axe-core/run/",
    "versions": "marionette 5.3.0, @mnjs/html 2.0.0, axe-core 4.14.1",
    "build": "esbuild 0.28.2 build",
    "sources": {
      "package.json": "/ecosystem/axe-core/run/source/package.json.txt",
      "index.html": "/ecosystem/axe-core/run/source/index.html.txt",
      "index.js": "/ecosystem/axe-core/run/source/index.js.txt",
      "style.css": "/ecosystem/axe-core/run/source/style.css.txt"
    }
  },
  "web-vitals": {
    "title": "Watch this page paint",
    "description": "Watch the browser's actual Largest Contentful Paint observation for this tiny page. It may be unavailable inside an embedded frame; use the full-size example for a direct page sample. Actual page-local LCP samples only; measurements vary with runtime; opaque iframe may expose a metric or show waiting/unsupported, no site performance claim.",
    "run": "/ecosystem/web-vitals/run/",
    "versions": "marionette 5.3.0, @mnjs/html 2.0.0, web-vitals 6.2.3",
    "build": "esbuild 0.28.2 build",
    "sources": {
      "package.json": "/ecosystem/web-vitals/run/source/package.json.txt",
      "index.html": "/ecosystem/web-vitals/run/source/index.html.txt",
      "index.js": "/ecosystem/web-vitals/run/source/index.js.txt",
      "style.css": "/ecosystem/web-vitals/run/source/style.css.txt"
    }
  },
  "pdf-js": {
    "title": "A two-page pocket guide",
    "description": "Read a tiny two-page illustrated PDF generated locally. Turn pages, destroy the viewer and mount it again. No uploads or remote PDF files. Actual full-size PDF render and pagination, local dedicated worker termination; opaque iframe explicitly shows full-size route fallback and does not start worker. Synthetic vector-only PDF, no arbitrary file or external links.",
    "run": "/ecosystem/pdf-js/run/",
    "versions": "marionette 5.3.0, @mnjs/html 2.0.0, pdfjs-dist 6.5.438",
    "build": "esbuild 0.28.2 build",
    "sources": {
      "package.json": "/ecosystem/pdf-js/run/source/package.json.txt",
      "index.html": "/ecosystem/pdf-js/run/source/index.html.txt",
      "index.js": "/ecosystem/pdf-js/run/source/index.js.txt",
      "style.css": "/ecosystem/pdf-js/run/source/style.css.txt"
    }
  },
  "spectrum-web-components": {
    "title": "Wake the book goblin",
    "description": "Check off a reading mission with real Spectrum checkboxes and a switch, plus a native progress display styled with official Spectrum tokens. Keyboard/pointer, independent reminders and owner retirement verified.",
    "versions": "Marionette 5.3.0, @mnjs/html 2.0.0, Spectrum checkbox, switch and styles 1.12.6",
    "build": "Vite 8.3.2 build",
    "run": "/ecosystem/spectrum-web-components/run/",
    "sources": {
      "package.json": "/ecosystem/spectrum-web-components/run/source/package.json.txt",
      "index.html": "/ecosystem/spectrum-web-components/run/source/index.html.txt",
      "index.js": "/ecosystem/spectrum-web-components/run/source/index.js.txt",
      "style.css": "/ecosystem/spectrum-web-components/run/source/style.css.txt"
    }
  },
  "flowbite": {
    "title": "What’s the pickup plan?",
    "description": "Choose a pickup time in a real Flowbite Dropdown and reveal pickup details in Collapse. Published Flowbite CSS, native keyboard/pointer interaction, independent View instances and cleanup verified.",
    "versions": "Marionette 5.3.0, @mnjs/html 2.0.0, Flowbite 5.0.0",
    "build": "Vite 8.3.2 build",
    "run": "/ecosystem/flowbite/run/",
    "sources": {
      "package.json": "/ecosystem/flowbite/run/source/package.json.txt",
      "index.html": "/ecosystem/flowbite/run/source/index.html.txt",
      "index.js": "/ecosystem/flowbite/run/source/index.js.txt",
      "style.css": "/ecosystem/flowbite/run/source/style.css.txt"
    }
  },
  "tanstack-form": {
    "title": "Name your project",
    "description": "Name a project using FormApi and FieldApi validation, local button or Enter, retirement and fresh form. No network submission.",
    "versions": "Marionette 5.3.0, @mnjs/html 2.0.0, TanStack Form 1.33.6",
    "build": "Vite 8.3.2 build",
    "run": "/ecosystem/tanstack-form/run/",
    "sources": {
      "package.json": "/ecosystem/tanstack-form/run/source/package.json.txt",
      "index.html": "/ecosystem/tanstack-form/run/source/index.html.txt",
      "index.js": "/ecosystem/tanstack-form/run/source/index.js.txt",
      "style.css": "/ecosystem/tanstack-form/run/source/style.css.txt"
    }
  },
  "ajv": {
    "title": "Check the studio settings",
    "description": "Check preferences against a fixed schema using an ahead-of-time standalone validator. Valid, enum-invalid and malformed JSON; no dynamic schema compilation in the browser.",
    "versions": "Marionette 5.3.0, @mnjs/html 2.0.0, Ajv 8.21.0",
    "build": "Vite 8.3.2 build",
    "run": "/ecosystem/ajv/run/",
    "sources": {
      "package.json": "/ecosystem/ajv/run/source/package.json.txt",
      "index.html": "/ecosystem/ajv/run/source/index.html.txt",
      "index.js": "/ecosystem/ajv/run/source/index.js.txt",
      "style.css": "/ecosystem/ajv/run/source/style.css.txt",
      "generate.mjs": "/ecosystem/ajv/run/source/generate.mjs.txt",
      "validate.js": "/ecosystem/ajv/run/source/validate.js.txt"
    }
  },
  "tiptap": {
    "title": "Make a bold statement",
    "description": "Make a bold statement using the real editor and local document JSON; retire and remount while retaining the draft. No reload persistence.",
    "versions": "Marionette 5.3.0, @mnjs/data 5.3.0, @mnjs/html 2.0.0, Tiptap 3.35.4",
    "build": "Vite 8.3.2 build",
    "run": "/ecosystem/tiptap/run/",
    "sources": {
      "package.json": "/ecosystem/tiptap/run/source/package.json.txt",
      "index.html": "/ecosystem/tiptap/run/source/index.html.txt",
      "index.js": "/ecosystem/tiptap/run/source/index.js.txt",
      "style.css": "/ecosystem/tiptap/run/source/style.css.txt"
    }
  },
  "openlayers": {
    "title": "A little point goes a long way",
    "description": "Move a projected point into a local vector polygon, see actual geometry intersection, and zoom or fit the features. Map disposal and retained geographic coordinates verified, no tile service.",
    "versions": "Marionette 5.3.0, @mnjs/data 5.3.0, @mnjs/html 2.0.0, OpenLayers 10.11.0",
    "build": "Vite 8.3.2 build",
    "run": "/ecosystem/openlayers/run/",
    "sources": {
      "package.json": "/ecosystem/openlayers/run/source/package.json.txt",
      "index.html": "/ecosystem/openlayers/run/source/index.html.txt",
      "index.js": "/ecosystem/openlayers/run/source/index.js.txt",
      "style.css": "/ecosystem/openlayers/run/source/style.css.txt"
    }
  },
  "pragmatic-drag-and-drop": {
    "title": "Send the draft to Done",
    "description": "Move a local draft between Inbox and Done with pointer drag or keyboard/button controls; retire the owner and start fresh.",
    "versions": "Marionette 5.3.0, @mnjs/html 2.0.0, Pragmatic drag and drop 4.0.0",
    "build": "Vite 8.3.2 build",
    "run": "/ecosystem/pragmatic-drag-and-drop/run/",
    "sources": {
      "package.json": "/ecosystem/pragmatic-drag-and-drop/run/source/package.json.txt",
      "index.html": "/ecosystem/pragmatic-drag-and-drop/run/source/index.html.txt",
      "index.js": "/ecosystem/pragmatic-drag-and-drop/run/source/index.js.txt",
      "style.css": "/ecosystem/pragmatic-drag-and-drop/run/source/style.css.txt"
    }
  },
  "ag-grid": {
    "title": "Rearrange the library shelf",
    "description": "Sort three books by title or pages using Community only. The View owns and destroys its grid; remount starts fresh. Pointer and keyboard sorting verified.",
    "build": "Vite 8.3.2",
    "run": "/ecosystem/ag-grid/run/",
    "versions": "ag-grid-community 37.0.0, marionette 5.3.0, @mnjs/html 2.0.0",
    "sources": {
      "package.json": "/ecosystem/ag-grid/run/source/package.json.txt",
      "index.html": "/ecosystem/ag-grid/run/source/index.html.txt",
      "index.js": "/ecosystem/ag-grid/run/source/index.js.txt",
      "style.css": "/ecosystem/ag-grid/run/source/style.css.txt"
    }
  },
  "universal-router": {
    "title": "The book shop",
    "description": "Actual Universal Router resolves local destinations with browser hash Back/Forward in the full-size page and application-owned memory history in the sandbox. A held destination cannot supersede newer navigation; the retired owner stops listening.",
    "versions": "universal-router 10.0.3, marionette 5.3.0, @mnjs/html 2.0.0",
    "build": "Vite 8.3.2",
    "run": "/ecosystem/universal-router/run/",
    "sources": {
      "package.json": "/ecosystem/universal-router/run/source/package.json.txt",
      "index.html": "/ecosystem/universal-router/run/source/index.html.txt",
      "index.js": "/ecosystem/universal-router/run/source/index.js.txt",
      "style.css": "/ecosystem/universal-router/run/source/style.css.txt"
    }
  },
  "isorouter-core": {
    "title": "Native navigation",
    "description": "Open full size for native Navigation API Back/Forward, held-route cancellation and owner retirement. The embedded example intentionally shows a disabled full-size fallback, including in a restricted frame; in-frame navigation and deep reload are not qualified.",
    "versions": "@isorouter/core 1.3.0, marionette 5.3.0, @mnjs/html 2.0.0",
    "build": "Vite 8.3.2",
    "run": "/ecosystem/isorouter-core/run/",
    "sources": {
      "package.json": "/ecosystem/isorouter-core/run/source/package.json.txt",
      "index.html": "/ecosystem/isorouter-core/run/source/index.html.txt",
      "index.js": "/ecosystem/isorouter-core/run/source/index.js.txt",
      "style.css": "/ecosystem/isorouter-core/run/source/style.css.txt"
    }
  },
  "wayfinder": {
    "title": "Named destinations",
    "description": "Actual Wayfinder resolves local named destinations with full-size hash Back/Forward and sandbox memory Back (Forward intentionally disabled in memory mode). Superseded routes abort and the retired owner stops listening.",
    "versions": "@vielzeug/wayfinder 26.12.3, @vielzeug/ripple 26.12.3, marionette 5.3.0, @mnjs/html 2.0.0",
    "build": "Vite 8.3.2",
    "run": "/ecosystem/wayfinder/run/",
    "sources": {
      "package.json": "/ecosystem/wayfinder/run/source/package.json.txt",
      "index.html": "/ecosystem/wayfinder/run/source/index.html.txt",
      "index.js": "/ecosystem/wayfinder/run/source/index.js.txt",
      "style.css": "/ecosystem/wayfinder/run/source/style.css.txt"
    }
  },
  "jquery": {
    "title": "One owned jQuery listener",
    "description": "Actual jQuery DOM adapter supports UI selections, click and keyboard, and redraw. Retire only the View-owned namespaced callback; a separate listener stays functional and a fresh View starts from zero.",
    "versions": "jquery 4.1.0, @mnjs/adapters 5.3.0, marionette 5.3.0",
    "build": "Vite 8.3.2",
    "run": "/ecosystem/jquery/run/",
    "sources": {
      "package.json": "/ecosystem/jquery/run/source/package.json.txt",
      "index.html": "/ecosystem/jquery/run/source/index.html.txt",
      "index.js": "/ecosystem/jquery/run/source/index.js.txt",
      "style.css": "/ecosystem/jquery/run/source/style.css.txt"
    }
  },
};

export const runnableExampleIds = Object.keys(examples);

function exampleSources(recipeId, example) {
  const root = '/ecosystem/recipes/';
  return example.sources || {
    'package.json': root + 'examples/' + recipeId + '/package.json.txt',
    'index.html': root + 'examples/' + recipeId + '/index.html.txt',
    'index.js': root + 'examples/' + recipeId + '/index.js.txt',
    'style.css': root + 'examples/style.css.txt',
    [example.helper]: root + 'source/' + example.helper + '.txt',
  };
}

export function runnableExampleRecord(recipeId) {
  const example = examples[recipeId];
  return example ? runnableEvidence(recipeId, example, exampleSources(recipeId, example)) : undefined;
}

export function integrationExample(recipeId) {
  const example = examples[recipeId];
  if (!example) return '';
  const sources = exampleSources(recipeId, example);
  const links = Object.entries(sources).map(([name, path]) => '<li><a href="' + escape(path) + '" download="' + escape(name) + '">' + escape(name) + '</a></li>').join('');
  return '<div class="ecosystem-runnable-example">' +
    (recipeId === 'isorouter-core' ? '<p>Open this example full size for native navigation. The embedded preview explains that limitation; the source files are available below.</p>' : '<p>Run the complete example here, open it full size, or download its source files.</p>') +
    (example.versions ? '<p>' + escape(example.description) + '</p><p>Tested in Chromium 158 with ' + escape(example.versions) + (example.build ? ' (' + escape(example.build) + ')' : '') + '. This verifies this example only. <a href="' + escape(example.run + 'licenses.txt') + '">Bundled notices</a>.</p>' : '') +
    '<p class="ecosystem-run-actions"><button class="ecosystem-run-button" type="button" data-run-toggle aria-expanded="false" aria-controls="' + escape(recipeId) + '-inline-example" hidden>Run example</button> <a class="ecosystem-run-full" href="' + escape(example.run) + '">Open full-size example</a></p>' +
    '<div id="' + escape(recipeId) + '-inline-example" class="ecosystem-run-host" data-run-src="' + escape(example.run) + '" data-run-title="' + escape(example.title) + ' — interactive example" hidden></div>' +
    '<details><summary>Download example files</summary><p>Save the listed files in one folder. Use Node.js 22.22.2 or later in the 22.x line, or 24.15.0 or later. Run <code>npm install</code>, <code>npm run build</code>, then <code>npm exec --offline -- vite preview</code>. The production build preserves the example’s local content security policy; Vite development mode may inject styles that policy blocks.</p><ul>' +
    links + '</ul></details></div>';
}

// Distinguish one runnable's actual browser verification from the guide excerpt.
export function runnableExampleMarkdown(recipeId) {
  const record = runnableExampleRecord(recipeId);
  if (!record) return '';
  const v = record.verification;
  const runtime = v.runtimeText
    ? 'Recorded runtime: ' + v.runtimeText
    : 'Declared exact source dependencies: ' + Object.entries(v.declaredSourceDependencies).map(([name,version])=>name+'@'+version).join(', ');
  return '\n## Runnable example — separately browser-tested\n\n' +
    v.scopeText + '\n\n[Open the example](' + record.runUrl + ')\n\n' +
    runtime + (v.buildText ? ' (' + v.buildText + ')' : '') + '. Browser: ' + v.browser + '.\n\n' +
    'Recorded browser checks: ' + v.recordedChecks + '\n\n' + v.limit + '\n\n' +
    'Save the listed files in one folder. Use Node.js 22.22.2 or later in the 22.x line, or 24.15.0 or later. Run `npm install`, `npm run build`, then `npm exec --offline -- vite preview`. The production build preserves the example’s local content security policy.\n\n' +
    record.sourceFiles.map(({name,url}) => '- [' + name + '](' + url + ')').join('\n') +
    '\n- [Bundled notices](' + record.notices.url + ')\n';
}
