// Test-only observe public OpenLayers objects and real disposal, without a shipped global.
import { Region } from 'marionette';
import Map from 'ol/Map.js';
import { fromLonLat } from 'ol/proj.js';
const owners=[],disposals=new WeakMap();
const dispose=Map.prototype.dispose;
Map.prototype.dispose=function(...args){disposals.set(this,(disposals.get(this)||0)+1);return dispose.apply(this,args)};
const show=Region.prototype.show;
Region.prototype.show=function(view,...args){const result=show.call(this,view,...args);if(this.el?.id==='stage'&&!owners.some(x=>x.view===view))owners.push({view,map:view.map,point:view.point,area:view.area,source:view.source});return result};
window.openlayersFixture={
 snapshot(){return owners.map(({view,map,point,area,source})=>{
  const projected=point.getCoordinates(),size=map.getSize();return {cid:view.cid,projected,expected:fromLonLat(view.model.get('coordinates')),inside:area.intersectsCoordinate(projected),
   features:source.getFeatures().length,zoom:map.getView().getZoom(),extent:source.getExtent().slice(),visible:size?map.getView().calculateExtent(size):null,
   target:!!map.getTarget(),disposed:map.disposed===true,disposals:disposals.get(map)||0,destroyed:view.isDestroyed(),connected:view.el.isConnected,released:view.map===undefined&&view.point===undefined&&view.area===undefined&&view.source===undefined};
 });},
 edit(){owners[0].view.model.set('coordinates',[0.014,0.011]);}
};
