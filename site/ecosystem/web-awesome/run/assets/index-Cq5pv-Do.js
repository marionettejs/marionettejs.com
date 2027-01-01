(function(){let e=document.createElement(`link`).relList;if(e&&e.supports&&e.supports(`modulepreload`))return;for(let e of document.querySelectorAll(`link[rel="modulepreload"]`))n(e);new MutationObserver(e=>{for(let t of e)if(t.type===`childList`)for(let e of t.addedNodes)e.tagName===`LINK`&&e.rel===`modulepreload`&&n(e)}).observe(document,{childList:!0,subtree:!0});function t(e){let t={};return e.integrity&&(t.integrity=e.integrity),e.referrerPolicy&&(t.referrerPolicy=e.referrerPolicy),t.credentials=e.crossOrigin===`use-credentials`?`include`:e.crossOrigin===`anonymous`?`omit`:`same-origin`,t}function n(e){if(e.ep)return;e.ep=!0;let n=t(e);fetch(e.href,n)}})();var e=Function.call.bind(Object.prototype.toString);function t(t){return e(t)===`[object String]`}function n(e,t,n){t===`__proto__`?Object.defineProperty(e,t,{configurable:!0,enumerable:!0,value:n,writable:!0}):e[t]=n}function r(e,t){let r=this,i;i=e&&Object.hasOwn(e,`constructor`)?e.constructor:function(){return r.apply(this,arguments)};for(let e in r)n(i,e,r[e]);return Object.defineProperties(i,Object.getOwnPropertyDescriptors({...t})),i.prototype=Object.create(r.prototype,Object.getOwnPropertyDescriptors({...e,constructor:i})),i.__super__=r.prototype,i}var i=r,a=[`code`,`description`,`fileName`,`lineNumber`,`name`,`message`,`number`,`url`],o=i.call(Error,{urlRoot:`https://marionettejs.com/docs/`,url:``,constructor:function(e){let t=Reflect.construct(Error,[e.message],new.target??this.constructor),n=t,r={},i={};for(let e of a){let t=n[e];e in n&&(r[e]=t)}let o=Object(e);for(let e of a){let t=o[e];e in o&&(i[e]=t)}return Object.assign(n,r,i),n.captureStackTrace(t),n.url=typeof n.code==`string`?`https://marionettejs.com/errors/${encodeURIComponent(n.code)}/`:n.urlRoot+n.url,new.target||Object.defineProperties(this,{...Object.getOwnPropertyDescriptors(n),stack:{value:n.stack,writable:!0,configurable:!0}}),n},captureStackTrace(e){typeof Error.captureStackTrace==`function`?Error.captureStackTrace(this,o):this.stack=e.stack},toString(){return`${this.name}: ${this.message} See: ${this.url}`}});function s(e,t,n){let r=e?.[t],i=r===void 0?n:r;return typeof i==`function`?i.call(e):i}function c(e){if(e==null)return;let t=this;return t.options&&t.options[e]!==void 0?t.options[e]:t[e]}var l=Object.prototype.propertyIsEnumerable;function u(e,t){if(e==null)return;let r=t,i=r.length;for(let t=0;t<i;t++){let i=r[t];if(typeof i!=`string`||!l.call(e,i))continue;let a=e[i];a!==void 0&&n(this,i,a)}}var d=function(e,n,r){if(typeof n==`function`)return n;let i=n,a=t(i)?e[i]:void 0;if(typeof a!=`function`)throw new o({code:`MN0019`,message:`The handler "${typeof i==`string`?i:`<invalid>`}" for "${r}" must resolve to a function.`});return a};function ee(e){if(!e)return;let t={};for(let r of Object.keys(e))n(t,r,d(this,e[r],r));return t}var te=/(^|:)(\w)/gi,ne=Object.create(null);function re(e,t,n){return n.toUpperCase()}var ie=function(e){return ne[e]||(ne[e]=`on`+e.replace(te,re)),ne[e]};function ae(e,...t){let n=ie(e),r=this[n],i;return typeof r==`function`&&(i=r.apply(this,t)),this.trigger.apply(this,arguments),i}var oe=Object.prototype.propertyIsEnumerable;function se(e,t){if(oe.call(t,`__proto__`))throw new o({code:`MN0026`,message:`Entity event maps cannot include an own "__proto__" event name.`});return ee.call(e,t)}function ce(e,t){return!e||!t||this.listenTo(e,se(this,t)),this}function le(e,t){return e?t?(this.stopListening(e,se(this,t)),this):(this.stopListening(e),this):this}function ue(e,t){return!e||!t||e.reply(ee.call(this,t),this),this}function de(e,t){return e?t?(e.stopReplying(ee.call(this,t),this),this):(e.stopReplying(null,null,this),this):this}function f(e,t,n,r){if(e&&typeof e==`object`){let i=n===void 0?t:n,a=[],o=Object.keys(e);for(let t=0;t<o.length;t++){let n=o[t];a.push({name:n,callback:e[n],context:i,listener:r})}return a}return[{name:e,callback:t,context:n,listener:r}]}function fe(e,t,n=[]){switch(n.length){case 0:return e.call(t);case 1:return e.call(t,n[0]);case 2:return e.call(t,n[0],n[1]);case 3:return e.call(t,n[0],n[1],n[2]);default:return e.apply(t,n)}}function pe(e,t){let n=!1,r;function i(){return n||(n=!0,t(i),r=e.apply(this,arguments)),r}return i._callback=e,i}var me=0;function p(e){let t=`${++me}`;return e?e+t:t}var he=Object.keys,ge;function _e(e){return e==null?[]:he(e)}var ve=function({events:e,name:t,callback:r,context:i,ctx:a,listener:o}){let s=Object.hasOwn(e,t)?e[t]:void 0;return s||(s=[],n(e,t,s)),s.push({callback:r,context:i,ctx:i||a,listener:o}),e},ye=function(e,{name:t,callback:n,context:r}){if(!n)return e;let i=ge;if(e=ve({events:e,name:t,callback:n,context:r,ctx:this,listener:i}),i){let e=this._rdListeners||={};e[i.listenerId]=i,i.count++,i.interop=!1}return e},be=function({obj:e,listeneeId:t,listenerId:n,listeningTo:r}){delete r[t],e._rdListeners&&delete e._rdListeners[n]},xe=function(e,{name:t,callback:n,context:r},i){let a=t==null?_e(e):[t];for(let t=0,o=a.length;t<o;t++){let o=a[t],s=Object.hasOwn(e,o)?e[o]:void 0;if(!s)continue;let c=[];for(let e=0,t=s.length;e<t;e++){let t=s[e];if(n&&n!==t.callback&&n!==t.callback._callback||r&&r!==t.context||i&&i!==t.listener)c.push(t);else if(t.listener){let e=t.listener;e.count--,e.count||be(e)}}e[o]=c,e[o].length||delete e[o]}return e},Se=function(e,t){let n=e._rdListenId||=p(`l`),r=t._rdListeningTo||={};return r[n]||(r[n]={obj:e,listeneeId:n,listenerId:t._rdListenId||=p(`l`),listeningTo:r,count:0,interop:!0,_rdEvents:{}},r[n])},Ce=function(e,t,n,r){let i=ge;ge=r;try{r.obj.on(e,t,n)}finally{ge=i}r.interop&&(r._rdEvents=ve({events:r._rdEvents,name:e,callback:t,context:n,ctx:n}))};function we(e,t){let r={};for(let i=0,a=e.length;i<a;i++){let{name:a,callback:o}=e[i];o&&n(r,a,pe(o,e=>{t(a,e)}))}return r}var Te=function({events:e,name:t,args:n}){let r=Object.hasOwn(e,t)?e[t]:void 0,i=Object.hasOwn(e,`all`)?e.all:void 0,a=r&&i?i.slice():i;r&&Ee(r,n),a&&Ee(a,[t].concat(n))},Ee=function(e,t){for(let n=0,r=e.length;n<r;n++){let{callback:r,ctx:i}=e[n];fe(r,i,t)}};function De(e,t,n,r){for(let i=0,a=t.length;i<a;i++)n=r.call(e,n,t[i]);return n}var Oe={on(e,t,n){let r=f(e,t,n);return this._rdEvents=De(this,r,this._rdEvents||{},ye),this},off(e,t,n){if(!this._rdEvents)return this;if(e==null&&!n&&!t){this._rdEvents=void 0;let e=this._rdListeners,t=_e(e);for(let n=0,r=t.length;n<r;n++){let r=t[n];be(e[r])}return this}let r=f(e,t,n);return this._rdEvents=De(void 0,r,this._rdEvents,xe),this},once(e,t,n){let r=we(f(e,t,n),this.off.bind(this));return typeof e==`string`&&n==null&&(t=void 0),this.on(r,t,n)},listenTo(e,t,n){if(!e)return this;let r=f(t,n,this),i;for(let t=0,n=r.length;t<n;t++){let n=r[t];n.callback&&(i??=Se(e,this),Ce(n.name,n.callback,this,i))}return this},listenToOnce(e,t,n){let r=we(f(t,n,this),this.stopListening.bind(this,e));return this.listenTo(e,r)},stopListening(e,t,n){let r=this._rdListeningTo;if(!r)return this;let i=f(t,n,this),a=e?[e._rdListenId]:_e(r);for(let e=0,t=a.length;e<t;e++){let t=r[a[e]];if(!t)break;let n=t.obj,o=n.off===Oe.off&&n._rdListeners?.[t.listenerId]===t;for(let e=0,r=i.length;e<r;e++){let r=i[e];o?xe(n._rdEvents,r,t):(n.off(r.name,r.callback,this),t.interop&&(t._rdEvents=xe(t._rdEvents,r),_e(t._rdEvents).length||be(t)))}}return this},trigger(e,...t){let n=this._rdEvents;return n&&Te({events:n,name:e,args:t}),this},triggerMethod:ae};function ke(){let e=!1,t={debugLog:Ae,log:je};function n(t=!0){e=t}function r(n,r,i){e&&t.debugLog(n,r,i)}function i(e,n,...r){t.log(e,n,...r)}return{hooks:t,setDebug:n,debugLog:r,log:i}}function Ae(e,t,n){console.warn(e+(n?` on the ${n} channel`:``)+`: "${t}"`)}function je(e,t,...n){console.log(`[${e}] "${t}"`,n)}var Me=ke(),{debugLog:Ne,log:Pe}=Me,Fe=Object.keys;function Ie(e){if(typeof e==`function`)return e;let t=function(){return e};return t._callback=e,t}function Le(e){return e._debugLog||Ne}function Re(e){let t=typeof e;return e!=null&&(t===`object`||t===`function`)?Fe(e):[]}var ze=function(e,t,r,i){return Object.hasOwn(e,t)&&Le(this)(`A request was overwritten`,t,this.channelName),n(e,t,{callback:Ie(r),context:i||this}),e},Be=function(e,{name:t,callback:n,context:r}){let i=t==null?Re(e):[t];for(let t=0,a=i.length;t<a;t++){let a=i[t],o=Object.hasOwn(e,a)?e[a]:void 0;!o||n&&n!==o.callback&&n!==o.callback._callback||r&&r!==o.context||delete e[a]}return e};function Ve(e,t,n,r,i){if(n&&typeof n==`object`){let a=Re(n),o=i||r;for(let r=0,i=a.length;r<i;r++){let i=a[r];e[t](i,n[i],o)}return!0}return!1}var He={reply(e,t,n){return Ve(this,`reply`,e,t,n)||(this._rdRequests=ze.call(this,this._rdRequests||{},e,t,n)),this},replyOnce(e,t,n){if(Ve(this,`replyOnce`,e,t,n))return this;let r=pe(Ie(t),t=>{this.stopReplying(e,t)});return r._callback=t,this.reply(e,r,n)},stopReplying(e,t,n){return Ve(this,`stopReplying`,e,t,n)||!this._rdRequests?this:e==null&&!t&&!n?(this._rdRequests=void 0,this):(this._rdRequests=Be.call(this,this._rdRequests,{name:e,callback:t,context:n}),this)},request(e,...t){if(e&&typeof e==`object`){let r={},i=Re(e);for(let a=0,o=i.length;a<o;a++){let o=i[a];n(r,o,this.request(o,e[o],...t))}return r}let r=this.channelName,i=this._rdRequests;if(r&&this._tunedIn&&(this._log||Pe)(r,e,...t),i){let n=Object.hasOwn(i,e),r=n?i[e]:Object.hasOwn(i,`default`)?i.default:void 0;if(r)return n?fe(r.callback,r.context,t):fe(r.callback,r.context,arguments)}Le(this)(`An unhandled request was fired`,e,r)}};function Ue(e){let t=Object.create(null);function r(n){return t[n]||(t[n]=e.log.bind(i,n))}let i=e.hooks;Object.assign(i,{setDebug:e.setDebug,tuneIn(e){let t=i.channel(e);return t._tunedIn=!0,t.on(`all`,r(e)),i},tuneOut(e){let n=i.channel(e);return n._tunedIn=!1,n.off(`all`,r(e)),delete t[e],i}});let a=Object.create(null);i.channel=function(e){if(!e)throw new o({code:`MN0017`,message:`You must provide a name for the channel.`});return a[e]?a[e]:a[e]=new i.Channel(e)};function s(e){this.channelName=e}Object.assign(s.prototype,Oe,He,{reset(){return this.off(),this.stopListening(),this.stopReplying(),this}}),Object.defineProperties(s.prototype,{_debugLog:{configurable:!0,value:e.debugLog,writable:!0},_log:{configurable:!0,value:e.log,writable:!0}}),i.Channel=s;for(let e of[Oe,He])for(let t of Object.keys(e))n(i,t,function(e,...n){let r=i.channel(e);return fe(r[t],r,n)});return i.reset=function(e){if(!arguments.length){let e=Object.keys(a);for(let t=0,n=e.length;t<n;t++)a[e[t]].reset();return}e||i.channel(e);let t=a[e];if(!t)throw new o({code:`MN0021`,message:`Radio channel does not exist.`});t.reset()},i}var We=Ue(Me);We.Channel;var Ge=i;function Ke(e,t){let n=e.length;for(let r=0;r<n;r++)t(e[r])}function qe(e,t,n){Ke(e._getImmediateChildren(),e=>{n(e)&&e.triggerMethod(t,e)})}function Je(e){return!e._isAttached}function Ye(e){return Je(e)?(e._isAttached=!0,!0):!1}function Xe(e){return e._isAttached}function Ze(e){return e._isAttached=!1,!0}function Qe(e){e._isAttached&&e._isRendered&&e.triggerMethod(`dom:refresh`,e)}function $e(e){e._isAttached&&e._isRendered&&e.triggerMethod(`dom:remove`,e)}function et(){qe(this,`before:attach`,Je)}function tt(){this.Dom?.notifyAttach?.(this.el),qe(this,`attach`,Ye),Qe(this)}function nt(){qe(this,`before:detach`,Xe),$e(this)}function rt(){this.Dom?.notifyDetach?.(this.el),qe(this,`detach`,Ze)}function it(){$e(this)}function at(){Qe(this)}function ot(e){e._areViewEventsMonitored||e.monitorViewEvents===!1||(e._areViewEventsMonitored=!0,e.on({"before:attach":et,attach:tt,"before:detach":nt,detach:rt,"before:render":it,render:at}))}var st={_renderTemplate(e){let t=this.mixinTemplateContext(this.serializeData())||{},n=this._renderHtml(e,t);this.attachElContent(n)},getTemplate(){return this.template},mixinTemplateContext(e){let t=s(this,`templateContext`);return t?e?{...e,...t}:t:e},serializeData(){if(this.model!=null)return this.serializeModel();if(this.collection!=null)return{models:this.serializeCollection()}},serializeModel(){return this.Data.serialize(this.model)},serializeCollection(){return this.Data.models(this.collection).map(e=>this.Data.serialize(e))},_renderHtml(e,t){return e(t)},attachElContent(e){this.Dom.setContents(this.el,e)}},m={initialize(){},normalizeMethods:ee,_setOptions(e,t){this.options={...s(this,`options`),...e},this.mergeOptions(e,t)},mergeOptions:u,getOption:c,bindEvents:ce,unbindEvents:le,bindRequests:ue,unbindRequests:de};Object.assign(m,Oe);var ct={_isDestroyed:!1,isDestroyed(){return this._isDestroyed},destroy(e){return this._isDestroyed||this._isDestroying||(this._isDestroying=!0,this.triggerMethod(`before:destroy`,this,e),this._isDestroyed=!0,this._destroyRadio?.(),this._destroyState?.(),this.triggerMethod(`destroy`,this,e),this.stopListening(),this.off()),this}},lt={Radio:We,_initRadio(){let e=s(this,`channelName`);if(!e)return;let t=this._channel=this.Radio.channel(e),n=s(this,`radioEvents`);this.bindEvents(t,n);let r=s(this,`radioRequests`);this.bindRequests(t,r)},_destroyRadio(){let e=this._channel;return e&&(e.stopReplying(null,null,this),this.stopListening(e)),this},getChannel(){return this._channel}};function ut(e){return this.prototype.State={...this.prototype.State,...e},this}var dt={subscribe(){throw new o({code:`MN0037`,name:`StateApiError`,message:`The default StateApi cannot observe stateEvents. Configure a StateApi that supports this state source or remove stateEvents.`})}};function ft(e,t,n,r,i){let a=se(e,r),o=Object.keys(a).map(r=>{let o=a[r],s=i?(...t)=>{if(i(e))return o.apply(e,t)}:o;return t.subscribe(n,r,s,e)});return function(){o.forEach(e=>e())}}var pt={State:dt,_initState(e={}){let t=e!=null&&Object.hasOwn(e,`state`)?e.state:void 0,n=t!==void 0,r=n?t:this.state;n||r!==void 0?this._state=r:this.createState!==pt.createState&&(this._stateOptions=e)},_initStateEvents(e){if(this._isDestroyed)return this;let t=s(this,`stateEvents`);return t&&!this._isDestroyed&&(this._stateEventCleanup=ft(this,this.State,this.getState(),t,e)),this},getState(){if(Object.hasOwn(this,`_state`))return this._state;let e=this._stateOptions,t=this.createState(e);return e!==void 0&&(this._stateOptions=void 0),this._state=t,this._ownsState=!0,this._isDestroyed&&this._destroyState(),t},_destroyState(){if(!Object.hasOwn(this,`_state`)||this._stateReleased)return this;let e=this._state,t=this._stateEventCleanup,n=this._ownsState,r=this.State.disposeOwned;return this._stateReleased=!0,t&&(this._stateEventCleanup=void 0),n&&(this._ownsState=void 0),t?.(),n&&r&&r.call(this.State,e),this},createState(){return{}}},mt=[`channelName`,`radioEvents`,`radioRequests`,`stateEvents`],ht=function(e){this._setOptions(e,mt),this.cid=p(this.cidPrefix),this._initRadio(),this._initState(e),this.initialize.apply(this,arguments),this._initStateEvents()};Object.assign(ht,{extend:Ge,setStateApi:ut}),Object.assign(ht.prototype,m,ct,lt,pt,{cidPrefix:`mno`});var gt={},h=Symbol(`MarionetteRuntime`);function _t(e,t,n=t.getDocumentEl(e)){if(!n)return!1;let r=e;for(;r;){if(t.hasEl(n,r))return!0;let e=r.getRootNode();if(e.nodeType!==11)return!1;let i=e.host;if(i===n)return t.hasEl(e,r);r=i}return!1}function vt(e){return typeof e?.render==`function`&&typeof e.destroy==`function`}function yt(e){return vt(e.prototype)}function bt(e){e._isRendered||=(e.render(),!0)}function xt(e,t){e._disableDetachEvents=t,e.destroy()}function St(e){return this.prototype.Dom={...this.prototype.Dom,...e},this}var Ct={notifyAttach(e){},notifyDetach(e){},createElement(e){return document.createElement(e)},createBuffer(){return document.createDocumentFragment()},getDocumentEl(e){return e.ownerDocument.documentElement},findEl(e,t){return e.querySelectorAll(t)},hasEl(e,t){return e.contains(t&&t.parentNode)},detachEl(e){e.parentNode&&e.parentNode.removeChild(e)},replaceEl(e,t){if(e===t)return;let n=t.parentNode;n&&n.replaceChild(e,t)},setContents(e,t){e.innerHTML=t??``},setUnsafeHtml(e,t){e.innerHTML=t},setAttributes(e,t){let n=typeof t;if(t==null||n!==`object`&&n!==`function`)return;let r=Object.keys(t);for(let n=0,i=r.length;n<i;n++){let i=r[n],a=t[i];a===null?e.removeAttribute(i):a!==void 0&&e.setAttribute(i,a)}},appendContents(e,t){e.appendChild(t)},moveEl(e,t,n=null){e.parentNode===t&&typeof t.moveBefore==`function`?t.moveBefore(e,n):t.insertBefore(e,n)},hasContents(e){return!!e&&e.hasChildNodes()},detachContents(e){e.textContent=``}},wt=`RegionError`,Tt=[`allowMissingEl`,`parentEl`,`replaceElement`],g=function(e){this._setOptions(e,Tt),this.cid=p(this.cidPrefix),this._initEl=this.el=this.getOption(`el`),this.initialize.apply(this,arguments)};g.extend=Ge,g.setDomApi=St,Object.assign(g.prototype,m,{Dom:Ct,cidPrefix:`mnr`,replaceElement:!1,_isReplaced:!1,_isSwappingView:!1,show(e,t){if(this._isDestroyed||this._isDestroying)return this;if(this._ensureElement(t)){if(e=this._getView(e,t),e===this.currentView)return this;if(e._parent)throw new o({code:`MN0003`,name:wt,message:`View is already managed by an Application, Region, or CollectionView`});return this._isSwappingView=!!this.currentView,this.triggerMethod(`before:show`,this,e,t),(this.currentView||!e._isAttached)&&this.empty(t),this._setupChildView(e),this.currentView=e,bt(e),this._attachView(e,t),this.triggerMethod(`show`,this,e,t),this._isSwappingView=!1,this}},_setEl(e){if(typeof e==`object`&&e)this.el=e;else{if(!e)throw new o({code:`MN0004`,name:wt,message:`An "el" must be specified for a region.`});this.el=this.getEl(e)}},_setElement(e){if(e===this.el)return this;let t=this._isReplaced;if(this._restoreEl(),this._setEl(e),this.currentView){let e=this.currentView;t?this._replaceEl(e):this.attachHtml(e)}return this},_setupChildView(e){e._parent=this,this._proxyChildViewEvents(e),e.on(`destroy`,this._empty,this)},_proxyChildViewEvents(e){let t=this._parentView;t&&t._proxyChildViewEvents(e)},_shouldDisableMonitoring(){return this._parentView&&this._parentView.monitorViewEvents===!1},_isElAttached(){return _t(this.el,this.Dom)},_attachView(e,{replaceElement:t}={}){let n=!e._isAttached&&this._isElAttached()&&!this._shouldDisableMonitoring(),r=t===void 0?!!s(this,`replaceElement`):!!t;n&&e.triggerMethod(`before:attach`,e),r?this._replaceEl(e):this.attachHtml(e),n&&(e._isAttached=!0,e.triggerMethod(`attach`,e)),e._isShown=!0},_ensureElement(e={}){if(this._setEl(this.el??this._initEl),!this.el){if(e.allowMissingEl===void 0?s(this,`allowMissingEl`):e.allowMissingEl)return!1;throw new o({code:`MN0005`,name:wt,message:`An "el" must exist in DOM for this region ${this.cid}`})}return!0},_getView(e){if(e._isDestroyed)throw new o({code:`MN0007`,name:wt,message:`View (cid: "${e.cid}") has already been destroyed and cannot be used.`});return e},getEl(e){let t=s(this,`parentEl`);return this.Dom.findEl(t||document,e)[0]},_replaceEl(e){this._restoreEl(),e.on(`before:destroy`,this._restoreEl,this),this.Dom.replaceEl(e.el,this.el),this._isReplaced=!0},_restoreEl(){if(!this._isReplaced)return;let e=this.currentView;e&&(e.off(`before:destroy`,this._restoreEl,this),this._detachView(e),this._isReplaced=!1)},isReplaced(){return!!this._isReplaced},isSwappingView(){return!!this._isSwappingView},attachHtml(e){this.Dom.appendContents(this.el,e.el)},empty(e={allowMissingEl:!0}){if(this._isDestroyed)return this;let t=this.currentView;return t?(this._empty(t,!0),this):(this._ensureElement(e)&&this.detachHtml(),this)},_empty(e,t){e.off(`destroy`,this._empty,this),this.triggerMethod(`before:empty`,this,e),this._restoreEl(),this.currentView=void 0,e._isDestroyed||(t?this.removeView(e):this._detachView(e)),e._isShown=!1,this._stopChildViewEvents(e),e._parent=void 0,this.triggerMethod(`empty`,this,e)},_stopChildViewEvents(e){this._parentView&&this._parentView.stopListening(e)},destroyView(e){return e._isDestroyed||xt(e,this._shouldDisableMonitoring()),e},removeView(e){this.destroyView(e)},detachView(){if(this._isDestroyed||this._isDestroying)return;let e=this.currentView;if(e)return this._empty(e),e},_detachView(e){let t=e._isAttached&&!this._shouldDisableMonitoring(),n=this._isReplaced;t&&e.triggerMethod(`before:detach`,e),n?this.Dom.replaceEl(this.el,e.el):this.detachHtml(),t&&(e._isAttached=!1,e.triggerMethod(`detach`,e))},detachHtml(){this.Dom.detachContents(this.el)},hasView(){return!!this.currentView},getOwner(){return this._parentView},getName(){return this._name},reset(e){return this._isDestroyed||(this.empty(e),this.el=this._initEl),this},_isDestroyed:!1,isDestroyed(){return this._isDestroyed},destroy(e){if(this._isDestroyed||this._isDestroying)return this;this._isDestroying=!0,this.triggerMethod(`before:destroy`,this,e),this.reset(e),this._isDestroyed=!0;let t=this._parentView,n=this._name;return delete this._parentView,delete this._name,t&&n!==void 0&&t._removeReferences(n),this.triggerMethod(`destroy`,this,e),this.stopListening(),this.off(),this}}),Object.defineProperty(g.prototype,h,{value:gt});function Et(e){throw new o({code:`MN0030`,name:`RegionError`,message:e})}function Dt(e,n){return e instanceof g?(e[h]!==(n[h]||gt)&&Et(`A Region instance must belong to the same Marionette runtime as its owner.`),e):t(e)?Ot(n,{el:e}):typeof e==`function`?Ot(n,{regionClass:e}):Ot(n,e)}function Ot(e,t){let n={...e,...t},r=n.regionClass,i=r.prototype[h];return i&&i!==(e[h]||gt)&&Et(`A Region class must belong to the same Marionette runtime as its owner.`),delete n.regionClass,new r(n)}function kt(e,t){let n=typeof t==`function`?{}:t,r=new(typeof t==`function`?t:t.behaviorClass)(n,e);r._isDestroyed||e._behaviors.push(r),At(e,s(r,`behaviors`))}function At(e,t){if(Array.isArray(t))for(let n=0,r=t.length;n<r;n++)kt(e,t[n]);else if(t){let n=t;for(let t of Object.keys(n))kt(e,n[t])}}function _(e,t){if(e!=null)for(let n=0,r=e.length;n<r;n++)t(e[n])}var jt={_initBehaviors(){this._behaviors=[],At(this,s(this,`behaviors`))},_delegateBehaviorViewEvents(){_(this._behaviors,e=>e._delegateViewEvents(this))},_undelegateBehaviorViewEvents(){_(this._behaviors,e=>e._undelegateViewEvents())},_delegateBehaviorEntityEvents(){_(this._behaviors,e=>e.delegateEntityEvents())},_undelegateBehaviorEntityEvents(){_(this._behaviors,e=>e.undelegateEntityEvents())},_destroyBehaviors(e){_(this._behaviors,t=>t.destroy(e))},_removeBehavior(e){if(this._isDestroyed)return;let t=[];for(let n=0,r=this._behaviors.length;n<r;n++){let r=this._behaviors[n];r!==e&&t.push(r)}this._behaviors=t},_bindBehaviorUIElements(){_(this._behaviors,e=>e.bindUIElements())},_unbindBehaviorUIElements(){_(this._behaviors,e=>e.unbindUIElements())},_triggerEventOnBehaviors(e,t,n){_(this._behaviors,r=>r.triggerMethod(e,t,n))}},Mt={_delegateEntityEvents(e,t,n){if((this._modelEventCleanup||this._collectionEventCleanup)&&this._undelegateEntityEvents(),e!=null){let t=s(this,`modelEvents`);t&&(this._modelEventCleanup=ft(this,n,e,t))}if(t!=null){let e=s(this,`collectionEvents`);e&&(this._collectionEventCleanup=ft(this,n,t,e))}},_undelegateEntityEvents(){let e=this._modelEventCleanup,t=this._collectionEventCleanup;(e||t)&&(e&&(this._modelEventCleanup=void 0),t&&(this._collectionEventCleanup=void 0),e?.(),t?.())}};function Nt(){return s(this,`_uiBindings`)||s(this,`ui`)}var Pt=function(e,t){let r={};if(!e)return r;for(let i of Object.keys(e))n(r,Lt(i,t),e[i]);return r},Ft=/@ui\.[a-zA-Z-_$0-9]*/g,It=Object.prototype.hasOwnProperty,Lt=function(e,t){return e.replace(Ft,e=>{let n=e.slice(4);if(!n)throw new o({code:`MN0018`,message:`The ui reference must include a key name.`});let r=t&&It.call(t,n),i=r?t[n]:void 0;if(!r)throw new o({code:`MN0018`,message:`The ui reference "${n}" must be declared as an own ui key.`});return i})},Rt=function(e,n,r){for(let i of Object.keys(e)){let a=e[i];if(t(a))e[i]=Lt(a,n);else if(a){let e=a[r];t(e)&&(a[r]=Lt(e,n))}}return e},zt={normalizeUIKeys(e,t=this._getUIBindings()){return Pt(e,t)},normalizeUIString(e,t=this._getUIBindings()){return Lt(e,t)},normalizeUIValues(e,t,n=this._getUIBindings()){return Rt(e,n,t)},_getUIBindings:Nt,_bindUIElements(){if(!this.ui)return;this._uiBindings||=this.ui;let e=s(this,`_uiBindings`)??{};this._ui={};for(let t of Object.keys(e))n(this._ui,t,this.$(e[t]));this.ui=this._ui},_unbindUIElements(){if(this.ui&&this._uiBindings){for(let e of Object.keys(this.ui))delete this.ui[e];this.ui=this._uiBindings,this._uiBindings=void 0,this._ui=void 0}},_getUI(e){if(!this.ui)throw new o({code:`MN0023`,message:`A ui map must be declared before calling getUI().`});if(!this._ui)throw new o({code:`MN0023`,message:`UI elements must be bound before calling getUI().`});return this._ui[e]}};function Bt(e){return Object.defineProperty(this.prototype,"EventDelegator",{configurable:!0,enumerable:!0,value:e,writable:!1}),this}var Vt={delegate({eventName:e,selector:t,handler:n,rootEl:r}){let i=e===`focus`||e===`blur`,a=n;t&&(a=function(e){let i=e.target;for(;i&&i!==r;i=i.parentNode)if(i.nodeType===1&&i.matches(t)){e.delegateTarget=i,n(e);break}}),r.addEventListener(e,a,i);let o;return()=>{o||(o=!0,r.removeEventListener(e,a,i))}}},Ht=/^(\S+)\s*(.*)$/;function Ut(e,n){t(n)&&(n={event:n});let r=n.event,i=n.preventDefault!==!1,a=n.stopPropagation!==!1;return function(t,...n){i&&t.preventDefault(),a&&t.stopPropagation(),e.triggerMethod(r,e,t,...n)}}var Wt={EventDelegator:Vt,_initViewEvents(){this._domEvents=[]},_undelegateViewEvents(){let e=this._domEvents.splice(0);for(let t=e.length;t--;)e[t]()},_delegateViewEvents(e=this,t){if(!t&&!this.events&&!this.triggers)return;let n=this._getUIBindings(),r=[];this._delegateEvents(r,n,t),this._delegateTriggers(r,n,e);for(let e=0;e<r.length;e+=2)this._delegate(r[e],r[e+1])},_delegateEvents(e,t,n){let r=n||s(this,`events`);if(r)for(let n of Object.keys(r)){let i=d(this,r[n],n);e.push(i.bind(this),this.normalizeUIString(n,t))}},_delegateTriggers(e,t,n){if(!this.triggers)return;let r=s(this,`triggers`)??{};for(let i of Object.keys(r))e.push(Ut(n,r[i]),this.normalizeUIString(i,t))},_delegate(e,t){let n=t.match(Ht),r=this.EventDelegator.delegate({eventName:n[1],selector:n[2],handler:e,rootEl:this.el});this._domEvents.push(r)}},Gt=function(){};function Kt(e){return this.prototype.Data={...this.prototype.Data,...e},this}var qt={key(e){return e},get(e,t){return Object.hasOwn(e,t)?e[t]:void 0},has(e,t){return Object.hasOwn(Object(e),t)},serialize(e){return e},models(e){return e},subscribe(e,t,n,r){if(typeof e?.on!=`function`||typeof e?.off!=`function`)throw new o({code:`MN0037`,name:`DataApiError`,message:`The default DataApi cannot observe modelEvents or collectionEvents on a plain value. Configure a DataApi that supports this source or remove the event map.`});let i=!0;return e.on(t,n,r),function(){i&&(i=!1,e.off(t,n,r))}},observeCollection(e){if(Array.isArray(e))return Gt;throw new o({code:`MN0037`,name:`DataApiError`,message:`The default DataApi can observe only static plain arrays. Configure a DataApi that supports this collection source.`})}},Jt=[`attributes`,`className`,`collection`,`el`,`events`,`id`,`model`,`tagName`],Yt={tagName:`div`,preinitialize(){},Dom:Ct,Data:qt,_getEl(){let e=s(this,`el`);if(!e){let e=this.Dom.createElement(s(this,`tagName`));return this.Dom.setAttributes(e,this._getAttributes()),e}return e},_getAttributes(){let e={...s(this,`attributes`)};return`id`in this&&(e.id=s(this,`id`)),`className`in this&&(e.class=s(this,`className`)),e},renderAttributes(){return this._isDestroying||this._isDestroyed||this.Dom.setAttributes(this.el,this._getAttributes()),this},$(e){return this.Dom.findEl(this.el,e)},_isElAttached(){return _t(this.el,this.Dom)},_isDestroyed:!1,isDestroyed(){return!!this._isDestroyed},_isRendered:!1,isRendered(){return!!this._isRendered},_isAttached:!1,isAttached(){return!!this._isAttached},delegateEvents(e){return this._isDestroying||this._isDestroyed||(this.undelegateEvents(),this._buildEventProxies(),this._delegateViewEvents(this,e),this._delegateBehaviorViewEvents()),this},undelegateEvents(){return this._isDestroyed||this._isDestroying||(this._undelegateViewEvents(),this._undelegateBehaviorViewEvents()),this},delegateEntityEvents(){return this._isDestroyed||this._isDestroying||(this._delegateEntityEvents(this.model,this.collection,this.Data),this._delegateBehaviorEntityEvents()),this},undelegateEntityEvents(){return this._undelegateEntityEvents(),this._undelegateBehaviorEntityEvents(),this},destroy(e){if(this._isDestroyed||this._isDestroying)return this;this._isDestroying=!0,this.triggerMethod(`before:destroy`,this,e);let t=this._isAttached&&!this._disableDetachEvents;t&&this.triggerMethod(`before:detach`,this),this.unbindUIElements(),this._undelegateViewEvents(),this.Dom.detachEl(this.el),t&&(this._isAttached=!1,this.triggerMethod(`detach`,this)),this._removeChildren(),this._isDestroyed=!0,this._isRendered=!1;let n=this._dataObserverCleanup;return n&&(this._dataObserverCleanup=void 0,n()),this._undelegateEntityEvents(),this._destroyBehaviors(e),this._destroyState(),this.triggerMethod(`destroy`,this,e),this._triggerEventOnBehaviors(`destroy`,this,e),this.stopListening(),this.off(),this},bindUIElements(){return this._isDestroyed||this._isDestroying||(this._bindUIElements(),this._bindBehaviorUIElements()),this},unbindUIElements(){return this._unbindUIElements(),this._unbindBehaviorUIElements(),this},getUI(e){return this._getUI(e)},_buildEventProxies(){this._childViewEvents=this.normalizeMethods(s(this,`childViewEvents`)),this._childViewTriggers=s(this,`childViewTriggers`),this._eventPrefix=this._getEventPrefix()},_getEventPrefix(){let e=s(this,`childViewEventPrefix`,!1);return e===!1?e:e+`:`},_proxyChildViewEvents(e){(this._childViewEvents||this._childViewTriggers||this._eventPrefix)&&this.listenTo(e,`all`,this._childViewEventHandler)},_childViewEventHandler(e,...t){let n=this._childViewEvents;n&&Object.hasOwn(n,e)&&n[e].apply(this,t);let r=this._childViewTriggers;r&&Object.hasOwn(r,e)&&r[e]&&this.triggerMethod(r[e],...t),this._eventPrefix&&this.triggerMethod(this._eventPrefix+e,...t)}};Object.assign(Yt,jt,m,Mt,pt,st,zt,Wt);function Xt(e){return this.prototype._renderHtml=e,this}var Zt=`RegionError`;function Qt(e){if(!(e.length>0))throw new o({code:`MN0032`,name:Zt,message:`A Region name must be a non-empty string.`})}function v(e,t,n){return Qt(n),Object.defineProperty(e,n,{configurable:!0,enumerable:!0,value:t,writable:!0}),e}function y(e,t){return Qt(t),e[t]}function $t(e,t){if(e)return e;throw new o({code:`MN0020`,name:Zt,message:`Region "${t}" does not exist.`})}function en(e,t){return Qt(t),e._isRendered||e.render(),$t(e.getRegion(t),t)}function b(e){throw new o({code:`MN0030`,name:Zt,message:e})}function tn(e,t,n){return t._parentView===e&&t._name===n&&y(e._regions,n)===t}function nn(e,t,n){tn(e,t,n)||(t._parentView!==void 0&&b(`A Region instance cannot be registered with more than one owner or name.`),(t._isDestroying||t._isDestroyed)&&b(`A destroying or destroyed Region cannot be registered.`),y(e._regions,n)&&b(`Region name "${n}" is already registered.`))}function rn(e,t){let n=new Set;for(let r of Object.keys(t)){let i=t[r];i instanceof g?(n.has(i)&&b(`A Region instance cannot be registered under more than one name.`),n.add(i),nn(e,i,r)):y(e._regions,r)&&b(`Region name "${r}" is already registered.`)}}var an={regionClass:g,_initRegions(){this.regions=this.regions||{},this._regions=Object.create(null),this.addRegions(s(this,`regions`))},_reInitRegions(){for(let e of Object.keys(this._regions))this._regions[e].reset()},addRegion(e,t){let n=v({},t,e);return this.addRegions(n)[e]},addRegions(e){if(e==null||Object.keys(e).length===0)return;for(let t of Object.keys(e))Qt(t);let t={};for(let n of Object.keys(e)){let r=e[n];v(t,typeof r==`object`&&!(r instanceof g)?{...r}:r,n)}e=this.normalizeUIValues(t,`el`),rn(this,e);let n={};for(let e of Object.keys(this.regions))v(n,this.regions[e],e);for(let t of Object.keys(e))v(n,e[t],t);return this.regions=n,this._addRegions(e)},_addRegions(e){let t={[h]:this[h],regionClass:this.regionClass,parentEl:()=>s(this,`el`)},n={};for(let r of Object.keys(e)){let i=Dt(e[r],t);this._addRegion(i,r),v(n,i,r)}return n},_addRegion(e,t){tn(this,e,t)||(nn(this,e,t),e._parentView=this,e._name=t,this._regions[t]=e)},removeRegion(e){let t=$t(y(this._regions,e),e);return t.destroy(),t},removeRegions(){let e=this._getRegions();for(let t of Object.keys(e))e[t].destroy();return e},_removeReferences(e){delete this.regions[e],delete this._regions[e]},emptyRegions(){this._isRendered||this.render();let e=this.getRegions();for(let t of Object.keys(e))e[t].empty();return e},hasRegion(e){return!!y(this._regions,e)},getRegion(e){return y(this._regions,e)},_getRegions(){let e={};for(let t of Object.keys(this._regions))v(e,this._regions[t],t);return e},getRegions(){return this._getRegions()},showChildView(e,t,n){return en(this,e).show(t,n),t},detachChildView(e){return en(this,e).detachView()},getChildView(e){return en(this,e).currentView}},on=[`attributes`,`behaviors`,`childViewEventPrefix`,`childViewEvents`,`childViewTriggers`,`className`,`collection`,`collectionEvents`,`el`,`events`,`id`,`model`,`modelEvents`,`regionClass`,`regions`,`stateEvents`,`tagName`,`template`,`templateContext`,`triggers`,`ui`];function sn(e,t){return t.currentView&&e.push(t.currentView),e}var cn=function(e){this.cid=p(this.cidPrefix),this._setOptions(e,on),this.preinitialize.apply(this,arguments),this.mergeOptions(e,Jt),this._initViewEvents(),this.el=this._getEl(),this._isRendered=this.Dom.hasContents(this.el),this._isAttached=this._isElAttached(),this._isRendered&&this.bindUIElements(),this.delegateEvents(),this._isAttached&&this.monitorViewEvents!==!1&&this.Dom.notifyAttach?.(this.el),ot(this),this._initState(e),this._initBehaviors(),this._initRegions(),this._buildEventProxies(),this.initialize.apply(this,arguments),this._isDestroyed||this._isDestroying||(this._initStateEvents(),this.delegateEntityEvents(),this._triggerEventOnBehaviors(`initialize`,this,e))};Object.assign(cn,{extend:Ge,setRenderer:Xt,setDomApi:St,setEventDelegator:Bt,setDataApi:Kt,setStateApi:ut}),Object.assign(cn.prototype,Yt,an,{cidPrefix:`mnv`,render(){if(this._isDestroyed)return this;let e=this.getTemplate();return e===!1||(this.triggerMethod(`before:render`,this),this._isRendered&&this._reInitRegions(),this._renderTemplate(e),this.bindUIElements(),this._isRendered=!0,this.triggerMethod(`render`,this)),this},_removeChildren(){this.removeRegions()},_getImmediateChildren(){let e=[];for(let t of Object.keys(this._regions))sn(e,this._regions[t]);return e}});var ln=`CollectionViewError`;function un(){return Object.create(null)}var dn=function(e=qt){this.Data=e,this._init()};function fn(e){if(!Number.isInteger(e)||e<0)throw new o({code:`MN0024`,name:ln,message:`ChildViewContainer count must be a nonnegative integer.`});return e}function pn(e,t,n){return n.model!=null&&e.has(n.model,t)?e.get(n.model,t):void 0}function mn(e,t){let n=e.criteria,r=t.criteria;if(n!==r){if(n>r||n===void 0)return 1;if(n<r||r===void 0)return-1}return e.index-t.index}function hn(e,t,n){let r=e.map((e,r)=>({criteria:t.call(n,e),index:r,view:e}));return r.sort(mn),r.map(({view:e})=>e)}Object.assign(dn.prototype,{each(e,t){let n=this._views.length;for(let r=0;r<n;r++)e.call(t,this._views[r],r);return this},map(e,t){let n=this._views.length,r=Array(n);for(let i=0;i<n;i++)r[i]=e.call(t,this._views[i],i);return r},reduce(e,t,n){let r=this._views.length,i=arguments.length>1,a=0,s=t;if(!i){if(!r)throw new o({code:`MN0024`,name:ln,message:`Reduce of empty ChildViewContainer with no initial value.`});s=this._views[a++]}for(;a<r;a++)s=e.call(n,s,this._views[a],a);return s},find(e,t){let n=this._views.length;for(let r=0;r<n;r++){let n=this._views[r];if(e.call(t,n,r))return n}},filter(e,t){let n=[],r=this._views.length;for(let i=0;i<r;i++){let r=this._views[i];e.call(t,r,i)&&n.push(r)}return n},reject(e,t){let n=[],r=this._views.length;for(let i=0;i<r;i++){let r=this._views[i];e.call(t,r,i)||n.push(r)}return n},every(e,t){let n=this._views.length;for(let r=0;r<n;r++)if(!e.call(t,this._views[r],r))return!1;return!0},some(e,t){let n=this._views.length;for(let r=0;r<n;r++)if(e.call(t,this._views[r],r))return!0;return!1},contains(e){return this._views.indexOf(e)!==-1},invoke(e,...t){let n=this._views.length,r=Array(n);for(let i=0;i<n;i++){let n=this._views[i],a=n[e];r[i]=a.apply(n,t)}return r},toArray(){return this._views.slice()},first(e){return e===void 0?this._views[0]:this._views.slice(0,fn(e))},initial(e=1){let t=Math.max(this._views.length-fn(e),0);return this._views.slice(0,t)},rest(e=1){return this._views.slice(fn(e))},last(e){if(e===void 0)return this._views[this._views.length-1];let t=Math.max(this._views.length-fn(e),0);return this._views.slice(t)},without(...e){let t=[],n=this._views.length;for(let r=0;r<n;r++){let n=this._views[r];e.indexOf(n)===-1&&t.push(n)}return t},isEmpty(){return this._views.length===0},pluck(e){let t=this._views.length,n=Array(t);for(let r=0;r<t;r++)n[r]=this._views[r][e];return n},partition(e,t){let n=[],r=[],i=this._views.length;for(let a=0;a<i;a++){let i=this._views[a];(e.call(t,i,a)?n:r).push(i)}return[n,r]},_init(){this._views=[],this._viewsByCid=un(),this._indexByModel=new Map,this._keyByView=new Map,this._updateLength()},_add(e,t=this._views.length){this._addViewIndexes(e),t===this._views.length?this._views.push(e):this._views.splice(t,0,e),this._updateLength()},_addViewIndexes(e){if(this._viewsByCid[e.cid]=e,e.model!=null){let t=this.Data.key(e.model);this._indexByModel.set(t,e),this._keyByView.set(e,t)}},_sort(e,t){return typeof e==`string`?this._sortBy(t=>pn(this.Data,e,t)):e.length===1?this._sortBy(e,t):this._views.sort(e.bind(t))},_sortBy(e,t){let n=hn(this._views,e,t);return this._set(n),n},_set(e,t){if(e!==this._views&&(this._views.length=0,this._views.push.apply(this._views,e)),t){this._viewsByCid=un(),this._indexByModel=new Map,this._keyByView=new Map;for(let t of e)this._addViewIndexes(t);this._updateLength()}},_swap(e,t){let n=this.findIndexByView(e),r=this.findIndexByView(t);if(n===-1||r===-1)return;let i=this._views[n];this._views[n]=this._views[r],this._views[r]=i},findByModel(e){return this._indexByModel.get(this.Data.key(e))},findByKey(e){return this._indexByModel.get(e)},findByIndex(e){return this._views[e]},findIndexByView(e){return this._views.indexOf(e)},findByCid(e){return this._viewsByCid[e]},hasView(e){return this.findByCid(e.cid)===e},_remove(e){if(!this.hasView(e))return;if(e.model!=null){let t=this._keyByView.get(e);this._indexByModel.get(t)===e&&this._indexByModel.delete(t),this._keyByView.delete(e)}delete this._viewsByCid[e.cid];let t=this.findIndexByView(e);this._views.splice(t,1),this._updateLength()},_updateLength(){this.length=this._views.length}}),dn.prototype[Symbol.iterator]=function(){return this._views[Symbol.iterator]()};var gn=`CollectionViewError`;function _n(e,t){return e===t||Object.is(e,t)}function vn(e){throw new o({code:`MN0039`,name:gn,message:e})}function yn(e,t,n){let r=e.models(t),i=new Set,a=new Map,o=Array(r.length);for(let t=0;t<r.length;t++){let s=r[t],c=e.key(s);c??vn(`DataApi.key() returned a missing key for model at index ${t}.`),i.has(c)&&vn(a.has(s)?`The same model appears more than once in the collection (index ${t}). Each model must appear only once.`:`DataApi.key() returned duplicate key "${String(c)}" for distinct models (index ${t}). Return a unique key for each model.`);let l=n?.get(s);l&&!_n(l.key,c)&&vn(`DataApi.key() changed while a model remained in the CollectionView.`);let u={model:s,key:c};o[t]=u,i.add(c),a.set(s,u)}return{entries:o,models:a}}function bn(e,t,n){if(e.kind!==`update`)return e;let r=new Set(e.added),i=new Set(e.removed);return{kind:`update`,added:r.size?n.entries.filter(e=>r.has(e.model)):[],removed:i.size?t.entries.filter(e=>i.has(e.model)):[],updated:e.updated.map(e=>({key:n.models.get(e.current).key,previous:e.previous,current:e.current}))}}function xn(e,t){return e.childElementCount!==t.length||!t.every(t=>t.el.parentNode===e)?!1:e.childNodes.length===t.length||Array.from(e.childNodes).every(e=>e.nodeType===1||e.nodeType===3&&!/[^\t\n\f\r ]/.test(e.textContent))}function Sn(e,t){let n=Object.keys(t),r=n.length,i=Array(r);for(let e=0;e<r;e++)i[e]=t[n[e]];return function(t){let a=t.model;if(a==null)return r===0;for(let t=0;t<r;t++){let r=n[t];if(!e.has(a,r)||i[t]!==e.get(a,r))return!1}return!0}}var Cn=`RegionClass.attributes.behaviors.childView.childViewContainer.childViewEventPrefix.childViewEvents.childViewOptions.childViewTriggers.className.collection.collectionEvents.el.emptyView.emptyViewOptions.events.id.model.modelEvents.stateEvents.sortWithCollection.tagName.template.templateContext.triggers.ui.viewComparator.viewFilter`.split(`.`),wn=function(e){this.cid=p(this.cidPrefix),this._setOptions(e,Cn),this.preinitialize.apply(this,arguments),this.mergeOptions(e,Jt),this._initViewEvents(),this.el=this._getEl(),this._isAttached=this._isElAttached(),this.delegateEvents(),this._isAttached&&this.monitorViewEvents!==!1&&this.Dom.notifyAttach?.(this.el),ot(this),this._initState(e),this._initChildViewStorage(),this._initBehaviors(),this._buildEventProxies(),this.initialize.apply(this,arguments),this._isDestroyed||this._isDestroying||(this._initStateEvents(),this.getEmptyRegion(),this.delegateEntityEvents(),this._triggerEventOnBehaviors(`initialize`,this,e))};Object.assign(wn,{extend:Ge,setRenderer:Xt,setDomApi:St,setEventDelegator:Bt,setDataApi:Kt,setStateApi:ut}),Object.assign(wn.prototype,Yt,{cidPrefix:`mncv`,sortWithCollection:!0,_initChildViewStorage(){this._children=new dn(this.Data),this.children=new dn(this.Data)},getEmptyRegion(){if(this._isDestroyed&&this._emptyRegion)return this._emptyRegion;let e=this.container||this.el;if(this._emptyRegion&&!this._emptyRegion.isDestroyed())return this._emptyRegion._setElement(e),this._emptyRegion;let t=this.RegionClass||g;return this._emptyRegion=new t({el:e,replaceElement:!1}),this._emptyRegion._parentView=this,this._emptyRegion},_initialEvents(){this._isRendered||this._dataObserverCleanup||(this._dataObserverCleanup=this.Data.observeCollection(this.collection,this._onCollectionChange,this))},_onCollectionChange(e){if(this._isDestroying||this._isDestroyed)return;let t=this._collectionObservedSnapshot||this._collectionSnapshot,n=yn(this.Data,this.collection,t.models),r={change:bn(e,t,n),snapshot:n};if(this._collectionObservedSnapshot=n,this._collectionChangeQueue){this._collectionChangeQueue.push(r);return}let i=this._collectionChangeQueue=[r];try{for(;i.length;){let{change:e,snapshot:t}=i[0];e.kind===`reorder`?this._onCollectionReorder():e.kind===`reset`?this._onCollectionReset(t):this._onCollectionUpdate(e),this._collectionSnapshot=t,i.shift()}}finally{this._collectionChangeQueue=void 0,this._collectionObservedSnapshot=void 0}},_onCollectionReorder(){this._isDestroying||this._isDestroyed||this.sortWithCollection&&this.sort()},_onCollectionReset(e){this._isDestroying||this._isDestroyed||(this._destroyChildren(),this._addChildModels(e.entries),this.sort())},_onCollectionUpdate(e){if(this._isDestroying||this._isDestroyed)return;let t=[];for(let{key:n,previous:r,current:i}of e.updated){if(r===i)continue;let e=this._children.findByKey(n);e&&t.push({current:i,view:e})}let n=t.map(({current:e})=>this._createChildView(e)),r=[],i=0;for(let{key:t}of e.removed){let e=this._children.findByKey(t);e&&(this._removeChild(e),r.push(e))}for(let{model:t,key:n}of e.added){if(this._children.findByKey(n)?.model===t)continue;let e=this._createChildView(t);this._addChild(e)}for(let{view:e}of t){let t=this._children.findIndexByView(e);this._removeChild(e),r.push(e);let a=n[i++];this._addChild(a,t)}this._detachChildren(r),this.sort(),this._removeChildViews(r)},_setChildrenFromSnapshot(e){let t=e.entries.map(({key:e})=>this._children.findByKey(e)).filter(Boolean),n=new Set(t),r=this._children._views.filter(e=>!n.has(e)),i=t.concat(r);this._children._set(i)},_removeChild(e){this.triggerMethod(`before:remove:child`,this,e),this.children._remove(e),this._children._remove(e),this.triggerMethod(`remove:child`,this,e)},_addChildModels(e){for(let{model:t}of e)this._addChild(this._createChildView(t))},_createChildView(e){let t=this._getChildView(e),n=this._getChildViewOptions(e);return this.buildChildView(e,t,n)},_addChild(e,t,n){this.triggerMethod(`before:add:child`,this,e),this._setupChildView(e),this._children._add(e,t),this.children._add(e,t),n&&(e._isShown=_t(e.el,this.Dom,this.el)&&(!this._isAttached||this.monitorViewEvents===!1||e._isAttached)),this.triggerMethod(`add:child`,this,e)},_getChildView(e){let t=this.childView;if(!t)throw new o({code:`MN0011`,name:gn,message:`A "childView" must be specified`});return this._getView(t,e)},_getView(e,t){return yt(e)?e:e.call(this,t)},_getChildViewOptions(e){return typeof this.childViewOptions==`function`?this.childViewOptions(e):this.childViewOptions},buildChildView(e,t,n){return new t(n==null?{model:e}:{model:e,...n})},_setupChildView(e){e._parent=this,e.on(`destroy`,this.removeChildView,this),this._proxyChildViewEvents(e)},_getImmediateChildren(){let e=this.children._views.filter(e=>e._isShown),t=this._emptyRegion?.currentView;return t?[...e,t]:e},render(){if(this._isDestroyed)return this;this.triggerMethod(`before:render`,this),this._destroyChildren(),this.collection!=null&&(this._collectionSnapshot=yn(this.Data,this.collection),this._addChildModels(this._collectionSnapshot.entries),this._initialEvents());let e=this.getTemplate();return e&&(this._renderTemplate(e),this.bindUIElements()),this._getChildViewContainer(),this.sort(),this._isRendered=!0,this.triggerMethod(`render`,this),this},_getChildViewContainer(){let e=s(this,`childViewContainer`);if(this.container=e?this.$(e)[0]:this.el,!this.container)throw new o({code:`MN0013`,name:gn,message:`The specified "childViewContainer" was not found: ${e}`})},sort(){return this._sortChildren(),this.filter(),this},_sortChildren(){if(!this._children.length)return;let e=this.getComparator(),t=this._collectionChangeQueue?.[0];if(e&&this.triggerMethod(`before:sort`,this),t&&this.sortWithCollection&&e!==Tn&&t.change.kind!==`reset`&&this._setChildrenFromSnapshot(t.snapshot),e){if(e===Tn&&this._children.length){let n=new Map,r=t?t.snapshot.entries.map(e=>e.model):this.Data.models(this.collection);for(let e=0;e<r.length;e++)n.set(r[e],e);e=e=>n.get(e.model)??-1}this._children._sort(e,this),this.triggerMethod(`sort`,this)}},setComparator(e,{preventRender:t}={}){let n=this.viewComparator!==e&&!t;return this.viewComparator=e,n&&this.sort(),this},removeComparator(e){return this.setComparator(null,e)},getComparator(){return this.viewComparator?this.viewComparator:!this.sortWithCollection||this.viewComparator===!1||this.collection==null?!1:this._viewComparator},_viewComparator(e){return this.Data.models(this.collection).indexOf(e.model)},filter(){return this._isDestroyed||(this._filterChildren(),this._renderChildren()),this},_filterChildren(){if(!this._children.length)return;let e=this._getFilter();if(!e){let e=this.children.length!==this._children.length;this.children._set(this._children._views,e);return}this.triggerMethod(`before:filter`,this);let t=[],n=[],r=this._children._views,i=r.length;for(let a=0;a<i;a++){let i=r[a];(e.call(this,i,a,r)?t:n).push(i)}this._detachChildren(n),this.children._set(t,!0),this.triggerMethod(`filter`,this,t,n)},_getFilter(){let e=this.getFilter();return e?typeof e==`function`?e:typeof e==`string`?t=>t.model!=null&&this.Data.has(t.model,e)&&this.Data.get(t.model,e):Sn(this.Data,e):!1},getFilter(){return this.viewFilter},setFilter(e,{preventRender:t}={}){let n=this.viewFilter!==e&&!t;return this.viewFilter=e,n&&this.filter(),this},removeFilter(e){return this.setFilter(null,e)},_detachChildren(e){let t=e.length;for(let n=0;n<t;n++)this._detachChildView(e[n])},_detachChildView(e){let t=e._isAttached&&this.monitorViewEvents!==!1;t&&e.triggerMethod(`before:detach`,e),this.detachHtml(e),t&&(e._isAttached=!1,e.triggerMethod(`detach`,e)),e._isShown=!1},detachHtml(e){this.Dom.detachEl(e.el)},_renderChildren(){let e=this.children._views;if(this.triggerMethod(`before:render:children`,this,e),this.isEmpty())this._showEmptyView();else{this._destroyEmptyView();let t=this.container.ownerDocument,n=t.activeElement,r=n&&typeof n.selectionStart==`number`&&{end:n.selectionEnd,start:n.selectionStart,direction:n.selectionDirection};for(let t of e)bt(t);let i=e.filter(e=>!e._isShown||e.el.parentNode!==this.container);if(i.length&&this._attachChildren(this._getBuffer(i),i),i.length!==e.length&&i.every(e=>e.el.parentNode===this.container)){let t,n=this.container.firstChild,r=this.container.lastChild,i=0,a=e.length-1;for(;i<=a;){let o=e[i].el;if(n!==o)for(t||=new Set(e.map(e=>e.el));n&&!t.has(n);)n=n.nextSibling;if(o===n){n=n.nextSibling,i++;continue}for(;r&&!t.has(r);)r=r.previousSibling;let s=e[a].el;s===r?(r=r.previousSibling,a--):s===n?(n=n.nextSibling,this.Dom.moveEl(s,this.container,r.nextSibling),a--):o===r?(r=r.previousSibling,this.Dom.moveEl(o,this.container,n),i++):(this.Dom.moveEl(o,this.container,n),i++)}}n&&n.isConnected&&t.activeElement!==n&&e.some(e=>e.el.contains(n))&&(n.focus({preventScroll:!0}),r&&n.setSelectionRange(r.start,r.end,r.direction))}this.triggerMethod(`render:children`,this,e)},_getBuffer(e){let t=this.Dom.createBuffer(),n=e.length;for(let r=0;r<n;r++){let n=e[r];n._isShown=!0,this.Dom.appendContents(t,n.el)}return t},_attachChildren(e,t){t=this._isAttached&&this.monitorViewEvents!==!1?t:[];let n=t.length;for(let e=0;e<n;e++){let n=t[e];n._isAttached||n.triggerMethod(`before:attach`,n)}this.attachHtml(e,this.container);let r=t.length;for(let e=0;e<r;e++){let n=t[e];n._isAttached||(n._isAttached=!0,n.triggerMethod(`attach`,n))}},attachHtml(e,t){this.Dom.appendContents(t,e)},isEmpty(){return!this.children.length},_showEmptyView(){for(let e of this.children._views)e._isShown&&this._detachChildView(e);let e=this._getEmptyView();if(!e){this._destroyEmptyView();return}let t=this._getEmptyViewOptions();this.getEmptyRegion().show(new e(t))},_getEmptyView(){let e=this.emptyView;if(e!=null&&e!==!1)return yt(e)?e:e.call(this)},_destroyEmptyView(){let e=this.getEmptyRegion();e.hasView()&&e.empty()},_getEmptyViewOptions(){let e=this.emptyViewOptions||this.childViewOptions;return typeof e==`function`?e.call(this):e},swapChildViews(e,t){if(!this._children.hasView(e)||!this._children.hasView(t))throw new o({code:`MN0015`,name:gn,message:`Both views must be children of the collection view to swap.`});this._children._swap(e,t);let n=e.el,r=t.el,i=n.parentNode,a=r.parentNode;if(n!==r&&i&&a){let e=n.nextSibling,t=r.nextSibling;r!==e&&this.Dom.moveEl(r,i,e),n!==t&&this.Dom.moveEl(n,a,t)}return this.children.hasView(e)===this.children.hasView(t)?this.children._swap(e,t):this.filter(),this},addChildView(e,t,n={}){if(this._isDestroying||this._isDestroyed||!e||e._isDestroyed)return e;if(e._parent)throw new o({code:`MN0003`,name:gn,message:`View is already managed by an Application, Region, or CollectionView`});let r=typeof t;t!==null&&(r===`object`||r===`function`)&&(n=t),n.index!=null&&(t=n.index),this._isRendered||this.render();let i=typeof t==`number`?t:void 0;return this._addChild(e,i,n.preventRender),n.preventRender?(e._parent===this&&this.children.hasView(e)&&(e._isShown||_t(e.el,this.Dom,this.el))&&(e._isShown=!0,this._isAttached&&this.monitorViewEvents!==!1&&!e._isAttached&&(e.triggerMethod(`before:attach`,e),e._isAttached=!0,e.triggerMethod(`attach`,e))),e):(i===void 0?this.sort():this._renderChildren(),e)},detachChildView(e){return this.removeChildView(e,{shouldDetach:!0}),e},removeChildView(e,t){return!e||!this._children.hasView(e)||(this._removeChildView(e,t),this._removeChild(e),this.isEmpty()&&this._showEmptyView()),e},_removeChildViews(e){for(let t of e)this._removeChildView(t)},_removeChildView(e,{shouldDetach:t}={}){e.off(`destroy`,this.removeChildView,this),t?this._detachChildView(e):this._destroyChildView(e),this.stopListening(e),e._parent=void 0},_destroyChildView(e){e._isDestroyed||xt(e,this.monitorViewEvents===!1)},_removeChildren(){let e=this.getEmptyRegion();this._destroyChildren(),e.destroy()},_destroyChildren(){if(!this._children.length)return;this.triggerMethod(`before:destroy:children`,this);let e=this._children._views,t=this.container;this.monitorViewEvents===!1&&xn(t,e)&&this.Dom.detachContents(t),this._removeChildViews(e),this._children._init(),this.children._init(),this.triggerMethod(`destroy:children`,this)}});var Tn=wn.prototype._viewComparator,En=[`collectionEvents`,`events`,`modelEvents`,`stateEvents`,`triggers`,`ui`],Dn=function(e,t){this.view=t,this._setOptions(e,En),this.cid=p(this.cidPrefix),this._initViewEvents(),this.el=t.el,this._initState(e),this.ui={...s(this,`ui`),...Nt.call(t)},this.listenTo(t,`all`,this.triggerMethod),this.initialize.apply(this,arguments),this._initStateEvents(),this._isDestroyed||this._delegateViewEvents(this.view)};Object.assign(Dn,{extend:Ge,setEventDelegator:Bt,setStateApi:ut}),Object.assign(Dn.prototype,m,Mt,pt,zt,Wt,{cidPrefix:`mnb`,$(){return this.view.$.apply(this.view,arguments)},destroy(){return this._isDestroyed=!0,this._undelegateViewEvents(),this._destroyState(),this.stopListening(),this.view._removeBehavior(this),this._undelegateEntityEvents(),this},bindUIElements(){return this.view._isDestroying||this.view._isDestroyed||this._bindUIElements(),this},unbindUIElements(){return this._unbindUIElements(),this},getUI(e){return this._getUI(e)},delegateEntityEvents(){return this.view._isDestroying||this.view._isDestroyed||this._delegateEntityEvents(this.view.model,this.view.collection,this.view.Data),this},undelegateEntityEvents(){return this._undelegateEntityEvents(),this}});function On(e){return{...e}}On(qt),On(Ct),On(Vt),On(dt);function kn(e,t,n,r){e.setDomApi(r),t.setDomApi(r),n.setDomApi(r)}var An=g,jn=cn,Mn=wn;function Nn(e){kn(Mn,An,jn,e)}var Pn=globalThis.trustedTypes,Fn=Pn?Pn.createPolicy(`mnjs-html`,{createHTML:e=>e}):void 0,x=document,In=()=>x.createComment(``),Ln=e=>e===null||typeof e!=`object`&&typeof e!=`function`,Rn=Array.isArray,zn=(e=>(t,...n)=>({_$mnHtmlType$:e,strings:t,values:n}))(1),Bn=Symbol.for(`mn-html-noChange`),S=Symbol.for(`mn-html-nothing`),Vn=new WeakMap,Hn=x.createTreeWalker(x,129);function Un(e,t){if(!Rn(e)||!e.hasOwnProperty(`raw`))throw Error(`invalid template strings array`);return Fn===void 0?t:Fn.createHTML(t)}var Wn=(e,t,n)=>e===`@`||/^on/i.test(t)&&(e===void 0||(e===`.`?t===t.toLowerCase()&&t in n:t.toLowerCase()in n));function Gn(e,t,n=e,r){if(t===Bn)return t;let i=r===void 0?n._$d:n._$8?.[r],a=Ln(t)?void 0:t._$mnHtmlDirective$;return i?.constructor!==a&&(a===void 0?i=void 0:(i=new a(e),i._$5(r)),r===void 0?n._$d=i:(n._$8??=[])[r]=i),i!==void 0&&(t=Gn(e,i._$7(e,t.values),i,r)),t}var Kn=class{constructor(e,t){this._$e=[],this._$f=e,this._$g=t}get parentNode(){return this._$g.parentNode}_$h(){let{el:{content:e},parts:t}=this._$f,n=x.importNode(e,!0);Hn.currentNode=n;let r=Hn.nextNode(),i=0,a=0,o=t[0];for(;o!==void 0;){if(i===o.index){let e;o.type===2?e=new qn(r,r.nextSibling,this):o.type===1&&(e=new o.ctor(r,o.name,o.strings)),this._$e.push(e),o=t[++a]}i!==o?.index&&(r=Hn.nextNode(),i++)}return Hn.currentNode=x,n}_$i(e){let t=0;for(let n of this._$e)n!==void 0&&(n.strings===void 0?n._$2(e[t]):(n._$2(e,n,t),t+=n.strings.length-2)),t++}},qn=class e{constructor(e,t,n){this.type=2,this._$3=S,this._$0=e,this._$1=t,this._$g=n}get parentNode(){let e=this._$0.parentNode,t=this._$g;return t!==void 0&&e?.nodeType===11&&(e=t.parentNode),e}get startNode(){return this._$0}get endNode(){return this._$1}_$2(e,t=this){e=Gn(this,e,t),Ln(e)?e===S||e==null||e===``?(this._$3!==S&&this._$4(),this._$3=S):e!==this._$3&&e!==Bn&&this._$j(e):e._$mnHtmlType$===void 0?e.nodeType===void 0?(e=>Rn(e)||typeof e?.[Symbol.iterator]==`function`)(e)?this._$m(e):this._$j(e):this._$l(e):this._$k(e)}_$n(e){return this._$0.parentNode.insertBefore(e,this._$1)}_$l(e){this._$3!==e&&(this._$4(),this._$3=S,this._$3=this._$n(e))}_$j(e){this._$3!==S&&Ln(this._$3)?this._$0.nextSibling.data=e:this._$l(x.createTextNode(e)),this._$3=e}_$k(e){let{values:t}=e,n=this._$o(e);if(this._$3?._$f===n)this._$3._$i(t);else{let e=new Kn(n,this),r=e._$h();e._$i(t),this._$l(r),this._$3=e}}_$o(e){let t=Vn.get(e.strings);return t===void 0&&Vn.set(e.strings,t=function(e){return new sr(e)}(e)),t}_$m(t){Rn(this._$3)||(this._$4(),this._$3=[]);let n=this._$3,r,i=0;for(let a of t)i===n.length?n.push(r=new e(this._$n(In()),this._$n(In()),this)):r=n[i],r._$2(a),i++;i<n.length&&(this._$4(r&&r._$1.nextSibling),n.length=i)}_$4(e=this._$0.nextSibling){for(;e!==this._$1;){let t=e.nextSibling;e.remove(),e=t}}},Jn=class{get tagName(){return this.element.tagName}constructor(e,t,n){this.type=1,this._$3=S,this.element=e,this.name=t,n.length>2||n[0]!==``||n[1]!==``?(this._$3=Array(n.length-1).fill(new String),this.strings=n):this._$3=S}_$2(e,t=this,n){let r=this.strings,i=!1;if(r===void 0)e=Gn(this,e,t,0),i=!Ln(e)||e!==this._$3&&e!==Bn,i&&(this._$3=e);else{let a=e,o,s;for(e=r[0],o=0;o<r.length-1;o++)s=Gn(this,a[n+o],t,o),s===Bn&&(s=this._$3[o]),i||=!Ln(s)||s!==this._$3[o],s===S?e=S:e!==S&&(e+=(s??``)+r[o+1]),this._$3[o]=s}i&&this._$p(e)}_$p(e){e===S?this.element.removeAttribute(this.name):this.element.setAttribute(this.name,e??``)}},Yn=class extends Jn{constructor(){super(...arguments),this.type=3}_$p(e){this.element[this.name]=e===S?void 0:e}},Xn=class extends Jn{constructor(){super(...arguments),this.type=4}_$p(e){this.element.toggleAttribute(this.name,!!e&&e!==S)}},Zn=x.createTreeWalker(x,129),Qn=`$lit$`,C=`lit$${Math.random().toFixed(9).slice(2)}$`,$n=`?`+C,er=`<${$n}>`,tr=`[ 	
\f\r]`,w=/<(?:(!--|\/[^a-zA-Z])|(\/?[a-zA-Z][^>\s]*)|(\/?$))/g,nr=/--!?>/g,rr=/>/g,T=RegExp(`>|${tr}(?:([^\\s"'>=/]+)(${tr}*=${tr}*(?:[^ \t\n\f\r"'\`<>=]|("|')|))|$)`,`g`),ir=/'/g,ar=/"/g,or=/^(?:script|style|textarea|title)$/i,sr=class{constructor({strings:e,_$mnHtmlType$:t}){let n;this.parts=[];let r=0,i=0,a=e.length-1,o=this.parts,[s,c]=((e,t)=>{let n=e.length-1,r=[],i,a=t===2?`<svg>`:``,o=w;for(let t=0;t<n;t++){let n=e[t],s,c,l=-1,u=0;for(;u<n.length&&(o.lastIndex=u,c=o.exec(n),c!==null);)u=o.lastIndex,o===w?c[1]===`!--`?n[u]===`>`?u++:n[u]===`-`&&n[u+1]===`>`?u+=2:o=nr:c[1]===void 0?c[2]===void 0?c[3]!==void 0&&(o=T):(or.test(c[2])&&(i=RegExp(`</${c[2]}(?=[ \t\n\f\r/>])`,`gi`)),o=T):o=rr:o===T?c[0]===`>`?(o=i??w,l=-1):c[1]===void 0?l=-2:(l=o.lastIndex-c[2].length,s=c[1],o=c[3]===void 0?T:c[3]===`"`?ar:ir):o===ar||o===ir?o=T:o===nr||o===rr?o=w:(o=T,i=void 0);let d=o===T&&e[t+1].startsWith(`/>`)?` `:``;a+=o===w?n+er:l>=0?(r.push(s),n.slice(0,l)+Qn+n.slice(l)+C+d):n+C+(l===-2?t:d)}return[Un(e,a+(e[n]||`<?>`)+(t===2?`</svg>`:``)),r]})(e,t);this.el=(e=>{let t=x.createElement(`template`);return t.innerHTML=e,t})(s),Zn.currentNode=this.el.content;try{if(t===2){let e=this.el.content.firstChild;e.replaceWith(...e.childNodes)}for(;(n=Zn.nextNode())!==null&&o.length<a;){if(n.nodeType===1){if(n.hasAttributes()){for(let e of n.getAttributeNames())if(e.endsWith(Qn)){let t=c[i++],a=n.getAttribute(e).split(C),s=/([.?@])?(.*)/.exec(t);if(Wn(s[1],s[2],n))throw Error(`MN_HTML_EVENT_BINDING: ${t} is not supported; use Marionette events or triggers.`);o.push({type:1,index:r,name:s[2],strings:a,ctor:s[1]===`.`?Yn:s[1]===`?`?Xn:Jn}),n.removeAttribute(e)}else if(e.startsWith(C))throw Error(`MN_HTML_ELEMENT_BINDING: bind a child, attribute, property or boolean; use Marionette ui or a child View for element access.`)}if(or.test(n.tagName)){let e=n.textContent.split(C),t=e.length-1;if(t>0){n.textContent=Pn?Pn.emptyScript:``;for(let i=0;i<t;i++)n.append(e[i],In()),Zn.nextNode(),o.push({type:2,index:++r});n.append(e[t],In())}}}else if(n.nodeType===8){if(n.data===$n)o.push({type:2,index:r});else{let e=-1;for(;(e=n.data.indexOf(C,e+1))!==-1;)o.push({type:7,index:r}),e+=C.length-1}}r++}}finally{Zn.currentNode=x}}},cr=new WeakMap;function lr(e,t){let n=cr.get(e);if(!n){let t=e.ownerDocument.createComment(``),r=e.ownerDocument.createComment(``);e.replaceChildren(t,r),n=new qn(t,r,void 0),cr.set(e,n)}n._$2(t)}var ur={setContents:lr,detachContents:function(e){cr.delete(e),e.replaceChildren()}},dr=globalThis,fr=dr.ShadowRoot&&(dr.ShadyCSS===void 0||dr.ShadyCSS.nativeShadow)&&`adoptedStyleSheets`in Document.prototype&&`replace`in CSSStyleSheet.prototype,pr=Symbol(),mr=new WeakMap,hr=class{constructor(e,t,n){if(this._$cssResult$=!0,n!==pr)throw Error("CSSResult is not constructable. Use `unsafeCSS` or `css` instead.");this.cssText=e,this.t=t}get styleSheet(){let e=this.o,t=this.t;if(fr&&e===void 0){let n=t!==void 0&&t.length===1;n&&(e=mr.get(t)),e===void 0&&((this.o=e=new CSSStyleSheet).replaceSync(this.cssText),n&&mr.set(t,e))}return e}toString(){return this.cssText}},gr=e=>new hr(typeof e==`string`?e:e+``,void 0,pr),E=(e,...t)=>new hr(e.length===1?e[0]:t.reduce((t,n,r)=>t+(e=>{if(!0===e._$cssResult$)return e.cssText;if(typeof e==`number`)return e;throw Error(`Value passed to 'css' function must be a 'css' function result: `+e+`. Use 'unsafeCSS' to pass non-literal values, but take care to ensure page security.`)})(n)+e[r+1],e[0]),e,pr),_r=(e,t)=>{if(fr)e.adoptedStyleSheets=t.map(e=>e instanceof CSSStyleSheet?e:e.styleSheet);else for(let n of t){let t=document.createElement(`style`),r=dr.litNonce;r!==void 0&&t.setAttribute(`nonce`,r),t.textContent=n.cssText,e.appendChild(t)}},vr=fr?e=>e:e=>e instanceof CSSStyleSheet?(e=>{let t=``;for(let n of e.cssRules)t+=n.cssText;return gr(t)})(e):e,{is:yr,defineProperty:br,getOwnPropertyDescriptor:xr,getOwnPropertyNames:Sr,getOwnPropertySymbols:Cr,getPrototypeOf:wr}=Object,Tr=globalThis,Er=Tr.trustedTypes,Dr=Er?Er.emptyScript:``,Or=Tr.reactiveElementPolyfillSupport,D=(e,t)=>e,kr={toAttribute(e,t){switch(t){case Boolean:e=e?Dr:null;break;case Object:case Array:e=e==null?e:JSON.stringify(e)}return e},fromAttribute(e,t){let n=e;switch(t){case Boolean:n=e!==null;break;case Number:n=e===null?null:Number(e);break;case Object:case Array:try{n=JSON.parse(e)}catch{n=null}}return n}},Ar=(e,t)=>!yr(e,t),jr={attribute:!0,type:String,converter:kr,reflect:!1,useDefault:!1,hasChanged:Ar};Symbol.metadata??=Symbol(`metadata`),Tr.litPropertyMetadata??=new WeakMap;var O=class extends HTMLElement{static addInitializer(e){this._$Ei(),(this.l??=[]).push(e)}static get observedAttributes(){return this.finalize(),this._$Eh&&[...this._$Eh.keys()]}static createProperty(e,t=jr){if(t.state&&(t.attribute=!1),this._$Ei(),this.prototype.hasOwnProperty(e)&&((t=Object.create(t)).wrapped=!0),this.elementProperties.set(e,t),!t.noAccessor){let n=Symbol(),r=this.getPropertyDescriptor(e,n,t);r!==void 0&&br(this.prototype,e,r)}}static getPropertyDescriptor(e,t,n){let{get:r,set:i}=xr(this.prototype,e)??{get(){return this[t]},set(e){this[t]=e}};return{get:r,set(t){let a=r?.call(this);i?.call(this,t),this.requestUpdate(e,a,n)},configurable:!0,enumerable:!0}}static getPropertyOptions(e){return this.elementProperties.get(e)??jr}static _$Ei(){if(this.hasOwnProperty(D(`elementProperties`)))return;let e=wr(this);e.finalize(),e.l!==void 0&&(this.l=[...e.l]),this.elementProperties=new Map(e.elementProperties)}static finalize(){if(this.hasOwnProperty(D(`finalized`)))return;if(this.finalized=!0,this._$Ei(),this.hasOwnProperty(D(`properties`))){let e=this.properties,t=[...Sr(e),...Cr(e)];for(let n of t)this.createProperty(n,e[n])}let e=this[Symbol.metadata];if(e!==null){let t=litPropertyMetadata.get(e);if(t!==void 0)for(let[e,n]of t)this.elementProperties.set(e,n)}this._$Eh=new Map;for(let[e,t]of this.elementProperties){let n=this._$Eu(e,t);n!==void 0&&this._$Eh.set(n,e)}this.elementStyles=this.finalizeStyles(this.styles)}static finalizeStyles(e){let t=[];if(Array.isArray(e)){let n=new Set(e.flat(1/0).reverse());for(let e of n)t.unshift(vr(e))}else e!==void 0&&t.push(vr(e));return t}static _$Eu(e,t){let n=t.attribute;return!1===n?void 0:typeof n==`string`?n:typeof e==`string`?e.toLowerCase():void 0}constructor(){super(),this._$Ep=void 0,this.isUpdatePending=!1,this.hasUpdated=!1,this._$Em=null,this._$Ev()}_$Ev(){this._$ES=new Promise(e=>this.enableUpdating=e),this._$AL=new Map,this._$E_(),this.requestUpdate(),this.constructor.l?.forEach(e=>e(this))}addController(e){(this._$EO??=new Set).add(e),this.renderRoot!==void 0&&this.isConnected&&e.hostConnected?.()}removeController(e){this._$EO?.delete(e)}_$E_(){let e=new Map,t=this.constructor.elementProperties;for(let n of t.keys())this.hasOwnProperty(n)&&(e.set(n,this[n]),delete this[n]);e.size>0&&(this._$Ep=e)}createRenderRoot(){let e=this.shadowRoot??this.attachShadow(this.constructor.shadowRootOptions);return _r(e,this.constructor.elementStyles),e}connectedCallback(){this.renderRoot??=this.createRenderRoot(),this.enableUpdating(!0),this._$EO?.forEach(e=>e.hostConnected?.())}enableUpdating(e){}disconnectedCallback(){this._$EO?.forEach(e=>e.hostDisconnected?.())}attributeChangedCallback(e,t,n){this._$AK(e,n)}_$ET(e,t){let n=this.constructor.elementProperties.get(e),r=this.constructor._$Eu(e,n);if(r!==void 0&&!0===n.reflect){let i=(n.converter?.toAttribute===void 0?kr:n.converter).toAttribute(t,n.type);this._$Em=e,i==null?this.removeAttribute(r):this.setAttribute(r,i),this._$Em=null}}_$AK(e,t){let n=this.constructor,r=n._$Eh.get(e);if(r!==void 0&&this._$Em!==r){let e=n.getPropertyOptions(r),i=typeof e.converter==`function`?{fromAttribute:e.converter}:e.converter?.fromAttribute===void 0?kr:e.converter;this._$Em=r;let a=i.fromAttribute(t,e.type);this[r]=a??this._$Ej?.get(r)??a,this._$Em=null}}requestUpdate(e,t,n,r=!1,i){if(e!==void 0){let a=this.constructor;if(!1===r&&(i=this[e]),n??=a.getPropertyOptions(e),!((n.hasChanged??Ar)(i,t)||n.useDefault&&n.reflect&&i===this._$Ej?.get(e)&&!this.hasAttribute(a._$Eu(e,n))))return;this.C(e,t,n)}!1===this.isUpdatePending&&(this._$ES=this._$EP())}C(e,t,{useDefault:n,reflect:r,wrapped:i},a){n&&!(this._$Ej??=new Map).has(e)&&(this._$Ej.set(e,a??t??this[e]),!0!==i||a!==void 0)||(this._$AL.has(e)||(this.hasUpdated||n||(t=void 0),this._$AL.set(e,t)),!0===r&&this._$Em!==e&&(this._$Eq??=new Set).add(e))}async _$EP(){this.isUpdatePending=!0;try{await this._$ES}catch(e){Promise.reject(e)}let e=this.scheduleUpdate();return e!=null&&await e,!this.isUpdatePending}scheduleUpdate(){return this.performUpdate()}performUpdate(){if(!this.isUpdatePending)return;if(!this.hasUpdated){if(this.renderRoot??=this.createRenderRoot(),this._$Ep){for(let[e,t]of this._$Ep)this[e]=t;this._$Ep=void 0}let e=this.constructor.elementProperties;if(e.size>0)for(let[t,n]of e){let{wrapped:e}=n,r=this[t];!0!==e||this._$AL.has(t)||r===void 0||this.C(t,void 0,n,r)}}let e=!1,t=this._$AL;try{e=this.shouldUpdate(t),e?(this.willUpdate(t),this._$EO?.forEach(e=>e.hostUpdate?.()),this.update(t)):this._$EM()}catch(t){throw e=!1,this._$EM(),t}e&&this._$AE(t)}willUpdate(e){}_$AE(e){this._$EO?.forEach(e=>e.hostUpdated?.()),this.hasUpdated||(this.hasUpdated=!0,this.firstUpdated(e)),this.updated(e)}_$EM(){this._$AL=new Map,this.isUpdatePending=!1}get updateComplete(){return this.getUpdateComplete()}getUpdateComplete(){return this._$ES}shouldUpdate(e){return!0}update(e){this._$Eq&&=this._$Eq.forEach(e=>this._$ET(e,this[e])),this._$EM()}updated(e){}firstUpdated(e){}};O.elementStyles=[],O.shadowRootOptions={mode:`open`},O[D(`elementProperties`)]=new Map,O[D(`finalized`)]=new Map,Or?.({ReactiveElement:O}),(Tr.reactiveElementVersions??=[]).push(`2.1.2`);var Mr=globalThis,Nr=e=>e,Pr=Mr.trustedTypes,Fr=Pr?Pr.createPolicy(`lit-html`,{createHTML:e=>e}):void 0,Ir=`$lit$`,k=`lit$${Math.random().toFixed(9).slice(2)}$`,Lr=`?`+k,Rr=`<${Lr}>`,A=document,j=()=>A.createComment(``),M=e=>e===null||typeof e!=`object`&&typeof e!=`function`,zr=Array.isArray,Br=e=>zr(e)||typeof e?.[Symbol.iterator]==`function`,Vr=`[ 	
\f\r]`,N=/<(?:(!--|\/[^a-zA-Z])|(\/?[a-zA-Z][^>\s]*)|(\/?$))/g,Hr=/-->/g,Ur=/>/g,P=RegExp(`>|${Vr}(?:([^\\s"'>=/]+)(${Vr}*=${Vr}*(?:[^ \t\n\f\r"'\`<>=]|("|')|))|$)`,`g`),Wr=/'/g,Gr=/"/g,Kr=/^(?:script|style|textarea|title)$/i,F=(e=>(t,...n)=>({_$litType$:e,strings:t,values:n}))(1),I=Symbol.for(`lit-noChange`),L=Symbol.for(`lit-nothing`),qr=new WeakMap,R=A.createTreeWalker(A,129);function Jr(e,t){if(!zr(e)||!e.hasOwnProperty(`raw`))throw Error(`invalid template strings array`);return Fr===void 0?t:Fr.createHTML(t)}var Yr=(e,t)=>{let n=e.length-1,r=[],i,a=t===2?`<svg>`:t===3?`<math>`:``,o=N;for(let t=0;t<n;t++){let n=e[t],s,c,l=-1,u=0;for(;u<n.length&&(o.lastIndex=u,c=o.exec(n),c!==null);)u=o.lastIndex,o===N?c[1]===`!--`?o=Hr:c[1]===void 0?c[2]===void 0?c[3]!==void 0&&(o=P):(Kr.test(c[2])&&(i=RegExp(`</`+c[2],`g`)),o=P):o=Ur:o===P?c[0]===`>`?(o=i??N,l=-1):c[1]===void 0?l=-2:(l=o.lastIndex-c[2].length,s=c[1],o=c[3]===void 0?P:c[3]===`"`?Gr:Wr):o===Gr||o===Wr?o=P:o===Hr||o===Ur?o=N:(o=P,i=void 0);let d=o===P&&e[t+1].startsWith(`/>`)?` `:``;a+=o===N?n+Rr:l>=0?(r.push(s),n.slice(0,l)+Ir+n.slice(l)+k+d):n+k+(l===-2?t:d)}return[Jr(e,a+(e[n]||`<?>`)+(t===2?`</svg>`:t===3?`</math>`:``)),r]},Xr=class e{constructor({strings:t,_$litType$:n},r){let i;this.parts=[];let a=0,o=0,s=t.length-1,c=this.parts,[l,u]=Yr(t,n);if(this.el=e.createElement(l,r),R.currentNode=this.el.content,n===2||n===3){let e=this.el.content.firstChild;e.replaceWith(...e.childNodes)}for(;(i=R.nextNode())!==null&&c.length<s;){if(i.nodeType===1){if(i.hasAttributes())for(let e of i.getAttributeNames())if(e.endsWith(Ir)){let t=u[o++],n=i.getAttribute(e).split(k),r=/([.?@])?(.*)/.exec(t);c.push({type:1,index:a,name:r[2],strings:n,ctor:r[1]===`.`?ei:r[1]===`?`?ti:r[1]===`@`?ni:$r}),i.removeAttribute(e)}else e.startsWith(k)&&(c.push({type:6,index:a}),i.removeAttribute(e));if(Kr.test(i.tagName)){let e=i.textContent.split(k),t=e.length-1;if(t>0){i.textContent=Pr?Pr.emptyScript:``;for(let n=0;n<t;n++)i.append(e[n],j()),R.nextNode(),c.push({type:2,index:++a});i.append(e[t],j())}}}else if(i.nodeType===8){if(i.data===Lr)c.push({type:2,index:a});else{let e=-1;for(;(e=i.data.indexOf(k,e+1))!==-1;)c.push({type:7,index:a}),e+=k.length-1}}a++}}static createElement(e,t){let n=A.createElement(`template`);return n.innerHTML=e,n}};function z(e,t,n=e,r){if(t===I)return t;let i=r===void 0?n._$Cl:n._$Co?.[r],a=M(t)?void 0:t._$litDirective$;return i?.constructor!==a&&(i?._$AO?.(!1),a===void 0?i=void 0:(i=new a(e),i._$AT(e,n,r)),r===void 0?n._$Cl=i:(n._$Co??=[])[r]=i),i!==void 0&&(t=z(e,i._$AS(e,t.values),i,r)),t}var Zr=class{constructor(e,t){this._$AV=[],this._$AN=void 0,this._$AD=e,this._$AM=t}get parentNode(){return this._$AM.parentNode}get _$AU(){return this._$AM._$AU}u(e){let{el:{content:t},parts:n}=this._$AD,r=(e?.creationScope??A).importNode(t,!0);R.currentNode=r;let i=R.nextNode(),a=0,o=0,s=n[0];for(;s!==void 0;){if(a===s.index){let t;s.type===2?t=new Qr(i,i.nextSibling,this,e):s.type===1?t=new s.ctor(i,s.name,s.strings,this,e):s.type===6&&(t=new ri(i,this,e)),this._$AV.push(t),s=n[++o]}a!==s?.index&&(i=R.nextNode(),a++)}return R.currentNode=A,r}p(e){let t=0;for(let n of this._$AV)n!==void 0&&(n.strings===void 0?n._$AI(e[t]):(n._$AI(e,n,t),t+=n.strings.length-2)),t++}},Qr=class e{get _$AU(){return this._$AM?._$AU??this._$Cv}constructor(e,t,n,r){this.type=2,this._$AH=L,this._$AN=void 0,this._$AA=e,this._$AB=t,this._$AM=n,this.options=r,this._$Cv=r?.isConnected??!0}get parentNode(){let e=this._$AA.parentNode,t=this._$AM;return t!==void 0&&e?.nodeType===11&&(e=t.parentNode),e}get startNode(){return this._$AA}get endNode(){return this._$AB}_$AI(e,t=this){e=z(this,e,t),M(e)?e===L||e==null||e===``?(this._$AH!==L&&this._$AR(),this._$AH=L):e!==this._$AH&&e!==I&&this._(e):e._$litType$===void 0?e.nodeType===void 0?Br(e)?this.k(e):this._(e):this.T(e):this.$(e)}O(e){return this._$AA.parentNode.insertBefore(e,this._$AB)}T(e){this._$AH!==e&&(this._$AR(),this._$AH=this.O(e))}_(e){this._$AH!==L&&M(this._$AH)?this._$AA.nextSibling.data=e:this.T(A.createTextNode(e)),this._$AH=e}$(e){let{values:t,_$litType$:n}=e,r=typeof n==`number`?this._$AC(e):(n.el===void 0&&(n.el=Xr.createElement(Jr(n.h,n.h[0]),this.options)),n);if(this._$AH?._$AD===r)this._$AH.p(t);else{let e=new Zr(r,this),n=e.u(this.options);e.p(t),this.T(n),this._$AH=e}}_$AC(e){let t=qr.get(e.strings);return t===void 0&&qr.set(e.strings,t=new Xr(e)),t}k(t){zr(this._$AH)||(this._$AH=[],this._$AR());let n=this._$AH,r,i=0;for(let a of t)i===n.length?n.push(r=new e(this.O(j()),this.O(j()),this,this.options)):r=n[i],r._$AI(a),i++;i<n.length&&(this._$AR(r&&r._$AB.nextSibling,i),n.length=i)}_$AR(e=this._$AA.nextSibling,t){for(this._$AP?.(!1,!0,t);e!==this._$AB;){let t=Nr(e).nextSibling;Nr(e).remove(),e=t}}setConnected(e){this._$AM===void 0&&(this._$Cv=e,this._$AP?.(e))}},$r=class{get tagName(){return this.element.tagName}get _$AU(){return this._$AM._$AU}constructor(e,t,n,r,i){this.type=1,this._$AH=L,this._$AN=void 0,this.element=e,this.name=t,this._$AM=r,this.options=i,n.length>2||n[0]!==``||n[1]!==``?(this._$AH=Array(n.length-1).fill(new String),this.strings=n):this._$AH=L}_$AI(e,t=this,n,r){let i=this.strings,a=!1;if(i===void 0)e=z(this,e,t,0),a=!M(e)||e!==this._$AH&&e!==I,a&&(this._$AH=e);else{let r=e,o,s;for(e=i[0],o=0;o<i.length-1;o++)s=z(this,r[n+o],t,o),s===I&&(s=this._$AH[o]),a||=!M(s)||s!==this._$AH[o],s===L?e=L:e!==L&&(e+=(s??``)+i[o+1]),this._$AH[o]=s}a&&!r&&this.j(e)}j(e){e===L?this.element.removeAttribute(this.name):this.element.setAttribute(this.name,e??``)}},ei=class extends $r{constructor(){super(...arguments),this.type=3}j(e){this.element[this.name]=e===L?void 0:e}},ti=class extends $r{constructor(){super(...arguments),this.type=4}j(e){this.element.toggleAttribute(this.name,!!e&&e!==L)}},ni=class extends $r{constructor(e,t,n,r,i){super(e,t,n,r,i),this.type=5}_$AI(e,t=this){if((e=z(this,e,t,0)??L)===I)return;let n=this._$AH,r=e===L&&n!==L||e.capture!==n.capture||e.once!==n.once||e.passive!==n.passive,i=e!==L&&(n===L||r);r&&this.element.removeEventListener(this.name,this,n),i&&this.element.addEventListener(this.name,this,e),this._$AH=e}handleEvent(e){typeof this._$AH==`function`?this._$AH.call(this.options?.host??this.element,e):this._$AH.handleEvent(e)}},ri=class{constructor(e,t,n){this.element=e,this.type=6,this._$AN=void 0,this._$AM=t,this.options=n}get _$AU(){return this._$AM._$AU}_$AI(e){z(this,e)}},ii={M:Ir,P:k,A:Lr,C:1,L:Yr,R:Zr,D:Br,V:z,I:Qr,H:$r,N:ti,U:ni,B:ei,F:ri},ai=Mr.litHtmlPolyfillSupport;ai?.(Xr,Qr),(Mr.litHtmlVersions??=[]).push(`3.3.3`);var oi=(e,t,n)=>{let r=n?.renderBefore??t,i=r._$litPart$;if(i===void 0){let e=n?.renderBefore??null;r._$litPart$=i=new Qr(t.insertBefore(j(),e),e,void 0,n??{})}return i._$AI(e),i},si=globalThis,ci=class extends O{constructor(){super(...arguments),this.renderOptions={host:this},this._$Do=void 0}createRenderRoot(){let e=super.createRenderRoot();return this.renderOptions.renderBefore??=e.firstChild,e}update(e){let t=this.render();this.hasUpdated||(this.renderOptions.isConnected=this.isConnected),super.update(e),this._$Do=oi(t,this.renderRoot,this.renderOptions)}connectedCallback(){super.connectedCallback(),this._$Do?.setConnected(!0)}disconnectedCallback(){super.disconnectedCallback(),this._$Do?.setConnected(!1)}render(){return I}};ci._$litElement$=!0,ci.finalized=!0,si.litElementHydrateSupport?.({LitElement:ci});var li=si.litElementPolyfillSupport;li?.({LitElement:ci}),(si.litElementVersions??=[]).push(`4.2.2`);var ui=E`
  :host {
    --spacing: var(--wa-space-l);

    /* Internal calculated properties */
    --inner-border-radius: calc(var(--wa-panel-border-radius) - var(--wa-panel-border-width));

    display: flex;
    flex-direction: column;
    background-color: var(--wa-color-surface-default);
    border-color: var(--wa-color-surface-border);
    border-radius: var(--wa-panel-border-radius);
    border-style: var(--wa-panel-border-style);
    box-shadow: var(--wa-shadow-s);
    border-width: var(--wa-panel-border-width);
    color: var(--wa-color-text-normal);
  }

  /* Appearance modifiers */
  :host([appearance='plain']) {
    background-color: transparent;
    border-color: transparent;
    box-shadow: none;
  }

  :host([appearance='outlined']) {
    background-color: var(--wa-color-surface-default);
    border-color: var(--wa-color-surface-border);
  }

  :host([appearance='filled']) {
    background-color: var(--wa-color-neutral-fill-quiet);
    border-color: transparent;
  }

  :host([appearance='filled-outlined']) {
    background-color: var(--wa-color-neutral-fill-quiet);
    border-color: var(--wa-color-surface-border);
  }

  :host([appearance='accent']) {
    color: var(--wa-color-neutral-on-loud);
    background-color: var(--wa-color-neutral-fill-loud);
    border-color: transparent;
  }

  /* Take care of top and bottom radii */
  .media,
  :host(:not([with-media])) .header,
  :host(:not([with-media], [with-header])) .body {
    border-start-start-radius: var(--inner-border-radius);
    border-start-end-radius: var(--inner-border-radius);
  }

  :host(:not([with-footer])) .body,
  .footer {
    border-end-start-radius: var(--inner-border-radius);
    border-end-end-radius: var(--inner-border-radius);
  }

  .media {
    display: flex;
    overflow: hidden;

    &::slotted(*) {
      display: block;
      width: 100%;
      border-radius: 0 !important;
    }
  }

  /* Round all corners for plain appearance */
  :host([appearance='plain']) .media {
    border-radius: var(--inner-border-radius);

    &::slotted(*) {
      border-radius: inherit !important;
    }
  }

  .header {
    display: block;
    border-block-end-style: inherit;
    border-block-end-color: var(--wa-color-surface-border);
    border-block-end-width: var(--wa-panel-border-width);
    padding: calc(var(--spacing) / 2) var(--spacing);
  }

  .body {
    display: block;
    padding: var(--spacing);
  }

  .footer {
    display: block;
    border-block-start-style: inherit;
    border-block-start-color: var(--wa-color-surface-border);
    border-block-start-width: var(--wa-panel-border-width);
    padding: var(--spacing);
  }

  /* Push slots to sides when the action slots renders */
  .has-actions {
    display: flex;
    align-items: center;
    justify-content: space-between;
  }

  :host(:not([with-header])) .header,
  :host(:not([with-footer])) .footer,
  :host(:not([with-media])) .media {
    display: none;
  }

  /* Orientation Styles */
  :host([orientation='horizontal']) {
    flex-direction: row;

    .media {
      border-start-start-radius: var(--inner-border-radius);
      border-end-start-radius: var(--inner-border-radius);
      border-start-end-radius: 0;

      &::slotted(*) {
        block-size: 100%;
        inline-size: 100%;
        object-fit: cover;
      }
    }
  }

  :host([orientation='horizontal']) .body slot::slotted(*) {
    display: block;
    height: 100%;
    margin: 0;
  }

  :host([orientation='horizontal']) slot[name='actions']::slotted(*) {
    display: flex;
    align-items: center;
    padding: var(--spacing);
  }
