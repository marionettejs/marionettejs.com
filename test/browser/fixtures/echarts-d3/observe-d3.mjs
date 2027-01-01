// Test-only View render boundary; D3 scales are pure computations, no widget disposal.
import { Region, View } from 'marionette';
const owners=[],renders=new WeakMap();
const originalRender=View.prototype.render;
View.prototype.render=function(...args){
  renders.set(this,(renders.get(this)||0)+1);
  return originalRender.apply(this,args);
};
const originalShow=Region.prototype.show;
Region.prototype.show=function(view,...args){
  const result=originalShow.call(this,view,...args);
  if(this.el?.id==='stage'&&!owners.includes(view))owners.push(view);
  return result;
};
window.chartFixture={
  snapshot(){return owners.map(view=>({cid:view.cid,destroyed:view.isDestroyed(),connected:view.el.isConnected,renders:renders.get(view)||0,
    rows:[...view.el.querySelectorAll('li span')].map(e=>e.textContent),
    widths:[...view.el.querySelectorAll('li div div')].map(e=>e.style.width)}));},
  editOrders(february){owners[0].model.set('orders',[{name:'Jan',count:12},{name:'Feb',count:february}]);},
};
