// Test-only: observe actual Leaflet Map ownership, method calls and View destruction.
import { Region } from 'marionette';
import * as L from 'leaflet';
const owners=[], removals=new WeakMap(), writes=new WeakMap();
const remove=L.Map.prototype.remove;
L.Map.prototype.remove=function(...args){
  removals.set(this,(removals.get(this)||0)+1);
  return remove.apply(this,args);
};
const setLatLng=L.CircleMarker.prototype.setLatLng;
L.CircleMarker.prototype.setLatLng=function(...args){
  writes.set(this,(writes.get(this)||0)+1);
  return setLatLng.apply(this,args);
};
const show=Region.prototype.show;
Region.prototype.show=function(view,...args){
  const result=show.call(this,view,...args);
  if(this.el?.id==='stage'&&!owners.some(r=>r.view===view)){
    owners.push({view,map:view.map,marker:view.marker,route:view.route,container:view.map.getContainer()});
  }
  return result;
};
window.leafletFixture={
  snapshot(){return owners.map(({view,map,marker,route,container})=>({cid:view.cid,point:marker.getLatLng(),removed:removals.get(map)||0,
    markerWrites:writes.get(marker)||0,layer:map.hasLayer(marker),routeLayer:map.hasLayer(route),routePoints:route.getLatLngs().map(p=>[p.lat,p.lng]),zoom:map.getZoom(),released:view.map===undefined&&view.marker===undefined&&view.route===undefined,
    destroyed:view.isDestroyed(),connected:view.el.isConnected,containerSame:map.getContainer()===container,paneCount:container.querySelectorAll('.leaflet-pane').length,
    output:view.el.querySelector('output').textContent}));},
  editLocation(){owners[0].view.model.set('location',[0.02,0.025]);},
};