`,di=class{constructor(e,...t){this.slotNames=[],this.handleSlotChange=e=>{let t=e.target;(this.slotNames.includes(`[default]`)&&!t.name||t.name&&this.slotNames.includes(t.name))&&this.host.requestUpdate()},(this.host=e).addController(this),this.slotNames=t}hasDefaultSlot(){return this.host.childNodes?[...this.host.childNodes].some(e=>{if(e.nodeType===Node.TEXT_NODE&&e.textContent.trim()!==``)return!0;if(e.nodeType===Node.ELEMENT_NODE){let t=e;if(t.tagName.toLowerCase()===`wa-visually-hidden`)return!1;if(!t.hasAttribute(`slot`))return!0}return!1}):!1}hasNamedSlot(e){return this.host.querySelector?.(`:scope > [slot="${e}"]`)!==null}test(e,t){return t&&this.host.didSSR&&!this.host.hasUpdated?!!this.host[t]:e===`[default]`?this.hasDefaultSlot():this.hasNamedSlot(e)}hostConnected(){let e=this.host.shadowRoot;e&&`addEventListener`in e&&e.addEventListener(`slotchange`,this.handleSlotChange)}hostDisconnected(){let e=this.host.shadowRoot;e&&`removeEventListener`in e&&e.removeEventListener(`slotchange`,this.handleSlotChange)}},fi=E`
  :host([size='xs']) {
    font-size: var(--wa-font-size-xs);
  }

  :host([size='s']),
  :host([size='small']) {
    font-size: var(--wa-font-size-s);
  }

  :host([size='m']),
  :host([size='medium']) {
    font-size: var(--wa-font-size-m);
  }

  :host([size='l']),
  :host([size='large']) {
    font-size: var(--wa-font-size-l);
  }

  :host([size='xl']) {
    font-size: var(--wa-font-size-xl);
  }
