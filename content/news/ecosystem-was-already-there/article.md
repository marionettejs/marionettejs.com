Ask Google about Marionette's ecosystem and you might come away thinking it's rather small. To be fair, we've spent years using JavaScript libraries and remarkably little time making a directory of them. That's on us. So we made one: the [Marionette ecosystem](/ecosystem/) brings together **100+ libraries and tools across 13 categories**, from UI components and forms to charts, data, animation and testing, with practical guides and runnable examples.

Library websites often display a familiar row of logos: React, Vue, Svelte. Marionette is rarely there. Those badges advertise dedicated integrations, but the library's public JavaScript API can tell you far more. Standards-first libraries often work directly, even when dedicated integrations provide useful framework-specific features.

Often the reason there is no Marionette adapter is that you don't need one.

<!-- element:badges -->

## Bring the library you need

A Marionette View has a DOM element and explicit lifecycle hooks. Many browser libraries have a beautifully straightforward API: give them an element, get back something you can configure, update or destroy.

When I want a chart, I install Chart.js and open its documentation.

```js
import { View } from 'marionette';
import Chart from 'chart.js/auto';

const ChartView = View.extend({
  template: () => '<canvas aria-label="Orders"></canvas>',
  ui: { canvas: 'canvas' },

  onDomRefresh() {
    this.stopChart();
    this.chart = new Chart(this.getUI('canvas')[0], {
      type: 'bar',
      data: {
        labels: ['Mon', 'Tue', 'Wed'],
        datasets: [{ label: 'Orders', data: [12, 19, 7] }]
      }
    });
  },

  onDomRemove() { this.stopChart(); },
  onBeforeDestroy() { this.stopChart(); },

  stopChart() {
    this.chart?.destroy();
    this.chart = undefined;
  }
});
```

The View creates the chart when its canvas is ready and destroys it when that DOM goes away. Want to change the axes, customize a tooltip or add another dataset? That's ordinary Chart.js. The [full recipe](/ecosystem/chart-js/) covers updates and an accessible data summary. When several Views need the same setup and cleanup, put it in a Marionette Behavior.

> **Try it:** Our [runnable Floating UI example](/ecosystem/floating-ui/) uses its [vanilla DOM package](https://floating-ui.com/docs/getting-started) to position a popover. The View starts [position tracking](https://floating-ui.com/docs/autoupdate) on open and stops it on close or removal. We tested scrolling, keyboard dismissal, cleanup and remounting in Chromium.

## We've been doing this for years

The [Marionette v2.4.3 documentation](https://v4.marionettejs.com/docs/v2.4.3/marionette.view.html) described using `onAttach` for jQuery plugins and `onDomRefresh` for widgets like jQuery UI and KendoUI.

Look back at the Chart.js example. Same hook.

<!-- element:history -->

Version 5's core no longer requires Backbone, but the design has stood the test of time: a View owns part of the page, and you bring the right library for the job. [Our widgets guide](/docs/guides/widgets/) shows how to give a widget its own DOM rather than asking two renderers to manage the same content.

## One less thing to explain to an agent

Ask a coding agent to add a chart to a View. Chart.js documentation explains how to build it; Marionette's lifecycle tells the agent when it belongs on screen and when it goes away.

Code review is straightforward: Is the canvas ready? Is the previous chart disposed of before creating another? What happens when the View is removed?

One less API to teach the agent, one less layer to debug. The ownership is explicit and the behavior is testable.

## Now you can browse it

<!-- element:catalog -->

Our [ecosystem directory](/ecosystem/) puts Marionette's packages alongside independent projects. Read integration code, try the browser examples we've qualified, or follow setup guides for build tools and server integrations.

Look for a public JavaScript API, framework-neutral core or custom element. A React-only component still requires React. The guides distinguish approaches based on upstream documentation from integrations we've actually exercised.

Using something we haven't listed? [Suggest a package](/ecosystem/#contribute). Share a working integration too: a few lines showing setup and cleanup can save the next developer a surprising amount of time.

One of the pleasures of building with Marionette is choosing a library for what it does, opening its documentation and getting to work.

[Explore the Marionette ecosystem →](/ecosystem/)
