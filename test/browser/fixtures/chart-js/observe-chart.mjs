// Test-only public-library boundary observers. Never imported by the download.
import Chart from 'chart.js/auto';
import { Region } from 'marionette';

const views = [];
const records = new Map();
const originalShow = Region.prototype.show;
const originalUpdate = Chart.prototype.update;
const originalDestroy = Chart.prototype.destroy;

function record(chart) {
  let r = records.get(chart.id);
  if (!r && chart.canvas?.closest('#stage')) {
    r = { chart, canvas: chart.canvas, updates: 0, destroys: 0 };
    records.set(chart.id, r);
  }
  return r;
}
Region.prototype.show = function(view, ...args) {
  const result = originalShow.call(this, view, ...args);
  if (this.el?.id === 'stage' && !views.includes(view)) views.push(view);
  return result;
};
Chart.prototype.update = function(...args) {
  const result = originalUpdate.apply(this, args);
  const r = record(this);
  if (r) r.updates++;
  return result;
};
Chart.prototype.destroy = function(...args) {
  const r = record(this);
  const result = originalDestroy.apply(this, args);
  if (r) r.destroys++;
  return result;
};
window.chartFixture = {
  snapshot() {
    return {
      owners: views.map(view => ({
        cid: view.cid,
        destroyed: view.isDestroyed(),
        chartId: view.chart?.id ?? null,
        summary: view.el.querySelector('.chart-summary')?.textContent ?? null,
      })),
      charts: [...records].map(([id, r]) => ({
        id, updates: r.updates, destroys: r.destroys,
        ctxNull: r.chart.ctx === null,
        registered: Chart.getChart(r.canvas) === r.chart,
        data: [...r.chart.data.datasets[0].data],
      })),
    };
  },
  editOrders(february) {
    views[0].model.set('orders', [{ month: 'Jan', count: 12 }, { month: 'Feb', count: february }]);
  },
};