`,pi=Object.defineProperty,mi=Object.getOwnPropertyDescriptor,hi=e=>{throw TypeError(e)},B=(e,t,n,r)=>{for(var i=r>1?void 0:r?mi(t,n):t,a=e.length-1,o;a>=0;a--)(o=e[a])&&(i=(r?o(t,n,i):o(i))||i);return r&&i&&pi(t,n,i),i},gi=(e,t,n)=>t.has(e)||hi(`Cannot `+n),_i=(e,t,n)=>(gi(e,t,`read from private field`),n?n.call(e):t.get(e)),vi=(e,t,n)=>t.has(e)?hi(`Cannot add the same private member more than once`):t instanceof WeakSet?t.add(e):t.set(e,n),yi=(e,t,n,r)=>(gi(e,t,`write to private field`),r?r.call(e,n):t.set(e,n),n),bi=e=>(t,n)=>{n===void 0?customElements.define(e,t):n.addInitializer(()=>{customElements.define(e,t)})},xi={attribute:!0,type:String,converter:kr,reflect:!1,hasChanged:Ar},Si=(e=xi,t,n)=>{let{kind:r,metadata:i}=n,a=globalThis.litPropertyMetadata.get(i);if(a===void 0&&globalThis.litPropertyMetadata.set(i,a=new Map),r===`setter`&&((e=Object.create(e)).wrapped=!0),a.set(n.name,e),r===`accessor`){let{name:r}=n;return{set(n){let i=t.get.call(this);t.set.call(this,n),this.requestUpdate(r,i,e,!0,n)},init(t){return t!==void 0&&this.C(r,void 0,e,t),t}}}if(r===`setter`){let{name:r}=n;return function(n){let i=this[r];t.call(this,n),this.requestUpdate(r,i,e,!0,n)}}throw Error(`Unsupported decorator location: `+r)};function V(e){return(t,n)=>typeof n==`object`?Si(e,t,n):((e,t,n)=>{let r=t.hasOwnProperty(n);return t.constructor.createProperty(n,e),r?Object.getOwnPropertyDescriptor(t,n):void 0})(e,t,n)}function Ci(e){return V({...e,state:!0,attribute:!1})}var wi=(e,t,n)=>(n.configurable=!0,n.enumerable=!0,Reflect.decorate&&typeof t!=`object`&&Object.defineProperty(e,t,n),n);function Ti(e,t){return(n,r,i)=>{let a=t=>t.renderRoot?.querySelector(e)??null;if(t){let{get:e,set:t}=typeof r==`object`?n:i??(()=>{let e=Symbol();return{get(){return this[e]},set(t){this[e]=t}}})();return wi(n,r,{get(){let n=e.call(this);return n===void 0&&(n=a(this),(n!==null||this.hasUpdated)&&t.call(this,n)),n}})}return wi(n,r,{get(){return a(this)}})}}var Ei=E`
  :host {
    box-sizing: border-box;
  }

  :host *,
  :host *::before,
  :host *::after {
    box-sizing: inherit;
  }

  [hidden],
  :host([hidden]) {
    display: none !important;
  }
