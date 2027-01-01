// Test-only public Quill method observation; never included in shipped demo.
import {Region} from 'marionette';
import Quill from 'quill';
const owners=[],added=new WeakMap(),removed=new WeakMap();
const on=Quill.prototype.on,off=Quill.prototype.off;
Quill.prototype.on=function(event,callback,...args){
 if(event==='text-change'){const set=added.get(this)||new Set();set.add(callback);added.set(this,set);}
 return on.call(this,event,callback,...args);
};
Quill.prototype.off=function(event,callback,...args){
 if(event==='text-change'){const set=removed.get(this)||new Set();set.add(callback);removed.set(this,set);}
 return off.call(this,event,callback,...args);
};
const show=Region.prototype.show;
Region.prototype.show=function(view,...args){
 const result=show.call(this,view,...args);
 if(this.el?.id==='stage'&&!owners.some(r=>r.view===view))owners.push({view,editor:view.quill,holder:view.holder,callback:view.onDraftEdit});
 return result;
};
window.quillFixture={
 snapshot(){return owners.map(({view,editor,holder,callback})=>({cid:view.cid,destroyed:view.isDestroyed(),connected:view.el.isConnected,holderConnected:holder.isConnected,enabled:editor.isEnabled(),released:view.quill===undefined&&view.holder===undefined&&view.onDraftEdit===undefined,
  handlerAdded:added.get(editor)?.has(callback)||false,handlerRemoved:removed.get(editor)?.has(callback)||false,
  delta:editor.getContents().ops,model:view.model.get('draft')?.ops??view.model.get('draft')}));},
};
