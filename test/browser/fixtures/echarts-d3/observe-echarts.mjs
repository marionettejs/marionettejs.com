// Test-only public instance and native observer boundary instrumentation.
import { Region } from 'marionette';
import * as echarts from 'echarts';

const observed = new WeakMap();
const NativeResizeObserver = window.ResizeObserver;
window.ResizeObserver = class extends NativeResizeObserver {
  constructor(callback) {
    super(callback);
    observed.set(this, {targets:new Set(),disconnects:0});
  }
  observe(target, ...args) {
    observed.get(this).targets.add(target);
    return super.observe(target,...args);
  }
  unobserve(target, ...args) {
    observed.get(this).targets.delete(target);
    return super.unobserve(target,...args);
  }
  disconnect() {
    const r=observed.get(this);r.disconnects++;r.targets.clear();
    return super.disconnect();
  }
};
const owners=[];
const originalShow=Region.prototype.show;
Region.prototype.show=function(view,...args){
  const result=originalShow.call(this,view,...args);
  if(this.el?.id==='stage'&&!owners.some(r=>r.view===view)){
    const chart=view.chart,observer=view.observer,host=chart.getDom();
    const r={view,chart,observer,host,updates:0,disposals:0,data:[...chart.getOption().series[0].data]};
    owners.push(r);
    const setOption=chart.setOption,dispose=chart.dispose;
    chart.setOption=function(...args){
      const result=setOption.apply(this,args);
      r.updates++;r.data=[...chart.getOption().series[0].data];
      return result;
    };
    chart.dispose=function(...args){const result=dispose.apply(this,args);r.disposals++;return result;};
  }
  return result;
};
window.chartFixture={
  snapshot(){return owners.map(r=>({
    cid:r.view.cid,chartId:r.chart.id,destroyed:r.view.isDestroyed(),released:r.view.chart===undefined,
    observerReleased:r.view.observer===undefined,summary:r.view.el.querySelector('.orders-summary')?.textContent??null,
    connected:r.view.el.isConnected,registered:echarts.getInstanceByDom(r.host)===r.chart,
    disposed:Boolean(r.chart.isDisposed()),disposals:r.disposals,updates:r.updates,data:r.data,
    disconnects:observed.get(r.observer).disconnects,targets:observed.get(r.observer).targets.size,
  }));},
  editOrders(february){owners[0].view.model.set('orders',[{month:'Jan',count:12},{month:'Feb',count:february}]);},
};