`,Di=/;\s+$/;function Oi(e){return e.replace(/[A-Z]/g,e=>`-${e.toLowerCase()}`)}function ki(e){let{property:t,value:n,element:r}=e;if(n){let e=r.getAttribute(`style`)||``;e&&(e.match(Di)||(e+=`;`),e+=` `);let i=`${t}: ${n}`;return e.includes(i)?void 0:`${e}${i};`}return null}var Ai,H=class extends ci{constructor(){super(),vi(this,Ai,!1),this.initialReflectedProperties=new Map,this.didSSR=!!this.shadowRoot,this.customStates={set:(e,t)=>{if(this.internals?.states)try{t?this.internals.states.add(e):this.internals.states.delete(e)}catch(e){if(String(e).includes(`must start with '--'`))console.error(`Your browser implements an outdated version of CustomStateSet. Consider using a polyfill`);else throw e}},has:e=>{if(!this.internals?.states)return!1;try{return this.internals.states.has(e)}catch{return!1}}};try{this.internals=this.attachInternals()}catch{console.error(`Element internals are not supported in your browser. Consider using a polyfill`)}this.customStates.set(`wa-defined`,!0);let e=this.constructor;for(let[t,n]of e.elementProperties)n.default===`inherit`&&n.initial!==void 0&&typeof t==`string`&&this.customStates.set(`initial-${t}-${n.initial}`,!0)}static get styles(){return[Ei,...Array.isArray(this.css)?this.css:this.css?[this.css]:[]]}connectedCallback(){super.connectedCallback(),this.didSSR||this.shadowRoot?.prepend(document.createComment(` Web Awesome: https://webawesome.com/docs/components/${this.localName.replace(`wa-`,``)} `)),this.didSSR&&this.updateComplete.then(()=>{this.shadowRoot?.prepend(document.createComment(` Web Awesome: https://webawesome.com/docs/components/${this.localName.replace(`wa-`,``)} `))})}attributeChangedCallback(e,t,n){_i(this,Ai)||(this.constructor.elementProperties.forEach((e,t)=>{e.reflect&&this[t]!=null&&this.initialReflectedProperties.set(t,this[t])}),yi(this,Ai,!0)),super.attributeChangedCallback(e,t,n)}willUpdate(e){super.willUpdate(e),this.initialReflectedProperties.forEach((t,n)=>{e.has(n)&&this[n]==null&&(this[n]=t)})}firstUpdated(e){super.firstUpdated(e),this.didSSR&&this.shadowRoot?.querySelectorAll(`slot`).forEach(e=>{e.dispatchEvent(new Event(`slotchange`,{bubbles:!0,composed:!1,cancelable:!1}))})}update(e){try{super.update(e)}catch(e){if(this.didSSR&&!this.hasUpdated){let t=new Event(`lit-hydration-error`,{bubbles:!0,composed:!0,cancelable:!1});t.error=e,this.dispatchEvent(t)}throw e}}setStyle(e,t){if(this.style)this.style[e]=t;else{let n=ki({property:Oi(e),value:t,element:this});n&&this.setAttribute(`style`,n)}}setStyleProperty(e,t){if(this.style)this.style.setProperty(e,t);else{let n=ki({property:e,value:t,element:this});n&&this.setAttribute(`style`,n)}}relayNativeEvent(e,t){e.stopImmediatePropagation(),this.dispatchEvent(new e.constructor(e.type,{...e,...t}))}};Ai=new WeakMap,B([V()],H.prototype,`dir`,2),B([V()],H.prototype,`lang`,2),B([V({type:Boolean,reflect:!0,attribute:`did-ssr`})],H.prototype,`didSSR`,2);var U={ATTRIBUTE:1,CHILD:2,PROPERTY:3,BOOLEAN_ATTRIBUTE:4,EVENT:5,ELEMENT:6},ji=e=>(...t)=>({_$litDirective$:e,values:t}),Mi=class{constructor(e){}get _$AU(){return this._$AM._$AU}_$AT(e,t,n){this._$Ct=e,this._$AM=t,this._$Ci=n}_$AS(e,t){return this.update(e,t)}update(e,t){return this.render(...t)}},W=ji(class extends Mi{constructor(e){if(super(e),e.type!==U.ATTRIBUTE||e.name!==`class`||e.strings?.length>2)throw Error("`classMap()` can only be used in the `class` attribute and must be the only part in the attribute.")}render(e){return` `+Object.keys(e).filter(t=>e[t]).join(` `)+` `}update(e,[t]){if(this.st===void 0){this.st=new Set,e.strings!==void 0&&(this.nt=new Set(e.strings.join(` `).split(/\s/).filter(e=>e!==``)));for(let e in t)t[e]&&!this.nt?.has(e)&&this.st.add(e);return this.render(t)}let n=e.element.classList;for(let e of this.st)e in t||(n.remove(e),this.st.delete(e));for(let e in t){let r=!!t[e];r===this.st.has(e)||this.nt?.has(e)||(r?(n.add(e),this.st.add(e)):(n.remove(e),this.st.delete(e)))}return I}}),G=class extends H{constructor(){super(...arguments),this.hasSlotController=new di(this,`footer`,`header`,`media`,`header-actions`,`footer-actions`,`actions`),this.appearance=`outlined`,this.withHeader=!1,this.withMedia=!1,this.withFooter=!1,this.withHeaderActions=!1,this.withFooterActions=!1,this.orientation=`vertical`}willUpdate(e){this.withHeader=this.hasSlotController.test(`header`,`withHeader`),this.withMedia=this.hasSlotController.test(`media`,`withMedia`),this.withFooter=this.hasSlotController.test(`footer`,`withFooter`),super.willUpdate(e)}render(){if(this.orientation===`horizontal`)return F`
        <slot name="media" part="media" class="media"></slot>
        <div part="body" class="body"><slot></slot></div>
        <slot name="actions" part="actions" class="actions"></slot>
      `;let e=this.hasSlotController.test(`header-actions`,`withHeaderActions`),t=this.hasSlotController.test(`footer-actions`,`withFooterActions`);return F`
      <slot name="media" part="media" class="media"></slot>

      <div
        part="header"
        class=${W({header:!0,"has-actions":e})}
      >
        <slot name="header"></slot>
        <slot name="header-actions"></slot>
      </div>

      <div part="body" class="body"><slot></slot></div>

      <div
        part="footer"
        class=${W({footer:!0,"has-actions":t})}
      >
        <slot name="footer"></slot>
        <slot name="footer-actions"></slot>
      </div>
    `}};G.css=[fi,ui],B([V({reflect:!0})],G.prototype,`appearance`,2),B([V({attribute:`with-header`,type:Boolean,reflect:!0})],G.prototype,`withHeader`,2),B([V({attribute:`with-media`,type:Boolean,reflect:!0})],G.prototype,`withMedia`,2),B([V({attribute:`with-footer`,type:Boolean,reflect:!0})],G.prototype,`withFooter`,2),B([V({attribute:`with-header-actions`,type:Boolean,reflect:!0})],G.prototype,`withHeaderActions`,2),B([V({attribute:`with-footer-actions`,type:Boolean,reflect:!0})],G.prototype,`withFooterActions`,2),B([V({reflect:!0})],G.prototype,`orientation`,2),G=B([bi(`wa-card`)],G),G.disableWarning?.(`change-in-update`);var Ni=E`
  .form-control {
    position: relative;
    border: none;
    padding: 0;
    margin: 0;
  }

  .label {
    padding: 0;
  }

  .radio-group-required .label::after {
    content: var(--wa-form-control-required-content);
    margin-inline-start: var(--wa-form-control-required-content-offset);
  }

  [part~='form-control-input'] {
    display: flex;
    flex-direction: column;
    flex-wrap: wrap;
    gap: 0; /* Radios handle their own spacing */
  }

  /* Horizontal */
  :host([orientation='horizontal']) [part~='form-control-input'] {
    flex-direction: row;
  }

  /* Help text */
  [part~='hint'] {
    margin-block-start: 0.5em;
  }
`,Pi=`useandom-26T198340PX75pxJACKVERYMINDBUSHWOLF_GQZbfghjklqvwyzrict`,Fi=(e=21)=>{let t=``,n=crypto.getRandomValues(new Uint8Array(e|=0));for(;e--;)t+=Pi[n[e]&63];return t};function Ii(e=``){return`${e}${Fi()}`}var Li=(e={})=>{let{validationElement:t,validationProperty:n}=e;t||typeof document<`u`&&`createElement`in document&&(t=Object.assign(document.createElement(`input`),{required:!0})),n||=`value`;let r={observedAttributes:[`required`],message:t?.validationMessage,checkValidity(e){let t={message:``,isValid:!0,invalidKeys:[]};return(e.required??e.hasAttribute(`required`))&&(e[n]||(t.message=typeof r.message==`function`?r.message(e):r.message||``,t.isValid=!1,t.invalidKeys.push(`valueMissing`))),t}};return r},Ri=E`
  :host {
    display: flex;
    flex-direction: column;
  }

  /* Treat wrapped labels, inputs, and hints as direct children of the host element */
  [part~='form-control'] {
    display: contents;
  }

  /* Label */
  :is([part~='form-control-label'], [part~='label']):has(*:not(:empty)),
  :is([part~='form-control-label'], [part~='label']).has-label {
    display: inline-flex;
    color: var(--wa-form-control-label-color);
    font-weight: var(--wa-form-control-label-font-weight);
    line-height: var(--wa-form-control-label-line-height);
    margin-block-end: 0.5em;
  }

  :host([required]) :is([part~='form-control-label'], [part~='label'])::after {
    content: var(--wa-form-control-required-content);
    margin-inline-start: var(--wa-form-control-required-content-offset);
    color: var(--wa-form-control-required-content-color);
  }

  /* Help text */
  [part~='hint'] {
    display: block;
    color: var(--wa-form-control-hint-color);
    font-weight: var(--wa-form-control-hint-font-weight);
    line-height: var(--wa-form-control-hint-line-height);
    margin-block-start: 0.5em;
    font-size: var(--wa-font-size-smaller);

    &:not(.has-slotted, .has-hint, .has-count) {
      display: none;
    }
  }
`,zi=class extends Event{constructor(){super(`wa-invalid`,{bubbles:!0,cancelable:!1,composed:!0})}},Bi=()=>({observedAttributes:[`custom-error`],checkValidity(e){let t={message:``,isValid:!0,invalidKeys:[]};return e.customError&&(t.message=e.customError,t.isValid=!1,t.invalidKeys=[`customError`]),t}}),K=class extends H{constructor(){super(),this.name=null,this.disabled=!1,this.required=!1,this.assumeInteractionOn=[`input`],this.validators=[],this.valueHasChanged=!1,this.hasInteracted=!1,this.customError=null,this.emittedEvents=[],this.emitInvalid=e=>{e.target===this&&(this.hasInteracted=!0,this.dispatchEvent(new zi))},this.handleInteraction=e=>{let t=this.emittedEvents;t.includes(e.type)||t.push(e.type),t.length===this.assumeInteractionOn?.length&&(this.hasInteracted=!0)},`addEventListener`in this&&this.addEventListener(`invalid`,this.emitInvalid)}static get validators(){return[Bi()]}static get observedAttributes(){let e=new Set(super.observedAttributes||[]);for(let t of this.validators)if(t.observedAttributes)for(let n of t.observedAttributes)e.add(n);return[...e]}connectedCallback(){super.connectedCallback(),this.didSSR&&!this.hasUpdated?this.updateComplete.then(()=>{this.updateValidity()}):this.updateValidity(),this.assumeInteractionOn.forEach(e=>{this.addEventListener?.(e,this.handleInteraction)})}firstUpdated(...e){super.firstUpdated(...e),this.updateValidity()}willUpdate(e){if(e.has(`customError`)&&(this.customError||=null,this.setCustomValidity(this.customError||``)),e.has(`value`)||e.has(`disabled`)||e.has(`defaultValue`)){let e=this.value;this.updateFormValue(e)}e.has(`disabled`)&&(this.customStates.set(`disabled`,this.disabled),(this.hasAttribute(`disabled`)||!this.matches(`:disabled`))&&this.toggleAttribute(`disabled`,this.disabled)),super.willUpdate(e),this.didSSR&&!this.hasUpdated?this.updateComplete.then(()=>this.updateValidity()):this.updateValidity()}updateFormValue(e){if(Array.isArray(e)){if(this.name){let t=new FormData;for(let n of e)t.append(this.name,n);this.setValue(t,t)}}else this.setValue(e,e)}get labels(){return this.internals.labels}getForm(){return this.internals.form}set form(e){e?this.setAttribute(`form`,e):this.removeAttribute(`form`)}get form(){return this.internals.form}get validity(){return this.internals.validity}get willValidate(){return this.internals.willValidate}get validationMessage(){return this.internals.validationMessage}checkValidity(){return this.updateValidity(),this.internals.checkValidity()}reportValidity(){return this.updateValidity(),this.hasInteracted=!0,this.internals.reportValidity()}get validationTarget(){return this.input||void 0}setValidity(...e){let t=e[0],n=e[1],r=e[2];r||=this.validationTarget,this.internals.setValidity(t,n,r||void 0),this.requestUpdate(`validity`),this.setCustomStates()}setCustomStates(){let e=!!this.required,t=this.internals.validity.valid,n=this.hasInteracted;this.customStates.set(`required`,e),this.customStates.set(`optional`,!e),this.customStates.set(`invalid`,!t),this.customStates.set(`valid`,t),this.customStates.set(`user-invalid`,!t&&n),this.customStates.set(`user-valid`,t&&n)}setCustomValidity(e){e?(this.customError=e,this.setValidity({customError:!0},e,this.validationTarget)):(this.customError=null,this.setValidity({}))}formResetCallback(){this.resetValidity(),this.hasInteracted=!1,this.valueHasChanged=!1,this.emittedEvents=[],this.updateValidity()}formDisabledCallback(e){this.disabled=e,this.updateValidity()}formStateRestoreCallback(e,t){this.didSSR&&!this.hasUpdated?this.updateComplete.then(()=>{this.value=e,t===`restore`&&this.resetValidity(),this.updateValidity()}):(this.value=e,t===`restore`&&this.resetValidity(),this.updateValidity())}setValue(...e){let[t,n]=e;this.internals.setFormValue(t,n)}get allValidators(){let e=this.constructor.validators||[],t=this.validators||[];return[...e,...t]}resetValidity(){this.setCustomValidity(``),this.setValidity({})}updateValidity(){if(this.disabled||this.hasAttribute(`disabled`)||!this.willValidate){this.resetValidity();return}let e=this.allValidators;if(!e?.length)return;let t={customError:!!this.customError},n=this.validationTarget||this.input||void 0,r=``;for(let n of e){let{isValid:e,message:i,invalidKeys:a}=n.checkValidity(this);e||(r||=i,a?.length>=0&&a.forEach(e=>t[e]=!0))}r||=this.validationMessage,this.setValidity(t,r,n)}};K.formAssociated=!0,B([V({reflect:!0})],K.prototype,`name`,2),B([V({type:Boolean})],K.prototype,`disabled`,2),B([V({state:!0,attribute:!1})],K.prototype,`valueHasChanged`,2),B([V({state:!0,attribute:!1})],K.prototype,`hasInteracted`,2),B([V({attribute:`custom-error`,reflect:!0})],K.prototype,`customError`,2),B([V({attribute:!1,state:!0,type:Object})],K.prototype,`validity`,1);var Vi={small:`s`,medium:`m`,large:`l`},Hi=new Set;function Ui(e,t){t in Vi&&!Hi.has(`${e}:${t}`)&&(Hi.add(`${e}:${t}`),console.warn(`[${e}] size="${t}" is deprecated. Use size="${Vi[t]}" instead. The long-form value will be removed in the next major version.`))}function q(e,t){let n={waitUntilFirstUpdate:!1,...t};return(t,r)=>{let{update:i}=t,a=Array.isArray(e)?e:[e];t.update=function(e){a.forEach(t=>{let i=t;if(e.has(i)){let t=e.get(i),a=this[i];t!==a&&(!n.waitUntilFirstUpdate||this.hasUpdated)&&this[r](t,a)}}),i.call(this,e)}}}var J=class extends K{constructor(){super(),this.hasSlotController=new di(this,`hint`,`label`),this.label=``,this.hint=``,this.name=null,this.disabled=!1,this.orientation=`vertical`,this._value=null,this.defaultValue=this.getAttribute(`value`)||null,this.required=!1,this.withLabel=!1,this.withHint=!1,this.handleRadioClick=e=>{let t=e.target.closest(`wa-radio`);if(!t||t.disabled||t.forceDisabled||this.disabled)return;let n=this.value;this.value=t.value,t.checked=!0;let r=this.getAllRadios();for(let e of r)t!==e&&(e.checked=!1,e.setAttribute(`tabindex`,`-1`));this.value!==n&&this.updateComplete.then(()=>{this.dispatchEvent(new InputEvent(`input`,{bubbles:!0,composed:!0})),this.dispatchEvent(new Event(`change`,{bubbles:!0,composed:!0}))})},this.addEventListener(`keydown`,this.handleKeyDown),this.addEventListener(`click`,this.handleRadioClick)}static get validators(){let e=[Li({validationElement:Object.assign(document.createElement(`input`),{required:!0,type:`radio`,name:Ii(`__wa-radio`)})})];return[...super.validators,...e]}get value(){return this.valueHasChanged?this._value:this._value??this.defaultValue}set value(e){typeof e==`number`&&(e=String(e)),this.valueHasChanged=!0,this._value=e}handleSizeChange(){Ui(this.localName,this.size)}get validationTarget(){let e=this.querySelector(`:is(wa-radio):not([disabled])`);if(e)return e}updated(e){(e.has(`disabled`)||e.has(`size`)||e.has(`value`)||e.has(`defaultValue`))&&this.syncRadioElements()}formResetCallback(...e){this._value=null,super.formResetCallback(...e),this.syncRadioElements()}getAllRadios(){return[...this.querySelectorAll(`wa-radio`)]}handleLabelClick(){this.focus()}async syncRadioElements(){let e=this.getAllRadios();if(e.forEach((t,n)=>{this.size&&t.setAttribute(`size`,this.size),t.toggleAttribute(`data-wa-radio-horizontal`,this.orientation!==`vertical`),t.toggleAttribute(`data-wa-radio-vertical`,this.orientation===`vertical`),t.toggleAttribute(`data-wa-radio-first`,n===0),t.toggleAttribute(`data-wa-radio-inner`,n!==0&&n!==e.length-1),t.toggleAttribute(`data-wa-radio-last`,n===e.length-1),t.forceDisabled=this.disabled}),await Promise.all(e.map(async e=>{await e.updateComplete,e.checked=e.value===this.value})),this.disabled)e.forEach(e=>{e.tabIndex=-1});else{let t=e.filter(e=>!e.disabled),n=t.find(e=>e.checked);t.length>0&&(n?t.forEach(e=>{e.tabIndex=e.checked?0:-1}):t.forEach((e,t)=>{e.tabIndex=t===0?0:-1})),e.filter(e=>e.disabled).forEach(e=>{e.tabIndex=-1})}}handleKeyDown(e){if(![`ArrowUp`,`ArrowDown`,`ArrowLeft`,`ArrowRight`,` `].includes(e.key)||this.disabled||!this.getAllRadios().includes(e.target))return;let t=this.getAllRadios().filter(e=>!e.disabled);if(t.length<=0)return;e.preventDefault();let n=this.value,r=t.find(e=>e.checked)??t[0],i=e.key===` `?0:[`ArrowUp`,`ArrowLeft`].includes(e.key)?-1:1,a=t.indexOf(r)+i;a||=0,a<0&&(a=t.length-1),a>t.length-1&&(a=0);let o=t.some(e=>e.tagName.toLowerCase()===`wa-radio-button`);this.getAllRadios().forEach(e=>{e.checked=!1,o||e.setAttribute(`tabindex`,`-1`)}),this.value=t[a].value,t[a].checked=!0,o?t[a].shadowRoot.querySelector(`button`).focus():(t[a].setAttribute(`tabindex`,`0`),t[a].focus()),this.value!==n&&this.updateComplete.then(()=>{this.dispatchEvent(new InputEvent(`input`,{bubbles:!0,composed:!0})),this.dispatchEvent(new Event(`change`,{bubbles:!0,composed:!0}))}),e.preventDefault()}focus(e){if(this.disabled)return;let t=this.getAllRadios(),n=t.find(e=>e.checked&&!e.disabled),r=t.find(e=>!e.disabled),i=n||r;i&&i.focus(e)}render(){let e=this.hasSlotController.test(`label`,`withLabel`),t=this.hasSlotController.test(`hint`,`withHint`),n=this.label?!0:!!e,r=this.hint?!0:!!t;return F`
      <fieldset
        part="form-control"
        class=${W({"form-control":!0,"form-control-radio-group":!0,"form-control-has-label":n})}
        role="radiogroup"
        aria-labelledby="label"
        aria-describedby="hint"
        aria-errormessage="error-message"
        aria-orientation=${this.orientation}
      >
        <label
          part="form-control-label"
          id="label"
          class=${W({label:!0,"has-label":n})}
          aria-hidden=${n?`false`:`true`}
          @click=${this.handleLabelClick}
        >
          <slot name="label">${this.label}</slot>
        </label>

        <slot part="form-control-input" @slotchange=${this.syncRadioElements}></slot>

        <slot
          id="hint"
          name="hint"
          part="hint"
          class=${W({"has-slotted":r})}
          aria-hidden=${r?`false`:`true`}
          >${this.hint}</slot
        >
      </fieldset>
    `}};J.css=[fi,Ri,Ni],J.shadowRootOptions={...K.shadowRootOptions,delegatesFocus:!0},B([Ti(`slot:not([name])`)],J.prototype,`defaultSlot`,2),B([V()],J.prototype,`label`,2),B([V({attribute:`hint`})],J.prototype,`hint`,2),B([V({reflect:!0})],J.prototype,`name`,2),B([V({type:Boolean})],J.prototype,`disabled`,2),B([V({reflect:!0})],J.prototype,`orientation`,2),B([Ci()],J.prototype,`value`,1),B([V({attribute:`value`,reflect:!0})],J.prototype,`defaultValue`,2),B([V({reflect:!0})],J.prototype,`size`,2),B([q(`size`)],J.prototype,`handleSizeChange`,1),B([V({type:Boolean,reflect:!0})],J.prototype,`required`,2),B([V({type:Boolean,attribute:`with-label`})],J.prototype,`withLabel`,2),B([V({type:Boolean,attribute:`with-hint`})],J.prototype,`withHint`,2),J=B([bi(`wa-radio-group`)],J),J.disableWarning?.(`change-in-update`);var Wi=E`
  :host {
    --checked-icon-color: var(--wa-form-control-activated-color);
    --checked-icon-scale: 0.7;

    color: var(--wa-form-control-value-color);
    display: inline-flex;
    flex-direction: row;
    align-items: top;
    font-family: inherit;
    font-weight: var(--wa-form-control-value-font-weight);
    line-height: var(--wa-form-control-value-line-height);
    cursor: pointer;
    user-select: none;
    -webkit-user-select: none;
  }

  :host(:focus) {
    outline: none;
  }

  /* When the control isn't checked, hide the circle for Windows High Contrast mode a11y */
  :host(:not(:state(checked))) svg circle {
    opacity: 0;
  }

  [part~='label'] {
    display: inline;
  }

  [part~='hint'] {
    margin-block-start: 0.5em;
  }

  /* Default spacing for default appearance radios */
  :host([appearance='default']) {
    margin-block: 0.375em; /* Half of the original 0.75em gap on each side */
  }

  :host([appearance='default'][data-wa-radio-horizontal]) {
    margin-block: 0;
    margin-inline: 0.5em; /* Half of the original 1em gap on each side */
  }

  /* Remove margin from first/last items to prevent extra space */
  :host([appearance='default'][data-wa-radio-first]) {
    margin-block-start: 0;
    margin-inline-start: 0;
  }

  :host([appearance='default'][data-wa-radio-last]) {
    margin-block-end: 0;
    margin-inline-end: 0;
  }

  /* Button appearance have no spacing, they get handled by the overlap margins below */
  :host([appearance='button']) {
    margin: 0;
    align-items: center;
    min-height: var(--wa-form-control-height);
    background-color: var(--wa-color-surface-default);
    border: var(--wa-form-control-border-width) var(--wa-form-control-border-style) var(--wa-form-control-border-color);
    border-radius: var(--wa-border-radius-m);
    padding: 0 var(--wa-form-control-padding-inline);
    transition:
      background-color var(--wa-transition-fast),
      border-color var(--wa-transition-fast);
  }

  /* Default appearance */
  :host([appearance='default']) {
    .control {
      flex: 0 0 auto;
      position: relative;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      width: var(--wa-form-control-toggle-size);
      height: var(--wa-form-control-toggle-size);
      border-color: var(--wa-form-control-border-color);
      border-radius: 50%;
      border-style: var(--wa-form-control-border-style);
      border-width: var(--wa-form-control-border-width);
      background-color: var(--wa-form-control-background-color);
      color: transparent;
      transition:
        background var(--wa-transition-normal),
        border-color var(--wa-transition-fast),
        box-shadow var(--wa-transition-fast),
        color var(--wa-transition-fast);
      transition-timing-function: var(--wa-transition-easing);

      margin-inline-end: 0.5em;
    }

    .checked-icon {
      display: flex;
      fill: currentColor;
      width: var(--wa-form-control-toggle-size);
      height: var(--wa-form-control-toggle-size);
      scale: var(--checked-icon-scale);
    }
  }

  /* Button appearance */
  :host([appearance='button']) {
    .control {
      display: none;
    }
  }

  /* Checked */
  :host(:state(checked)) .control {
    color: var(--checked-icon-color);
    border-color: var(--wa-form-control-activated-color);
    background-color: var(--wa-form-control-background-color);
  }

  /* Focus */
  :host(:focus-visible) .control {
    outline: var(--wa-focus-ring);
    outline-offset: var(--wa-focus-ring-offset);
  }

  /* Disabled */
  :host(:state(disabled)) {
    opacity: 0.5;
    cursor: not-allowed;
  }

  /* Horizontal grouping - remove inner border radius */
  :host([appearance='button'][data-wa-radio-horizontal][data-wa-radio-inner]) {
    border-radius: 0;
  }

  :host([appearance='button'][data-wa-radio-horizontal][data-wa-radio-first]) {
    border-start-end-radius: 0;
    border-end-end-radius: 0;
  }

  :host([appearance='button'][data-wa-radio-horizontal][data-wa-radio-last]) {
    border-start-start-radius: 0;
    border-end-start-radius: 0;
  }

  /* Vertical grouping - remove inner border radius */
  :host([appearance='button'][data-wa-radio-vertical][data-wa-radio-inner]) {
    border-radius: 0;
  }

  :host([appearance='button'][data-wa-radio-vertical][data-wa-radio-first]) {
    border-end-start-radius: 0;
    border-end-end-radius: 0;
  }

  :host([appearance='button'][data-wa-radio-vertical][data-wa-radio-last]) {
    border-start-start-radius: 0;
    border-start-end-radius: 0;
  }

  @media (hover: hover) {
    :host([appearance='button']:hover:not(:state(disabled), :state(checked))) {
      background-color: color-mix(in srgb, var(--wa-color-surface-default) 95%, var(--wa-color-mix-hover));
    }
  }

  :host([appearance='button']:focus-visible) {
    outline: var(--wa-focus-ring);
    outline-offset: var(--wa-focus-ring-offset);
  }

  :host([appearance='button']:state(checked)) {
    border-color: var(--wa-form-control-activated-color);
    background-color: var(--wa-color-brand-fill-quiet);
  }

  :host([appearance='button']:state(checked):focus-visible) {
    outline: var(--wa-focus-ring);
    outline-offset: var(--wa-focus-ring-offset);
  }

  /* Button overlap margins */
  :host([appearance='button'][data-wa-radio-horizontal]:not([data-wa-radio-first])) {
    margin-inline-start: calc(-1 * var(--wa-form-control-border-width));
  }

  :host([appearance='button'][data-wa-radio-vertical]:not([data-wa-radio-first])) {
    margin-block-start: calc(-1 * var(--wa-form-control-border-width));
  }

  /* Ensure interactive states are visible above adjacent buttons */
  :host([appearance='button']:hover),
  :host([appearance='button']:state(checked)) {
    position: relative;
    z-index: 1;
  }

  :host([appearance='button']:focus-visible) {
    z-index: 2;
  }
`,Y=class extends K{constructor(){super(),this.checked=!1,this.forceDisabled=!1,this.appearance=`default`,this.disabled=!1,this.handleClick=()=>{!this.disabled&&!this.forceDisabled&&(this.checked=!0)},this.addEventListener(`click`,this.handleClick)}handleSizeChange(){Ui(this.localName,this.size)}connectedCallback(){super.connectedCallback(),this.setInitialAttributes()}setInitialAttributes(){this.setAttribute(`role`,`radio`),this.tabIndex=0,this.setAttribute(`aria-disabled`,this.disabled||this.forceDisabled?`true`:`false`)}updated(e){if(super.updated(e),e.has(`checked`)&&(this.customStates.set(`checked`,this.checked),this.setAttribute(`aria-checked`,this.checked?`true`:`false`),!this.disabled&&!this.forceDisabled&&(this.tabIndex=this.checked?0:-1)),e.has(`disabled`)||e.has(`forceDisabled`)){let e=this.disabled||this.forceDisabled;this.customStates.set(`disabled`,e),this.setAttribute(`aria-disabled`,e?`true`:`false`),this.tabIndex=e?-1:this.checked?0:-1}}setValue(){}render(){return F`
      <span part="control" class="control">
        ${this.checked?F`
              <svg viewBox="0 0 16 16" xmlns="http://www.w3.org/2000/svg" part="checked-icon" class="checked-icon">
                <circle cx="8" cy="8" r="8" />
              </svg>
            `:``}
      </span>

      <slot part="label" class="label"></slot>
    `}};Y.css=[Ri,fi,Wi],B([Ci()],Y.prototype,`checked`,2),B([Ci()],Y.prototype,`forceDisabled`,2),B([V({reflect:!0})],Y.prototype,`value`,2),B([V({reflect:!0})],Y.prototype,`appearance`,2),B([V({reflect:!0})],Y.prototype,`size`,2),B([q(`size`)],Y.prototype,`handleSizeChange`,1),B([V({type:Boolean})],Y.prototype,`disabled`,2),Y=B([bi(`wa-radio`)],Y),Y.disableWarning?.(`change-in-update`);var Gi=E`
  :host {
    --primary-color: currentColor;
    --primary-opacity: 1;
    --secondary-color: currentColor;
    --secondary-opacity: 0.4;
    --rotate-angle: 0deg;

    box-sizing: content-box;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    vertical-align: -0.125em;
  }

  /* #region Canvas — the box the icon is centered within (mirrors Font Awesome's icon canvas). Orthogonal to font-size. */

  /* Fixed width (default): 1.25em × 1em (20 × 16px) */
  :host(:not([canvas])),
  :host([canvas='fixed']) {
    width: 1.25em;
    height: 1em;
    min-width: 1.25em; /* <-- this is what Safari respects for intrinsic */
    min-height: 1em;
  }

  /* Auto: hug the icon's width. \`auto-width\` is the deprecated alias for canvas="auto". */
  :host([canvas='auto']),
  :host([auto-width]:not([canvas])) {
    width: auto;
    height: 1em;
  }

  /* Square: 1.25em × 1.25em (20 × 20px) */
  :host([canvas='square']) {
    width: 1.25em;
    height: 1.25em;
    min-width: 1.25em;
    min-height: 1.25em;
  }

  /* Roomy: 1.5em × 1.5em (24 × 24px) */
  :host([canvas='roomy']) {
    width: 1.5em;
    height: 1.5em;
    min-width: 1.5em;
    min-height: 1.5em;
  }

  /* #endregion */

  svg {
    /* NOTE: Avoid setting fill here. A stylesheet rule beats SVG presentation attributes, breaking stroke-based
       libraries like Lucide (fill="none" stroke="currentColor") and attribute-based mutators (issue #1733). The default
       library applies fill="currentColor" in its mutator instead. */
    height: 1em;
    overflow: visible;
    width: auto;

    /* Sprite sheet svgs have no viewBox or width, so default to square instead of 300px */
    &:not([viewBox], [width]) {
      aspect-ratio: 1;
    }

    /* Duotone colors with path-specific opacity fallback */
    path[data-duotone-primary] {
      color: var(--primary-color);
      opacity: var(--path-opacity, var(--primary-opacity));
    }

    path[data-duotone-secondary] {
      color: var(--secondary-color);
      opacity: var(--path-opacity, var(--secondary-opacity));
    }
  }

  /* Rotation */
  :host([rotate]) {
    transform: rotate(var(--rotate-angle, 0deg));
  }

  /* Flipping */
  :host([flip='x']) {
    transform: scaleX(-1);
  }
  :host([flip='y']) {
    transform: scaleY(-1);
  }
  :host([flip='both']) {
    transform: scale(-1, -1);
  }

  /* Rotation and Flipping combined */
  :host([rotate][flip='x']) {
    transform: rotate(var(--rotate-angle, 0deg)) scaleX(-1);
  }
  :host([rotate][flip='y']) {
    transform: rotate(var(--rotate-angle, 0deg)) scaleY(-1);
  }
  :host([rotate][flip='both']) {
    transform: rotate(var(--rotate-angle, 0deg)) scale(-1, -1);
  }

  /* #region Animations — ported from Font Awesome 7.3 (--fa-* props mapped to wa-icon's --* names) */

  :host([animation='beat']) {
    animation-name: beat;
    animation-delay: var(--animation-delay, 0s);
    animation-direction: var(--animation-direction, normal);
    animation-duration: var(--animation-duration, 1s);
    animation-iteration-count: var(--animation-iteration-count, infinite);
    animation-timing-function: var(--animation-timing, ease-in-out);
  }

  :host([animation='bounce']) {
    animation-name: bounce;
    animation-delay: var(--animation-delay, 0s);
    animation-direction: var(--animation-direction, normal);
    animation-duration: var(--animation-duration, 1s);
    animation-iteration-count: var(--animation-iteration-count, infinite);
    animation-timing-function: var(--animation-timing, cubic-bezier(0.28, 0.84, 0.42, 1));
  }

  :host([animation='fade']) {
    animation-name: fade;
    animation-delay: var(--animation-delay, 0s);
    animation-direction: var(--animation-direction, normal);
    animation-duration: var(--animation-duration, 1s);
    animation-iteration-count: var(--animation-iteration-count, infinite);
    animation-timing-function: var(--animation-timing, ease-in-out);
  }

  :host([animation='beat-fade']) {
    animation-name: beat-fade;
    animation-delay: var(--animation-delay, 0s);
    animation-direction: var(--animation-direction, normal);
    animation-duration: var(--animation-duration, 1s);
    animation-iteration-count: var(--animation-iteration-count, infinite);
    animation-timing-function: var(--animation-timing, ease-in-out);
  }

  :host([animation='flip']) {
    animation-name: flip;
    animation-delay: var(--animation-delay, 0s);
    animation-direction: var(--animation-direction, normal);
    animation-duration: var(--animation-duration, 1.5s);
    animation-iteration-count: var(--animation-iteration-count, infinite);
    animation-timing-function: var(--animation-timing, ease-in-out);
  }

  :host([animation='flip-360']) {
    animation-name: flip-360;
    animation-delay: var(--animation-delay, 0s);
    animation-direction: var(--animation-direction, normal);
    animation-duration: var(--animation-duration, 1s);
    animation-iteration-count: var(--animation-iteration-count, infinite);
    animation-timing-function: var(--animation-timing, ease-in-out);
  }

  :host([animation='shake']) {
    animation-name: shake;
    animation-delay: var(--animation-delay, 0s);
    animation-direction: var(--animation-direction, normal);
    animation-duration: var(--animation-duration, 0.75s);
    animation-iteration-count: var(--animation-iteration-count, infinite);
    animation-timing-function: var(--animation-timing, ease-in-out);
  }

  :host([animation='spin']) {
    animation-name: spin;
    animation-delay: var(--animation-delay, 0s);
    animation-direction: var(--animation-direction, normal);
    animation-duration: var(--animation-duration, 2s);
    animation-iteration-count: var(--animation-iteration-count, infinite);
    animation-timing-function: var(--animation-timing, linear);
  }

  :host([animation='spin-pulse']) {
    animation-name: spin;
    animation-delay: var(--animation-delay, 0s);
    animation-direction: var(--animation-direction, normal);
    animation-duration: var(--animation-duration, 1s);
    animation-iteration-count: var(--animation-iteration-count, infinite);
    animation-timing-function: var(--animation-timing, steps(8));
  }

  /* spin-reverse is FA's reverse modifier expressed as a standalone value; reverse any spin via --animation-direction: reverse */
  :host([animation='spin-reverse']) {
    animation-name: spin;
    animation-delay: var(--animation-delay, 0s);
    animation-direction: var(--animation-direction, reverse);
    animation-duration: var(--animation-duration, 2s);
    animation-iteration-count: var(--animation-iteration-count, infinite);
    animation-timing-function: var(--animation-timing, linear);
  }

  :host([animation='spin-snap']) {
    animation-name: spin-snap;
    animation-delay: var(--animation-delay, 0s);
    animation-direction: var(--animation-direction, normal);
    animation-duration: var(--animation-duration, 3s);
    animation-iteration-count: var(--animation-iteration-count, infinite);
    animation-timing-function: var(--animation-timing, linear);
  }

  :host([animation='spin-snap-4']) {
    animation-name: spin-snap-4;
    animation-delay: var(--animation-delay, 0s);
    animation-direction: var(--animation-direction, normal);
    animation-duration: var(--animation-duration, 2.4s);
    animation-iteration-count: var(--animation-iteration-count, infinite);
    animation-timing-function: var(--animation-timing, linear);
  }

  :host([animation='spin-snap-8']) {
    animation-name: spin-snap-8;
    animation-delay: var(--animation-delay, 0s);
    animation-direction: var(--animation-direction, normal);
    animation-duration: var(--animation-duration, 4s);
    animation-iteration-count: var(--animation-iteration-count, infinite);
    animation-timing-function: var(--animation-timing, linear);
  }

  :host([animation='buzz']) {
    animation-name: buzz;
    animation-delay: var(--animation-delay, 0s);
    animation-direction: var(--animation-direction, normal);
    animation-duration: var(--animation-duration, 0.6s);
    animation-iteration-count: var(--animation-iteration-count, infinite);
    animation-timing-function: var(--animation-timing, linear);
  }

  :host([animation='wag']) {
    animation-name: wag;
    animation-delay: var(--animation-delay, 0s);
    animation-direction: var(--animation-direction, normal);
    animation-duration: var(--animation-duration, 0.9s);
    animation-iteration-count: var(--animation-iteration-count, infinite);
    animation-timing-function: var(--animation-timing, ease-out);
    transform-origin: bottom center;
  }

  :host([animation='float']) {
    animation-name: float;
    animation-delay: var(--animation-delay, 0s);
    animation-direction: var(--animation-direction, normal);
    animation-duration: var(--animation-duration, 3s);
    animation-iteration-count: var(--animation-iteration-count, infinite);
    animation-timing-function: var(--animation-timing, ease-in-out);
    will-change: transform;
  }

  :host([animation='swing']) {
    animation-name: swing;
    animation-delay: var(--animation-delay, 0s);
    animation-direction: var(--animation-direction, normal);
    animation-duration: var(--animation-duration, 1.2s);
    animation-iteration-count: var(--animation-iteration-count, infinite);
    animation-timing-function: var(--animation-timing, ease-out);
    transform-origin: top center;
  }

  :host([animation='jello']) {
    animation-name: jello;
    animation-delay: var(--animation-delay, 0s);
    animation-direction: var(--animation-direction, normal);
    animation-duration: var(--animation-duration, 0.9s);
    animation-iteration-count: var(--animation-iteration-count, infinite);
    animation-timing-function: var(--animation-timing, ease-out);
  }

  @media (prefers-reduced-motion: reduce) {
    :host([animation='beat']),
    :host([animation='bounce']),
    :host([animation='fade']),
    :host([animation='beat-fade']),
    :host([animation='flip']),
    :host([animation='flip-360']),
    :host([animation='shake']),
    :host([animation='spin']),
    :host([animation='spin-pulse']),
    :host([animation='spin-reverse']),
    :host([animation='spin-snap']),
    :host([animation='spin-snap-4']),
    :host([animation='spin-snap-8']),
    :host([animation='buzz']),
    :host([animation='wag']),
    :host([animation='float']),
    :host([animation='swing']),
    :host([animation='jello']) {
      animation: none !important;
      transition: none !important;
    }
  }

  /* #endregion */

  /* #region Keyframes — ported verbatim from Font Awesome 7.3 */

  @keyframes beat {
    0% {
      transform: scale(1);
    }
    25% {
      transform: scale(calc(1.25 * var(--beat-scale, 1.25)));
    }
    45% {
      transform: scale(calc(1.22 * var(--beat-scale, 1.22)));
    }
    65% {
      transform: scale(calc(1.25 * var(--beat-scale, 1.25)));
    }
    90% {
      transform: scale(1);
    }
  }

  @keyframes bounce {
    0% {
      transform: scale(1, 1) translateY(0);
      /* No fallback by design (ported from FA 7.3): the first segment uses the user's --animation-timing or the CSS
         initial ease, while the explicit cubic-beziers on later stops drive the bounce physics. */
      animation-timing-function: var(--animation-timing);
    }
    14% {
      transform: scale(var(--bounce-start-scale-x, 1.06), var(--bounce-start-scale-y, 0.94))
        translateY(var(--bounce-anticipation, 3px));
      animation-timing-function: cubic-bezier(0.33, 0, 0.66, 0.33);
    }
    32% {
      transform: scale(var(--bounce-jump-scale-x, 0.94), var(--bounce-jump-scale-y, 1.12))
        translateY(calc(-1 * var(--bounce-height, 0.5em)));
      animation-timing-function: cubic-bezier(0.33, 0.66, 0.66, 1);
    }
    52% {
      transform: scale(1, 1) translateY(calc(-1 * var(--bounce-height, 0.5em) * 1.1));
      animation-timing-function: cubic-bezier(0.5, 0, 1, 0.5);
    }
    70% {
      transform: scale(var(--bounce-land-scale-x, 1.06), var(--bounce-land-scale-y, 0.92)) translateY(0);
      animation-timing-function: cubic-bezier(0.33, 0.33, 0.66, 1);
    }
    85% {
      transform: scale(0.98, 1.04) translateY(calc(-2px * var(--bounce-rebound, 1)));
      animation-timing-function: cubic-bezier(0.33, 0, 0.66, 1);
    }
    100% {
      transform: scale(1, 1) translateY(0);
    }
  }

  @keyframes fade {
    0% {
      opacity: 1;
      transform: scale(1);
      animation-timing-function: cubic-bezier(0.2, 0, 0.4, 1);
    }
    40% {
      opacity: var(--fade-opacity, 0.4);
      transform: scale(0.98);
      animation-timing-function: cubic-bezier(0.4, 0, 0.6, 1);
    }
    100% {
      opacity: 1;
      transform: scale(1);
    }
  }

  @keyframes beat-fade {
    0% {
      opacity: var(--beat-fade-opacity, 0.4);
      transform: scale(1);
      animation-timing-function: cubic-bezier(0.2, 0, 0.4, 1);
    }
    25% {
      opacity: calc(var(--beat-fade-opacity, 0.4) + 0.4);
      transform: scale(var(--beat-fade-scale, 1.28));
      animation-timing-function: cubic-bezier(0.4, 0, 0.6, 1);
    }
    45% {
      opacity: 1;
      transform: scale(var(--beat-fade-scale, 1.25));
      animation-timing-function: cubic-bezier(0.4, 0, 0.2, 1);
    }
    65% {
      opacity: calc(var(--beat-fade-opacity, 0.4) + 0.4);
      transform: scale(var(--beat-fade-scale, 1.28));
      animation-timing-function: cubic-bezier(0.4, 0, 0.6, 1);
    }
    100% {
      opacity: var(--beat-fade-opacity, 0.4);
      transform: scale(1);
    }
  }

  @keyframes flip {
    0% {
      transform: perspective(2em) scale(1) rotate3d(var(--flip-x, 0), var(--flip-y, 1), var(--flip-z, 0), 0deg);
      animation-timing-function: cubic-bezier(0.2, 0, 0.4, 1);
    }
    8% {
      transform: perspective(2em) scale(var(--flip-anticipation-scale, 0.95))
        rotate3d(var(--flip-x, 0), var(--flip-y, 1), var(--flip-z, 0), 0deg);
      animation-timing-function: cubic-bezier(0.33, 0, 0.66, 0.33);
    }
    35% {
      transform: perspective(2em) scale(1)
        rotate3d(var(--flip-x, 0), var(--flip-y, 1), var(--flip-z, 0), calc(var(--flip-angle, -360deg) * 0.6));
      animation-timing-function: linear;
    }
    65% {
      transform: perspective(2em) scale(1)
        rotate3d(var(--flip-x, 0), var(--flip-y, 1), var(--flip-z, 0), calc(var(--flip-angle, -360deg) * 0.5));
      animation-timing-function: cubic-bezier(0.33, 0.66, 0.66, 1);
    }
    92% {
      transform: perspective(2em) scale(1)
        rotate3d(
          var(--flip-x, 0),
          var(--flip-y, 1),
          var(--flip-z, 0),
          calc(var(--flip-angle, -360deg) * var(--flip-overshoot, 1.04))
        );
      animation-timing-function: cubic-bezier(0.33, 0, 0.66, 1);
    }
    100% {
      transform: perspective(2em) scale(1)
        rotate3d(var(--flip-x, 0), var(--flip-y, 1), var(--flip-z, 0), var(--flip-angle, -360deg));
    }
  }

  @keyframes flip-360 {
    0% {
      transform: perspective(2em) scale(1) rotate3d(var(--flip-x, 0), var(--flip-y, 1), var(--flip-z, 0), 0deg);
      animation-timing-function: cubic-bezier(0.2, 0, 0.4, 1);
    }
    8% {
      transform: perspective(2em) scale(var(--flip-anticipation-scale, 0.95))
        rotate3d(var(--flip-x, 0), var(--flip-y, 1), var(--flip-z, 0), 0deg);
      animation-timing-function: cubic-bezier(0.33, 0, 0.66, 0.33);
    }
    50% {
      transform: perspective(2em) scale(1)
        rotate3d(var(--flip-x, 0), var(--flip-y, 1), var(--flip-z, 0), calc(var(--flip-angle, -360deg) * 0.6));
      animation-timing-function: cubic-bezier(0.33, 0.66, 0.66, 1);
    }
    80% {
      transform: perspective(2em) scale(1)
        rotate3d(
          var(--flip-x, 0),
          var(--flip-y, 1),
          var(--flip-z, 0),
          calc(var(--flip-angle, -360deg) * var(--flip-overshoot, 1.04))
        );
      animation-timing-function: cubic-bezier(0.33, 0, 0.66, 1);
    }
    100% {
      transform: perspective(2em) scale(1)
        rotate3d(var(--flip-x, 0), var(--flip-y, 1), var(--flip-z, 0), var(--flip-angle, -360deg));
    }
  }

  @keyframes shake {
    0% {
      transform: rotate(0deg);
      animation-timing-function: cubic-bezier(0.2, 0, 0.8, 1);
    }
    8% {
      transform: rotate(35deg) translateX(1px);
      animation-timing-function: cubic-bezier(0.3, 0, 0.7, 1);
    }
    20% {
      transform: rotate(-22deg) translateX(-1px);
      animation-timing-function: cubic-bezier(0.3, 0, 0.7, 1);
    }
    35% {
      transform: rotate(15deg) translateX(1px);
      animation-timing-function: cubic-bezier(0.3, 0, 0.7, 1);
    }
    50% {
      transform: rotate(-9deg);
      animation-timing-function: cubic-bezier(0.4, 0, 0.6, 1);
    }
    65% {
      transform: rotate(5deg);
      animation-timing-function: cubic-bezier(0.4, 0, 0.6, 1);
    }
    78% {
      transform: rotate(-3deg);
      animation-timing-function: cubic-bezier(0.4, 0, 0.6, 1);
    }
    90% {
      transform: rotate(1deg);
      animation-timing-function: cubic-bezier(0.4, 0, 0.2, 1);
    }
    100% {
      transform: rotate(0deg);
    }
  }

  @keyframes spin {
    0% {
      transform: rotate(0deg);
    }
    100% {
      transform: rotate(360deg);
    }
  }

  @keyframes spin-snap {
    0% {
      transform: rotate(0deg);
      animation-timing-function: cubic-bezier(0, 0, 0.2, 1);
    }
    12% {
      transform: rotate(60deg);
      animation-timing-function: cubic-bezier(0.8, 0, 1, 1);
    }
    16.67% {
      transform: rotate(60deg);
      animation-timing-function: cubic-bezier(0, 0, 0.2, 1);
    }
    28.67% {
      transform: rotate(120deg);
      animation-timing-function: cubic-bezier(0.8, 0, 1, 1);
    }
    33.33% {
      transform: rotate(120deg);
      animation-timing-function: cubic-bezier(0, 0, 0.2, 1);
    }
    45.33% {
      transform: rotate(180deg);
      animation-timing-function: cubic-bezier(0.8, 0, 1, 1);
    }
    50% {
      transform: rotate(180deg);
      animation-timing-function: cubic-bezier(0, 0, 0.2, 1);
    }
    62% {
      transform: rotate(240deg);
      animation-timing-function: cubic-bezier(0.8, 0, 1, 1);
    }
    66.67% {
      transform: rotate(240deg);
      animation-timing-function: cubic-bezier(0, 0, 0.2, 1);
    }
    78.67% {
      transform: rotate(300deg);
      animation-timing-function: cubic-bezier(0.8, 0, 1, 1);
    }
    83.33% {
      transform: rotate(300deg);
      animation-timing-function: cubic-bezier(0, 0, 0.2, 1);
    }
    95.33% {
      transform: rotate(360deg);
      animation-timing-function: cubic-bezier(0.8, 0, 1, 1);
    }
    100% {
      transform: rotate(360deg);
    }
  }

  @keyframes spin-snap-4 {
    0% {
      transform: rotate(0deg);
      animation-timing-function: cubic-bezier(0, 0, 0.2, 1);
    }
    15% {
      transform: rotate(90deg);
      animation-timing-function: cubic-bezier(0.8, 0, 1, 1);
    }
    25% {
      transform: rotate(90deg);
      animation-timing-function: cubic-bezier(0, 0, 0.2, 1);
    }
    40% {
      transform: rotate(180deg);
      animation-timing-function: cubic-bezier(0.8, 0, 1, 1);
    }
    50% {
      transform: rotate(180deg);
      animation-timing-function: cubic-bezier(0, 0, 0.2, 1);
    }
    65% {
      transform: rotate(270deg);
      animation-timing-function: cubic-bezier(0.8, 0, 1, 1);
    }
    75% {
      transform: rotate(270deg);
      animation-timing-function: cubic-bezier(0, 0, 0.2, 1);
    }
    90% {
      transform: rotate(360deg);
      animation-timing-function: cubic-bezier(0.8, 0, 1, 1);
    }
    100% {
      transform: rotate(360deg);
    }
  }

  @keyframes spin-snap-8 {
    0% {
      transform: rotate(0deg);
      animation-timing-function: cubic-bezier(0, 0, 0.2, 1);
    }
    9% {
      transform: rotate(45deg);
      animation-timing-function: cubic-bezier(0.8, 0, 1, 1);
    }
    12.5% {
      transform: rotate(45deg);
      animation-timing-function: cubic-bezier(0, 0, 0.2, 1);
    }
    21.5% {
      transform: rotate(90deg);
      animation-timing-function: cubic-bezier(0.8, 0, 1, 1);
    }
    25% {
      transform: rotate(90deg);
      animation-timing-function: cubic-bezier(0, 0, 0.2, 1);
    }
    34% {
      transform: rotate(135deg);
      animation-timing-function: cubic-bezier(0.8, 0, 1, 1);
    }
    37.5% {
      transform: rotate(135deg);
      animation-timing-function: cubic-bezier(0, 0, 0.2, 1);
    }
    46.5% {
      transform: rotate(180deg);
      animation-timing-function: cubic-bezier(0.8, 0, 1, 1);
    }
    50% {
      transform: rotate(180deg);
      animation-timing-function: cubic-bezier(0, 0, 0.2, 1);
    }
    59% {
      transform: rotate(225deg);
      animation-timing-function: cubic-bezier(0.8, 0, 1, 1);
    }
    62.5% {
      transform: rotate(225deg);
      animation-timing-function: cubic-bezier(0, 0, 0.2, 1);
    }
    71.5% {
      transform: rotate(270deg);
      animation-timing-function: cubic-bezier(0.8, 0, 1, 1);
    }
    75% {
      transform: rotate(270deg);
      animation-timing-function: cubic-bezier(0, 0, 0.2, 1);
    }
    84% {
      transform: rotate(315deg);
      animation-timing-function: cubic-bezier(0.8, 0, 1, 1);
    }
    87.5% {
      transform: rotate(315deg);
      animation-timing-function: cubic-bezier(0, 0, 0.2, 1);
    }
    96.5% {
      transform: rotate(360deg);
      animation-timing-function: cubic-bezier(0.8, 0, 1, 1);
    }
    100% {
      transform: rotate(360deg);
    }
  }

  @keyframes buzz {
    0% {
      transform: translateX(0) rotate(0deg);
      animation-timing-function: cubic-bezier(0.1, 0, 0.9, 1);
    }
    5% {
      transform: translateX(var(--buzz-distance, 4px)) rotate(0.5deg);
    }
    10% {
      transform: translateX(calc(-1 * var(--buzz-distance, 4px))) rotate(-0.5deg);
    }
    15% {
      transform: translateX(var(--buzz-distance, 4px)) rotate(0.3deg);
    }
    20% {
      transform: translateX(calc(-1 * var(--buzz-distance, 4px))) rotate(-0.3deg);
    }
    25% {
      transform: translateX(calc(var(--buzz-distance, 4px) * 0.7)) rotate(0.2deg);
    }
    30% {
      transform: translateX(calc(-1 * var(--buzz-distance, 4px) * 0.7)) rotate(-0.2deg);
    }
    35% {
      transform: translateX(calc(var(--buzz-distance, 4px) * 0.4)) rotate(0.1deg);
    }
    40% {
      transform: translateX(0) rotate(0deg);
    }
    100% {
      transform: translateX(0) rotate(0deg);
    }
  }

  @keyframes wag {
    0% {
      transform: rotate(0deg);
      animation-timing-function: cubic-bezier(0.2, 0, 0.6, 1);
    }
    12% {
      transform: rotate(var(--wag-angle, 12deg));
      animation-timing-function: cubic-bezier(0.4, 0, 0.2, 1);
    }
    24% {
      transform: rotate(2deg);
      animation-timing-function: cubic-bezier(0.2, 0, 0.6, 1);
    }
    36% {
      transform: rotate(calc(var(--wag-angle, 12deg) * 0.85));
      animation-timing-function: cubic-bezier(0.4, 0, 0.2, 1);
    }
    48% {
      transform: rotate(1deg);
      animation-timing-function: cubic-bezier(0.2, 0, 0.6, 1);
    }
    58% {
      transform: rotate(calc(var(--wag-angle, 12deg) * 0.6));
      animation-timing-function: cubic-bezier(0.4, 0, 0.2, 1);
    }
    68% {
      transform: rotate(0deg);
    }
    100% {
      transform: rotate(0deg);
    }
  }

  @keyframes float {
    0% {
      transform: translateY(0) translateX(0) rotate(0deg)
        scale(var(--float-squash-x, 1.02), var(--float-squash-y, 0.98));
      animation-timing-function: cubic-bezier(0.33, 0, 0.66, 0.33);
    }
    15% {
      transform: translateY(calc(-0.4 * var(--float-height, 6px))) translateX(var(--float-drift, 1px))
        rotate(var(--float-tilt, 1deg)) scale(1, 1);
      animation-timing-function: cubic-bezier(0.33, 0.66, 0.66, 1);
    }
    35% {
      transform: translateY(calc(-1 * var(--float-height, 6px))) translateX(0) rotate(0deg)
        scale(var(--float-stretch-x, 0.98), var(--float-stretch-y, 1.03));
      animation-timing-function: cubic-bezier(0.5, 0, 0.5, 0);
    }
    50% {
      transform: translateY(calc(-0.92 * var(--float-height, 6px))) translateX(calc(-0.5 * var(--float-drift, 1px)))
        rotate(calc(-0.5 * var(--float-tilt, 1deg))) scale(0.995, 1.01);
      animation-timing-function: cubic-bezier(0.33, 0, 0.66, 0.33);
    }
    70% {
      transform: translateY(calc(-0.3 * var(--float-height, 6px))) translateX(calc(-1 * var(--float-drift, 1px)))
        rotate(calc(-1 * var(--float-tilt, 1deg))) scale(1, 1);
      animation-timing-function: cubic-bezier(0.33, 0.66, 0.66, 1);
    }
    90% {
      transform: translateY(calc(0.05 * var(--float-height, 6px))) translateX(0) rotate(0deg)
        scale(var(--float-squash-x, 1.02), var(--float-squash-y, 0.98));
      animation-timing-function: cubic-bezier(0.33, 0, 0.66, 1);
    }
    100% {
      transform: translateY(0) translateX(0) rotate(0deg)
        scale(var(--float-squash-x, 1.02), var(--float-squash-y, 0.98));
    }
  }

  @keyframes swing {
    0% {
      transform: rotate(0deg);
      animation-timing-function: cubic-bezier(0.2, 0, 0.8, 1);
    }
    8% {
      transform: rotate(var(--swing-angle, 22deg));
      animation-timing-function: cubic-bezier(0.3, 0, 0.7, 1);
    }
    18% {
      transform: rotate(calc(-1 * var(--swing-angle, 22deg) * 0.85));
      animation-timing-function: cubic-bezier(0.3, 0, 0.7, 1);
    }
    28% {
      transform: rotate(calc(var(--swing-angle, 22deg) * 0.65));
      animation-timing-function: cubic-bezier(0.35, 0, 0.65, 1);
    }
    38% {
      transform: rotate(calc(-1 * var(--swing-angle, 22deg) * 0.45));
      animation-timing-function: cubic-bezier(0.4, 0, 0.6, 1);
    }
    48% {
      transform: rotate(calc(var(--swing-angle, 22deg) * 0.25));
      animation-timing-function: cubic-bezier(0.4, 0, 0.6, 1);
    }
    56% {
      transform: rotate(calc(-1 * var(--swing-angle, 22deg) * 0.1));
      animation-timing-function: cubic-bezier(0.4, 0, 0.6, 1);
    }
    64% {
      transform: rotate(0deg);
    }
    100% {
      transform: rotate(0deg);
    }
  }

  @keyframes jello {
    0% {
      transform: scale(1, 1);
      animation-timing-function: cubic-bezier(0.2, 0, 0.8, 1);
    }
    12% {
      transform: scale(var(--jello-scale-x, 1.15), calc(2 - var(--jello-scale-x, 1.15)));
      animation-timing-function: cubic-bezier(0.3, 0, 0.7, 1);
    }
    24% {
      transform: scale(calc(2 - var(--jello-scale-y, 1.12)), var(--jello-scale-y, 1.12));
      animation-timing-function: cubic-bezier(0.3, 0, 0.7, 1);
    }
    36% {
      transform: scale(
        calc(1 + (var(--jello-scale-x, 1.15) - 1) * 0.5),
        calc(2 - (1 + (var(--jello-scale-x, 1.15) - 1) * 0.5))
      );
      animation-timing-function: cubic-bezier(0.4, 0, 0.6, 1);
    }
    48% {
      transform: scale(
        calc(2 - (1 + (var(--jello-scale-y, 1.12) - 1) * 0.3)),
        calc(1 + (var(--jello-scale-y, 1.12) - 1) * 0.3)
      );
      animation-timing-function: cubic-bezier(0.4, 0, 0.6, 1);
    }
    58% {
      transform: scale(1.02, 0.98);
      animation-timing-function: cubic-bezier(0.4, 0, 0.2, 1);
    }
    68% {
      transform: scale(1, 1);
    }
    100% {
      transform: scale(1, 1);
    }
  }

  /* #endregion */
`,Ki=``,qi=``;function Ji(){return Ki||=document.querySelector(`[data-fa-family]`)?.getAttribute(`data-fa-family`)||`classic`,Ki}function Yi(){return qi||=document.querySelector(`[data-fa-variant]`)?.getAttribute(`data-fa-variant`)||`solid`,qi}var Xi=``,Zi;function Qi(){return Xi.replace(/\/$/,``)}function $i(){return Zi===void 0&&(Zi=document.querySelector(`[data-fa-kit-code]`)?.getAttribute(`data-fa-kit-code`)||``),Zi}var ea=`7.3.0`;function ta(e,t,n){let r=`solid`;return t===`chisel`&&(r=`chisel-regular`),t===`etch`&&(r=`etch-solid`),t===`graphite`&&(r=`graphite-thin`),t===`jelly`&&(r=`jelly-regular`,n===`duo-regular`&&(r=`jelly-duo-regular`),n===`fill-regular`&&(r=`jelly-fill-regular`)),t===`jelly-duo`&&(r=`jelly-duo-regular`),t===`jelly-fill`&&(r=`jelly-fill-regular`),t===`notdog`&&(n===`solid`&&(r=`notdog-solid`),n===`duo-solid`&&(r=`notdog-duo-solid`)),t===`notdog-duo`&&(r=`notdog-duo-solid`),t===`slab`&&((n===`solid`||n===`regular`)&&(r=`slab-regular`),n===`press-regular`&&(r=`slab-press-regular`)),t===`slab-press`&&(r=`slab-press-regular`),t===`slab-duo`&&(r=`slab-duo-regular`),t===`slab-press-duo`&&(r=`slab-press-duo-regular`),t===`thumbprint`&&(r=`thumbprint-light`),t===`utility`&&(r=`utility-semibold`),t===`utility-duo`&&(r=`utility-duo-semibold`),t===`utility-fill`&&(r=`utility-fill-semibold`),t===`whiteboard`&&(r=`whiteboard-semibold`),t===`mosaic`&&(r=`mosaic-solid`),t===`pixel`&&(r=`pixel-regular`),t===`vellum`&&(r=`vellum-solid`),t===`classic`&&(n===`thin`&&(r=`thin`),n===`light`&&(r=`light`),n===`regular`&&(r=`regular`),n===`solid`&&(r=`solid`)),t===`duotone`&&(n===`thin`&&(r=`duotone-thin`),n===`light`&&(r=`duotone-light`),n===`regular`&&(r=`duotone-regular`),n===`solid`&&(r=`duotone`)),t===`sharp`&&(n===`thin`&&(r=`sharp-thin`),n===`light`&&(r=`sharp-light`),n===`regular`&&(r=`sharp-regular`),n===`solid`&&(r=`sharp-solid`)),t===`sharp-duotone`&&(n===`thin`&&(r=`sharp-duotone-thin`),n===`light`&&(r=`sharp-duotone-light`),n===`regular`&&(r=`sharp-duotone-regular`),n===`solid`&&(r=`sharp-duotone-solid`)),t===`brands`&&(r=`brands`),r}function na(e,t,n){let r=ta(e,t,n),i=Qi();if(i)return`${i}/${r}/${e}.svg`;let a=$i();return a.length>0?`https://ka-p.fontawesome.com/releases/v${ea}/svgs/${r}/${e}.svg?token=${encodeURIComponent(a)}`:`https://ka-f.fontawesome.com/releases/v${ea}/svgs/${r}/${e}.svg`}var ra={name:`default`,resolver:(e,t,n)=>na(e,t||Ji(),n||Yi()),mutator:(e,t)=>{if(e.hasAttribute(`fill`)||e.setAttribute(`fill`,`currentColor`),t&&!e.hasAttribute(`data-duotone-initialized`)){let n=t.family||Ji(),{variant:r}=t;if(n===`duotone`||n===`sharp-duotone`||n===`notdog-duo`||n===`notdog`&&r===`duo-solid`||n===`jelly-duo`||n===`jelly`&&r===`duo-regular`||n===`utility-duo`||n===`slab-duo`||n===`slab-press-duo`||n===`thumbprint`){let n=[...e.querySelectorAll(`path`)],r=n.find(e=>!e.hasAttribute(`opacity`)),i=n.find(e=>e.hasAttribute(`opacity`));if(!r||!i)return;if(r.setAttribute(`data-duotone-primary`,``),i.setAttribute(`data-duotone-secondary`,``),t.swapOpacity&&r&&i){let e=i.getAttribute(`opacity`)||`0.4`;r.style.setProperty(`--path-opacity`,e),i.style.setProperty(`--path-opacity`,`1`)}e.setAttribute(`data-duotone-initialized`,``)}}}},ia={};function aa(e){return`data:image/svg+xml,${encodeURIComponent(e)}`}var oa={solid:{"align-center":`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 448 512"><!--!Font Awesome Free v7.2.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2026 Fonticons, Inc.--><path d="M352 64c0-17.7-14.3-32-32-32L128 32c-17.7 0-32 14.3-32 32s14.3 32 32 32l192 0c17.7 0 32-14.3 32-32zm96 128c0-17.7-14.3-32-32-32L32 160c-17.7 0-32 14.3-32 32s14.3 32 32 32l384 0c17.7 0 32-14.3 32-32zM0 448c0 17.7 14.3 32 32 32l384 0c17.7 0 32-14.3 32-32s-14.3-32-32-32L32 416c-17.7 0-32 14.3-32 32zM352 320c0-17.7-14.3-32-32-32l-192 0c-17.7 0-32 14.3-32 32s14.3 32 32 32l192 0c17.7 0 32-14.3 32-32z"/></svg>`,"align-justify":`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 448 512"><!--!Font Awesome Free v7.2.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2026 Fonticons, Inc.--><path d="M448 64c0-17.7-14.3-32-32-32L32 32C14.3 32 0 46.3 0 64S14.3 96 32 96l384 0c17.7 0 32-14.3 32-32zm0 256c0-17.7-14.3-32-32-32L32 288c-17.7 0-32 14.3-32 32s14.3 32 32 32l384 0c17.7 0 32-14.3 32-32zM0 192c0 17.7 14.3 32 32 32l384 0c17.7 0 32-14.3 32-32s-14.3-32-32-32L32 160c-17.7 0-32 14.3-32 32zM448 448c0-17.7-14.3-32-32-32L32 416c-17.7 0-32 14.3-32 32s14.3 32 32 32l384 0c17.7 0 32-14.3 32-32z"/></svg>`,"align-left":`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 448 512"><!--!Font Awesome Free v7.2.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2026 Fonticons, Inc.--><path d="M288 64c0 17.7-14.3 32-32 32L32 96C14.3 96 0 81.7 0 64S14.3 32 32 32l224 0c17.7 0 32 14.3 32 32zm0 256c0 17.7-14.3 32-32 32L32 352c-17.7 0-32-14.3-32-32s14.3-32 32-32l224 0c17.7 0 32 14.3 32 32zM0 192c0-17.7 14.3-32 32-32l384 0c17.7 0 32 14.3 32 32s-14.3 32-32 32L32 224c-17.7 0-32-14.3-32-32zM448 448c0 17.7-14.3 32-32 32L32 480c-17.7 0-32-14.3-32-32s14.3-32 32-32l384 0c17.7 0 32 14.3 32 32z"/></svg>`,"align-right":`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 448 512"><!--!Font Awesome Free v7.2.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2026 Fonticons, Inc.--><path d="M448 64c0 17.7-14.3 32-32 32L192 96c-17.7 0-32-14.3-32-32s14.3-32 32-32l224 0c17.7 0 32 14.3 32 32zm0 256c0 17.7-14.3 32-32 32l-224 0c-17.7 0-32-14.3-32-32s14.3-32 32-32l224 0c17.7 0 32 14.3 32 32zM0 192c0-17.7 14.3-32 32-32l384 0c17.7 0 32 14.3 32 32s-14.3 32-32 32L32 224c-17.7 0-32-14.3-32-32zM448 448c0 17.7-14.3 32-32 32L32 480c-17.7 0-32-14.3-32-32s14.3-32 32-32l384 0c17.7 0 32 14.3 32 32z"/></svg>`,"arrow-down":`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 384 512"><!--!Font Awesome Free v7.2.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2026 Fonticons, Inc.--><path d="M169.4 502.6c12.5 12.5 32.8 12.5 45.3 0l160-160c12.5-12.5 12.5-32.8 0-45.3s-32.8-12.5-45.3 0L224 402.7 224 32c0-17.7-14.3-32-32-32s-32 14.3-32 32l0 370.7-105.4-105.4c-12.5-12.5-32.8-12.5-45.3 0s-12.5 32.8 0 45.3l160 160z"/></svg>`,"arrow-up":`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 384 512"><!--!Font Awesome Free v7.2.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2026 Fonticons, Inc.--><path d="M214.6 9.4c-12.5-12.5-32.8-12.5-45.3 0l-160 160c-12.5 12.5-12.5 32.8 0 45.3s32.8 12.5 45.3 0L160 109.3 160 480c0 17.7 14.3 32 32 32s32-14.3 32-32l0-370.7 105.4 105.4c12.5 12.5 32.8 12.5 45.3 0s12.5-32.8 0-45.3l-160-160z"/></svg>`,"arrow-up-right-from-square":`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"><!--!Font Awesome Free v7.2.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2026 Fonticons, Inc.--><path d="M320 0c-17.7 0-32 14.3-32 32s14.3 32 32 32l82.7 0-201.4 201.4c-12.5 12.5-12.5 32.8 0 45.3s32.8 12.5 45.3 0L448 109.3 448 192c0 17.7 14.3 32 32 32s32-14.3 32-32l0-160c0-17.7-14.3-32-32-32L320 0zM80 96C35.8 96 0 131.8 0 176L0 432c0 44.2 35.8 80 80 80l256 0c44.2 0 80-35.8 80-80l0-80c0-17.7-14.3-32-32-32s-32 14.3-32 32l0 80c0 8.8-7.2 16-16 16L80 448c-8.8 0-16-7.2-16-16l0-256c0-8.8 7.2-16 16-16l80 0c17.7 0 32-14.3 32-32s-14.3-32-32-32L80 96z"/></svg>`,backward:`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 640"><!--!Font Awesome Free v7.2.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2026 Fonticons, Inc.--><path d="M236.3 107.1C247.9 96 265 92.9 279.7 99.2C294.4 105.5 304 120 304 136L304 272.3L476.3 107.2C487.9 96 505 92.9 519.7 99.2C534.4 105.5 544 120 544 136L544 504C544 520 534.4 534.5 519.7 540.8C505 547.1 487.9 544 476.3 532.9L304 367.7L304 504C304 520 294.4 534.5 279.7 540.8C265 547.1 247.9 544 236.3 532.9L44.3 348.9C36.5 341.3 32 330.9 32 320C32 309.1 36.5 298.7 44.3 291.1L236.3 107.1z"/></svg>`,"backward-step":`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 640"><!--!Font Awesome Free v7.2.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2026 Fonticons, Inc.--><path d="M491 100.8C478.1 93.8 462.3 94.5 450 102.6L192 272.1L192 128C192 110.3 177.7 96 160 96C142.3 96 128 110.3 128 128L128 512C128 529.7 142.3 544 160 544C177.7 544 192 529.7 192 512L192 367.9L450 537.5C462.3 545.6 478 546.3 491 539.3C504 532.3 512 518.8 512 504.1L512 136.1C512 121.4 503.9 107.9 491 100.9z"/></svg>`,bars:`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 448 512"><!--! Font Awesome Free 7.3.1 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free (Icons: CC BY 4.0, Fonts: SIL OFL 1.1, Code: MIT License) Copyright 2026 Fonticons, Inc. --><path d="M0 96C0 78.3 14.3 64 32 64l384 0c17.7 0 32 14.3 32 32s-14.3 32-32 32L32 128C14.3 128 0 113.7 0 96zM0 256c0-17.7 14.3-32 32-32l384 0c17.7 0 32 14.3 32 32s-14.3 32-32 32L32 288c-17.7 0-32-14.3-32-32zM448 416c0 17.7-14.3 32-32 32L32 448c-17.7 0-32-14.3-32-32s14.3-32 32-32l384 0c17.7 0 32 14.3 32 32z"/></svg>`,"angles-left":`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"><!--! Font Awesome Free 7.0.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2025 Fonticons, Inc. --><path d="M77.3 256 214.7 118.6c12.5-12.5 12.5-32.8 0-45.3s-32.8-12.5-45.3 0l-160 160c-12.5 12.5-12.5 32.8 0 45.3l160 160c12.5 12.5 32.8 12.5 45.3 0s12.5-32.8 0-45.3L77.3 256zm192 0L406.7 118.6c12.5-12.5 12.5-32.8 0-45.3s-32.8-12.5-45.3 0l-160 160c-12.5 12.5-12.5 32.8 0 45.3l160 160c12.5 12.5 32.8 12.5 45.3 0s12.5-32.8 0-45.3L269.3 256z"/></svg>`,"angles-right":`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"><!--! Font Awesome Free 7.0.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2025 Fonticons, Inc. --><path d="M434.7 256 297.3 118.6c-12.5-12.5-12.5-32.8 0-45.3s32.8-12.5 45.3 0l160 160c12.5 12.5 12.5 32.8 0 45.3l-160 160c-12.5 12.5-32.8 12.5-45.3 0s-12.5-32.8 0-45.3L434.7 256zm-192 0L105.3 118.6c-12.5-12.5-12.5-32.8 0-45.3s32.8-12.5 45.3 0l160 160c12.5 12.5 12.5 32.8 0 45.3l-160 160c-12.5 12.5-32.8 12.5-45.3 0s-12.5-32.8 0-45.3L242.7 256z"/></svg>`,bold:`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 384 512"><!--!Font Awesome Free v7.2.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2026 Fonticons, Inc.--><path d="M32 32C14.3 32 0 46.3 0 64S14.3 96 32 96l32 0 0 320-32 0c-17.7 0-32 14.3-32 32s14.3 32 32 32l224 0c70.7 0 128-57.3 128-128 0-46.5-24.8-87.3-62-109.7 18.7-22.3 30-51 30-82.3 0-70.7-57.3-128-128-128L32 32zM288 160c0 35.3-28.7 64-64 64l-96 0 0-128 96 0c35.3 0 64 28.7 64 64zM128 416l0-128 128 0c35.3 0 64 28.7 64 64s-28.7 64-64 64l-128 0z"/></svg>`,check:`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 448 512"><!--! Font Awesome Free 7.0.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2025 Fonticons, Inc. --><path d="M434.8 70.1c14.3 10.4 17.5 30.4 7.1 44.7l-256 352c-5.5 7.6-14 12.3-23.4 13.1s-18.5-2.7-25.1-9.3l-128-128c-12.5-12.5-12.5-32.8 0-45.3s32.8-12.5 45.3 0l101.5 101.5 234-321.7c10.4-14.3 30.4-17.5 44.7-7.1z"/></svg>`,"chevron-down":`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 448 512"><!--! Font Awesome Free 7.0.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2025 Fonticons, Inc. --><path d="M201.4 406.6c12.5 12.5 32.8 12.5 45.3 0l192-192c12.5-12.5 12.5-32.8 0-45.3s-32.8-12.5-45.3 0L224 338.7 54.6 169.4c-12.5-12.5-32.8-12.5-45.3 0s-12.5 32.8 0 45.3l192 192z"/></svg>`,"chevron-left":`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 512"><!--! Font Awesome Free 7.0.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2025 Fonticons, Inc. --><path d="M9.4 233.4c-12.5 12.5-12.5 32.8 0 45.3l192 192c12.5 12.5 32.8 12.5 45.3 0s12.5-32.8 0-45.3L77.3 256 246.6 86.6c12.5-12.5 12.5-32.8 0-45.3s-32.8-12.5-45.3 0l-192 192z"/></svg>`,"chevron-right":`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 512"><!--! Font Awesome Free 7.0.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2025 Fonticons, Inc. --><path d="M311.1 233.4c12.5 12.5 12.5 32.8 0 45.3l-192 192c-12.5 12.5-32.8 12.5-45.3 0s-12.5-32.8 0-45.3L243.2 256 73.9 86.6c-12.5-12.5-12.5-32.8 0-45.3s32.8-12.5 45.3 0l192 192z"/></svg>`,circle:`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"><!--! Font Awesome Free 7.0.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2025 Fonticons, Inc. --><path d="M0 256a256 256 0 1 1 512 0 256 256 0 1 1 -512 0z"/></svg>`,"closed-captioning":`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 640"><!--!Font Awesome Free v7.2.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2026 Fonticons, Inc.--><path d="M64 192C64 156.7 92.7 128 128 128L512 128C547.3 128 576 156.7 576 192L576 448C576 483.3 547.3 512 512 512L128 512C92.7 512 64 483.3 64 448L64 192zM216 272L248 272C252.4 272 256 275.6 256 280C256 293.3 266.7 304 280 304C293.3 304 304 293.3 304 280C304 249.1 278.9 224 248 224L216 224C185.1 224 160 249.1 160 280L160 360C160 390.9 185.1 416 216 416L248 416C278.9 416 304 390.9 304 360C304 346.7 293.3 336 280 336C266.7 336 256 346.7 256 360C256 364.4 252.4 368 248 368L216 368C211.6 368 208 364.4 208 360L208 280C208 275.6 211.6 272 216 272zM384 280C384 275.6 387.6 272 392 272L424 272C428.4 272 432 275.6 432 280C432 293.3 442.7 304 456 304C469.3 304 480 293.3 480 280C480 249.1 454.9 224 424 224L392 224C361.1 224 336 249.1 336 280L336 360C336 390.9 361.1 416 392 416L424 416C454.9 416 480 390.9 480 360C480 346.7 469.3 336 456 336C442.7 336 432 346.7 432 360C432 364.4 428.4 368 424 368L392 368C387.6 368 384 364.4 384 360L384 280z"/></svg>`,"closed-captioning-slash":`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 640"><!--!Font Awesome Free v7.2.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2026 Fonticons, Inc.--><path d="M39 39.1C48.4 29.7 63.6 29.7 72.9 39.1L161.8 128L512 128C547.3 128 576 156.7 576 192L576 448C576 473.5 561.1 495.4 539.6 505.8L601 567.1C610.4 576.5 610.4 591.7 601 601C591.6 610.3 576.4 610.4 567.1 601L39 73.1C29.7 63.7 29.7 48.5 39 39.1zM384 350.1L384 279.9C384 275.5 387.6 271.9 392 271.9L424 271.9C428.4 271.9 432 275.5 432 279.9C432 293.2 442.7 303.9 456 303.9C469.3 303.9 480 293.2 480 279.9C480 249 454.9 223.9 424 223.9L392 223.9C361.1 223.9 336 249 336 279.9L336 302.1L384 350.1zM445.5 411.6C465.7 403.2 480 383.2 480 359.9C480 346.6 469.3 335.9 456 335.9C442.7 335.9 432 346.6 432 359.9C432 364.3 428.4 367.9 424 367.9L401.8 367.9L445.5 411.6zM162.3 264.1C160.8 269.1 160 274.5 160 280L160 360C160 390.9 185.1 416 216 416L248 416C266.1 416 282.1 407.5 292.4 394.2L410.2 512L128 512C92.7 512 64 483.3 64 448L64 192C64 184.2 65.4 176.7 68 169.8L162.3 264.1zM256.1 357.9C256 358.6 256 359.3 256 360C256 364.4 252.4 368 248 368L216 368C211.6 368 208 364.4 208 360L208 309.8L256.1 357.9z"/></svg>`,code:`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 576 512"><!--!Font Awesome Free v7.2.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2026 Fonticons, Inc.--><path d="M360.8 1.2c-17-4.9-34.7 5-39.6 22l-128 448c-4.9 17 5 34.7 22 39.6s34.7-5 39.6-22l128-448c4.9-17-5-34.7-22-39.6zm64.6 136.1c-12.5 12.5-12.5 32.8 0 45.3l73.4 73.4-73.4 73.4c-12.5 12.5-12.5 32.8 0 45.3s32.8 12.5 45.3 0l96-96c12.5-12.5 12.5-32.8 0-45.3l-96-96c-12.5-12.5-32.8-12.5-45.3 0zm-274.7 0c-12.5-12.5-32.8-12.5-45.3 0l-96 96c-12.5 12.5-12.5 32.8 0 45.3l96 96c12.5 12.5 32.8 12.5 45.3 0s12.5-32.8 0-45.3L77.3 256 150.6 182.6c12.5-12.5 12.5-32.8 0-45.3z"/></svg>`,compress:`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 448 512"><!--!Font Awesome Free v7.2.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2026 Fonticons, Inc.--><path d="M160 64c0-17.7-14.3-32-32-32S96 46.3 96 64l0 64-64 0c-17.7 0-32 14.3-32 32s14.3 32 32 32l96 0c17.7 0 32-14.3 32-32l0-96zM32 320c-17.7 0-32 14.3-32 32s14.3 32 32 32l64 0 0 64c0 17.7 14.3 32 32 32s32-14.3 32-32l0-96c0-17.7-14.3-32-32-32l-96 0zM352 64c0-17.7-14.3-32-32-32s-32 14.3-32 32l0 96c0 17.7 14.3 32 32 32l96 0c17.7 0 32-14.3 32-32s-14.3-32-32-32l-64 0 0-64zM320 320c-17.7 0-32 14.3-32 32l0 96c0 17.7 14.3 32 32 32s32-14.3 32-32l0-64 64 0c17.7 0 32-14.3 32-32s-14.3-32-32-32l-96 0z"/></svg>`,ellipsis:`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 640"><!--!Font Awesome Free v7.3.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2026 Fonticons, Inc.--><path d="M96 320C96 289.1 121.1 264 152 264C182.9 264 208 289.1 208 320C208 350.9 182.9 376 152 376C121.1 376 96 350.9 96 320zM264 320C264 289.1 289.1 264 320 264C350.9 264 376 289.1 376 320C376 350.9 350.9 376 320 376C289.1 376 264 350.9 264 320zM488 264C518.9 264 544 289.1 544 320C544 350.9 518.9 376 488 376C457.1 376 432 350.9 432 320C432 289.1 457.1 264 488 264z"/></svg>`,"ellipsis-vertical":`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 640"><!--!Font Awesome Free v7.2.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2026 Fonticons, Inc.--><path d="M320 208C289.1 208 264 182.9 264 152C264 121.1 289.1 96 320 96C350.9 96 376 121.1 376 152C376 182.9 350.9 208 320 208zM320 432C350.9 432 376 457.1 376 488C376 518.9 350.9 544 320 544C289.1 544 264 518.9 264 488C264 457.1 289.1 432 320 432zM376 320C376 350.9 350.9 376 320 376C289.1 376 264 350.9 264 320C264 289.1 289.1 264 320 264C350.9 264 376 289.1 376 320z"/></svg>`,eraser:`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 576 512"><!--!Font Awesome Free v7.2.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2026 Fonticons, Inc.--><path d="M178.5 416l123 0 65.3-65.3-173.5-173.5-126.7 126.7 112 112zM224 480l-45.5 0c-17 0-33.3-6.7-45.3-18.7L17 345C6.1 334.1 0 319.4 0 304s6.1-30.1 17-41L263 17C273.9 6.1 288.6 0 304 0s30.1 6.1 41 17L527 199c10.9 10.9 17 25.6 17 41s-6.1 30.1-17 41l-135 135 120 0c17.7 0 32 14.3 32 32s-14.3 32-32 32l-288 0z"/></svg>`,expand:`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 640"><!--!Font Awesome Free v7.2.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2026 Fonticons, Inc.--><path d="M128 96C110.3 96 96 110.3 96 128L96 224C96 241.7 110.3 256 128 256C145.7 256 160 241.7 160 224L160 160L224 160C241.7 160 256 145.7 256 128C256 110.3 241.7 96 224 96L128 96zM160 416C160 398.3 145.7 384 128 384C110.3 384 96 398.3 96 416L96 512C96 529.7 110.3 544 128 544L224 544C241.7 544 256 529.7 256 512C256 494.3 241.7 480 224 480L160 480L160 416zM416 96C398.3 96 384 110.3 384 128C384 145.7 398.3 160 416 160L480 160L480 224C480 241.7 494.3 256 512 256C529.7 256 544 241.7 544 224L544 128C544 110.3 529.7 96 512 96L416 96zM544 416C544 398.3 529.7 384 512 384C494.3 384 480 398.3 480 416L480 480L416 480C398.3 480 384 494.3 384 512C384 529.7 398.3 544 416 544L512 544C529.7 544 544 529.7 544 512L544 416z"/></svg>`,eyedropper:`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"><!--! Font Awesome Free 7.0.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2025 Fonticons, Inc. --><path d="M341.6 29.2l-101.6 101.6-9.4-9.4c-12.5-12.5-32.8-12.5-45.3 0s-12.5 32.8 0 45.3l160 160c12.5 12.5 32.8 12.5 45.3 0s12.5-32.8 0-45.3l-9.4-9.4 101.6-101.6c39-39 39-102.2 0-141.1s-102.2-39-141.1 0zM55.4 323.3c-15 15-23.4 35.4-23.4 56.6l0 42.4-26.6 39.9c-8.5 12.7-6.8 29.6 4 40.4s27.7 12.5 40.4 4l39.9-26.6 42.4 0c21.2 0 41.6-8.4 56.6-23.4l109.4-109.4-45.3-45.3-109.4 109.4c-3 3-7.1 4.7-11.3 4.7l-36.1 0 0-36.1c0-4.2 1.7-8.3 4.7-11.3l109.4-109.4-45.3-45.3-109.4 109.4z"/></svg>`,"fill-drip":`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 576 512"><!--!Font Awesome Free v7.2.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2026 Fonticons, Inc.--><path d="M309.7 71.6l-64.4 64.4 33.4 33.4c12.5 12.5 12.5 32.8 0 45.3s-32.8 12.5-45.3 0l-33.4-33.4-96.4 96.4c-2.9 2.9-5.1 6.5-6.3 10.3l321.5 0 53.7-53.7c4.9-4.9 7.6-11.5 7.6-18.3s-2.7-13.5-7.6-18.3L346.3 71.6C341.5 66.7 334.9 64 328 64s-13.5 2.7-18.3 7.6zM58.3 232.4l96.4-96.4-49.4-49.4c-12.5-12.5-12.5-32.8 0-45.3s32.8-12.5 45.3 0L200 90.7 264.4 26.3C281.3 9.5 304.1 0 328 0s46.7 9.5 63.6 26.3L517.7 152.4C534.5 169.3 544 192.1 544 216s-9.5 46.7-26.3 63.6L311.6 485.7C294.7 502.5 271.9 512 248 512s-46.7-9.5-63.6-26.3L58.3 359.6C41.5 342.7 32 319.9 32 296s9.5-46.7 26.3-63.6zM512 544c-35.3 0-64-28.7-64-64 0-25.2 32.6-79.6 51.2-108.7 6-9.4 19.5-9.4 25.5 0 18.7 29.1 51.2 83.5 51.2 108.7 0 35.3-28.7 64-64 64z"/></svg>`,film:`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 448 512"><!--!Font Awesome Free v7.2.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2026 Fonticons, Inc.--><path d="M0 96C0 60.7 28.7 32 64 32l320 0c35.3 0 64 28.7 64 64l0 320c0 35.3-28.7 64-64 64L64 480c-35.3 0-64-28.7-64-64L0 96zM48 368l0 32c0 8.8 7.2 16 16 16l32 0c8.8 0 16-7.2 16-16l0-32c0-8.8-7.2-16-16-16l-32 0c-8.8 0-16 7.2-16 16zm304-16c-8.8 0-16 7.2-16 16l0 32c0 8.8 7.2 16 16 16l32 0c8.8 0 16-7.2 16-16l0-32c0-8.8-7.2-16-16-16l-32 0zM48 240l0 32c0 8.8 7.2 16 16 16l32 0c8.8 0 16-7.2 16-16l0-32c0-8.8-7.2-16-16-16l-32 0c-8.8 0-16 7.2-16 16zm304-16c-8.8 0-16 7.2-16 16l0 32c0 8.8 7.2 16 16 16l32 0c8.8 0 16-7.2 16-16l0-32c0-8.8-7.2-16-16-16l-32 0zM48 112l0 32c0 8.8 7.2 16 16 16l32 0c8.8 0 16-7.2 16-16l0-32c0-8.8-7.2-16-16-16L64 96c-8.8 0-16 7.2-16 16zM352 96c-8.8 0-16 7.2-16 16l0 32c0 8.8 7.2 16 16 16l32 0c8.8 0 16-7.2 16-16l0-32c0-8.8-7.2-16-16-16l-32 0z"/></svg>`,filter:`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"><!--!Font Awesome Free v7.2.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2026 Fonticons, Inc.--><path d="M32 64C19.1 64 7.4 71.8 2.4 83.8S.2 109.5 9.4 118.6L192 301.3 192 416c0 8.5 3.4 16.6 9.4 22.6l64 64c9.2 9.2 22.9 11.9 34.9 6.9S320 492.9 320 480l0-178.7 182.6-182.6c9.2-9.2 11.9-22.9 6.9-34.9S492.9 64 480 64L32 64z"/></svg>`,font:`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"><!--!Font Awesome Free v7.2.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2026 Fonticons, Inc.--><path d="M285.1 50.7C279.9 39.3 268.5 32 256 32s-23.9 7.3-29.1 18.7L59.5 416 48 416c-17.7 0-32 14.3-32 32s14.3 32 32 32l88 0c17.7 0 32-14.3 32-32s-14.3-32-32-32l-6.1 0 22-48 208.3 0 22 48-6.1 0c-17.7 0-32 14.3-32 32s14.3 32 32 32l88 0c17.7 0 32-14.3 32-32s-14.3-32-32-32l-11.5 0-167.4-365.3zM330.8 304L181.2 304 256 140.8 330.8 304z"/></svg>`,forward:`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 640"><!--!Font Awesome Free v7.2.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2026 Fonticons, Inc.--><path d="M403.7 107.1C392.1 96 375 92.9 360.3 99.2C345.6 105.5 336 120 336 136L336 272.3L163.7 107.2C152.1 96 135 92.9 120.3 99.2C105.6 105.5 96 120 96 136L96 504C96 520 105.6 534.5 120.3 540.8C135 547.1 152.1 544 163.7 532.9L336 367.7L336 504C336 520 345.6 534.5 360.3 540.8C375 547.1 392.1 544 403.7 532.9L595.7 348.9C603.6 341.4 608 330.9 608 320C608 309.1 603.5 298.7 595.7 291.1L403.7 107.1z"/></svg>`,file:`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 640"><!--!Font Awesome Free 7.1.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2026 Fonticons, Inc.--><path d="M192 64C156.7 64 128 92.7 128 128L128 512C128 547.3 156.7 576 192 576L448 576C483.3 576 512 547.3 512 512L512 234.5C512 217.5 505.3 201.2 493.3 189.2L386.7 82.7C374.7 70.7 358.5 64 341.5 64L192 64zM453.5 240L360 240C346.7 240 336 229.3 336 216L336 122.5L453.5 240z"/></svg>`,"file-audio":`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 640"><!--!Font Awesome Free 7.1.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2026 Fonticons, Inc.--><path d="M128 128C128 92.7 156.7 64 192 64L341.5 64C358.5 64 374.8 70.7 386.8 82.7L493.3 189.3C505.3 201.3 512 217.6 512 234.6L512 512C512 547.3 483.3 576 448 576L192 576C156.7 576 128 547.3 128 512L128 128zM336 122.5L336 216C336 229.3 346.7 240 360 240L453.5 240L336 122.5zM389.8 307.7C380.7 301.4 368.3 303.6 362 312.7C355.7 321.8 357.9 334.2 367 340.5C390.9 357.2 406.4 384.8 406.4 416C406.4 447.2 390.8 474.9 367 491.5C357.9 497.8 355.7 510.3 362 519.3C368.3 528.3 380.8 530.6 389.8 524.3C423.9 500.5 446.4 460.8 446.4 416C446.4 371.2 424 331.5 389.8 307.7zM208 376C199.2 376 192 383.2 192 392L192 440C192 448.8 199.2 456 208 456L232 456L259.2 490C262.2 493.8 266.8 496 271.7 496L272 496C280.8 496 288 488.8 288 480L288 352C288 343.2 280.8 336 272 336L271.7 336C266.8 336 262.2 338.2 259.2 342L232 376L208 376zM336 448.2C336 458.9 346.5 466.4 354.9 459.8C367.8 449.5 376 433.7 376 416C376 398.3 367.8 382.5 354.9 372.2C346.5 365.5 336 373.1 336 383.8L336 448.3z"/></svg>`,"file-code":`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 640"><!--!Font Awesome Free 7.1.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2026 Fonticons, Inc.--><path d="M128 128C128 92.7 156.7 64 192 64L341.5 64C358.5 64 374.8 70.7 386.8 82.7L493.3 189.3C505.3 201.3 512 217.6 512 234.6L512 512C512 547.3 483.3 576 448 576L192 576C156.7 576 128 547.3 128 512L128 128zM336 122.5L336 216C336 229.3 346.7 240 360 240L453.5 240L336 122.5zM282.2 359.6C290.8 349.5 289.7 334.4 279.6 325.8C269.5 317.2 254.4 318.3 245.8 328.4L197.8 384.4C190.1 393.4 190.1 406.6 197.8 415.6L245.8 471.6C254.4 481.7 269.6 482.8 279.6 474.2C289.6 465.6 290.8 450.4 282.2 440.4L247.6 400L282.2 359.6zM394.2 328.4C385.6 318.3 370.4 317.2 360.4 325.8C350.4 334.4 349.2 349.6 357.8 359.6L392.4 400L357.8 440.4C349.2 450.5 350.3 465.6 360.4 474.2C370.5 482.8 385.6 481.7 394.2 471.6L442.2 415.6C449.9 406.6 449.9 393.4 442.2 384.4L394.2 328.4z"/></svg>`,"file-excel":`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 640"><!--!Font Awesome Free 7.1.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2026 Fonticons, Inc.--><path d="M128 128C128 92.7 156.7 64 192 64L341.5 64C358.5 64 374.8 70.7 386.8 82.7L493.3 189.3C505.3 201.3 512 217.6 512 234.6L512 512C512 547.3 483.3 576 448 576L192 576C156.7 576 128 547.3 128 512L128 128zM336 122.5L336 216C336 229.3 346.7 240 360 240L453.5 240L336 122.5zM292 330.7C284.6 319.7 269.7 316.7 258.7 324C247.7 331.3 244.7 346.3 252 357.3L291.2 416L252 474.7C244.6 485.7 247.6 500.6 258.7 508C269.8 515.4 284.6 512.4 292 501.3L320 459.3L348 501.3C355.4 512.3 370.3 515.3 381.3 508C392.3 500.7 395.3 485.7 388 474.7L348.8 416L388 357.3C395.4 346.3 392.4 331.4 381.3 324C370.2 316.6 355.4 319.6 348 330.7L320 372.7L292 330.7z"/></svg>`,"file-image":`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 640"><!--!Font Awesome Free 7.1.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2026 Fonticons, Inc.--><path d="M128 128C128 92.7 156.7 64 192 64L341.5 64C358.5 64 374.8 70.7 386.8 82.7L493.3 189.3C505.3 201.3 512 217.6 512 234.6L512 512C512 547.3 483.3 576 448 576L192 576C156.7 576 128 547.3 128 512L128 128zM336 122.5L336 216C336 229.3 346.7 240 360 240L453.5 240L336 122.5zM256 320C256 302.3 241.7 288 224 288C206.3 288 192 302.3 192 320C192 337.7 206.3 352 224 352C241.7 352 256 337.7 256 320zM220.6 512L419.4 512C435.2 512 448 499.2 448 483.4C448 476.1 445.2 469 440.1 463.7L343.3 361.9C337.3 355.6 328.9 352 320.1 352L319.8 352C311 352 302.7 355.6 296.6 361.9L199.9 463.7C194.8 469 192 476.1 192 483.4C192 499.2 204.8 512 220.6 512z"/></svg>`,"file-pdf":`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 640"><!--!Font Awesome Free 7.1.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2026 Fonticons, Inc.--><path d="M128 64C92.7 64 64 92.7 64 128L64 512C64 547.3 92.7 576 128 576L208 576L208 464C208 428.7 236.7 400 272 400L448 400L448 234.5C448 217.5 441.3 201.2 429.3 189.2L322.7 82.7C310.7 70.7 294.5 64 277.5 64L128 64zM389.5 240L296 240C282.7 240 272 229.3 272 216L272 122.5L389.5 240zM272 444C261 444 252 453 252 464L252 592C252 603 261 612 272 612C283 612 292 603 292 592L292 564L304 564C337.1 564 364 537.1 364 504C364 470.9 337.1 444 304 444L272 444zM304 524L292 524L292 484L304 484C315 484 324 493 324 504C324 515 315 524 304 524zM400 444C389 444 380 453 380 464L380 592C380 603 389 612 400 612L432 612C460.7 612 484 588.7 484 560L484 496C484 467.3 460.7 444 432 444L400 444zM420 572L420 484L432 484C438.6 484 444 489.4 444 496L444 560C444 566.6 438.6 572 432 572L420 572zM508 464L508 592C508 603 517 612 528 612C539 612 548 603 548 592L548 548L576 548C587 548 596 539 596 528C596 517 587 508 576 508L548 508L548 484L576 484C587 484 596 475 596 464C596 453 587 444 576 444L528 444C517 444 508 453 508 464z"/></svg>`,"file-powerpoint":`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 640"><!--!Font Awesome Free 7.1.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2026 Fonticons, Inc.--><path d="M128 128C128 92.7 156.7 64 192 64L341.5 64C358.5 64 374.8 70.7 386.8 82.7L493.3 189.3C505.3 201.3 512 217.6 512 234.6L512 512C512 547.3 483.3 576 448 576L192 576C156.7 576 128 547.3 128 512L128 128zM336 122.5L336 216C336 229.3 346.7 240 360 240L453.5 240L336 122.5zM280 320C266.7 320 256 330.7 256 344L256 488C256 501.3 266.7 512 280 512C293.3 512 304 501.3 304 488L304 464L328 464C367.8 464 400 431.8 400 392C400 352.2 367.8 320 328 320L280 320zM328 416L304 416L304 368L328 368C341.3 368 352 378.7 352 392C352 405.3 341.3 416 328 416z"/></svg>`,"file-video":`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 640"><!--!Font Awesome Free 7.1.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2026 Fonticons, Inc.--><path d="M128 128C128 92.7 156.7 64 192 64L341.5 64C358.5 64 374.8 70.7 386.8 82.7L493.3 189.3C505.3 201.3 512 217.6 512 234.6L512 512C512 547.3 483.3 576 448 576L192 576C156.7 576 128 547.3 128 512L128 128zM336 122.5L336 216C336 229.3 346.7 240 360 240L453.5 240L336 122.5zM208 368L208 464C208 481.7 222.3 496 240 496L336 496C353.7 496 368 481.7 368 464L368 440L403 475C406.2 478.2 410.5 480 415 480C424.4 480 432 472.4 432 463L432 368.9C432 359.5 424.4 351.9 415 351.9C410.5 351.9 406.2 353.7 403 356.9L368 391.9L368 367.9C368 350.2 353.7 335.9 336 335.9L240 335.9C222.3 335.9 208 350.2 208 367.9z"/></svg>`,"file-word":`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 640"><!--!Font Awesome Free 7.1.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2026 Fonticons, Inc.--><path d="M128 128C128 92.7 156.7 64 192 64L341.5 64C358.5 64 374.8 70.7 386.8 82.7L493.3 189.3C505.3 201.3 512 217.6 512 234.6L512 512C512 547.3 483.3 576 448 576L192 576C156.7 576 128 547.3 128 512L128 128zM336 122.5L336 216C336 229.3 346.7 240 360 240L453.5 240L336 122.5zM263.4 338.8C260.5 325.9 247.7 317.7 234.8 320.6C221.9 323.5 213.7 336.3 216.6 349.2L248.6 493.2C250.9 503.7 260 511.4 270.8 512C281.6 512.6 291.4 505.9 294.8 495.6L320 419.9L345.2 495.6C348.6 505.8 358.4 512.5 369.2 512C380 511.5 389.1 503.8 391.4 493.2L423.4 349.2C426.3 336.3 418.1 323.4 405.2 320.6C392.3 317.8 379.4 325.9 376.6 338.8L363.4 398.2L342.8 336.4C339.5 326.6 330.4 320 320 320C309.6 320 300.5 326.6 297.2 336.4L276.6 398.2L263.4 338.8z"/></svg>`,"file-zipper":`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 640"><!--!Font Awesome Free 7.1.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2026 Fonticons, Inc.--><path d="M128 128C128 92.7 156.7 64 192 64L341.5 64C358.5 64 374.8 70.7 386.8 82.7L493.3 189.3C505.3 201.3 512 217.6 512 234.6L512 512C512 547.3 483.3 576 448 576L192 576C156.7 576 128 547.3 128 512L128 128zM336 122.5L336 216C336 229.3 346.7 240 360 240L453.5 240L336 122.5zM192 136C192 149.3 202.7 160 216 160L264 160C277.3 160 288 149.3 288 136C288 122.7 277.3 112 264 112L216 112C202.7 112 192 122.7 192 136zM192 232C192 245.3 202.7 256 216 256L264 256C277.3 256 288 245.3 288 232C288 218.7 277.3 208 264 208L216 208C202.7 208 192 218.7 192 232zM256 304L224 304C206.3 304 192 318.3 192 336L192 384C192 410.5 213.5 432 240 432C266.5 432 288 410.5 288 384L288 336C288 318.3 273.7 304 256 304zM240 368C248.8 368 256 375.2 256 384C256 392.8 248.8 400 240 400C231.2 400 224 392.8 224 384C224 375.2 231.2 368 240 368z"/></svg>`,"forward-step":`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 384 512"><!--!Font Awesome Free v7.2.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2026 Fonticons, Inc.--><path d="M21 36.8c12.9-7 28.7-6.3 41 1.8L320 208.1 320 64c0-17.7 14.3-32 32-32s32 14.3 32 32l0 384c0 17.7-14.3 32-32 32s-32-14.3-32-32l0-144.1-258 169.6c-12.3 8.1-28 8.8-41 1.8S0 454.7 0 440L0 72C0 57.3 8.1 43.8 21 36.8z"/></svg>`,gauge:`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"><!--!Font Awesome Free v7.2.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2026 Fonticons, Inc.--><path d="M0 256a256 256 0 1 1 512 0 256 256 0 1 1 -512 0zm320 96c0-26.9-16.5-49.9-40-59.3L280 120c0-13.3-10.7-24-24-24s-24 10.7-24 24l0 172.7c-23.5 9.5-40 32.5-40 59.3 0 35.3 28.7 64 64 64s64-28.7 64-64zM144 176a32 32 0 1 0 0-64 32 32 0 1 0 0 64zm-16 80a32 32 0 1 0 -64 0 32 32 0 1 0 64 0zm288 32a32 32 0 1 0 0-64 32 32 0 1 0 0 64zM400 144a32 32 0 1 0 -64 0 32 32 0 1 0 64 0z"/></svg>`,gear:`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 640"><!--!Font Awesome Free v7.2.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2026 Fonticons, Inc.--><path d="M259.1 73.5C262.1 58.7 275.2 48 290.4 48L350.2 48C365.4 48 378.5 58.7 381.5 73.5L396 143.5C410.1 149.5 423.3 157.2 435.3 166.3L503.1 143.8C517.5 139 533.3 145 540.9 158.2L570.8 210C578.4 223.2 575.7 239.8 564.3 249.9L511 297.3C511.9 304.7 512.3 312.3 512.3 320C512.3 327.7 511.8 335.3 511 342.7L564.4 390.2C575.8 400.3 578.4 417 570.9 430.1L541 481.9C533.4 495 517.6 501.1 503.2 496.3L435.4 473.8C423.3 482.9 410.1 490.5 396.1 496.6L381.7 566.5C378.6 581.4 365.5 592 350.4 592L290.6 592C275.4 592 262.3 581.3 259.3 566.5L244.9 496.6C230.8 490.6 217.7 482.9 205.6 473.8L137.5 496.3C123.1 501.1 107.3 495.1 99.7 481.9L69.8 430.1C62.2 416.9 64.9 400.3 76.3 390.2L129.7 342.7C128.8 335.3 128.4 327.7 128.4 320C128.4 312.3 128.9 304.7 129.7 297.3L76.3 249.8C64.9 239.7 62.3 223 69.8 209.9L99.7 158.1C107.3 144.9 123.1 138.9 137.5 143.7L205.3 166.2C217.4 157.1 230.6 149.5 244.6 143.4L259.1 73.5zM320.3 400C364.5 399.8 400.2 363.9 400 319.7C399.8 275.5 363.9 239.8 319.7 240C275.5 240.2 239.8 276.1 240 320.3C240.2 364.5 276.1 400.2 320.3 400z"/></svg>`,"grip-lines":`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 448 512"><!--!Font Awesome Free v7.2.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2026 Fonticons, Inc.--><path d="M32 288c-17.7 0-32 14.3-32 32s14.3 32 32 32l384 0c17.7 0 32-14.3 32-32s-14.3-32-32-32L32 288zm0-128c-17.7 0-32 14.3-32 32s14.3 32 32 32l384 0c17.7 0 32-14.3 32-32s-14.3-32-32-32L32 160z"/></svg>`,"grip-vertical":`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 512"><!--! Font Awesome Free 7.0.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2025 Fonticons, Inc. --><path d="M128 40c0-22.1-17.9-40-40-40L40 0C17.9 0 0 17.9 0 40L0 88c0 22.1 17.9 40 40 40l48 0c22.1 0 40-17.9 40-40l0-48zm0 192c0-22.1-17.9-40-40-40l-48 0c-22.1 0-40 17.9-40 40l0 48c0 22.1 17.9 40 40 40l48 0c22.1 0 40-17.9 40-40l0-48zM0 424l0 48c0 22.1 17.9 40 40 40l48 0c22.1 0 40-17.9 40-40l0-48c0-22.1-17.9-40-40-40l-48 0c-22.1 0-40 17.9-40 40zM320 40c0-22.1-17.9-40-40-40L232 0c-22.1 0-40 17.9-40 40l0 48c0 22.1 17.9 40 40 40l48 0c22.1 0 40-17.9 40-40l0-48zM192 232l0 48c0 22.1 17.9 40 40 40l48 0c22.1 0 40-17.9 40-40l0-48c0-22.1-17.9-40-40-40l-48 0c-22.1 0-40 17.9-40 40zM320 424c0-22.1-17.9-40-40-40l-48 0c-22.1 0-40 17.9-40 40l0 48c0 22.1 17.9 40 40 40l48 0c22.1 0 40-17.9 40-40l0-48z"/></svg>`,heading:`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 448 512"><!--!Font Awesome Free v7.2.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2026 Fonticons, Inc.--><path d="M0 64C0 46.3 14.3 32 32 32l96 0c17.7 0 32 14.3 32 32s-14.3 32-32 32l-16 0 0 112 224 0 0-112-16 0c-17.7 0-32-14.3-32-32s14.3-32 32-32l96 0c17.7 0 32 14.3 32 32s-14.3 32-32 32l-16 0 0 320 16 0c17.7 0 32 14.3 32 32s-14.3 32-32 32l-96 0c-17.7 0-32-14.3-32-32s14.3-32 32-32l16 0 0-144-224 0 0 144 16 0c17.7 0 32 14.3 32 32s-14.3 32-32 32l-96 0c-17.7 0-32-14.3-32-32s14.3-32 32-32l16 0 0-320-16 0C14.3 96 0 81.7 0 64z"/></svg>`,highlighter:`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 576 512"><!--!Font Awesome Free v7.2.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2026 Fonticons, Inc.--><path d="M315 315L473.4 99.9 444.1 70.6 229 229 315 315zm-187 5l0 0 0-71.7c0-15.3 7.2-29.6 19.5-38.6L420.6 8.4C428 2.9 437 0 446.2 0 457.6 0 468.5 4.5 476.6 12.6l54.8 54.8c8.1 8.1 12.6 19 12.6 30.5 0 9.2-2.9 18.2-8.4 25.6L334.4 396.5c-9 12.3-23.4 19.5-38.6 19.5l-71.7 0-25.4 25.4c-12.5 12.5-32.8 12.5-45.3 0l-50.7-50.7c-12.5-12.5-12.5-32.8 0-45.3L128 320zM7 466.3l51.7-51.7 70.6 70.6-19.7 19.7c-4.5 4.5-10.6 7-17 7L24 512c-13.3 0-24-10.7-24-24l0-4.7c0-6.4 2.5-12.5 7-17z"/></svg>`,image:`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 448 512"><!--!Font Awesome Free v7.2.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2026 Fonticons, Inc.--><path d="M64 32C28.7 32 0 60.7 0 96L0 416c0 35.3 28.7 64 64 64l320 0c35.3 0 64-28.7 64-64l0-320c0-35.3-28.7-64-64-64L64 32zm64 80a48 48 0 1 1 0 96 48 48 0 1 1 0-96zM272 224c8.4 0 16.1 4.4 20.5 11.5l88 144c4.5 7.4 4.7 16.7 .5 24.3S368.7 416 360 416L88 416c-8.9 0-17.2-5-21.3-12.9s-3.5-17.5 1.6-24.8l56-80c4.5-6.4 11.8-10.2 19.7-10.2s15.2 3.8 19.7 10.2l26.4 37.8 61.4-100.5c4.4-7.1 12.1-11.5 20.5-11.5z"/></svg>`,indent:`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 448 512"><!--!Font Awesome Free v7.2.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2026 Fonticons, Inc.--><path d="M0 64C0 46.3 14.3 32 32 32l384 0c17.7 0 32 14.3 32 32s-14.3 32-32 32L32 96C14.3 96 0 81.7 0 64zM192 192c0-17.7 14.3-32 32-32l192 0c17.7 0 32 14.3 32 32s-14.3 32-32 32l-192 0c-17.7 0-32-14.3-32-32zm32 96l192 0c17.7 0 32 14.3 32 32s-14.3 32-32 32l-192 0c-17.7 0-32-14.3-32-32s14.3-32 32-32zM0 448c0-17.7 14.3-32 32-32l384 0c17.7 0 32 14.3 32 32s-14.3 32-32 32L32 480c-17.7 0-32-14.3-32-32zM127.8 268.6L25.8 347.9C15.3 356.1 0 348.6 0 335.3L0 176.7c0-13.3 15.3-20.8 25.8-12.6l101.9 79.3c8.2 6.4 8.2 18.9 0 25.3z"/></svg>`,indeterminate:`<svg part="indeterminate-icon" class="icon" viewBox="0 0 16 16"><g stroke="none" stroke-width="1" fill="none" fill-rule="evenodd" stroke-linecap="round"><g stroke="currentColor" stroke-width="2"><g transform="translate(2.285714 6.857143)"><path d="M10.2857143,1.14285714 L1.14285714,1.14285714"/></g></g></g></svg>`,italic:`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 384 512"><!--!Font Awesome Free v7.2.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2026 Fonticons, Inc.--><path d="M128 64c0-17.7 14.3-32 32-32l192 0c17.7 0 32 14.3 32 32s-14.3 32-32 32l-58.7 0-133.3 320 64 0c17.7 0 32 14.3 32 32s-14.3 32-32 32L32 480c-17.7 0-32-14.3-32-32s14.3-32 32-32l58.7 0 133.3-320-64 0c-17.7 0-32-14.3-32-32z"/></svg>`,link:`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 576 512"><!--!Font Awesome Free v7.2.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2026 Fonticons, Inc.--><path d="M419.5 96c-16.6 0-32.7 4.5-46.8 12.7-15.8-16-34.2-29.4-54.5-39.5 28.2-24 64.1-37.2 101.3-37.2 86.4 0 156.5 70 156.5 156.5 0 41.5-16.5 81.3-45.8 110.6l-71.1 71.1c-29.3 29.3-69.1 45.8-110.6 45.8-86.4 0-156.5-70-156.5-156.5 0-1.5 0-3 .1-4.5 .5-17.7 15.2-31.6 32.9-31.1s31.6 15.2 31.1 32.9c0 .9 0 1.8 0 2.6 0 51.1 41.4 92.5 92.5 92.5 24.5 0 48-9.7 65.4-27.1l71.1-71.1c17.3-17.3 27.1-40.9 27.1-65.4 0-51.1-41.4-92.5-92.5-92.5zM275.2 173.3c-1.9-.8-3.8-1.9-5.5-3.1-12.6-6.5-27-10.2-42.1-10.2-24.5 0-48 9.7-65.4 27.1L91.1 258.2c-17.3 17.3-27.1 40.9-27.1 65.4 0 51.1 41.4 92.5 92.5 92.5 16.5 0 32.6-4.4 46.7-12.6 15.8 16 34.2 29.4 54.6 39.5-28.2 23.9-64 37.2-101.3 37.2-86.4 0-156.5-70-156.5-156.5 0-41.5 16.5-81.3 45.8-110.6l71.1-71.1c29.3-29.3 69.1-45.8 110.6-45.8 86.6 0 156.5 70.6 156.5 156.9 0 1.3 0 2.6 0 3.9-.4 17.7-15.1 31.6-32.8 31.2s-31.6-15.1-31.2-32.8c0-.8 0-1.5 0-2.3 0-33.7-18-63.3-44.8-79.6z"/></svg>`,"link-slash":`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 576 512"><!--!Font Awesome Free v7.2.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2026 Fonticons, Inc.--><path d="M41-24.9c-9.4-9.4-24.6-9.4-33.9 0S-2.3-.3 7 9.1l528 528c9.4 9.4 24.6 9.4 33.9 0s9.4-24.6 0-33.9l-122-122c4.2-3.4 8.3-7.1 12.1-10.9l71.1-71.1c29.3-29.3 45.8-69.1 45.8-110.6 0-86.4-70-156.5-156.5-156.5-37.3 0-73.1 13.3-101.3 37.2 20.3 10.1 38.7 23.5 54.5 39.5 14.1-8.3 30.2-12.7 46.8-12.7 51.1 0 92.5 41.4 92.5 92.5 0 24.5-9.7 48-27.1 65.4l-71.1 71.1c-3.9 3.9-8.1 7.4-12.6 10.5l-47.5-47.5c16.5-.9 29.7-14.4 30.2-31.1 0-1.3 0-2.6 0-3.9 0-86.3-69.9-156.9-156.5-156.9-19.2 0-37.9 3.5-55.5 10.2L41-24.9zM225.9 160c.6 0 1.1 0 1.7 0 15.1 0 29.5 3.7 42.1 10.2 1.8 1.2 3.6 2.3 5.5 3.1 26.8 16.3 44.8 45.9 44.8 79.6 0 .4 0 .8 0 1.2L225.9 160zM346.2 416L192 261.8c1.2 84.6 69.6 152.9 154.1 154.1zM139.7 209.5l-45.3-45.3-48.6 48.6c-29.3 29.3-45.8 69.1-45.8 110.6 0 86.4 70 156.5 156.5 156.5 37.2 0 73.1-13.3 101.3-37.2-20.3-10.1-38.8-23.5-54.6-39.5-14 8.2-30.1 12.6-46.7 12.6-51.1 0-92.5-41.4-92.5-92.5 0-24.5 9.7-48 27.1-65.4l48.6-48.6z"/></svg>`,"list-ol":`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"><!--!Font Awesome Free v7.2.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2026 Fonticons, Inc.--><path d="M0 72C0 58.8 10.7 48 24 48l48 0c13.3 0 24 10.7 24 24l0 104 24 0c13.3 0 24 10.7 24 24s-10.7 24-24 24l-96 0c-13.3 0-24-10.7-24-24s10.7-24 24-24l24 0 0-80-24 0C10.7 96 0 85.3 0 72zM30.4 301.2C41.8 292.6 55.7 288 70 288l4.9 0c33.7 0 61.1 27.4 61.1 61.1 0 19.6-9.4 37.9-25.2 49.4l-24 17.5 33.2 0c13.3 0 24 10.7 24 24s-10.7 24-24 24l-90.7 0C13.1 464 0 450.9 0 434.7 0 425.3 4.5 416.5 12.1 411l70.5-51.3c3.4-2.5 5.4-6.4 5.4-10.6 0-7.2-5.9-13.1-13.1-13.1L70 336c-3.9 0-7.7 1.3-10.8 3.6L38.4 355.2c-10.6 8-25.6 5.8-33.6-4.8S-1 324.8 9.6 316.8l20.8-15.6zM224 64l256 0c17.7 0 32 14.3 32 32s-14.3 32-32 32l-256 0c-17.7 0-32-14.3-32-32s14.3-32 32-32zm0 160l256 0c17.7 0 32 14.3 32 32s-14.3 32-32 32l-256 0c-17.7 0-32-14.3-32-32s14.3-32 32-32zm0 160l256 0c17.7 0 32 14.3 32 32s-14.3 32-32 32l-256 0c-17.7 0-32-14.3-32-32s14.3-32 32-32z"/></svg>`,"list-ul":`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"><!--!Font Awesome Free v7.2.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2026 Fonticons, Inc.--><path d="M48 144a48 48 0 1 0 0-96 48 48 0 1 0 0 96zM192 64c-17.7 0-32 14.3-32 32s14.3 32 32 32l288 0c17.7 0 32-14.3 32-32s-14.3-32-32-32L192 64zm0 160c-17.7 0-32 14.3-32 32s14.3 32 32 32l288 0c17.7 0 32-14.3 32-32s-14.3-32-32-32l-288 0zm0 160c-17.7 0-32 14.3-32 32s14.3 32 32 32l288 0c17.7 0 32-14.3 32-32s-14.3-32-32-32l-288 0zM48 464a48 48 0 1 0 0-96 48 48 0 1 0 0 96zM96 256a48 48 0 1 0 -96 0 48 48 0 1 0 96 0z"/></svg>`,"magnifying-glass":`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"><!--!Font Awesome Free v7.2.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2026 Fonticons, Inc.--><path d="M416 208c0 45.9-14.9 88.3-40 122.7L502.6 457.4c12.5 12.5 12.5 32.8 0 45.3s-32.8 12.5-45.3 0L330.7 376C296.3 401.1 253.9 416 208 416 93.1 416 0 322.9 0 208S93.1 0 208 0 416 93.1 416 208zM208 352a144 144 0 1 0 0-288 144 144 0 1 0 0 288z"/></svg>`,"magnifying-glass-minus":`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"><!--! Font Awesome Free 7.3.1 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free (Icons: CC BY 4.0, Fonts: SIL OFL 1.1, Code: MIT License) Copyright 2026 Fonticons, Inc. --><path d="M416 208c0 45.9-14.9 88.3-40 122.7L502.6 457.4c12.5 12.5 12.5 32.8 0 45.3s-32.8 12.5-45.3 0L330.7 376C296.3 401.1 253.9 416 208 416 93.1 416 0 322.9 0 208S93.1 0 208 0 416 93.1 416 208zM136 184c-13.3 0-24 10.7-24 24s10.7 24 24 24l144 0c13.3 0 24-10.7 24-24s-10.7-24-24-24l-144 0z"/></svg>`,"magnifying-glass-plus":`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"><!--! Font Awesome Free 7.3.1 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free (Icons: CC BY 4.0, Fonts: SIL OFL 1.1, Code: MIT License) Copyright 2026 Fonticons, Inc. --><path d="M416 208c0 45.9-14.9 88.3-40 122.7L502.6 457.4c12.5 12.5 12.5 32.8 0 45.3s-32.8 12.5-45.3 0L330.7 376C296.3 401.1 253.9 416 208 416 93.1 416 0 322.9 0 208S93.1 0 208 0 416 93.1 416 208zM208 112c-13.3 0-24 10.7-24 24l0 48-48 0c-13.3 0-24 10.7-24 24s10.7 24 24 24l48 0 0 48c0 13.3 10.7 24 24 24s24-10.7 24-24l0-48 48 0c13.3 0 24-10.7 24-24s-10.7-24-24-24l-48 0 0-48c0-13.3-10.7-24-24-24z"/></svg>`,minus:`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 448 512"><!--! Font Awesome Free 7.0.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2025 Fonticons, Inc. --><path d="M0 256c0-17.7 14.3-32 32-32l384 0c17.7 0 32 14.3 32 32s-14.3 32-32 32L32 288c-17.7 0-32-14.3-32-32z"/></svg>`,outdent:`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 448 512"><!--!Font Awesome Free v7.2.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2026 Fonticons, Inc.--><path d="M.4 64c0-17.7 14.3-32 32-32l384 0c17.7 0 32 14.3 32 32s-14.3 32-32 32l-384 0C14.8 96 .4 81.7 .4 64zm192 128c0-17.7 14.3-32 32-32l192 0c17.7 0 32 14.3 32 32s-14.3 32-32 32l-192 0c-17.7 0-32-14.3-32-32zm32 96l192 0c17.7 0 32 14.3 32 32s-14.3 32-32 32l-192 0c-17.7 0-32-14.3-32-32s14.3-32 32-32zM.4 448c0-17.7 14.3-32 32-32l384 0c17.7 0 32 14.3 32 32s-14.3 32-32 32l-384 0c-17.7 0-32-14.3-32-32zM.7 268.6c-8.2-6.4-8.2-18.9 0-25.3l101.9-79.3c10.5-8.2 25.8-.7 25.8 12.6l0 158.6c0 13.3-15.3 20.8-25.8 12.6L.7 268.6z"/></svg>`,palette:`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"><!--!Font Awesome Free v7.2.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2026 Fonticons, Inc.--><path d="M512 256c0 .9 0 1.8 0 2.7-.4 36.5-33.6 61.3-70.1 61.3L344 320c-26.5 0-48 21.5-48 48 0 3.4 .4 6.7 1 9.9 2.1 10.2 6.5 20 10.8 29.9 6.1 13.8 12.1 27.5 12.1 42 0 31.8-21.6 60.7-53.4 62-3.5 .1-7 .2-10.6 .2-141.4 0-256-114.6-256-256S114.6 0 256 0 512 114.6 512 256zM128 288a32 32 0 1 0 -64 0 32 32 0 1 0 64 0zm0-96a32 32 0 1 0 0-64 32 32 0 1 0 0 64zM288 96a32 32 0 1 0 -64 0 32 32 0 1 0 64 0zm96 96a32 32 0 1 0 0-64 32 32 0 1 0 0 64z"/></svg>`,paragraph:`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 448 512"><!--!Font Awesome Free v7.2.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2026 Fonticons, Inc.--><path d="M160 0L416 0c17.7 0 32 14.3 32 32s-14.3 32-32 32l-32 0 0 416c0 17.7-14.3 32-32 32s-32-14.3-32-32l0-416-48 0 0 416c0 17.7-14.3 32-32 32s-32-14.3-32-32l0-160-48 0C71.6 320 0 248.4 0 160S71.6 0 160 0z"/></svg>`,paste:`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"><!--!Font Awesome Free v7.2.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2026 Fonticons, Inc.--><path d="M64 0C28.7 0 0 28.7 0 64L0 384c0 35.3 28.7 64 64 64l112 0 0-224c0-61.9 50.1-112 112-112l64 0 0-48c0-35.3-28.7-64-64-64L64 0zM248 112l-144 0c-13.3 0-24-10.7-24-24s10.7-24 24-24l144 0c13.3 0 24 10.7 24 24s-10.7 24-24 24zm40 48c-35.3 0-64 28.7-64 64l0 224c0 35.3 28.7 64 64 64l160 0c35.3 0 64-28.7 64-64l0-165.5c0-17-6.7-33.3-18.7-45.3l-58.5-58.5c-12-12-28.3-18.7-45.3-18.7L288 160z"/></svg>`,pause:`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 384 512"><!--! Font Awesome Free 7.0.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2025 Fonticons, Inc. --><path d="M48 32C21.5 32 0 53.5 0 80L0 432c0 26.5 21.5 48 48 48l64 0c26.5 0 48-21.5 48-48l0-352c0-26.5-21.5-48-48-48L48 32zm224 0c-26.5 0-48 21.5-48 48l0 352c0 26.5 21.5 48 48 48l64 0c26.5 0 48-21.5 48-48l0-352c0-26.5-21.5-48-48-48l-64 0z"/></svg>`,"picture-in-picture":`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"><!--!Font Awesome Free v7.2.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2026 Fonticons, Inc.--><path d="M448 32c35.3 0 64 28.7 64 64l0 112-64 0 0-112-384 0 0 320 144 0 0 64-144 0-6.5-.3c-30.1-3.1-54.1-27-57.1-57.1L0 416 0 96C0 62.9 25.2 35.6 57.5 32.3L64 32 448 32zm16 224c26.5 0 48 21.5 48 48l0 128c0 26.5-21.5 48-48 48l-160 0c-26.5 0-48-21.5-48-48l0-128c0-26.5 21.5-48 48-48l160 0z"/></svg>`,play:`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 448 512"><!--! Font Awesome Free 7.0.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2025 Fonticons, Inc. --><path d="M91.2 36.9c-12.4-6.8-27.4-6.5-39.6 .7S32 57.9 32 72l0 368c0 14.1 7.5 27.2 19.6 34.4s27.2 7.5 39.6 .7l336-184c12.8-7 20.8-20.5 20.8-35.1s-8-28.1-20.8-35.1l-336-184z"/></svg>`,"play-circle":`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"><!--!Font Awesome Free v7.2.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2026 Fonticons, Inc.--><path d="M0 256a256 256 0 1 1 512 0 256 256 0 1 1 -512 0zM188.3 147.1c-7.6 4.2-12.3 12.3-12.3 20.9l0 176c0 8.7 4.7 16.7 12.3 20.9s16.8 4.1 24.3-.5l144-88c7.1-4.4 11.5-12.1 11.5-20.5s-4.4-16.1-11.5-20.5l-144-88c-7.4-4.5-16.7-4.7-24.3-.5z"/></svg>`,plus:`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 640"><!--!Font Awesome Free 7.1.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2026 Fonticons, Inc.--><path d="M352 128C352 110.3 337.7 96 320 96C302.3 96 288 110.3 288 128L288 288L128 288C110.3 288 96 302.3 96 320C96 337.7 110.3 352 128 352L288 352L288 512C288 529.7 302.3 544 320 544C337.7 544 352 529.7 352 512L352 352L512 352C529.7 352 544 337.7 544 320C544 302.3 529.7 288 512 288L352 288L352 128z"/></svg>`,"quote-left":`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 448 512"><!--!Font Awesome Free v7.2.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2026 Fonticons, Inc.--><path d="M0 216C0 149.7 53.7 96 120 96l8 0c17.7 0 32 14.3 32 32s-14.3 32-32 32l-8 0c-30.9 0-56 25.1-56 56l0 8 64 0c35.3 0 64 28.7 64 64l0 64c0 35.3-28.7 64-64 64l-64 0c-35.3 0-64-28.7-64-64L0 216zm256 0c0-66.3 53.7-120 120-120l8 0c17.7 0 32 14.3 32 32s-14.3 32-32 32l-8 0c-30.9 0-56 25.1-56 56l0 8 64 0c35.3 0 64 28.7 64 64l0 64c0 35.3-28.7 64-64 64l-64 0c-35.3 0-64-28.7-64-64l0-136z"/></svg>`,"rotate-left":`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"><!--!Font Awesome Free v7.2.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2026 Fonticons, Inc.--><path d="M24 192l144 0c9.7 0 18.5-5.8 22.2-14.8s1.7-19.3-5.2-26.2l-46.7-46.7c75.3-58.6 184.3-53.3 253.5 15.9 75 75 75 196.5 0 271.5s-196.5 75-271.5 0c-10.2-10.2-19-21.3-26.4-33-9.5-14.9-29.3-19.3-44.2-9.8s-19.3 29.3-9.8 44.2C49.7 408.7 61.4 423.5 75 437 175 537 337 537 437 437S537 175 437 75C342.8-19.3 193.3-24.7 92.7 58.8L41 7C34.1 .2 23.8-1.9 14.8 1.8S0 14.3 0 24L0 168c0 13.3 10.7 24 24 24z"/></svg>`,"rotate-right":`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"><!--!Font Awesome Free v7.2.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2026 Fonticons, Inc.--><path d="M488 192l-144 0c-9.7 0-18.5-5.8-22.2-14.8s-1.7-19.3 5.2-26.2l46.7-46.7c-75.3-58.6-184.3-53.3-253.5 15.9-75 75-75 196.5 0 271.5s196.5 75 271.5 0c8.2-8.2 15.5-16.9 21.9-26.1 10.1-14.5 30.1-18 44.6-7.9s18 30.1 7.9 44.6c-8.5 12.2-18.2 23.8-29.1 34.7-100 100-262.1 100-362 0S-25 175 75 75c94.3-94.3 243.7-99.6 344.3-16.2L471 7c6.9-6.9 17.2-8.9 26.2-5.2S512 14.3 512 24l0 144c0 13.3-10.7 24-24 24z"/></svg>`,star:`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 576 512"><!--! Font Awesome Free 7.0.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2025 Fonticons, Inc. --><path d="M309.5-18.9c-4.1-8-12.4-13.1-21.4-13.1s-17.3 5.1-21.4 13.1L193.1 125.3 33.2 150.7c-8.9 1.4-16.3 7.7-19.1 16.3s-.5 18 5.8 24.4l114.4 114.5-25.2 159.9c-1.4 8.9 2.3 17.9 9.6 23.2s16.9 6.1 25 2L288.1 417.6 432.4 491c8 4.1 17.7 3.3 25-2s11-14.2 9.6-23.2L441.7 305.9 556.1 191.4c6.4-6.4 8.6-15.8 5.8-24.4s-10.1-14.9-19.1-16.3L383 125.3 309.5-18.9z"/></svg>`,strikethrough:`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"><!--!Font Awesome Free v7.2.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2026 Fonticons, Inc.--><path d="M96 157.5C96 88.2 152.2 32 221.5 32L368 32c17.7 0 32 14.3 32 32s-14.3 32-32 32L221.5 96c-34 0-61.5 27.5-61.5 61.5 0 31 23.1 57.2 53.9 61l44.1 5.5 222 0c17.7 0 32 14.3 32 32s-14.3 32-32 32L32 288c-17.7 0-32-14.3-32-32s14.3-32 32-32l83.1 0C103 204.6 96 181.8 96 157.5zM349.2 336l65.5 0c.9 6.1 1.4 12.2 1.4 18.5 0 69.3-56.2 125.5-125.5 125.5L144 480c-17.7 0-32-14.3-32-32s14.3-32 32-32l146.5 0c34 0 61.5-27.5 61.5-61.5 0-6.4-1-12.7-2.8-18.5z"/></svg>`,subscript:`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 576 512"><!--!Font Awesome Free v7.2.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2026 Fonticons, Inc.--><path d="M96 64C78.3 64 64 78.3 64 96s14.3 32 32 32l15.3 0 89.6 128-89.6 128-15.3 0c-17.7 0-32 14.3-32 32s14.3 32 32 32l32 0c10.4 0 20.2-5.1 26.2-13.6L240 311.8 325.8 434.4c6 8.6 15.8 13.6 26.2 13.6l32 0c17.7 0 32-14.3 32-32s-14.3-32-32-32l-15.3 0-89.6-128 89.6-128 15.3 0c17.7 0 32-14.3 32-32s-14.3-32-32-32l-32 0c-10.4 0-20.2 5.1-26.2 13.6L240 200.2 154.2 77.6C148.2 69.1 138.4 64 128 64L96 64zM544 320c0-11.1-5.7-21.4-15.2-27.2s-21.2-6.4-31.1-1.4l-32 16c-15.8 7.9-22.2 27.1-14.3 42.9 5.6 11.2 16.9 17.7 28.6 17.7l0 80c-17.7 0-32 14.3-32 32s14.3 32 32 32l64 0c17.7 0 32-14.3 32-32s-14.3-32-32-32l0-128z"/></svg>`,superscript:`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 576 512"><!--!Font Awesome Free v7.2.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2026 Fonticons, Inc.--><path d="M544 32c0-11.1-5.7-21.4-15.2-27.2s-21.2-6.4-31.1-1.4l-32 16C449.9 27.3 443.5 46.5 451.4 62.3 457 73.5 468.3 80 480 80l0 80c-17.7 0-32 14.3-32 32s14.3 32 32 32l64 0c17.7 0 32-14.3 32-32s-14.3-32-32-32l0-128zM96 64C78.3 64 64 78.3 64 96s14.3 32 32 32l15.3 0 89.6 128-89.6 128-15.3 0c-17.7 0-32 14.3-32 32s14.3 32 32 32l32 0c10.4 0 20.2-5.1 26.2-13.6L240 311.8 325.8 434.4c6 8.6 15.8 13.6 26.2 13.6l32 0c17.7 0 32-14.3 32-32s-14.3-32-32-32l-15.3 0-89.6-128 89.6-128 15.3 0c17.7 0 32-14.3 32-32s-14.3-32-32-32l-32 0c-10.4 0-20.2 5.1-26.2 13.6L240 200.2 154.2 77.6C148.2 69.1 138.4 64 128 64L96 64z"/></svg>`,table:`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 448 512"><!--!Font Awesome Free v7.2.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2026 Fonticons, Inc.--><path d="M384 32c35.3 0 64 28.7 64 64l0 320c0 35.3-28.7 64-64 64l-320 0-6.5-.3C25.2 476.4 0 449.1 0 416L0 96C0 60.7 28.7 32 64 32l320 0zM64 320l0 96 128 0 0-96-128 0zm192 0l0 96 128 0 0-96-128 0zM64 256l128 0 0-96-128 0 0 96zm192 0l128 0 0-96-128 0 0 96z"/></svg>`,"table-cells":`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 448 512"><!--!Font Awesome Free v7.2.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2026 Fonticons, Inc.--><path d="M384 96l0 64-64 0 0-64 64 0zm0 128l0 64-64 0 0-64 64 0zm0 128l0 64-64 0 0-64 64 0zM256 288l-64 0 0-64 64 0 0 64zm-64 64l64 0 0 64-64 0 0-64zm-64-64l-64 0 0-64 64 0 0 64zM64 352l64 0 0 64-64 0 0-64zm0-192l0-64 64 0 0 64-64 0zm128 0l0-64 64 0 0 64-64 0zM64 32C28.7 32 0 60.7 0 96L0 416c0 35.3 28.7 64 64 64l320 0c35.3 0 64-28.7 64-64l0-320c0-35.3-28.7-64-64-64L64 32z"/></svg>`,"table-cells-large":`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 448 512"><!--!Font Awesome Free v7.2.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2026 Fonticons, Inc.--><path d="M384 96l-128 0 0 128 128 0 0-128zm64 128l0 192c0 35.3-28.7 64-64 64L64 480c-35.3 0-64-28.7-64-64L0 96C0 60.7 28.7 32 64 32l320 0c35.3 0 64 28.7 64 64l0 128zM64 288l0 128 128 0 0-128-128 0zm128-64l0-128-128 0 0 128 128 0zm64 64l0 128 128 0 0-128-128 0z"/></svg>`,"table-columns":`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 448 512"><!--!Font Awesome Free v7.2.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2026 Fonticons, Inc.--><path d="M0 96C0 60.7 28.7 32 64 32l320 0c35.3 0 64 28.7 64 64l0 320c0 35.3-28.7 64-64 64L64 480c-35.3 0-64-28.7-64-64L0 96zm64 64l0 256 128 0 0-256-128 0zm320 0l-128 0 0 256 128 0 0-256z"/></svg>`,"text-slash":`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 576 512"><!--!Font Awesome Free v7.2.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2026 Fonticons, Inc.--><path d="M41-24.9c-9.4-9.4-24.6-9.4-33.9 0S-2.3-.3 7 9.1l528 528c9.4 9.4 24.6 9.4 33.9 0s9.4-24.6 0-33.9L322.7 256.9 368.2 96 471 96 465 120.2c-4.3 17.1 6.1 34.5 23.3 38.8s34.5-6.1 38.8-23.3l11-44.1C545.6 61.3 522.7 32 491.5 32l-319 0c-19.8 0-37.3 12.1-44.5 30.1l-87-87zM180.4 114.5l4.6-18.5 116.7 0-30.8 109-90.5-90.5zM241 310.8L211.3 416 160 416c-17.7 0-32 14.3-32 32s14.3 32 32 32l160 0c17.7 0 32-14.3 32-32s-14.3-32-32-32l-42.2 0 15.1-53.3-51.9-51.9z"/></svg>`,thumbtack:`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 384 512"><!--!Font Awesome Free v7.2.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2026 Fonticons, Inc.--><path d="M32 32C32 14.3 46.3 0 64 0L320 0c17.7 0 32 14.3 32 32s-14.3 32-32 32l-29.5 0 10.3 134.1c37.1 21.2 65.8 56.4 78.2 99.7l3.8 13.4c2.8 9.7 .8 20-5.2 28.1S362 352 352 352L32 352c-10 0-19.5-4.7-25.5-12.7s-8-18.4-5.2-28.1L5 297.8c12.4-43.3 41-78.5 78.2-99.7L93.5 64 64 64C46.3 64 32 49.7 32 32zM160 400l64 0 0 112c0 17.7-14.3 32-32 32s-32-14.3-32-32l0-112z"/></svg>`,trash:`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 448 512"><!--!Font Awesome Free v7.2.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2026 Fonticons, Inc.--><path d="M136.7 5.9L128 32 32 32C14.3 32 0 46.3 0 64S14.3 96 32 96l384 0c17.7 0 32-14.3 32-32s-14.3-32-32-32l-96 0-8.7-26.1C306.9-7.2 294.7-16 280.9-16L167.1-16c-13.8 0-26 8.8-30.4 21.9zM416 144L32 144 53.1 467.1C54.7 492.4 75.7 512 101 512L347 512c25.3 0 46.3-19.6 47.9-44.9L416 144z"/></svg>`,underline:`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 384 512"><!--!Font Awesome Free v7.2.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2026 Fonticons, Inc.--><path d="M0 32C0 14.3 14.3 0 32 0L96 0c17.7 0 32 14.3 32 32S113.7 64 96 64l0 160c0 53 43 96 96 96s96-43 96-96l0-160c-17.7 0-32-14.3-32-32S270.3 0 288 0l64 0c17.7 0 32 14.3 32 32s-14.3 32-32 32l0 160c0 88.4-71.6 160-160 160S32 312.4 32 224L32 64C14.3 64 0 49.7 0 32zM0 480c0-17.7 14.3-32 32-32l320 0c17.7 0 32 14.3 32 32s-14.3 32-32 32L32 512c-17.7 0-32-14.3-32-32z"/></svg>`,"up-down":`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"><!--!Font Awesome Free v7.2.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2026 Fonticons, Inc.--><path d="M406.6 502.6l96-96c9.2-9.2 11.9-22.9 6.9-34.9S492.9 352 480 352l-64 0 0-320c0-17.7-14.3-32-32-32s-32 14.3-32 32l0 320-64 0c-12.9 0-24.6 7.8-29.6 19.8s-2.2 25.7 6.9 34.9l96 96c12.5 12.5 32.8 12.5 45.3 0zM150.6 9.4c-12.5-12.5-32.8-12.5-45.3 0l-96 96c-9.2 9.2-11.9 22.9-6.9 34.9S19.1 160 32 160l64 0 0 320c0 17.7 14.3 32 32 32s32-14.3 32-32l0-320 64 0c12.9 0 24.6-7.8 29.6-19.8s2.2-25.7-6.9-34.9l-96-96z"/></svg>`,upload:`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 640"><!--!Font Awesome Free 7.1.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2026 Fonticons, Inc.--><path d="M352 173.3L352 384C352 401.7 337.7 416 320 416C302.3 416 288 401.7 288 384L288 173.3L246.6 214.7C234.1 227.2 213.8 227.2 201.3 214.7C188.8 202.2 188.8 181.9 201.3 169.4L297.3 73.4C309.8 60.9 330.1 60.9 342.6 73.4L438.6 169.4C451.1 181.9 451.1 202.2 438.6 214.7C426.1 227.2 405.8 227.2 393.3 214.7L352 173.3zM320 464C364.2 464 400 428.2 400 384L480 384C515.3 384 544 412.7 544 448L544 480C544 515.3 515.3 544 480 544L160 544C124.7 544 96 515.3 96 480L96 448C96 412.7 124.7 384 160 384L240 384C240 428.2 275.8 464 320 464zM464 488C477.3 488 488 477.3 488 464C488 450.7 477.3 440 464 440C450.7 440 440 450.7 440 464C440 477.3 450.7 488 464 488z"/></svg>`,user:`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 448 512"><!--! Font Awesome Free 7.0.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2025 Fonticons, Inc. --><path d="M224 248a120 120 0 1 0 0-240 120 120 0 1 0 0 240zm-29.7 56C95.8 304 16 383.8 16 482.3 16 498.7 29.3 512 45.7 512l356.6 0c16.4 0 29.7-13.3 29.7-29.7 0-98.5-79.8-178.3-178.3-178.3l-59.4 0z"/></svg>`,volume:`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"><!--!Font Awesome Free v7.2.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2026 Fonticons, Inc.--><path d="M48 352l48 0 134.1 119.2c6.4 5.7 14.6 8.8 23.1 8.8 19.2 0 34.8-15.6 34.8-34.8l0-378.4c0-19.2-15.6-34.8-34.8-34.8-8.5 0-16.7 3.1-23.1 8.8L96 160 48 160c-26.5 0-48 21.5-48 48l0 96c0 26.5 21.5 48 48 48zM441.1 107c-10.3-8.4-25.4-6.8-33.8 3.5s-6.8 25.4 3.5 33.8C443.3 170.7 464 210.9 464 256s-20.7 85.3-53.2 111.8c-10.3 8.4-11.8 23.5-3.5 33.8s23.5 11.8 33.8 3.5c43.2-35.2 70.9-88.9 70.9-149s-27.7-113.8-70.9-149zm-60.5 74.5c-10.3-8.4-25.4-6.8-33.8 3.5s-6.8 25.4 3.5 33.8C361.1 227.6 368 241 368 256s-6.9 28.4-17.7 37.3c-10.3 8.4-11.8 23.5-3.5 33.8s23.5 11.8 33.8 3.5C402.1 312.9 416 286.1 416 256s-13.9-56.9-35.5-74.5z"/></svg>`,"volume-low":`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 448 512"><!--!Font Awesome Free v7.2.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2026 Fonticons, Inc.--><path d="M48 352l48 0 134.1 119.2c6.4 5.7 14.6 8.8 23.1 8.8 19.2 0 34.8-15.6 34.8-34.8l0-378.4c0-19.2-15.6-34.8-34.8-34.8-8.5 0-16.7 3.1-23.1 8.8L96 160 48 160c-26.5 0-48 21.5-48 48l0 96c0 26.5 21.5 48 48 48zM380.6 181.5c-10.3-8.4-25.4-6.8-33.8 3.5s-6.8 25.4 3.5 33.8C361.1 227.6 368 241 368 256s-6.9 28.4-17.7 37.3c-10.3 8.4-11.8 23.5-3.5 33.8s23.5 11.8 33.8 3.5C402.1 312.9 416 286.1 416 256s-13.9-56.9-35.5-74.5z"/></svg>`,"volume-xmark":`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 576 512"><!--!Font Awesome Free v7.2.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2026 Fonticons, Inc.--><path d="M48 352l48 0 134.1 119.2c6.4 5.7 14.6 8.8 23.1 8.8 19.2 0 34.8-15.6 34.8-34.8l0-378.4c0-19.2-15.6-34.8-34.8-34.8-8.5 0-16.7 3.1-23.1 8.8L96 160 48 160c-26.5 0-48 21.5-48 48l0 96c0 26.5 21.5 48 48 48zM367 175c-9.4 9.4-9.4 24.6 0 33.9l47 47-47 47c-9.4 9.4-9.4 24.6 0 33.9s24.6 9.4 33.9 0l47-47 47 47c9.4 9.4 24.6 9.4 33.9 0s9.4-24.6 0-33.9l-47-47 47-47c9.4-9.4 9.4-24.6 0-33.9s-24.6-9.4-33.9 0l-47 47-47-47c-9.4-9.4-24.6-9.4-33.9 0z"/></svg>`,xmark:`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 384 512"><!--! Font Awesome Free 7.0.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2025 Fonticons, Inc. --><path d="M55.1 73.4c-12.5-12.5-32.8-12.5-45.3 0s-12.5 32.8 0 45.3L147.2 256 9.9 393.4c-12.5 12.5-12.5 32.8 0 45.3s32.8 12.5 45.3 0L192.5 301.3 329.9 438.6c12.5 12.5 32.8 12.5 45.3 0s12.5-32.8 0-45.3L237.8 256 375.1 118.6c12.5-12.5 12.5-32.8 0-45.3s-32.8-12.5-45.3 0L192.5 210.7 55.1 73.4z"/></svg>`},regular:{calendar:`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 640"><!--!Font Awesome Free v7.2.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2026 Fonticons, Inc.--><path d="M216 64C229.3 64 240 74.7 240 88L240 128L400 128L400 88C400 74.7 410.7 64 424 64C437.3 64 448 74.7 448 88L448 128L480 128C515.3 128 544 156.7 544 192L544 480C544 515.3 515.3 544 480 544L160 544C124.7 544 96 515.3 96 480L96 192C96 156.7 124.7 128 160 128L192 128L192 88C192 74.7 202.7 64 216 64zM216 176L160 176C151.2 176 144 183.2 144 192L144 240L496 240L496 192C496 183.2 488.8 176 480 176L216 176zM144 288L144 480C144 488.8 151.2 496 160 496L480 496C488.8 496 496 488.8 496 480L496 288L144 288z"/></svg>`,"circle-question":`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"><!--! Font Awesome Free 7.0.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2025 Fonticons, Inc. --><path d="M464 256a208 208 0 1 0 -416 0 208 208 0 1 0 416 0zM0 256a256 256 0 1 1 512 0 256 256 0 1 1 -512 0zm256-80c-17.7 0-32 14.3-32 32 0 13.3-10.7 24-24 24s-24-10.7-24-24c0-44.2 35.8-80 80-80s80 35.8 80 80c0 47.2-36 67.2-56 74.5l0 3.8c0 13.3-10.7 24-24 24s-24-10.7-24-24l0-8.1c0-20.5 14.8-35.2 30.1-40.2 6.4-2.1 13.2-5.5 18.2-10.3 4.3-4.2 7.7-10 7.7-19.6 0-17.7-14.3-32-32-32zM224 368a32 32 0 1 1 64 0 32 32 0 1 1 -64 0z"/></svg>`,"circle-xmark":`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"><!--! Font Awesome Free 7.0.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2025 Fonticons, Inc. --><path d="M256 48a208 208 0 1 1 0 416 208 208 0 1 1 0-416zm0 464a256 256 0 1 0 0-512 256 256 0 1 0 0 512zM167 167c-9.4 9.4-9.4 24.6 0 33.9l55 55-55 55c-9.4 9.4-9.4 24.6 0 33.9s24.6 9.4 33.9 0l55-55 55 55c9.4 9.4 24.6 9.4 33.9 0s9.4-24.6 0-33.9l-55-55 55-55c9.4-9.4 9.4-24.6 0-33.9s-24.6-9.4-33.9 0l-55 55-55-55c-9.4-9.4-24.6-9.4-33.9 0z"/></svg>`,clock:`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 640"><!--!Font Awesome Free v7.2.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2026 Fonticons, Inc.--><path d="M528 320C528 434.9 434.9 528 320 528C205.1 528 112 434.9 112 320C112 205.1 205.1 112 320 112C434.9 112 528 205.1 528 320zM64 320C64 461.4 178.6 576 320 576C461.4 576 576 461.4 576 320C576 178.6 461.4 64 320 64C178.6 64 64 178.6 64 320zM296 184L296 320C296 328 300 335.5 306.7 340L402.7 404C413.7 411.4 428.6 408.4 436 397.3C443.4 386.2 440.4 371.4 429.3 364L344 307.2L344 184C344 170.7 333.3 160 320 160C306.7 160 296 170.7 296 184z"/></svg>`,copy:`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 448 512"><!--! Font Awesome Free 7.0.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2025 Fonticons, Inc. --><path d="M384 336l-192 0c-8.8 0-16-7.2-16-16l0-256c0-8.8 7.2-16 16-16l133.5 0c4.2 0 8.3 1.7 11.3 4.7l58.5 58.5c3 3 4.7 7.1 4.7 11.3L400 320c0 8.8-7.2 16-16 16zM192 384l192 0c35.3 0 64-28.7 64-64l0-197.5c0-17-6.7-33.3-18.7-45.3L370.7 18.7C358.7 6.7 342.5 0 325.5 0L192 0c-35.3 0-64 28.7-64 64l0 256c0 35.3 28.7 64 64 64zM64 128c-35.3 0-64 28.7-64 64L0 448c0 35.3 28.7 64 64 64l192 0c35.3 0 64-28.7 64-64l0-16-48 0 0 16c0 8.8-7.2 16-16 16L64 464c-8.8 0-16-7.2-16-16l0-256c0-8.8 7.2-16 16-16l16 0 0-48-16 0z"/></svg>`,eye:`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 576 512"><!--! Font Awesome Free 7.0.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2025 Fonticons, Inc. --><path d="M288 80C222.8 80 169.2 109.6 128.1 147.7 89.6 183.5 63 226 49.4 256 63 286 89.6 328.5 128.1 364.3 169.2 402.4 222.8 432 288 432s118.8-29.6 159.9-67.7C486.4 328.5 513 286 526.6 256 513 226 486.4 183.5 447.9 147.7 406.8 109.6 353.2 80 288 80zM95.4 112.6C142.5 68.8 207.2 32 288 32s145.5 36.8 192.6 80.6c46.8 43.5 78.1 95.4 93 131.1 3.3 7.9 3.3 16.7 0 24.6-14.9 35.7-46.2 87.7-93 131.1-47.1 43.7-111.8 80.6-192.6 80.6S142.5 443.2 95.4 399.4c-46.8-43.5-78.1-95.4-93-131.1-3.3-7.9-3.3-16.7 0-24.6 14.9-35.7 46.2-87.7 93-131.1zM288 336c44.2 0 80-35.8 80-80 0-29.6-16.1-55.5-40-69.3-1.4 59.7-49.6 107.9-109.3 109.3 13.8 23.9 39.7 40 69.3 40zm-79.6-88.4c2.5 .3 5 .4 7.6 .4 35.3 0 64-28.7 64-64 0-2.6-.2-5.1-.4-7.6-37.4 3.9-67.2 33.7-71.1 71.1zm45.6-115c10.8-3 22.2-4.5 33.9-4.5 8.8 0 17.5 .9 25.8 2.6 .3 .1 .5 .1 .8 .2 57.9 12.2 101.4 63.7 101.4 125.2 0 70.7-57.3 128-128 128-61.6 0-113-43.5-125.2-101.4-1.8-8.6-2.8-17.5-2.8-26.6 0-11 1.4-21.8 4-32 .2-.7 .3-1.3 .5-1.9 11.9-43.4 46.1-77.6 89.5-89.5z"/></svg>`,"eye-slash":`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 576 512"><!--! Font Awesome Free 7.0.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2025 Fonticons, Inc. --><path d="M41-24.9c-9.4-9.4-24.6-9.4-33.9 0S-2.3-.3 7 9.1l528 528c9.4 9.4 24.6 9.4 33.9 0s9.4-24.6 0-33.9l-96.4-96.4c2.7-2.4 5.4-4.8 8-7.2 46.8-43.5 78.1-95.4 93-131.1 3.3-7.9 3.3-16.7 0-24.6-14.9-35.7-46.2-87.7-93-131.1-47.1-43.7-111.8-80.6-192.6-80.6-56.8 0-105.6 18.2-146 44.2L41-24.9zM176.9 111.1c32.1-18.9 69.2-31.1 111.1-31.1 65.2 0 118.8 29.6 159.9 67.7 38.5 35.7 65.1 78.3 78.6 108.3-13.6 30-40.2 72.5-78.6 108.3-3.1 2.8-6.2 5.6-9.4 8.4L393.8 328c14-20.5 22.2-45.3 22.2-72 0-70.7-57.3-128-128-128-26.7 0-51.5 8.2-72 22.2l-39.1-39.1zm182 182l-108-108c11.1-5.8 23.7-9.1 37.1-9.1 44.2 0 80 35.8 80 80 0 13.4-3.3 26-9.1 37.1zM103.4 173.2l-34-34c-32.6 36.8-55 75.8-66.9 104.5-3.3 7.9-3.3 16.7 0 24.6 14.9 35.7 46.2 87.7 93 131.1 47.1 43.7 111.8 80.6 192.6 80.6 37.3 0 71.2-7.9 101.5-20.6L352.2 422c-20 6.4-41.4 10-64.2 10-65.2 0-118.8-29.6-159.9-67.7-38.5-35.7-65.1-78.3-78.6-108.3 10.4-23.1 28.6-53.6 54-82.8z"/></svg>`,star:`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 576 512"><!--! Font Awesome Free 7.0.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2025 Fonticons, Inc. --><path d="M288.1-32c9 0 17.3 5.1 21.4 13.1L383 125.3 542.9 150.7c8.9 1.4 16.3 7.7 19.1 16.3s.5 18-5.8 24.4L441.7 305.9 467 465.8c1.4 8.9-2.3 17.9-9.6 23.2s-17 6.1-25 2L288.1 417.6 143.8 491c-8 4.1-17.7 3.3-25-2s-11-14.2-9.6-23.2L134.4 305.9 20 191.4c-6.4-6.4-8.6-15.8-5.8-24.4s10.1-14.9 19.1-16.3l159.9-25.4 73.6-144.2c4.1-8 12.4-13.1 21.4-13.1zm0 76.8L230.3 158c-3.5 6.8-10 11.6-17.6 12.8l-125.5 20 89.8 89.9c5.4 5.4 7.9 13.1 6.7 20.7l-19.8 125.5 113.3-57.6c6.8-3.5 14.9-3.5 21.8 0l113.3 57.6-19.8-125.5c-1.2-7.6 1.3-15.3 6.7-20.7l89.8-89.9-125.5-20c-7.6-1.2-14.1-6-17.6-12.8L288.1 44.8z"/></svg>`}},sa=new Map,ca=[ra,{name:`system`,resolver:(e,t=`classic`,n=`solid`)=>{let r=t=>{let r=t?.[n]?.[e]??(oa[n]??oa.solid)[e]??oa.regular[e]??oa.regular[`circle-question`];return r?aa(r):``},i=ta(e,Ji(),Yi()),a=ia[i];if(!a)return r();let o=sa.get(i);return o||(o=a().then(e=>e.default,()=>void 0),sa.set(i,o)),o.then(r)},mutator:e=>{e.hasAttribute(`fill`)||e.setAttribute(`fill`,`currentColor`)}}],la=new Set;function ua(e){la.add(e)}function da(e){la.delete(e)}function fa(e){return ca.find(t=>t.name===e)}var pa=class extends Event{constructor(){super(`wa-error`,{bubbles:!0,cancelable:!1,composed:!0})}},ma=class extends Event{constructor(){super(`wa-load`,{bubbles:!0,cancelable:!1,composed:!0})}},{I:ha}=ii,ga=(e,t)=>t===void 0?e?._$litType$!==void 0:e?._$litType$===t,_a=e=>e.strings===void 0,va={},ya=(e,t=va)=>e._$AH=t,ba=Symbol(),xa=Symbol(),Sa,Ca=new Map,X=class extends H{constructor(){super(...arguments),this.svg=null,this.autoWidth=!1,this.swapOpacity=!1,this.label=``,this.library=`default`,this.rotate=0,this.resolveIcon=async(e,t)=>{let n;if(t?.spriteSheet){this.hasUpdated||await this.updateComplete,this.svg=F`<svg part="svg">
        <use part="use" href="${e}"></use>
      </svg>`,await this.updateComplete;let n=this.shadowRoot.querySelector(`[part='svg']`);return typeof t.mutator==`function`&&t.mutator(n,this),this.svg}try{if(n=await fetch(e,{mode:`cors`}),!n.ok)return n.status===410?ba:xa}catch{return xa}try{let e=document.createElement(`div`);e.innerHTML=await n.text();let t=e.firstElementChild;if(t?.tagName?.toLowerCase()!==`svg`)return ba;Sa||=new DOMParser;let r=Sa.parseFromString(t.outerHTML,`text/html`).body.querySelector(`svg`);return r?(r.part.add(`svg`),document.adoptNode(r)):ba}catch{return ba}}}connectedCallback(){super.connectedCallback(),ua(this)}firstUpdated(e){super.firstUpdated(e),this.hasAttribute(`rotate`)&&this.style.setProperty(`--rotate-angle`,`${this.rotate}deg`),this.setIcon()}disconnectedCallback(){super.disconnectedCallback(),da(this)}async getIconSource(){let e=fa(this.library),t=this.family||Ji();if(this.name&&e){let n=this.canvas===`auto`||this.autoWidth,r;try{r=await e.resolver(this.name,t,this.variant,n)}catch{r=void 0}return{url:r,fromLibrary:!0}}return{url:this.src,fromLibrary:!1}}handleLabelChange(){typeof this.label==`string`&&this.label.length>0?(this.setAttribute(`role`,`img`),this.setAttribute(`aria-label`,this.label),this.removeAttribute(`aria-hidden`)):(this.removeAttribute(`role`),this.removeAttribute(`aria-label`),this.setAttribute(`aria-hidden`,`true`))}async setIcon(){let{url:e,fromLibrary:t}=await this.getIconSource(),n=t?fa(this.library):void 0;if(!e){this.svg=null;return}let r=Ca.get(e);r||(r=this.resolveIcon(e,n),Ca.set(e,r));let i=await r;if(i===xa&&Ca.delete(e),e===(await this.getIconSource()).url){if(ga(i))this.svg=i;else switch(i){case xa:case ba:this.svg=null,this.dispatchEvent(new pa);break;default:this.svg=i.cloneNode(!0),n?.mutator?.(this.svg,this),this.dispatchEvent(new ma)}}}willUpdate(e){return this.style||this.setStyleProperty(`--rotate-angle`,`${this.rotate}deg`),super.willUpdate(e)}updated(e){super.updated(e);let t=fa(this.library);this.hasAttribute(`rotate`)&&this.style.setProperty(`--rotate-angle`,`${this.rotate}deg`);let n=this.shadowRoot?.querySelector(`svg`);n&&t?.mutator?.(n,this)}render(){return this.hasUpdated?this.svg:F`<svg part="svg" width="16" height="16" viewBox="0 0 16 16"></svg>`}};X.css=Gi,B([Ci()],X.prototype,`svg`,2),B([V({reflect:!0})],X.prototype,`name`,2),B([V({reflect:!0})],X.prototype,`family`,2),B([V({reflect:!0})],X.prototype,`variant`,2),B([V({reflect:!0})],X.prototype,`canvas`,2),B([V({attribute:`auto-width`,type:Boolean,reflect:!0})],X.prototype,`autoWidth`,2),B([V({attribute:`swap-opacity`,type:Boolean,reflect:!0})],X.prototype,`swapOpacity`,2),B([V()],X.prototype,`src`,2),B([V()],X.prototype,`label`,2),B([V({reflect:!0})],X.prototype,`library`,2),B([V({type:Number,reflect:!0})],X.prototype,`rotate`,2),B([V({type:String,reflect:!0})],X.prototype,`flip`,2),B([V({type:String,reflect:!0})],X.prototype,`animation`,2),B([q(`label`)],X.prototype,`handleLabelChange`,1),B([q([`family`,`name`,`library`,`variant`,`src`,`autoWidth`,`canvas`,`swapOpacity`],{waitUntilFirstUpdate:!0})],X.prototype,`setIcon`,1),X=B([bi(`wa-icon`)],X);var wa=E`
  :host {
    --height: var(--wa-form-control-toggle-size);
    --width: calc(var(--height) * 1.75);
    --thumb-size: 0.75em;

    display: inline-flex;
    line-height: var(--wa-form-control-value-line-height);
  }

  label {
    position: relative;
    display: flex;
    align-items: center;
    font: inherit;
    color: var(--wa-form-control-value-color);
    vertical-align: middle;
    cursor: pointer;
  }

  .switch {
    flex: 0 0 auto;
    position: relative;
    display: flex;
    align-items: center;
    justify-content: center;
    width: var(--width);
    height: var(--height);
    background-color: var(--wa-form-control-background-color);
    border-color: var(--wa-form-control-border-color);
    border-radius: var(--height);
    border-style: var(--wa-form-control-border-style);
    border-width: var(--wa-form-control-border-width);
    transition-property: translate, background, border-color, box-shadow;
    transition-duration: var(--wa-transition-normal);
    transition-timing-function: var(--wa-transition-easing);
  }

  :host([did-ssr]:not(:defined)) .switch {
    transition-property: unset;
    transition-duration: unset;
    transition-timing-function: unset;
  }

  .switch .thumb {
    aspect-ratio: 1 / 1;
    width: var(--thumb-size);
    height: var(--thumb-size);
    background-color: var(--wa-form-control-border-color);
    border-radius: 50%;
    translate: calc((var(--width) - var(--height)) / -2);
    transition: inherit;
  }
  .switch .thumb:dir(rtl) {
    translate: calc((var(--width) - var(--height)) / 2);
  }

  .input {
    position: absolute;
    opacity: 0;
    padding: 0;
    margin: 0;
    pointer-events: none;
  }

  /* Focus */
  label:not(.disabled) .input:focus-visible ~ [part~='control'] {
    outline: var(--wa-focus-ring);
    outline-offset: var(--wa-focus-ring-offset);
  }

  /* Checked */
  .checked .switch {
    background-color: var(--wa-form-control-activated-color);
    border-color: var(--wa-form-control-activated-color);
  }

  .checked .switch .thumb {
    background-color: var(--wa-color-surface-default);
    translate: calc((var(--width) - var(--height)) / 2);
  }
  .checked .switch .thumb:dir(rtl) {
    translate: calc((var(--width) - var(--height)) / -2);
  }

  /* Disabled */
  label:has(> :disabled) {
    opacity: 0.5;
    cursor: not-allowed;
  }

  [part~='label'] {
    display: inline-block;
    line-height: var(--height);
    margin-inline-start: 0.5em;
    user-select: none;
    -webkit-user-select: none;
  }

  :host([required]) [part~='label']::after {
    content: var(--wa-form-control-required-content);
    color: var(--wa-form-control-required-content-color);
    margin-inline-start: var(--wa-form-control-required-content-offset);
  }

  @media (forced-colors: active) {
    :checked:enabled + .switch:hover .thumb,
    :checked + .switch .thumb {
      background-color: ButtonText;
    }
  }
`,Ta=()=>({checkValidity(e){let t=e.input,n={message:``,isValid:!0,invalidKeys:[]};if(!t)return n;let r=!0;if(`checkValidity`in t&&(r=t.checkValidity()),r)return n;if(n.isValid=!1,`validationMessage`in t&&(n.message=t.validationMessage),!(`validity`in t))return n.invalidKeys.push(`customError`),n;for(let e in t.validity){if(e===`valid`)continue;let r=e;t.validity[r]&&n.invalidKeys.push(r)}return n}}),Ea=new Set,Z=new Map,Q,Da=`ltr`,Oa=`en`,ka=typeof MutationObserver<`u`&&typeof document<`u`&&document.documentElement!==void 0;if(ka){let e=new MutationObserver(ja);Da=document.documentElement.dir||`ltr`,Oa=document.documentElement.lang||navigator.language,e.observe(document.documentElement,{attributes:!0,attributeFilter:[`dir`,`lang`]})}function Aa(...e){e.map(e=>{let t=e.$code.toLowerCase();Z.has(t)?Z.set(t,Object.assign(Object.assign({},Z.get(t)),e)):Z.set(t,e),Q||=e}),ja()}function ja(){ka&&(Da=document.documentElement.dir||`ltr`,Oa=document.documentElement.lang||navigator.language),[...Ea.keys()].map(e=>{typeof e.requestUpdate==`function`&&e.requestUpdate()})}var Ma=class{constructor(e){this.host=e,this.host.addController(this)}hostConnected(){Ea.add(this.host)}hostDisconnected(){Ea.delete(this.host)}dir(){return`${this.host.dir||Da}`.toLowerCase()}lang(){let e=`${this.host.lang||Oa}`.toLowerCase().replace(/_/g,`-`);try{return new Intl.Locale(e),e}catch{return Q?Q.$code.toLowerCase():`en`}}getTranslationData(e){let t;try{t=new Intl.Locale(e.replace(/_/g,`-`))}catch{return{locale:void 0,language:``,region:``,primary:void 0,secondary:void 0}}let n=t.language.toLowerCase(),r=t.region?.toLowerCase()??``,i=Z.get(`${n}-${r}`),a=Z.get(n);return{locale:t,language:n,region:r,primary:i,secondary:a}}exists(e,t){let{primary:n,secondary:r}=this.getTranslationData(t.lang??this.lang());return t=Object.assign({includeFallback:!1},t),!!(n&&n[e]||r&&r[e]||t.includeFallback&&Q&&Q[e])}term(e,...t){let{primary:n,secondary:r}=this.getTranslationData(this.lang()),i;if(n&&n[e])i=n[e];else if(r&&r[e])i=r[e];else if(Q&&Q[e])i=Q[e];else return console.error(`No translation found for: ${String(e)}`),String(e);return typeof i==`function`?i(...t):i}date(e,t){return e=new Date(e),new Intl.DateTimeFormat(this.lang(),t).format(e)}number(e,t){return e=Number(e),isNaN(e)?``:new Intl.NumberFormat(this.lang(),t).format(e)}relativeTime(e,t,n){return new Intl.RelativeTimeFormat(this.lang(),n).format(e,t)}},Na={$code:`en`,$name:`English`,$dir:`ltr`,alignCenter:`Align center`,alignEnd:`Align end`,alignJustify:`Justify`,alignment:`Alignment`,alignStart:`Align start`,allTagsRemoved:`All tags removed`,alternativeText:`Alternative text`,am:`AM`,apply:`Apply`,autosizeColumn:`Autosize column`,blockquote:`Blockquote`,bold:`Bold`,bulletList:`Bulleted list`,caption:`Caption`,captions:`Captions`,carousel:`Carousel`,cell:`Cell`,chooseDate:`Choose date`,chooseDecade:`Choose decade`,chooseMonth:`Choose month`,chooseTime:`Choose time`,chooseYear:`Choose year`,clearEntry:`Clear entry`,clearFilter:`Clear filter`,clearFormatting:`Clear formatting`,clearSort:`Clear sort`,close:`Close`,closeCalendar:`Close calendar`,closeTimeInput:`Close time picker`,code:`Code`,codeBlock:`Code block`,collapseRow:`Collapse row`,colorBlue:`Blue`,colorGray:`Gray`,colorGreen:`Green`,colorOrange:`Orange`,colorPink:`Pink`,colorPurple:`Purple`,colorRed:`Red`,colorYellow:`Yellow`,column:`Column`,columnMenu:`Column options`,columnMovedToPosition:(e,t,n)=>`${e} moved to position ${t} of ${n}`,columns:`Columns`,compactPageXOfY:(e,t)=>`${e} of ${t}`,completed:`Completed`,copied:`Copied`,copy:`Copy`,createOption:e=>`Create "${e}"`,currentlyPlaying:`currently playing`,currentValue:`Current value`,date:`Date`,datePickerKeyboardHelp:`Use arrow keys to change values; press Alt+Down Arrow to open the calendar.`,day:`Day`,dayPeriod:`AM/PM`,decrement:`Decrement`,deleteColumn:`Delete column`,deleteRow:`Delete row`,deleteTable:`Delete table`,deselectAllRows:`Deselect all rows`,disabled:`Disabled`,dropFileHere:`Drop file here or click to browse`,dropFilesHere:`Drop files here or click to browse`,editEmbed:`Edit embed`,editImage:`Edit image`,editLink:`Edit link`,embed:`Embed`,embedPlaceholder:`Paste a URL or embed code`,embedRemoved:`Embed removed`,embedUrl:`Embed URL`,empty:`Empty`,endDate:`End date`,enterAtLeastNumCharacters:e=>`Enter at least ${e} characters`,enterFullscreen:`Enter fullscreen`,enterUpToNumCharacters:e=>`Enter up to ${e} characters`,error:`Error`,exitFullscreen:`Exit fullscreen`,expandRow:`Expand row`,filterByColumn:e=>`Filter by ${e}`,filterFrom:`From`,filterMax:`Max`,filterMin:`Min`,filterTo:`To`,firstPage:`First page`,formatMenu:`More formatting`,formatting:`Formatting`,goToSlide:(e,t)=>`Go to slide ${e} of ${t}`,heading:`Heading`,headingLevel:e=>`Heading ${e}`,hideColumn:`Hide column`,hidePassword:`Hide password`,highlight:`Highlight`,highlightColor:`Highlight color`,horizontalRule:`Horizontal rule`,hour:`Hour`,image:`Image`,imageRemoved:`Image removed`,imageUrl:`Image URL`,incompleteDate:`Enter a valid date.`,increment:`Increment`,indent:`Indent`,inlineWithText:`In line with text`,insertColumnAfter:`Insert column after`,insertColumnBefore:`Insert column before`,insertEmbed:`Insert embed`,insertImage:`Insert image`,insertLink:`Insert link`,insertRowAbove:`Insert row above`,insertRowBelow:`Insert row below`,insertTable:`Insert table`,insertTableOfSize:(e,t)=>`Insert ${e} by ${t} table`,italic:`Italic`,jumpBackwardX:e=>`Jump back ${e} pages`,jumpForwardX:e=>`Jump forward ${e} pages`,keyAlt:`Alt`,keyCtrl:`Ctrl`,keyShift:`Shift`,lastPage:`Last page`,lightbox:`Lightbox`,link:`Link`,linkRemoved:`Link removed`,linkUrl:`Link URL`,lists:`Lists`,loading:`Loading`,locked:`Locked`,mediaLoadError:`Unable to load media`,mergeCells:`Merge cells`,minute:`Minute`,month:`Month`,moreOptions:`More Options`,moveColumnAfter:`Move column after`,moveColumnBefore:`Move column before`,moveRowDown:`Move row down`,moveRowUp:`Move row up`,mute:`Mute`,nextDecade:`Next decade`,nextMonth:`Next month`,nextPage:`Next page`,nextSlide:`Next slide`,nextVideo:`Next Video`,nextYear:`Next year`,noColor:`No color`,noData:`No data`,noOptions:`No options`,noResults:`No matching results`,noSuggestions:`No suggestions`,notCompleted:`Not completed`,now:`Now`,numCharacters:e=>e===1?`1 character`:`${e} characters`,numCharactersRemaining:e=>e===1?`1 character remaining`:`${e} characters remaining`,numOptionsAvailable:e=>e===0?`No options available`:e===1?`1 option available`:`${e} options available`,numOptionsSelected:e=>e===0?`No options selected`:e===1?`1 option selected`:`${e} options selected`,numRowsCopied:e=>e===1?`1 row copied`:`${e} rows copied`,numRowsSelected:e=>e===1?`1 row selected`:`${e} rows selected`,openInNewTab:`Open in new tab`,openLink:`Open link`,optionPosition:(e,t,n)=>`${e}, ${t} of ${n}`,optionsLoadError:`Options could not be loaded`,orderedList:`Numbered list`,outdent:`Outdent`,pageXOfY:(e,t)=>`Page ${e} of ${t}`,pagination:`Pagination`,paragraph:`Paragraph`,pasteAsPlainText:`Paste as plain text`,pause:`Pause`,pauseAnimation:`Pause animation`,pictureInPicture:`Picture in picture`,pinLeft:`Pin left`,pinRight:`Pin right`,play:`Play`,playAnimation:`Play animation`,playbackSpeed:`Playback speed`,playlist:`Playlist`,pm:`PM`,previousDecade:`Previous decade`,previousMonth:`Previous month`,previousPage:`Previous page`,previousSlide:`Previous slide`,previousVideo:`Previous video`,previousYear:`Previous year`,progress:`Progress`,rangeTooLong:e=>e===1?`Select a range no longer than 1 day`:`Select a range no longer than ${e} days`,rangeTooShort:e=>e===1?`Select a range at least 1 day long`:`Select a range at least ${e} days long`,readonly:`Read-only`,redo:`Redo`,remove:`Remove`,removeLink:`Remove link`,resetColumns:`Reset columns`,resetColumnWidths:`Reset column widths`,resize:`Resize`,resizeColumn:`Resize column`,row:`Row`,rowsAndColumns:(e,t)=>`${e} rows, ${t} columns`,rowsPerPage:`Rows per page`,scrollableRegion:`Scrollable region`,scrollToEnd:`Scroll to end`,scrollToStart:`Scroll to start`,search:`Search`,second:`Second`,seek:`Seek`,seekProgress:(e,t)=>`${e} of ${t}`,selectAColorFromTheScreen:`Select a color from the screen`,selectAllRows:`Select all rows`,selectCell:`Select cell`,selectColumn:`Select column`,selected:`Selected`,selectedDateLabel:e=>`Selected: ${e}`,selectedRangeLabel:e=>`Selected range: ${e}`,selectGroup:`Select group`,selectionCleared:`Selection cleared`,selectRow:`Select row`,selectTable:`Select table`,showingNofMRows:(e,t)=>`Showing ${e} of ${t} rows`,showingXtoYofZ:(e,t,n)=>`${e}\u2013${t} of ${n}`,showPassword:`Show password`,slideNum:e=>`Slide ${e}`,sortAscending:`Sort ascending`,sortColumn:`Sort column`,sortDescending:`Sort descending`,splitCell:`Split cell`,startDate:`Start date`,steps:`Steps`,stepXOfY:(e,t)=>`Step ${e} of ${t}`,strikethrough:`Strikethrough`,subscript:`Subscript`,suggestions:`Suggestions`,suggestionsAvailable:e=>e===1?`1 suggestion available`:`${e} suggestions available`,suggestionsLoadError:`Suggestions could not be loaded`,superscript:`Superscript`,tableInserted:`Table inserted`,tableOptions:`Table options`,tableSize:`Table size`,tagAdded:e=>`${e} added`,tagAlreadyAdded:e=>`${e} is already added`,tagInputKeyboardHelp:`Press Backspace or Delete to remove this tag.`,tagRemoved:e=>`${e} removed`,textColor:`Text color`,textStyle:`Text style`,time:`Time`,timeInputKeyboardHelp:`Use arrow keys to change values; press Alt+Down Arrow to open the time picker.`,title:`Title`,today:`Today`,toggleColorFormat:`Toggle color format`,toggleHeaderColumn:`Header column`,toggleHeaderRow:`Header row`,tooFewTags:e=>e===1?`Add at least 1 tag`:`Add at least ${e} tags`,tooManyTags:e=>e===1?`Add no more than 1 tag`:`Add no more than ${e} tags`,underline:`Underline`,undo:`Undo`,unmute:`Unmute`,unpin:`Unpin`,unpinColumn:`Unpin column`,url:`URL`,videoPlayer:`Video player`,volume:`Volume`,wrapTextEnd:`Image at end, text wraps`,wrapTextStart:`Image at start, text wraps`,year:`Year`,zoomIn:`Zoom in`,zoomOut:`Zoom out`};Aa(Na);var Pa=Na,Fa=class extends Ma{lang(){return this.host.didSSR&&!this.host.hasUpdated?this.host.lang||`en`:super.lang()}};Aa(Pa);var Ia=e=>e??L,La=ji(class extends Mi{constructor(e){if(super(e),e.type!==U.PROPERTY&&e.type!==U.ATTRIBUTE&&e.type!==U.BOOLEAN_ATTRIBUTE)throw Error("The `live` directive is not allowed on child or event bindings");if(!_a(e))throw Error("`live` bindings can only contain a single expression")}render(e){return e}update(e,[t]){if(t===I||t===L)return t;let n=e.element,r=e.name;if(e.type===U.PROPERTY){if(t===n[r])return I}else if(e.type===U.BOOLEAN_ATTRIBUTE){if(!!t===n.hasAttribute(r))return I}else if(e.type===U.ATTRIBUTE&&n.getAttribute(r)===t+``)return I;return ya(e),t}}),$=class extends K{constructor(){super(...arguments),this.hasSlotController=new di(this,`hint`),this.localize=new Fa(this),this.title=``,this.name=null,this._value=this.getAttribute(`value`)??null,this.size=`m`,this.disabled=!1,this._checked=null,this.defaultChecked=this.hasAttribute(`checked`),this.required=!1,this.hint=``,this.withHint=!1}static get validators(){return[...super.validators,Ta()]}get value(){return this._value??`on`}set value(e){this._value=e}handleSizeChange(){Ui(this.localName,this.size)}get checked(){return this.valueHasChanged?!!this._checked:this._checked??this.defaultChecked}set checked(e){this._checked=!!e,this.valueHasChanged=!0}handleClick(){this.hasInteracted=!0,this.checked=!this.checked,this.updateComplete.then(()=>{this.dispatchEvent(new Event(`change`,{bubbles:!0,composed:!0}))})}handleKeyDown(e){let t=this.localize.dir()===`rtl`;if(e.key===`ArrowLeft`){if(e.preventDefault(),this.checked===t)return;this.checked=t,this.updateComplete.then(()=>{this.dispatchEvent(new Event(`change`,{bubbles:!0,composed:!0})),this.dispatchEvent(new InputEvent(`input`,{bubbles:!0,composed:!0}))})}if(e.key===`ArrowRight`){if(e.preventDefault(),this.checked===!t)return;this.checked=!t,this.updateComplete.then(()=>{this.dispatchEvent(new Event(`change`,{bubbles:!0,composed:!0})),this.dispatchEvent(new InputEvent(`input`,{bubbles:!0,composed:!0}))})}}willUpdate(e){super.willUpdate(e),(e.has(`value`)||e.has(`checked`)||e.has(`defaultChecked`)||e.has(`disabled`))&&this.handleValueOrCheckedChange()}handleValueOrCheckedChange(){this.didSSR&&!this.hasUpdated?this.updateComplete.then(()=>{this.handleValueOrCheckedChange()}):(this.setValue(this.checked?this.value:null,this._value),this.updateValidity())}handleStateChange(){this.hasUpdated&&(this.input.checked=this.checked),this.customStates.set(`checked`,this.checked),this.updateValidity()}handleDisabledChange(){this.updateValidity()}click(){this.input.click()}focus(e){this.input.focus(e)}blur(){this.input.blur()}setValue(e,t){this.checked?this.internals.setFormValue(e??`on`,t):this.internals.setFormValue(null,null)}formResetCallback(){this._checked=null,super.formResetCallback(),this.handleValueOrCheckedChange()}render(){let e=this.hasSlotController.test(`hint`,`withHint`),t=this.hint?!0:!!e,n=this.didSSR&&!this.hasUpdated?this.checked:this.defaultChecked,r=this.didSSR&&!this.hasUpdated?null:La(this.checked);return F`
      <label
        part="base switch"
        class=${W({checked:this.checked,disabled:this.disabled})}
      >
        <input
          class="input"
          type="checkbox"
          title=${this.title}
          name=${Ia(this.name)}
          value=${Ia(this.value)}
          .checked=${Ia(r)}
          ?checked=${n}
          ?disabled=${this.disabled}
          ?required=${this.required}
          role="switch"
          aria-checked=${this.checked?`true`:`false`}
          aria-describedby="hint"
          @click=${this.handleClick}
          @keydown=${this.handleKeyDown}
        />

        <span part="control" class="switch">
          <span part="thumb" class="thumb"></span>
        </span>

        <slot part="label" class="label"></slot>
      </label>

      <slot
        id="hint"
        name="hint"
        part="hint"
        class=${W({"has-slotted":t})}
        aria-hidden=${t?`false`:`true`}
        >${this.hint}</slot
      >
    `}};$.shadowRootOptions={...K.shadowRootOptions,delegatesFocus:!0},$.css=[Ri,fi,wa],B([Ti(`input[type="checkbox"]`)],$.prototype,`input`,2),B([V()],$.prototype,`title`,2),B([V({reflect:!0})],$.prototype,`name`,2),B([V({reflect:!0})],$.prototype,`value`,1),B([V({reflect:!0})],$.prototype,`size`,2),B([q(`size`)],$.prototype,`handleSizeChange`,1),B([V({type:Boolean})],$.prototype,`disabled`,2),B([V({type:Boolean,attribute:!1})],$.prototype,`checked`,1),B([V({type:Boolean,attribute:`checked`,reflect:!0})],$.prototype,`defaultChecked`,2),B([V({type:Boolean,reflect:!0})],$.prototype,`required`,2),B([V({attribute:`hint`})],$.prototype,`hint`,2),B([V({attribute:`with-hint`,type:Boolean})],$.prototype,`withHint`,2),B([q([`checked`,`defaultChecked`])],$.prototype,`handleStateChange`,1),B([q(`disabled`,{waitUntilFirstUpdate:!0})],$.prototype,`handleDisabledChange`,1),$=B([bi(`wa-switch`)],$),$.disableWarning?.(`change-in-update`),Nn(ur);var Ra=jn.extend({template:()=>zn`
    <wa-card with-header>
      <strong slot="header">Book club preferences</strong>
      <div class="preference-fields">
        <wa-radio-group label="Reading session" value="evening" orientation="vertical">
          <wa-radio value="morning" appearance="button">Morning</wa-radio>
          <wa-radio value="evening" appearance="button">Evening</wa-radio>
          <wa-radio value="weekend" appearance="button">Weekend</wa-radio>
        </wa-radio-group>
        <wa-switch size="l">Reading reminders</wa-switch>
      </div>
      <output class="reminder-status" aria-live="polite">Reminders off</output>
      <p class="session-summary" aria-live="polite">Evening session selected</p>
    </wa-card>`,ui:{session:`wa-radio-group`,reminder:`wa-switch`,reminderStatus:`.reminder-status`,sessionSummary:`.session-summary`},events:{"change @ui.session":`updateSession`,"change @ui.reminder":`updatePreference`},updateSession(){let e=this.getUI(`session`)[0].value,t={morning:`Morning`,evening:`Evening`,weekend:`Weekend`};this.getUI(`sessionSummary`)[0].textContent=t[e]+` session selected`},updatePreference(){let e=this.getUI(`reminder`)[0].checked;this.getUI(`reminderStatus`)[0].textContent=e?`Reminders on`:`Reminders off`}}),za=new An({el:`#owner`}),Ba=document.querySelector(`#mount`),Va=document.querySelector(`#destroy`),Ha=document.querySelector(`#status`);function Ua(){let e=za.hasView();Ba.disabled=e,Va.disabled=!e,Ha.textContent=e?`View mounted`:`View destroyed`}function Wa(){za.hasView()||za.show(new Ra),Ua()}Ba.addEventListener(`click`,Wa),Va.addEventListener(`click`,()=>{za.empty(),Ua()}),Wa();