//#region ../realworld-auth-return-rehydrated-jan1/closure/node_modules/@mnjs/utils/dist/index.js
var e = Function.call.bind(Object.prototype.toString);
function t(t) {
	return e(t) === "[object String]";
}
function n(e, t, n) {
	t === "__proto__" ? Object.defineProperty(e, t, {
		configurable: !0,
		enumerable: !0,
		value: n,
		writable: !0
	}) : e[t] = n;
}
function r(e, t) {
	let r = this, i;
	i = e && Object.hasOwn(e, "constructor") ? e.constructor : function() {
		return r.apply(this, arguments);
	};
	for (let e in r) n(i, e, r[e]);
	return Object.defineProperties(i, Object.getOwnPropertyDescriptors({ ...t })), i.prototype = Object.create(r.prototype, Object.getOwnPropertyDescriptors({
		...e,
		constructor: i
	})), i.__super__ = r.prototype, i;
}
var i = r, a = [
	"code",
	"description",
	"fileName",
	"lineNumber",
	"name",
	"message",
	"number",
	"url"
], o = i.call(Error, {
	urlRoot: "https://marionettejs.com/docs/",
	url: "",
	constructor: function(e) {
		let t = Reflect.construct(Error, [e.message], new.target ?? this.constructor), n = t, r = {}, i = {};
		for (let e of a) {
			let t = n[e];
			e in n && (r[e] = t);
		}
		let o = Object(e);
		for (let e of a) {
			let t = o[e];
			e in o && (i[e] = t);
		}
		return Object.assign(n, r, i), n.captureStackTrace(t), n.url = typeof n.code == "string" ? `https://marionettejs.com/errors/${encodeURIComponent(n.code)}/` : n.urlRoot + n.url, new.target || Object.defineProperties(this, {
			...Object.getOwnPropertyDescriptors(n),
			stack: {
				value: n.stack,
				writable: !0,
				configurable: !0
			}
		}), n;
	},
	captureStackTrace(e) {
		if (typeof Error.captureStackTrace != "function") {
			this.stack = e.stack;
			return;
		}
		Error.captureStackTrace(this, o);
	},
	toString() {
		return `${this.name}: ${this.message} See: ${this.url}`;
	}
});
function s(e, t, n) {
	let r = e?.[t], i = r === void 0 ? n : r;
	return typeof i == "function" ? i.call(e) : i;
}
function c(e) {
	if (e == null) return;
	let t = this;
	return t.options && t.options[e] !== void 0 ? t.options[e] : t[e];
}
var l = Object.prototype.propertyIsEnumerable;
function u(e, t) {
	if (e == null) return;
	let r = t, i = r.length;
	for (let t = 0; t < i; t++) {
		let i = r[t];
		if (typeof i != "string" || !l.call(e, i)) continue;
		let a = e[i];
		a !== void 0 && n(this, i, a);
	}
}
var d = function(e, n, r) {
	if (typeof n == "function") return n;
	let i = n, a = t(i) ? e[i] : void 0;
	if (typeof a != "function") throw new o({
		code: "MN0019",
		message: `The handler "${typeof i == "string" ? i : "<invalid>"}" for "${r}" must resolve to a function.`
	});
	return a;
};
function f(e) {
	if (!e) return;
	let t = {};
	for (let r of Object.keys(e)) n(t, r, d(this, e[r], r));
	return t;
}
var ee = /(^|:)(\w)/gi, te = Object.create(null);
function ne(e, t, n) {
	return n.toUpperCase();
}
var re = function(e) {
	return te[e] || (te[e] = "on" + e.replace(ee, ne)), te[e];
};
function ie(e, ...t) {
	let n = re(e), r = this[n], i;
	return typeof r == "function" && (i = r.apply(this, t)), this.trigger.apply(this, arguments), i;
}
var ae = Object.prototype.propertyIsEnumerable;
function oe(e, t) {
	if (ae.call(t, "__proto__")) throw new o({
		code: "MN0026",
		message: "Entity event maps cannot include an own \"__proto__\" event name."
	});
	return f.call(e, t);
}
function se(e, t) {
	return !e || !t || this.listenTo(e, oe(this, t)), this;
}
function ce(e, t) {
	return e ? t ? (this.stopListening(e, oe(this, t)), this) : (this.stopListening(e), this) : this;
}
function le(e, t) {
	return !e || !t || e.reply(f.call(this, t), this), this;
}
function ue(e, t) {
	return e ? t ? (e.stopReplying(f.call(this, t), this), this) : (e.stopReplying(null, null, this), this) : this;
}
function p(e, t, n, r) {
	if (e && typeof e == "object") {
		let i = n === void 0 ? t : n, a = [], o = Object.keys(e);
		for (let t = 0; t < o.length; t++) {
			let n = o[t];
			a.push({
				name: n,
				callback: e[n],
				context: i,
				listener: r
			});
		}
		return a;
	}
	return [{
		name: e,
		callback: t,
		context: n,
		listener: r
	}];
}
function m(e, t, n = []) {
	switch (n.length) {
		case 0: return e.call(t);
		case 1: return e.call(t, n[0]);
		case 2: return e.call(t, n[0], n[1]);
		case 3: return e.call(t, n[0], n[1], n[2]);
		default: return e.apply(t, n);
	}
}
function de(e, t) {
	let n = !1, r;
	function i() {
		return n ? r : (n = !0, t(i), r = e.apply(this, arguments), r);
	}
	return i._callback = e, i;
}
var fe = 0;
function h(e) {
	let t = `${++fe}`;
	return e ? e + t : t;
}
var pe = Object.keys, g;
function _(e) {
	return e == null ? [] : pe(e);
}
var me = function({ events: e, name: t, callback: r, context: i, ctx: a, listener: o }) {
	let s = Object.hasOwn(e, t) ? e[t] : void 0;
	return s || (s = [], n(e, t, s)), s.push({
		callback: r,
		context: i,
		ctx: i || a,
		listener: o
	}), e;
}, he = function(e, { name: t, callback: n, context: r }) {
	if (!n) return e;
	let i = g;
	if (e = me({
		events: e,
		name: t,
		callback: n,
		context: r,
		ctx: this,
		listener: i
	}), i) {
		let e = this._rdListeners ||= {};
		e[i.listenerId] = i, i.count++, i.interop = !1;
	}
	return e;
}, ge = function({ obj: e, listeneeId: t, listenerId: n, listeningTo: r }) {
	delete r[t], e._rdListeners && delete e._rdListeners[n];
}, _e = function(e, { name: t, callback: n, context: r }, i) {
	let a = t == null ? _(e) : [t];
	for (let t = 0, o = a.length; t < o; t++) {
		let o = a[t], s = Object.hasOwn(e, o) ? e[o] : void 0;
		if (!s) continue;
		let c = [];
		for (let e = 0, t = s.length; e < t; e++) {
			let t = s[e];
			if (n && n !== t.callback && n !== t.callback._callback || r && r !== t.context || i && i !== t.listener) {
				c.push(t);
				continue;
			}
			if (t.listener) {
				let e = t.listener;
				e.count--, e.count || ge(e);
			}
		}
		e[o] = c, e[o].length || delete e[o];
	}
	return e;
}, ve = function(e, t) {
	let n = e._rdListenId ||= h("l"), r = t._rdListeningTo ||= {};
	return r[n] || (r[n] = {
		obj: e,
		listeneeId: n,
		listenerId: t._rdListenId ||= h("l"),
		listeningTo: r,
		count: 0,
		interop: !0,
		_rdEvents: {}
	}, r[n]);
}, ye = function(e, t, n, r) {
	let i = g;
	g = r;
	try {
		r.obj.on(e, t, n);
	} finally {
		g = i;
	}
	r.interop && (r._rdEvents = me({
		events: r._rdEvents,
		name: e,
		callback: t,
		context: n,
		ctx: n
	}));
};
function be(e, t) {
	let r = {};
	for (let i = 0, a = e.length; i < a; i++) {
		let { name: a, callback: o } = e[i];
		o && n(r, a, de(o, (e) => {
			t(a, e);
		}));
	}
	return r;
}
var xe = function({ events: e, name: t, args: n }) {
	let r = Object.hasOwn(e, t) ? e[t] : void 0, i = Object.hasOwn(e, "all") ? e.all : void 0, a = r && i ? i.slice() : i;
	r && Se(r, n), a && Se(a, [t].concat(n));
}, Se = function(e, t) {
	for (let n = 0, r = e.length; n < r; n++) {
		let { callback: r, ctx: i } = e[n];
		m(r, i, t);
	}
};
function Ce(e, t, n, r) {
	for (let i = 0, a = t.length; i < a; i++) n = r.call(e, n, t[i]);
	return n;
}
var v = {
	on(e, t, n) {
		let r = p(e, t, n);
		return this._rdEvents = Ce(this, r, this._rdEvents || {}, he), this;
	},
	off(e, t, n) {
		if (!this._rdEvents) return this;
		if (e == null && !n && !t) {
			this._rdEvents = void 0;
			let e = this._rdListeners, t = _(e);
			for (let n = 0, r = t.length; n < r; n++) {
				let r = t[n];
				ge(e[r]);
			}
			return this;
		}
		let r = p(e, t, n);
		return this._rdEvents = Ce(void 0, r, this._rdEvents, _e), this;
	},
	once(e, t, n) {
		let r = be(p(e, t, n), this.off.bind(this));
		return typeof e == "string" && n == null && (t = void 0), this.on(r, t, n);
	},
	listenTo(e, t, n) {
		if (!e) return this;
		let r = p(t, n, this), i;
		for (let t = 0, n = r.length; t < n; t++) {
			let n = r[t];
			n.callback && (i ??= ve(e, this), ye(n.name, n.callback, this, i));
		}
		return this;
	},
	listenToOnce(e, t, n) {
		let r = be(p(t, n, this), this.stopListening.bind(this, e));
		return this.listenTo(e, r);
	},
	stopListening(e, t, n) {
		let r = this._rdListeningTo;
		if (!r) return this;
		let i = p(t, n, this), a = e ? [e._rdListenId] : _(r);
		for (let e = 0, t = a.length; e < t; e++) {
			let t = r[a[e]];
			if (!t) break;
			let n = t.obj, o = n.off === v.off && n._rdListeners?.[t.listenerId] === t;
			for (let e = 0, r = i.length; e < r; e++) {
				let r = i[e];
				o ? _e(n._rdEvents, r, t) : (n.off(r.name, r.callback, this), t.interop && (t._rdEvents = _e(t._rdEvents, r), _(t._rdEvents).length || ge(t)));
			}
		}
		return this;
	},
	trigger(e, ...t) {
		let n = this._rdEvents;
		return n && xe({
			events: n,
			name: e,
			args: t
		}), this;
	},
	triggerMethod: ie
};
//#endregion
//#region ../realworld-auth-return-rehydrated-jan1/closure/node_modules/@mnjs/radio/dist/index.js
function we() {
	let e = !1, t = {
		debugLog: Te,
		log: Ee
	};
	function n(t = !0) {
		e = t;
	}
	function r(n, r, i) {
		e && t.debugLog(n, r, i);
	}
	function i(e, n, ...r) {
		t.log(e, n, ...r);
	}
	return {
		hooks: t,
		setDebug: n,
		debugLog: r,
		log: i
	};
}
function Te(e, t, n) {
	console.warn(e + (n ? ` on the ${n} channel` : "") + `: "${t}"`);
}
function Ee(e, t, ...n) {
	console.log(`[${e}] "${t}"`, n);
}
var De = we(), { debugLog: Oe, log: ke } = De, Ae = Object.keys;
function je(e) {
	if (typeof e == "function") return e;
	let t = function() {
		return e;
	};
	return t._callback = e, t;
}
function Me(e) {
	return e._debugLog || Oe;
}
function Ne(e) {
	let t = typeof e;
	return e != null && (t === "object" || t === "function") ? Ae(e) : [];
}
var Pe = function(e, t, r, i) {
	return Object.hasOwn(e, t) && Me(this)("A request was overwritten", t, this.channelName), n(e, t, {
		callback: je(r),
		context: i || this
	}), e;
}, Fe = function(e, { name: t, callback: n, context: r }) {
	let i = t == null ? Ne(e) : [t];
	for (let t = 0, a = i.length; t < a; t++) {
		let a = i[t], o = Object.hasOwn(e, a) ? e[a] : void 0;
		!o || n && n !== o.callback && n !== o.callback._callback || r && r !== o.context || delete e[a];
	}
	return e;
};
function Ie(e, t, n, r, i) {
	if (n && typeof n == "object") {
		let a = Ne(n), o = i || r;
		for (let r = 0, i = a.length; r < i; r++) {
			let i = a[r];
			e[t](i, n[i], o);
		}
		return !0;
	}
	return !1;
}
var Le = {
	reply(e, t, n) {
		return Ie(this, "reply", e, t, n) || (this._rdRequests = Pe.call(this, this._rdRequests || {}, e, t, n)), this;
	},
	replyOnce(e, t, n) {
		if (Ie(this, "replyOnce", e, t, n)) return this;
		let r = de(je(t), (t) => {
			this.stopReplying(e, t);
		});
		return r._callback = t, this.reply(e, r, n);
	},
	stopReplying(e, t, n) {
		return Ie(this, "stopReplying", e, t, n) || !this._rdRequests ? this : e == null && !t && !n ? (this._rdRequests = void 0, this) : (this._rdRequests = Fe.call(this, this._rdRequests, {
			name: e,
			callback: t,
			context: n
		}), this);
	},
	request(e, ...t) {
		if (e && typeof e == "object") {
			let r = {}, i = Ne(e);
			for (let a = 0, o = i.length; a < o; a++) {
				let o = i[a];
				n(r, o, this.request(o, e[o], ...t));
			}
			return r;
		}
		let r = this.channelName, i = this._rdRequests;
		if (r && this._tunedIn && (this._log || ke)(r, e, ...t), i) {
			let n = Object.hasOwn(i, e), r = n ? i[e] : Object.hasOwn(i, "default") ? i.default : void 0;
			if (r) return n ? m(r.callback, r.context, t) : m(r.callback, r.context, arguments);
		}
		Me(this)("An unhandled request was fired", e, r);
	}
};
function Re(e) {
	let t = Object.create(null);
	function r(n) {
		return t[n] || (t[n] = e.log.bind(i, n));
	}
	let i = e.hooks;
	Object.assign(i, {
		setDebug: e.setDebug,
		tuneIn(e) {
			let t = i.channel(e);
			return t._tunedIn = !0, t.on("all", r(e)), i;
		},
		tuneOut(e) {
			let n = i.channel(e);
			return n._tunedIn = !1, n.off("all", r(e)), delete t[e], i;
		}
	});
	let a = Object.create(null);
	i.channel = function(e) {
		if (!e) throw new o({
			code: "MN0017",
			message: "You must provide a name for the channel."
		});
		return a[e] ? a[e] : a[e] = new i.Channel(e);
	};
	function s(e) {
		this.channelName = e;
	}
	Object.assign(s.prototype, v, Le, { reset() {
		return this.off(), this.stopListening(), this.stopReplying(), this;
	} }), Object.defineProperties(s.prototype, {
		_debugLog: {
			configurable: !0,
			value: e.debugLog,
			writable: !0
		},
		_log: {
			configurable: !0,
			value: e.log,
			writable: !0
		}
	}), i.Channel = s;
	for (let e of [v, Le]) for (let t of Object.keys(e)) n(i, t, function(e, ...n) {
		let r = i.channel(e);
		return m(r[t], r, n);
	});
	return i.reset = function(e) {
		if (!arguments.length) {
			let e = Object.keys(a);
			for (let t = 0, n = e.length; t < n; t++) a[e[t]].reset();
			return;
		}
		e || i.channel(e);
		let t = a[e];
		if (!t) throw new o({
			code: "MN0021",
			message: "Radio channel does not exist."
		});
		t.reset();
	}, i;
}
var ze = Re(De);
ze.Channel;
//#endregion
//#region ../realworld-auth-return-rehydrated-jan1/closure/node_modules/marionette/dist/marionette.js
var y = i;
function Be(e, t) {
	let n = e.length;
	for (let r = 0; r < n; r++) t(e[r]);
}
function b(e, t, n) {
	Be(e._getImmediateChildren(), (e) => {
		n(e) && e.triggerMethod(t, e);
	});
}
function Ve(e) {
	return !e._isAttached;
}
function He(e) {
	return Ve(e) ? (e._isAttached = !0, !0) : !1;
}
function Ue(e) {
	return e._isAttached;
}
function We(e) {
	return e._isAttached = !1, !0;
}
function Ge(e) {
	e._isAttached && e._isRendered && e.triggerMethod("dom:refresh", e);
}
function Ke(e) {
	e._isAttached && e._isRendered && e.triggerMethod("dom:remove", e);
}
function qe() {
	b(this, "before:attach", Ve);
}
function Je() {
	this.Dom?.notifyAttach?.(this.el), b(this, "attach", He), Ge(this);
}
function Ye() {
	b(this, "before:detach", Ue), Ke(this);
}
function Xe() {
	this.Dom?.notifyDetach?.(this.el), b(this, "detach", We);
}
function Ze() {
	Ke(this);
}
function Qe() {
	Ge(this);
}
function $e(e) {
	e._areViewEventsMonitored || e.monitorViewEvents === !1 || (e._areViewEventsMonitored = !0, e.on({
		"before:attach": qe,
		attach: Je,
		"before:detach": Ye,
		detach: Xe,
		"before:render": Ze,
		render: Qe
	}));
}
var et = {
	_renderTemplate(e) {
		let t = this.mixinTemplateContext(this.serializeData()) || {}, n = this._renderHtml(e, t);
		this.attachElContent(n);
	},
	getTemplate() {
		return this.template;
	},
	mixinTemplateContext(e) {
		let t = s(this, "templateContext");
		return t ? e ? {
			...e,
			...t
		} : t : e;
	},
	serializeData() {
		if (this.model != null) return this.serializeModel();
		if (this.collection != null) return { models: this.serializeCollection() };
	},
	serializeModel() {
		return this.Data.serialize(this.model);
	},
	serializeCollection() {
		return this.Data.models(this.collection).map((e) => this.Data.serialize(e));
	},
	_renderHtml(e, t) {
		return e(t);
	},
	attachElContent(e) {
		this.Dom.setContents(this.el, e);
	}
}, x = {
	initialize() {},
	normalizeMethods: f,
	_setOptions(e, t) {
		this.options = {
			...s(this, "options"),
			...e
		}, this.mergeOptions(e, t);
	},
	mergeOptions: u,
	getOption: c,
	bindEvents: se,
	unbindEvents: ce,
	bindRequests: le,
	unbindRequests: ue
};
Object.assign(x, v);
var tt = {
	_isDestroyed: !1,
	isDestroyed() {
		return this._isDestroyed;
	},
	destroy(e) {
		return this._isDestroyed || this._isDestroying ? this : (this._isDestroying = !0, this.triggerMethod("before:destroy", this, e), this._isDestroyed = !0, this._destroyRadio?.(), this._destroyState?.(), this.triggerMethod("destroy", this, e), this.stopListening(), this.off(), this);
	}
}, nt = {
	Radio: ze,
	_initRadio() {
		let e = s(this, "channelName");
		if (!e) return;
		let t = this._channel = this.Radio.channel(e), n = s(this, "radioEvents");
		this.bindEvents(t, n);
		let r = s(this, "radioRequests");
		this.bindRequests(t, r);
	},
	_destroyRadio() {
		let e = this._channel;
		return e ? (e.stopReplying(null, null, this), this.stopListening(e), this) : this;
	},
	getChannel() {
		return this._channel;
	}
};
function S(e) {
	return this.prototype.State = {
		...this.prototype.State,
		...e
	}, this;
}
var rt = { subscribe() {
	throw new o({
		code: "MN0037",
		name: "StateApiError",
		message: "The default StateApi cannot observe stateEvents. Configure a StateApi that supports this state source or remove stateEvents."
	});
} };
function it(e, t, n, r, i) {
	let a = oe(e, r), o = Object.keys(a).map((r) => {
		let o = a[r], s = i ? (...t) => {
			if (i(e)) return o.apply(e, t);
		} : o;
		return t.subscribe(n, r, s, e);
	});
	return function() {
		o.forEach((e) => e());
	};
}
var C = {
	State: rt,
	_initState(e = {}) {
		let t = e != null && Object.hasOwn(e, "state") ? e.state : void 0, n = t !== void 0, r = n ? t : this.state;
		if (n || r !== void 0) {
			this._state = r;
			return;
		}
		this.createState !== C.createState && (this._stateOptions = e);
	},
	_initStateEvents(e) {
		if (this._isDestroyed) return this;
		let t = s(this, "stateEvents");
		return t && !this._isDestroyed && (this._stateEventCleanup = it(this, this.State, this.getState(), t, e)), this;
	},
	getState() {
		if (Object.hasOwn(this, "_state")) return this._state;
		let e = this._stateOptions, t = this.createState(e);
		return e !== void 0 && (this._stateOptions = void 0), this._state = t, this._ownsState = !0, this._isDestroyed && this._destroyState(), t;
	},
	_destroyState() {
		if (!Object.hasOwn(this, "_state") || this._stateReleased) return this;
		let e = this._state, t = this._stateEventCleanup, n = this._ownsState, r = this.State.disposeOwned;
		return this._stateReleased = !0, t && (this._stateEventCleanup = void 0), n && (this._ownsState = void 0), t?.(), n && r && r.call(this.State, e), this;
	},
	createState() {
		return {};
	}
}, at = [
	"channelName",
	"radioEvents",
	"radioRequests",
	"stateEvents"
], ot = function(e) {
	this._setOptions(e, at), this.cid = h(this.cidPrefix), this._initRadio(), this._initState(e), this.initialize.apply(this, arguments), this._initStateEvents();
};
Object.assign(ot, {
	extend: y,
	setStateApi: S
}), Object.assign(ot.prototype, x, tt, nt, C, { cidPrefix: "mno" });
var st = {}, w = Symbol("MarionetteRuntime");
function T(e, t, n = t.getDocumentEl(e)) {
	if (!n) return !1;
	let r = e;
	for (; r;) {
		if (t.hasEl(n, r)) return !0;
		let e = r.getRootNode();
		if (e.nodeType !== 11) return !1;
		let i = e.host;
		if (i === n) return t.hasEl(e, r);
		r = i;
	}
	return !1;
}
function ct(e) {
	return typeof e?.render == "function" && typeof e.destroy == "function";
}
function lt(e) {
	return ct(e.prototype);
}
function ut(e) {
	e._isRendered ||= (e.render(), !0);
}
function dt(e, t) {
	e._disableDetachEvents = t, e.destroy();
}
function ft(e) {
	return this.prototype.Dom = {
		...this.prototype.Dom,
		...e
	}, this;
}
var pt = {
	notifyAttach(e) {},
	notifyDetach(e) {},
	createElement(e) {
		return document.createElement(e);
	},
	createBuffer() {
		return document.createDocumentFragment();
	},
	getDocumentEl(e) {
		return e.ownerDocument.documentElement;
	},
	findEl(e, t) {
		return e.querySelectorAll(t);
	},
	hasEl(e, t) {
		return e.contains(t && t.parentNode);
	},
	detachEl(e) {
		e.parentNode && e.parentNode.removeChild(e);
	},
	replaceEl(e, t) {
		if (e === t) return;
		let n = t.parentNode;
		n && n.replaceChild(e, t);
	},
	setContents(e, t) {
		e.innerHTML = t ?? "";
	},
	setUnsafeHtml(e, t) {
		e.innerHTML = t;
	},
	setAttributes(e, t) {
		let n = typeof t;
		if (t == null || n !== "object" && n !== "function") return;
		let r = Object.keys(t);
		for (let n = 0, i = r.length; n < i; n++) {
			let i = r[n], a = t[i];
			a === null ? e.removeAttribute(i) : a !== void 0 && e.setAttribute(i, a);
		}
	},
	appendContents(e, t) {
		e.appendChild(t);
	},
	moveEl(e, t, n = null) {
		if (e.parentNode === t && typeof t.moveBefore == "function") {
			t.moveBefore(e, n);
			return;
		}
		t.insertBefore(e, n);
	},
	hasContents(e) {
		return !!e && e.hasChildNodes();
	},
	detachContents(e) {
		e.textContent = "";
	}
}, E = "RegionError", mt = [
	"allowMissingEl",
	"parentEl",
	"replaceElement"
], D = function(e) {
	this._setOptions(e, mt), this.cid = h(this.cidPrefix), this._initEl = this.el = this.getOption("el"), this.initialize.apply(this, arguments);
};
D.extend = y, D.setDomApi = ft, Object.assign(D.prototype, x, {
	Dom: pt,
	cidPrefix: "mnr",
	replaceElement: !1,
	_isReplaced: !1,
	_isSwappingView: !1,
	show(e, t) {
		if (this._isDestroyed || this._isDestroying) return this;
		if (this._ensureElement(t)) {
			if (e = this._getView(e, t), e === this.currentView) return this;
			if (e._parent) throw new o({
				code: "MN0003",
				name: E,
				message: "View is already managed by an Application, Region, or CollectionView"
			});
			return this._isSwappingView = !!this.currentView, this.triggerMethod("before:show", this, e, t), (this.currentView || !e._isAttached) && this.empty(t), this._setupChildView(e), this.currentView = e, ut(e), this._attachView(e, t), this.triggerMethod("show", this, e, t), this._isSwappingView = !1, this;
		}
	},
	_setEl(e) {
		if (typeof e == "object" && e) {
			this.el = e;
			return;
		}
		if (!e) throw new o({
			code: "MN0004",
			name: E,
			message: "An \"el\" must be specified for a region."
		});
		this.el = this.getEl(e);
	},
	_setElement(e) {
		if (e === this.el) return this;
		let t = this._isReplaced;
		if (this._restoreEl(), this._setEl(e), this.currentView) {
			let e = this.currentView;
			t ? this._replaceEl(e) : this.attachHtml(e);
		}
		return this;
	},
	_setupChildView(e) {
		e._parent = this, this._proxyChildViewEvents(e), e.on("destroy", this._empty, this);
	},
	_proxyChildViewEvents(e) {
		let t = this._parentView;
		t && t._proxyChildViewEvents(e);
	},
	_shouldDisableMonitoring() {
		return this._parentView && this._parentView.monitorViewEvents === !1;
	},
	_isElAttached() {
		return T(this.el, this.Dom);
	},
	_attachView(e, { replaceElement: t } = {}) {
		let n = !e._isAttached && this._isElAttached() && !this._shouldDisableMonitoring(), r = t === void 0 ? !!s(this, "replaceElement") : !!t;
		n && e.triggerMethod("before:attach", e), r ? this._replaceEl(e) : this.attachHtml(e), n && (e._isAttached = !0, e.triggerMethod("attach", e)), e._isShown = !0;
	},
	_ensureElement(e = {}) {
		if (this._setEl(this.el ?? this._initEl), !this.el) {
			if (e.allowMissingEl === void 0 ? s(this, "allowMissingEl") : e.allowMissingEl) return !1;
			throw new o({
				code: "MN0005",
				name: E,
				message: `An "el" must exist in DOM for this region ${this.cid}`
			});
		}
		return !0;
	},
	_getView(e) {
		if (e._isDestroyed) throw new o({
			code: "MN0007",
			name: E,
			message: `View (cid: "${e.cid}") has already been destroyed and cannot be used.`
		});
		return e;
	},
	getEl(e) {
		let t = s(this, "parentEl");
		return this.Dom.findEl(t || document, e)[0];
	},
	_replaceEl(e) {
		this._restoreEl(), e.on("before:destroy", this._restoreEl, this), this.Dom.replaceEl(e.el, this.el), this._isReplaced = !0;
	},
	_restoreEl() {
		if (!this._isReplaced) return;
		let e = this.currentView;
		e && (e.off("before:destroy", this._restoreEl, this), this._detachView(e), this._isReplaced = !1);
	},
	isReplaced() {
		return !!this._isReplaced;
	},
	isSwappingView() {
		return !!this._isSwappingView;
	},
	attachHtml(e) {
		this.Dom.appendContents(this.el, e.el);
	},
	empty(e = { allowMissingEl: !0 }) {
		if (this._isDestroyed) return this;
		let t = this.currentView;
		return t ? (this._empty(t, !0), this) : (this._ensureElement(e) && this.detachHtml(), this);
	},
	_empty(e, t) {
		e.off("destroy", this._empty, this), this.triggerMethod("before:empty", this, e), this._restoreEl(), this.currentView = void 0, e._isDestroyed || (t ? this.removeView(e) : this._detachView(e)), e._isShown = !1, this._stopChildViewEvents(e), e._parent = void 0, this.triggerMethod("empty", this, e);
	},
	_stopChildViewEvents(e) {
		this._parentView && this._parentView.stopListening(e);
	},
	destroyView(e) {
		return e._isDestroyed || dt(e, this._shouldDisableMonitoring()), e;
	},
	removeView(e) {
		this.destroyView(e);
	},
	detachView() {
		if (this._isDestroyed || this._isDestroying) return;
		let e = this.currentView;
		if (e) return this._empty(e), e;
	},
	_detachView(e) {
		let t = e._isAttached && !this._shouldDisableMonitoring(), n = this._isReplaced;
		t && e.triggerMethod("before:detach", e), n ? this.Dom.replaceEl(this.el, e.el) : this.detachHtml(), t && (e._isAttached = !1, e.triggerMethod("detach", e));
	},
	detachHtml() {
		this.Dom.detachContents(this.el);
	},
	hasView() {
		return !!this.currentView;
	},
	getOwner() {
		return this._parentView;
	},
	getName() {
		return this._name;
	},
	reset(e) {
		return this._isDestroyed ? this : (this.empty(e), this.el = this._initEl, this);
	},
	_isDestroyed: !1,
	isDestroyed() {
		return this._isDestroyed;
	},
	destroy(e) {
		if (this._isDestroyed || this._isDestroying) return this;
		this._isDestroying = !0, this.triggerMethod("before:destroy", this, e), this.reset(e), this._isDestroyed = !0;
		let t = this._parentView, n = this._name;
		return delete this._parentView, delete this._name, t && n !== void 0 && t._removeReferences(n), this.triggerMethod("destroy", this, e), this.stopListening(), this.off(), this;
	}
}), Object.defineProperty(D.prototype, w, { value: st });
function ht(e) {
	throw new o({
		code: "MN0030",
		name: "RegionError",
		message: e
	});
}
function gt(e, n) {
	return e instanceof D ? (e[w] !== (n[w] || st) && ht("A Region instance must belong to the same Marionette runtime as its owner."), e) : t(e) ? _t(n, { el: e }) : typeof e == "function" ? _t(n, { regionClass: e }) : _t(n, e);
}
function _t(e, t) {
	let n = {
		...e,
		...t
	}, r = n.regionClass, i = r.prototype[w];
	return i && i !== (e[w] || st) && ht("A Region class must belong to the same Marionette runtime as its owner."), delete n.regionClass, new r(n);
}
function vt(e, t) {
	let n = typeof t == "function" ? {} : t, r = new (typeof t == "function" ? t : t.behaviorClass)(n, e);
	r._isDestroyed || e._behaviors.push(r), yt(e, s(r, "behaviors"));
}
function yt(e, t) {
	if (Array.isArray(t)) for (let n = 0, r = t.length; n < r; n++) vt(e, t[n]);
	else if (t) {
		let n = t;
		for (let t of Object.keys(n)) vt(e, n[t]);
	}
}
function O(e, t) {
	if (e != null) for (let n = 0, r = e.length; n < r; n++) t(e[n]);
}
var bt = {
	_initBehaviors() {
		this._behaviors = [], yt(this, s(this, "behaviors"));
	},
	_delegateBehaviorViewEvents() {
		O(this._behaviors, (e) => e._delegateViewEvents(this));
	},
	_undelegateBehaviorViewEvents() {
		O(this._behaviors, (e) => e._undelegateViewEvents());
	},
	_delegateBehaviorEntityEvents() {
		O(this._behaviors, (e) => e.delegateEntityEvents());
	},
	_undelegateBehaviorEntityEvents() {
		O(this._behaviors, (e) => e.undelegateEntityEvents());
	},
	_destroyBehaviors(e) {
		O(this._behaviors, (t) => t.destroy(e));
	},
	_removeBehavior(e) {
		if (this._isDestroyed) return;
		let t = [];
		for (let n = 0, r = this._behaviors.length; n < r; n++) {
			let r = this._behaviors[n];
			r !== e && t.push(r);
		}
		this._behaviors = t;
	},
	_bindBehaviorUIElements() {
		O(this._behaviors, (e) => e.bindUIElements());
	},
	_unbindBehaviorUIElements() {
		O(this._behaviors, (e) => e.unbindUIElements());
	},
	_triggerEventOnBehaviors(e, t, n) {
		O(this._behaviors, (r) => r.triggerMethod(e, t, n));
	}
}, xt = {
	_delegateEntityEvents(e, t, n) {
		if ((this._modelEventCleanup || this._collectionEventCleanup) && this._undelegateEntityEvents(), e != null) {
			let t = s(this, "modelEvents");
			t && (this._modelEventCleanup = it(this, n, e, t));
		}
		if (t != null) {
			let e = s(this, "collectionEvents");
			e && (this._collectionEventCleanup = it(this, n, t, e));
		}
	},
	_undelegateEntityEvents() {
		let e = this._modelEventCleanup, t = this._collectionEventCleanup;
		(e || t) && (e && (this._modelEventCleanup = void 0), t && (this._collectionEventCleanup = void 0), e?.(), t?.());
	}
};
function St() {
	return s(this, "_uiBindings") || s(this, "ui");
}
var Ct = function(e, t) {
	let r = {};
	if (!e) return r;
	for (let i of Object.keys(e)) n(r, k(i, t), e[i]);
	return r;
}, wt = /@ui\.[a-zA-Z-_$0-9]*/g, Tt = Object.prototype.hasOwnProperty, k = function(e, t) {
	return e.replace(wt, (e) => {
		let n = e.slice(4);
		if (!n) throw new o({
			code: "MN0018",
			message: "The ui reference must include a key name."
		});
		let r = t && Tt.call(t, n), i = r ? t[n] : void 0;
		if (!r) throw new o({
			code: "MN0018",
			message: `The ui reference "${n}" must be declared as an own ui key.`
		});
		return i;
	});
}, Et = function(e, n, r) {
	for (let i of Object.keys(e)) {
		let a = e[i];
		if (t(a)) e[i] = k(a, n);
		else if (a) {
			let e = a[r];
			t(e) && (a[r] = k(e, n));
		}
	}
	return e;
}, Dt = {
	normalizeUIKeys(e, t = this._getUIBindings()) {
		return Ct(e, t);
	},
	normalizeUIString(e, t = this._getUIBindings()) {
		return k(e, t);
	},
	normalizeUIValues(e, t, n = this._getUIBindings()) {
		return Et(e, n, t);
	},
	_getUIBindings: St,
	_bindUIElements() {
		if (!this.ui) return;
		this._uiBindings ||= this.ui;
		let e = s(this, "_uiBindings") ?? {};
		this._ui = {};
		for (let t of Object.keys(e)) n(this._ui, t, this.$(e[t]));
		this.ui = this._ui;
	},
	_unbindUIElements() {
		if (this.ui && this._uiBindings) {
			for (let e of Object.keys(this.ui)) delete this.ui[e];
			this.ui = this._uiBindings, this._uiBindings = void 0, this._ui = void 0;
		}
	},
	_getUI(e) {
		if (!this.ui) throw new o({
			code: "MN0023",
			message: "A ui map must be declared before calling getUI()."
		});
		if (!this._ui) throw new o({
			code: "MN0023",
			message: "UI elements must be bound before calling getUI()."
		});
		return this._ui[e];
	}
};
function Ot(e) {
	return Object.defineProperty(this.prototype, "EventDelegator", {
		configurable: !0,
		enumerable: !0,
		value: e,
		writable: !1
	}), this;
}
var kt = { delegate({ eventName: e, selector: t, handler: n, rootEl: r }) {
	let i = e === "focus" || e === "blur", a = n;
	t && (a = function(e) {
		let i = e.target;
		for (; i && i !== r; i = i.parentNode) if (i.nodeType === 1 && i.matches(t)) {
			e.delegateTarget = i, n(e);
			break;
		}
	}), r.addEventListener(e, a, i);
	let o;
	return () => {
		o || (o = !0, r.removeEventListener(e, a, i));
	};
} }, At = /^(\S+)\s*(.*)$/;
function jt(e, n) {
	t(n) && (n = { event: n });
	let r = n.event, i = n.preventDefault !== !1, a = n.stopPropagation !== !1;
	return function(t, ...n) {
		i && t.preventDefault(), a && t.stopPropagation(), e.triggerMethod(r, e, t, ...n);
	};
}
var Mt = {
	EventDelegator: kt,
	_initViewEvents() {
		this._domEvents = [];
	},
	_undelegateViewEvents() {
		let e = this._domEvents.splice(0);
		for (let t = e.length; t--;) e[t]();
	},
	_delegateViewEvents(e = this, t) {
		if (!t && !this.events && !this.triggers) return;
		let n = this._getUIBindings(), r = [];
		this._delegateEvents(r, n, t), this._delegateTriggers(r, n, e);
		for (let e = 0; e < r.length; e += 2) this._delegate(r[e], r[e + 1]);
	},
	_delegateEvents(e, t, n) {
		let r = n || s(this, "events");
		if (r) for (let n of Object.keys(r)) {
			let i = d(this, r[n], n);
			e.push(i.bind(this), this.normalizeUIString(n, t));
		}
	},
	_delegateTriggers(e, t, n) {
		if (!this.triggers) return;
		let r = s(this, "triggers") ?? {};
		for (let i of Object.keys(r)) e.push(jt(n, r[i]), this.normalizeUIString(i, t));
	},
	_delegate(e, t) {
		let n = t.match(At), r = this.EventDelegator.delegate({
			eventName: n[1],
			selector: n[2],
			handler: e,
			rootEl: this.el
		});
		this._domEvents.push(r);
	}
}, Nt = function() {};
function Pt(e) {
	return this.prototype.Data = {
		...this.prototype.Data,
		...e
	}, this;
}
var Ft = {
	key(e) {
		return e;
	},
	get(e, t) {
		return Object.hasOwn(e, t) ? e[t] : void 0;
	},
	has(e, t) {
		return Object.hasOwn(Object(e), t);
	},
	serialize(e) {
		return e;
	},
	models(e) {
		return e;
	},
	subscribe(e, t, n, r) {
		if (typeof e?.on != "function" || typeof e?.off != "function") throw new o({
			code: "MN0037",
			name: "DataApiError",
			message: "The default DataApi cannot observe modelEvents or collectionEvents on a plain value. Configure a DataApi that supports this source or remove the event map."
		});
		let i = !0;
		return e.on(t, n, r), function() {
			i && (i = !1, e.off(t, n, r));
		};
	},
	observeCollection(e) {
		if (Array.isArray(e)) return Nt;
		throw new o({
			code: "MN0037",
			name: "DataApiError",
			message: "The default DataApi can observe only static plain arrays. Configure a DataApi that supports this collection source."
		});
	}
}, It = [
	"attributes",
	"className",
	"collection",
	"el",
	"events",
	"id",
	"model",
	"tagName"
], Lt = {
	tagName: "div",
	preinitialize() {},
	Dom: pt,
	Data: Ft,
	_getEl() {
		let e = s(this, "el");
		if (!e) {
			let e = this.Dom.createElement(s(this, "tagName"));
			return this.Dom.setAttributes(e, this._getAttributes()), e;
		}
		return e;
	},
	_getAttributes() {
		let e = { ...s(this, "attributes") };
		return "id" in this && (e.id = s(this, "id")), "className" in this && (e.class = s(this, "className")), e;
	},
	renderAttributes() {
		return this._isDestroying || this._isDestroyed || this.Dom.setAttributes(this.el, this._getAttributes()), this;
	},
	$(e) {
		return this.Dom.findEl(this.el, e);
	},
	_isElAttached() {
		return T(this.el, this.Dom);
	},
	_isDestroyed: !1,
	isDestroyed() {
		return !!this._isDestroyed;
	},
	_isRendered: !1,
	isRendered() {
		return !!this._isRendered;
	},
	_isAttached: !1,
	isAttached() {
		return !!this._isAttached;
	},
	delegateEvents(e) {
		return this._isDestroying || this._isDestroyed ? this : (this.undelegateEvents(), this._buildEventProxies(), this._delegateViewEvents(this, e), this._delegateBehaviorViewEvents(), this);
	},
	undelegateEvents() {
		return this._isDestroyed || this._isDestroying ? this : (this._undelegateViewEvents(), this._undelegateBehaviorViewEvents(), this);
	},
	delegateEntityEvents() {
		return this._isDestroyed || this._isDestroying ? this : (this._delegateEntityEvents(this.model, this.collection, this.Data), this._delegateBehaviorEntityEvents(), this);
	},
	undelegateEntityEvents() {
		return this._undelegateEntityEvents(), this._undelegateBehaviorEntityEvents(), this;
	},
	destroy(e) {
		if (this._isDestroyed || this._isDestroying) return this;
		this._isDestroying = !0, this.triggerMethod("before:destroy", this, e);
		let t = this._isAttached && !this._disableDetachEvents;
		t && this.triggerMethod("before:detach", this), this.unbindUIElements(), this._undelegateViewEvents(), this.Dom.detachEl(this.el), t && (this._isAttached = !1, this.triggerMethod("detach", this)), this._removeChildren(), this._isDestroyed = !0, this._isRendered = !1;
		let n = this._dataObserverCleanup;
		return n && (this._dataObserverCleanup = void 0, n()), this._undelegateEntityEvents(), this._destroyBehaviors(e), this._destroyState(), this.triggerMethod("destroy", this, e), this._triggerEventOnBehaviors("destroy", this, e), this.stopListening(), this.off(), this;
	},
	bindUIElements() {
		return this._isDestroyed || this._isDestroying ? this : (this._bindUIElements(), this._bindBehaviorUIElements(), this);
	},
	unbindUIElements() {
		return this._unbindUIElements(), this._unbindBehaviorUIElements(), this;
	},
	getUI(e) {
		return this._getUI(e);
	},
	_buildEventProxies() {
		this._childViewEvents = this.normalizeMethods(s(this, "childViewEvents")), this._childViewTriggers = s(this, "childViewTriggers"), this._eventPrefix = this._getEventPrefix();
	},
	_getEventPrefix() {
		let e = s(this, "childViewEventPrefix", !1);
		return e === !1 ? e : e + ":";
	},
	_proxyChildViewEvents(e) {
		(this._childViewEvents || this._childViewTriggers || this._eventPrefix) && this.listenTo(e, "all", this._childViewEventHandler);
	},
	_childViewEventHandler(e, ...t) {
		let n = this._childViewEvents;
		n && Object.hasOwn(n, e) && n[e].apply(this, t);
		let r = this._childViewTriggers;
		r && Object.hasOwn(r, e) && r[e] && this.triggerMethod(r[e], ...t), this._eventPrefix && this.triggerMethod(this._eventPrefix + e, ...t);
	}
};
Object.assign(Lt, bt, x, xt, C, et, Dt, Mt);
function Rt(e) {
	return this.prototype._renderHtml = e, this;
}
var A = "RegionError";
function j(e) {
	if (!(e.length > 0)) throw new o({
		code: "MN0032",
		name: A,
		message: "A Region name must be a non-empty string."
	});
}
function M(e, t, n) {
	return j(n), Object.defineProperty(e, n, {
		configurable: !0,
		enumerable: !0,
		value: t,
		writable: !0
	}), e;
}
function N(e, t) {
	return j(t), e[t];
}
function zt(e, t) {
	if (e) return e;
	throw new o({
		code: "MN0020",
		name: A,
		message: `Region "${t}" does not exist.`
	});
}
function Bt(e, t) {
	return j(t), e._isRendered || e.render(), zt(e.getRegion(t), t);
}
function P(e) {
	throw new o({
		code: "MN0030",
		name: A,
		message: e
	});
}
function Vt(e, t, n) {
	return t._parentView === e && t._name === n && N(e._regions, n) === t;
}
function Ht(e, t, n) {
	Vt(e, t, n) || (t._parentView !== void 0 && P("A Region instance cannot be registered with more than one owner or name."), (t._isDestroying || t._isDestroyed) && P("A destroying or destroyed Region cannot be registered."), N(e._regions, n) && P(`Region name "${n}" is already registered.`));
}
function Ut(e, t) {
	let n = /* @__PURE__ */ new Set();
	for (let r of Object.keys(t)) {
		let i = t[r];
		if (!(i instanceof D)) {
			N(e._regions, r) && P(`Region name "${r}" is already registered.`);
			continue;
		}
		n.has(i) && P("A Region instance cannot be registered under more than one name."), n.add(i), Ht(e, i, r);
	}
}
var Wt = {
	regionClass: D,
	_initRegions() {
		this.regions = this.regions || {}, this._regions = Object.create(null), this.addRegions(s(this, "regions"));
	},
	_reInitRegions() {
		for (let e of Object.keys(this._regions)) this._regions[e].reset();
	},
	addRegion(e, t) {
		let n = M({}, t, e);
		return this.addRegions(n)[e];
	},
	addRegions(e) {
		if (e == null || Object.keys(e).length === 0) return;
		for (let t of Object.keys(e)) j(t);
		let t = {};
		for (let n of Object.keys(e)) {
			let r = e[n];
			M(t, typeof r == "object" && !(r instanceof D) ? { ...r } : r, n);
		}
		e = this.normalizeUIValues(t, "el"), Ut(this, e);
		let n = {};
		for (let e of Object.keys(this.regions)) M(n, this.regions[e], e);
		for (let t of Object.keys(e)) M(n, e[t], t);
		return this.regions = n, this._addRegions(e);
	},
	_addRegions(e) {
		let t = {
			[w]: this[w],
			regionClass: this.regionClass,
			parentEl: () => s(this, "el")
		}, n = {};
		for (let r of Object.keys(e)) {
			let i = gt(e[r], t);
			this._addRegion(i, r), M(n, i, r);
		}
		return n;
	},
	_addRegion(e, t) {
		Vt(this, e, t) || (Ht(this, e, t), e._parentView = this, e._name = t, this._regions[t] = e);
	},
	removeRegion(e) {
		let t = zt(N(this._regions, e), e);
		return t.destroy(), t;
	},
	removeRegions() {
		let e = this._getRegions();
		for (let t of Object.keys(e)) e[t].destroy();
		return e;
	},
	_removeReferences(e) {
		delete this.regions[e], delete this._regions[e];
	},
	emptyRegions() {
		this._isRendered || this.render();
		let e = this.getRegions();
		for (let t of Object.keys(e)) e[t].empty();
		return e;
	},
	hasRegion(e) {
		return !!N(this._regions, e);
	},
	getRegion(e) {
		return N(this._regions, e);
	},
	_getRegions() {
		let e = {};
		for (let t of Object.keys(this._regions)) M(e, this._regions[t], t);
		return e;
	},
	getRegions() {
		return this._getRegions();
	},
	showChildView(e, t, n) {
		return Bt(this, e).show(t, n), t;
	},
	detachChildView(e) {
		return Bt(this, e).detachView();
	},
	getChildView(e) {
		return Bt(this, e).currentView;
	}
}, Gt = [
	"attributes",
	"behaviors",
	"childViewEventPrefix",
	"childViewEvents",
	"childViewTriggers",
	"className",
	"collection",
	"collectionEvents",
	"el",
	"events",
	"id",
	"model",
	"modelEvents",
	"regionClass",
	"regions",
	"stateEvents",
	"tagName",
	"template",
	"templateContext",
	"triggers",
	"ui"
];
function Kt(e, t) {
	return t.currentView && e.push(t.currentView), e;
}
var qt = function(e) {
	this.cid = h(this.cidPrefix), this._setOptions(e, Gt), this.preinitialize.apply(this, arguments), this.mergeOptions(e, It), this._initViewEvents(), this.el = this._getEl(), this._isRendered = this.Dom.hasContents(this.el), this._isAttached = this._isElAttached(), this._isRendered && this.bindUIElements(), this.delegateEvents(), this._isAttached && this.monitorViewEvents !== !1 && this.Dom.notifyAttach?.(this.el), $e(this), this._initState(e), this._initBehaviors(), this._initRegions(), this._buildEventProxies(), this.initialize.apply(this, arguments), !(this._isDestroyed || this._isDestroying) && (this._initStateEvents(), this.delegateEntityEvents(), this._triggerEventOnBehaviors("initialize", this, e));
};
Object.assign(qt, {
	extend: y,
	setRenderer: Rt,
	setDomApi: ft,
	setEventDelegator: Ot,
	setDataApi: Pt,
	setStateApi: S
}), Object.assign(qt.prototype, Lt, Wt, {
	cidPrefix: "mnv",
	render() {
		if (this._isDestroyed) return this;
		let e = this.getTemplate();
		return e === !1 ? this : (this.triggerMethod("before:render", this), this._isRendered && this._reInitRegions(), this._renderTemplate(e), this.bindUIElements(), this._isRendered = !0, this.triggerMethod("render", this), this);
	},
	_removeChildren() {
		this.removeRegions();
	},
	_getImmediateChildren() {
		let e = [];
		for (let t of Object.keys(this._regions)) Kt(e, this._regions[t]);
		return e;
	}
});
var Jt = "CollectionViewError";
function Yt() {
	return Object.create(null);
}
var F = function(e = Ft) {
	this.Data = e, this._init();
};
function I(e) {
	if (!Number.isInteger(e) || e < 0) throw new o({
		code: "MN0024",
		name: Jt,
		message: "ChildViewContainer count must be a nonnegative integer."
	});
	return e;
}
function Xt(e, t, n) {
	return n.model != null && e.has(n.model, t) ? e.get(n.model, t) : void 0;
}
function Zt(e, t) {
	let n = e.criteria, r = t.criteria;
	if (n !== r) {
		if (n > r || n === void 0) return 1;
		if (n < r || r === void 0) return -1;
	}
	return e.index - t.index;
}
function Qt(e, t, n) {
	let r = e.map((e, r) => ({
		criteria: t.call(n, e),
		index: r,
		view: e
	}));
	return r.sort(Zt), r.map(({ view: e }) => e);
}
Object.assign(F.prototype, {
	each(e, t) {
		let n = this._views.length;
		for (let r = 0; r < n; r++) e.call(t, this._views[r], r);
		return this;
	},
	map(e, t) {
		let n = this._views.length, r = Array(n);
		for (let i = 0; i < n; i++) r[i] = e.call(t, this._views[i], i);
		return r;
	},
	reduce(e, t, n) {
		let r = this._views.length, i = arguments.length > 1, a = 0, s = t;
		if (!i) {
			if (!r) throw new o({
				code: "MN0024",
				name: Jt,
				message: "Reduce of empty ChildViewContainer with no initial value."
			});
			s = this._views[a++];
		}
		for (; a < r; a++) s = e.call(n, s, this._views[a], a);
		return s;
	},
	find(e, t) {
		let n = this._views.length;
		for (let r = 0; r < n; r++) {
			let n = this._views[r];
			if (e.call(t, n, r)) return n;
		}
	},
	filter(e, t) {
		let n = [], r = this._views.length;
		for (let i = 0; i < r; i++) {
			let r = this._views[i];
			e.call(t, r, i) && n.push(r);
		}
		return n;
	},
	reject(e, t) {
		let n = [], r = this._views.length;
		for (let i = 0; i < r; i++) {
			let r = this._views[i];
			e.call(t, r, i) || n.push(r);
		}
		return n;
	},
	every(e, t) {
		let n = this._views.length;
		for (let r = 0; r < n; r++) if (!e.call(t, this._views[r], r)) return !1;
		return !0;
	},
	some(e, t) {
		let n = this._views.length;
		for (let r = 0; r < n; r++) if (e.call(t, this._views[r], r)) return !0;
		return !1;
	},
	contains(e) {
		return this._views.indexOf(e) !== -1;
	},
	invoke(e, ...t) {
		let n = this._views.length, r = Array(n);
		for (let i = 0; i < n; i++) {
			let n = this._views[i], a = n[e];
			r[i] = a.apply(n, t);
		}
		return r;
	},
	toArray() {
		return this._views.slice();
	},
	first(e) {
		return e === void 0 ? this._views[0] : this._views.slice(0, I(e));
	},
	initial(e = 1) {
		let t = Math.max(this._views.length - I(e), 0);
		return this._views.slice(0, t);
	},
	rest(e = 1) {
		return this._views.slice(I(e));
	},
	last(e) {
		if (e === void 0) return this._views[this._views.length - 1];
		let t = Math.max(this._views.length - I(e), 0);
		return this._views.slice(t);
	},
	without(...e) {
		let t = [], n = this._views.length;
		for (let r = 0; r < n; r++) {
			let n = this._views[r];
			e.indexOf(n) === -1 && t.push(n);
		}
		return t;
	},
	isEmpty() {
		return this._views.length === 0;
	},
	pluck(e) {
		let t = this._views.length, n = Array(t);
		for (let r = 0; r < t; r++) n[r] = this._views[r][e];
		return n;
	},
	partition(e, t) {
		let n = [], r = [], i = this._views.length;
		for (let a = 0; a < i; a++) {
			let i = this._views[a];
			(e.call(t, i, a) ? n : r).push(i);
		}
		return [n, r];
	},
	_init() {
		this._views = [], this._viewsByCid = Yt(), this._indexByModel = /* @__PURE__ */ new Map(), this._keyByView = /* @__PURE__ */ new Map(), this._updateLength();
	},
	_add(e, t = this._views.length) {
		this._addViewIndexes(e), t === this._views.length ? this._views.push(e) : this._views.splice(t, 0, e), this._updateLength();
	},
	_addViewIndexes(e) {
		if (this._viewsByCid[e.cid] = e, e.model != null) {
			let t = this.Data.key(e.model);
			this._indexByModel.set(t, e), this._keyByView.set(e, t);
		}
	},
	_sort(e, t) {
		return typeof e == "string" ? this._sortBy((t) => Xt(this.Data, e, t)) : e.length === 1 ? this._sortBy(e, t) : this._views.sort(e.bind(t));
	},
	_sortBy(e, t) {
		let n = Qt(this._views, e, t);
		return this._set(n), n;
	},
	_set(e, t) {
		if (e !== this._views && (this._views.length = 0, this._views.push.apply(this._views, e)), t) {
			this._viewsByCid = Yt(), this._indexByModel = /* @__PURE__ */ new Map(), this._keyByView = /* @__PURE__ */ new Map();
			for (let t of e) this._addViewIndexes(t);
			this._updateLength();
		}
	},
	_swap(e, t) {
		let n = this.findIndexByView(e), r = this.findIndexByView(t);
		if (n === -1 || r === -1) return;
		let i = this._views[n];
		this._views[n] = this._views[r], this._views[r] = i;
	},
	findByModel(e) {
		return this._indexByModel.get(this.Data.key(e));
	},
	findByKey(e) {
		return this._indexByModel.get(e);
	},
	findByIndex(e) {
		return this._views[e];
	},
	findIndexByView(e) {
		return this._views.indexOf(e);
	},
	findByCid(e) {
		return this._viewsByCid[e];
	},
	hasView(e) {
		return this.findByCid(e.cid) === e;
	},
	_remove(e) {
		if (!this.hasView(e)) return;
		if (e.model != null) {
			let t = this._keyByView.get(e);
			this._indexByModel.get(t) === e && this._indexByModel.delete(t), this._keyByView.delete(e);
		}
		delete this._viewsByCid[e.cid];
		let t = this.findIndexByView(e);
		this._views.splice(t, 1), this._updateLength();
	},
	_updateLength() {
		this.length = this._views.length;
	}
}), F.prototype[Symbol.iterator] = function() {
	return this._views[Symbol.iterator]();
};
var L = "CollectionViewError";
function $t(e, t) {
	return e === t || Object.is(e, t);
}
function en(e) {
	throw new o({
		code: "MN0039",
		name: L,
		message: e
	});
}
function tn(e, t, n) {
	let r = e.models(t), i = /* @__PURE__ */ new Set(), a = /* @__PURE__ */ new Map(), o = Array(r.length);
	for (let t = 0; t < r.length; t++) {
		let s = r[t], c = e.key(s);
		c ?? en(`DataApi.key() returned a missing key for model at index ${t}.`), i.has(c) && en(a.has(s) ? `The same model appears more than once in the collection (index ${t}). Each model must appear only once.` : `DataApi.key() returned duplicate key "${String(c)}" for distinct models (index ${t}). Return a unique key for each model.`);
		let l = n?.get(s);
		l && !$t(l.key, c) && en("DataApi.key() changed while a model remained in the CollectionView.");
		let u = {
			model: s,
			key: c
		};
		o[t] = u, i.add(c), a.set(s, u);
	}
	return {
		entries: o,
		models: a
	};
}
function nn(e, t, n) {
	if (e.kind !== "update") return e;
	let r = new Set(e.added), i = new Set(e.removed);
	return {
		kind: "update",
		added: r.size ? n.entries.filter((e) => r.has(e.model)) : [],
		removed: i.size ? t.entries.filter((e) => i.has(e.model)) : [],
		updated: e.updated.map((e) => ({
			key: n.models.get(e.current).key,
			previous: e.previous,
			current: e.current
		}))
	};
}
function rn(e, t) {
	return e.childElementCount !== t.length || !t.every((t) => t.el.parentNode === e) ? !1 : e.childNodes.length === t.length || Array.from(e.childNodes).every((e) => e.nodeType === 1 || e.nodeType === 3 && !/[^\t\n\f\r ]/.test(e.textContent));
}
function an(e, t) {
	let n = Object.keys(t), r = n.length, i = Array(r);
	for (let e = 0; e < r; e++) i[e] = t[n[e]];
	return function(t) {
		let a = t.model;
		if (a == null) return r === 0;
		for (let t = 0; t < r; t++) {
			let r = n[t];
			if (!e.has(a, r) || i[t] !== e.get(a, r)) return !1;
		}
		return !0;
	};
}
var on = /* @__PURE__ */ "RegionClass.attributes.behaviors.childView.childViewContainer.childViewEventPrefix.childViewEvents.childViewOptions.childViewTriggers.className.collection.collectionEvents.el.emptyView.emptyViewOptions.events.id.model.modelEvents.stateEvents.sortWithCollection.tagName.template.templateContext.triggers.ui.viewComparator.viewFilter".split("."), R = function(e) {
	this.cid = h(this.cidPrefix), this._setOptions(e, on), this.preinitialize.apply(this, arguments), this.mergeOptions(e, It), this._initViewEvents(), this.el = this._getEl(), this._isAttached = this._isElAttached(), this.delegateEvents(), this._isAttached && this.monitorViewEvents !== !1 && this.Dom.notifyAttach?.(this.el), $e(this), this._initState(e), this._initChildViewStorage(), this._initBehaviors(), this._buildEventProxies(), this.initialize.apply(this, arguments), !(this._isDestroyed || this._isDestroying) && (this._initStateEvents(), this.getEmptyRegion(), this.delegateEntityEvents(), this._triggerEventOnBehaviors("initialize", this, e));
};
Object.assign(R, {
	extend: y,
	setRenderer: Rt,
	setDomApi: ft,
	setEventDelegator: Ot,
	setDataApi: Pt,
	setStateApi: S
}), Object.assign(R.prototype, Lt, {
	cidPrefix: "mncv",
	sortWithCollection: !0,
	_initChildViewStorage() {
		this._children = new F(this.Data), this.children = new F(this.Data);
	},
	getEmptyRegion() {
		if (this._isDestroyed && this._emptyRegion) return this._emptyRegion;
		let e = this.container || this.el;
		if (this._emptyRegion && !this._emptyRegion.isDestroyed()) return this._emptyRegion._setElement(e), this._emptyRegion;
		let t = this.RegionClass || D;
		return this._emptyRegion = new t({
			el: e,
			replaceElement: !1
		}), this._emptyRegion._parentView = this, this._emptyRegion;
	},
	_initialEvents() {
		this._isRendered || this._dataObserverCleanup || (this._dataObserverCleanup = this.Data.observeCollection(this.collection, this._onCollectionChange, this));
	},
	_onCollectionChange(e) {
		if (this._isDestroying || this._isDestroyed) return;
		let t = this._collectionObservedSnapshot || this._collectionSnapshot, n = tn(this.Data, this.collection, t.models), r = {
			change: nn(e, t, n),
			snapshot: n
		};
		if (this._collectionObservedSnapshot = n, this._collectionChangeQueue) {
			this._collectionChangeQueue.push(r);
			return;
		}
		let i = this._collectionChangeQueue = [r];
		try {
			for (; i.length;) {
				let { change: e, snapshot: t } = i[0];
				e.kind === "reorder" ? this._onCollectionReorder() : e.kind === "reset" ? this._onCollectionReset(t) : this._onCollectionUpdate(e), this._collectionSnapshot = t, i.shift();
			}
		} finally {
			this._collectionChangeQueue = void 0, this._collectionObservedSnapshot = void 0;
		}
	},
	_onCollectionReorder() {
		this._isDestroying || this._isDestroyed || this.sortWithCollection && this.sort();
	},
	_onCollectionReset(e) {
		this._isDestroying || this._isDestroyed || (this._destroyChildren(), this._addChildModels(e.entries), this.sort());
	},
	_onCollectionUpdate(e) {
		if (this._isDestroying || this._isDestroyed) return;
		let t = [];
		for (let { key: n, previous: r, current: i } of e.updated) {
			if (r === i) continue;
			let e = this._children.findByKey(n);
			e && t.push({
				current: i,
				view: e
			});
		}
		let n = t.map(({ current: e }) => this._createChildView(e)), r = [], i = 0;
		for (let { key: t } of e.removed) {
			let e = this._children.findByKey(t);
			e && (this._removeChild(e), r.push(e));
		}
		for (let { model: t, key: n } of e.added) {
			if (this._children.findByKey(n)?.model === t) continue;
			let e = this._createChildView(t);
			this._addChild(e);
		}
		for (let { view: e } of t) {
			let t = this._children.findIndexByView(e);
			this._removeChild(e), r.push(e);
			let a = n[i++];
			this._addChild(a, t);
		}
		this._detachChildren(r), this.sort(), this._removeChildViews(r);
	},
	_setChildrenFromSnapshot(e) {
		let t = e.entries.map(({ key: e }) => this._children.findByKey(e)).filter(Boolean), n = new Set(t), r = this._children._views.filter((e) => !n.has(e)), i = t.concat(r);
		this._children._set(i);
	},
	_removeChild(e) {
		this.triggerMethod("before:remove:child", this, e), this.children._remove(e), this._children._remove(e), this.triggerMethod("remove:child", this, e);
	},
	_addChildModels(e) {
		for (let { model: t } of e) this._addChild(this._createChildView(t));
	},
	_createChildView(e) {
		let t = this._getChildView(e), n = this._getChildViewOptions(e);
		return this.buildChildView(e, t, n);
	},
	_addChild(e, t, n) {
		this.triggerMethod("before:add:child", this, e), this._setupChildView(e), this._children._add(e, t), this.children._add(e, t), n && (e._isShown = T(e.el, this.Dom, this.el) && (!this._isAttached || this.monitorViewEvents === !1 || e._isAttached)), this.triggerMethod("add:child", this, e);
	},
	_getChildView(e) {
		let t = this.childView;
		if (!t) throw new o({
			code: "MN0011",
			name: L,
			message: "A \"childView\" must be specified"
		});
		return this._getView(t, e);
	},
	_getView(e, t) {
		return lt(e) ? e : e.call(this, t);
	},
	_getChildViewOptions(e) {
		return typeof this.childViewOptions == "function" ? this.childViewOptions(e) : this.childViewOptions;
	},
	buildChildView(e, t, n) {
		return new t(n == null ? { model: e } : {
			model: e,
			...n
		});
	},
	_setupChildView(e) {
		e._parent = this, e.on("destroy", this.removeChildView, this), this._proxyChildViewEvents(e);
	},
	_getImmediateChildren() {
		let e = this.children._views.filter((e) => e._isShown), t = this._emptyRegion?.currentView;
		return t ? [...e, t] : e;
	},
	render() {
		if (this._isDestroyed) return this;
		this.triggerMethod("before:render", this), this._destroyChildren(), this.collection != null && (this._collectionSnapshot = tn(this.Data, this.collection), this._addChildModels(this._collectionSnapshot.entries), this._initialEvents());
		let e = this.getTemplate();
		return e && (this._renderTemplate(e), this.bindUIElements()), this._getChildViewContainer(), this.sort(), this._isRendered = !0, this.triggerMethod("render", this), this;
	},
	_getChildViewContainer() {
		let e = s(this, "childViewContainer");
		if (this.container = e ? this.$(e)[0] : this.el, !this.container) throw new o({
			code: "MN0013",
			name: L,
			message: `The specified "childViewContainer" was not found: ${e}`
		});
	},
	sort() {
		return this._sortChildren(), this.filter(), this;
	},
	_sortChildren() {
		if (!this._children.length) return;
		let e = this.getComparator(), t = this._collectionChangeQueue?.[0];
		if (e && this.triggerMethod("before:sort", this), t && this.sortWithCollection && e !== sn && t.change.kind !== "reset" && this._setChildrenFromSnapshot(t.snapshot), e) {
			if (e === sn && this._children.length) {
				let n = /* @__PURE__ */ new Map(), r = t ? t.snapshot.entries.map((e) => e.model) : this.Data.models(this.collection);
				for (let e = 0; e < r.length; e++) n.set(r[e], e);
				e = (e) => n.get(e.model) ?? -1;
			}
			this._children._sort(e, this), this.triggerMethod("sort", this);
		}
	},
	setComparator(e, { preventRender: t } = {}) {
		let n = this.viewComparator !== e && !t;
		return this.viewComparator = e, n && this.sort(), this;
	},
	removeComparator(e) {
		return this.setComparator(null, e);
	},
	getComparator() {
		return this.viewComparator ? this.viewComparator : !this.sortWithCollection || this.viewComparator === !1 || this.collection == null ? !1 : this._viewComparator;
	},
	_viewComparator(e) {
		return this.Data.models(this.collection).indexOf(e.model);
	},
	filter() {
		return this._isDestroyed ? this : (this._filterChildren(), this._renderChildren(), this);
	},
	_filterChildren() {
		if (!this._children.length) return;
		let e = this._getFilter();
		if (!e) {
			let e = this.children.length !== this._children.length;
			this.children._set(this._children._views, e);
			return;
		}
		this.triggerMethod("before:filter", this);
		let t = [], n = [], r = this._children._views, i = r.length;
		for (let a = 0; a < i; a++) {
			let i = r[a];
			(e.call(this, i, a, r) ? t : n).push(i);
		}
		this._detachChildren(n), this.children._set(t, !0), this.triggerMethod("filter", this, t, n);
	},
	_getFilter() {
		let e = this.getFilter();
		return e ? typeof e == "function" ? e : typeof e == "string" ? (t) => t.model != null && this.Data.has(t.model, e) && this.Data.get(t.model, e) : an(this.Data, e) : !1;
	},
	getFilter() {
		return this.viewFilter;
	},
	setFilter(e, { preventRender: t } = {}) {
		let n = this.viewFilter !== e && !t;
		return this.viewFilter = e, n && this.filter(), this;
	},
	removeFilter(e) {
		return this.setFilter(null, e);
	},
	_detachChildren(e) {
		let t = e.length;
		for (let n = 0; n < t; n++) this._detachChildView(e[n]);
	},
	_detachChildView(e) {
		let t = e._isAttached && this.monitorViewEvents !== !1;
		t && e.triggerMethod("before:detach", e), this.detachHtml(e), t && (e._isAttached = !1, e.triggerMethod("detach", e)), e._isShown = !1;
	},
	detachHtml(e) {
		this.Dom.detachEl(e.el);
	},
	_renderChildren() {
		let e = this.children._views;
		if (this.triggerMethod("before:render:children", this, e), this.isEmpty()) this._showEmptyView();
		else {
			this._destroyEmptyView();
			let t = this.container.ownerDocument, n = t.activeElement, r = n && typeof n.selectionStart == "number" && {
				end: n.selectionEnd,
				start: n.selectionStart,
				direction: n.selectionDirection
			};
			for (let t of e) ut(t);
			let i = e.filter((e) => !e._isShown || e.el.parentNode !== this.container);
			if (i.length && this._attachChildren(this._getBuffer(i), i), i.length !== e.length && i.every((e) => e.el.parentNode === this.container)) {
				let t, n = this.container.firstChild, r = this.container.lastChild, i = 0, a = e.length - 1;
				for (; i <= a;) {
					let o = e[i].el;
					if (n !== o) for (t ||= new Set(e.map((e) => e.el)); n && !t.has(n);) n = n.nextSibling;
					if (o === n) {
						n = n.nextSibling, i++;
						continue;
					}
					for (; r && !t.has(r);) r = r.previousSibling;
					let s = e[a].el;
					s === r ? (r = r.previousSibling, a--) : s === n ? (n = n.nextSibling, this.Dom.moveEl(s, this.container, r.nextSibling), a--) : o === r ? (r = r.previousSibling, this.Dom.moveEl(o, this.container, n), i++) : (this.Dom.moveEl(o, this.container, n), i++);
				}
			}
			n && n.isConnected && t.activeElement !== n && e.some((e) => e.el.contains(n)) && (n.focus({ preventScroll: !0 }), r && n.setSelectionRange(r.start, r.end, r.direction));
		}
		this.triggerMethod("render:children", this, e);
	},
	_getBuffer(e) {
		let t = this.Dom.createBuffer(), n = e.length;
		for (let r = 0; r < n; r++) {
			let n = e[r];
			n._isShown = !0, this.Dom.appendContents(t, n.el);
		}
		return t;
	},
	_attachChildren(e, t) {
		t = this._isAttached && this.monitorViewEvents !== !1 ? t : [];
		let n = t.length;
		for (let e = 0; e < n; e++) {
			let n = t[e];
			n._isAttached || n.triggerMethod("before:attach", n);
		}
		this.attachHtml(e, this.container);
		let r = t.length;
		for (let e = 0; e < r; e++) {
			let n = t[e];
			n._isAttached || (n._isAttached = !0, n.triggerMethod("attach", n));
		}
	},
	attachHtml(e, t) {
		this.Dom.appendContents(t, e);
	},
	isEmpty() {
		return !this.children.length;
	},
	_showEmptyView() {
		for (let e of this.children._views) e._isShown && this._detachChildView(e);
		let e = this._getEmptyView();
		if (!e) {
			this._destroyEmptyView();
			return;
		}
		let t = this._getEmptyViewOptions();
		this.getEmptyRegion().show(new e(t));
	},
	_getEmptyView() {
		let e = this.emptyView;
		if (e != null && e !== !1) return lt(e) ? e : e.call(this);
	},
	_destroyEmptyView() {
		let e = this.getEmptyRegion();
		e.hasView() && e.empty();
	},
	_getEmptyViewOptions() {
		let e = this.emptyViewOptions || this.childViewOptions;
		return typeof e == "function" ? e.call(this) : e;
	},
	swapChildViews(e, t) {
		if (!this._children.hasView(e) || !this._children.hasView(t)) throw new o({
			code: "MN0015",
			name: L,
			message: "Both views must be children of the collection view to swap."
		});
		this._children._swap(e, t);
		let n = e.el, r = t.el, i = n.parentNode, a = r.parentNode;
		if (n !== r && i && a) {
			let e = n.nextSibling, t = r.nextSibling;
			r !== e && this.Dom.moveEl(r, i, e), n !== t && this.Dom.moveEl(n, a, t);
		}
		return this.children.hasView(e) === this.children.hasView(t) ? this.children._swap(e, t) : this.filter(), this;
	},
	addChildView(e, t, n = {}) {
		if (this._isDestroying || this._isDestroyed || !e || e._isDestroyed) return e;
		if (e._parent) throw new o({
			code: "MN0003",
			name: L,
			message: "View is already managed by an Application, Region, or CollectionView"
		});
		let r = typeof t;
		t !== null && (r === "object" || r === "function") && (n = t), n.index != null && (t = n.index), this._isRendered || this.render();
		let i = typeof t == "number" ? t : void 0;
		return this._addChild(e, i, n.preventRender), n.preventRender ? (e._parent === this && this.children.hasView(e) && (e._isShown || T(e.el, this.Dom, this.el)) && (e._isShown = !0, this._isAttached && this.monitorViewEvents !== !1 && !e._isAttached && (e.triggerMethod("before:attach", e), e._isAttached = !0, e.triggerMethod("attach", e))), e) : (i === void 0 ? this.sort() : this._renderChildren(), e);
	},
	detachChildView(e) {
		return this.removeChildView(e, { shouldDetach: !0 }), e;
	},
	removeChildView(e, t) {
		return !e || !this._children.hasView(e) ? e : (this._removeChildView(e, t), this._removeChild(e), this.isEmpty() && this._showEmptyView(), e);
	},
	_removeChildViews(e) {
		for (let t of e) this._removeChildView(t);
	},
	_removeChildView(e, { shouldDetach: t } = {}) {
		e.off("destroy", this.removeChildView, this), t ? this._detachChildView(e) : this._destroyChildView(e), this.stopListening(e), e._parent = void 0;
	},
	_destroyChildView(e) {
		e._isDestroyed || dt(e, this.monitorViewEvents === !1);
	},
	_removeChildren() {
		let e = this.getEmptyRegion();
		this._destroyChildren(), e.destroy();
	},
	_destroyChildren() {
		if (!this._children.length) return;
		this.triggerMethod("before:destroy:children", this);
		let e = this._children._views, t = this.container;
		this.monitorViewEvents === !1 && rn(t, e) && this.Dom.detachContents(t), this._removeChildViews(e), this._children._init(), this.children._init(), this.triggerMethod("destroy:children", this);
	}
});
var sn = R.prototype._viewComparator, cn = [
	"collectionEvents",
	"events",
	"modelEvents",
	"stateEvents",
	"triggers",
	"ui"
], ln = function(e, t) {
	this.view = t, this._setOptions(e, cn), this.cid = h(this.cidPrefix), this._initViewEvents(), this.el = t.el, this._initState(e), this.ui = {
		...s(this, "ui"),
		...St.call(t)
	}, this.listenTo(t, "all", this.triggerMethod), this.initialize.apply(this, arguments), this._initStateEvents(), !this._isDestroyed && this._delegateViewEvents(this.view);
};
Object.assign(ln, {
	extend: y,
	setEventDelegator: Ot,
	setStateApi: S
}), Object.assign(ln.prototype, x, xt, C, Dt, Mt, {
	cidPrefix: "mnb",
	$() {
		return this.view.$.apply(this.view, arguments);
	},
	destroy() {
		return this._isDestroyed = !0, this._undelegateViewEvents(), this._destroyState(), this.stopListening(), this.view._removeBehavior(this), this._undelegateEntityEvents(), this;
	},
	bindUIElements() {
		return this.view._isDestroying || this.view._isDestroyed || this._bindUIElements(), this;
	},
	unbindUIElements() {
		return this._unbindUIElements(), this;
	},
	getUI(e) {
		return this._getUI(e);
	},
	delegateEntityEvents() {
		return this.view._isDestroying || this.view._isDestroyed || this._delegateEntityEvents(this.view.model, this.view.collection, this.view.Data), this;
	},
	undelegateEntityEvents() {
		return this._undelegateEntityEvents(), this;
	}
});
function z(e) {
	return { ...e };
}
z(Ft), z(pt), z(kt), z(rt);
function un(e, t, n, r) {
	e.setDomApi(r), t.setDomApi(r), n.setDomApi(r);
}
var dn = D, fn = qt, pn = R;
function mn(e) {
	un(pn, dn, fn, e);
}
//#endregion
//#region ../realworld-auth-return-rehydrated-jan1/closure/node_modules/@mnjs/html/dist/renderer.js
var B = globalThis.trustedTypes, hn = B ? B.createPolicy("mnjs-html", { createHTML: (e) => e }) : void 0, V = document, H = () => V.createComment(""), U = (e) => e === null || typeof e != "object" && typeof e != "function", gn = Array.isArray, _n = ((e) => (t, ...n) => ({
	_$mnHtmlType$: e,
	strings: t,
	values: n
}))(1), W = Symbol.for("mn-html-noChange"), G = Symbol.for("mn-html-nothing"), vn = /* @__PURE__ */ new WeakMap(), K = V.createTreeWalker(V, 129);
function yn(e, t) {
	if (!gn(e) || !e.hasOwnProperty("raw")) throw Error("invalid template strings array");
	return hn === void 0 ? t : hn.createHTML(t);
}
var bn = (e, t, n) => e === "@" || /^on/i.test(t) && (e === void 0 || (e === "." ? t === t.toLowerCase() && t in n : t.toLowerCase() in n));
function q(e, t, n = e, r) {
	if (t === W) return t;
	let i = r === void 0 ? n._$d : n._$8?.[r], a = U(t) ? void 0 : t._$mnHtmlDirective$;
	return i?.constructor !== a && (a === void 0 ? i = void 0 : (i = new a(e), i._$5(r)), r === void 0 ? n._$d = i : (n._$8 ??= [])[r] = i), i !== void 0 && (t = q(e, i._$7(e, t.values), i, r)), t;
}
var xn = class {
	constructor(e, t) {
		this._$e = [], this._$f = e, this._$g = t;
	}
	get parentNode() {
		return this._$g.parentNode;
	}
	_$h() {
		let { el: { content: e }, parts: t } = this._$f, n = V.importNode(e, !0);
		K.currentNode = n;
		let r = K.nextNode(), i = 0, a = 0, o = t[0];
		for (; o !== void 0;) {
			if (i === o.index) {
				let e;
				o.type === 2 ? e = new Sn(r, r.nextSibling, this) : o.type === 1 && (e = new o.ctor(r, o.name, o.strings)), this._$e.push(e), o = t[++a];
			}
			i !== o?.index && (r = K.nextNode(), i++);
		}
		return K.currentNode = V, n;
	}
	_$i(e) {
		let t = 0;
		for (let n of this._$e) n !== void 0 && (n.strings === void 0 ? n._$2(e[t]) : (n._$2(e, n, t), t += n.strings.length - 2)), t++;
	}
}, Sn = class e {
	constructor(e, t, n) {
		this.type = 2, this._$3 = G, this._$0 = e, this._$1 = t, this._$g = n;
	}
	get parentNode() {
		let e = this._$0.parentNode, t = this._$g;
		return t !== void 0 && e?.nodeType === 11 && (e = t.parentNode), e;
	}
	get startNode() {
		return this._$0;
	}
	get endNode() {
		return this._$1;
	}
	_$2(e, t = this) {
		e = q(this, e, t), U(e) ? e === G || e == null || e === "" ? (this._$3 !== G && this._$4(), this._$3 = G) : e !== this._$3 && e !== W && this._$j(e) : e._$mnHtmlType$ === void 0 ? e.nodeType === void 0 ? ((e) => gn(e) || typeof e?.[Symbol.iterator] == "function")(e) ? this._$m(e) : this._$j(e) : this._$l(e) : this._$k(e);
	}
	_$n(e) {
		return this._$0.parentNode.insertBefore(e, this._$1);
	}
	_$l(e) {
		this._$3 !== e && (this._$4(), this._$3 = G, this._$3 = this._$n(e));
	}
	_$j(e) {
		this._$3 !== G && U(this._$3) ? this._$0.nextSibling.data = e : this._$l(V.createTextNode(e)), this._$3 = e;
	}
	_$k(e) {
		let { values: t } = e, n = this._$o(e);
		if (this._$3?._$f === n) this._$3._$i(t);
		else {
			let e = new xn(n, this), r = e._$h();
			e._$i(t), this._$l(r), this._$3 = e;
		}
	}
	_$o(e) {
		let t = vn.get(e.strings);
		return t === void 0 && vn.set(e.strings, t = function(e) {
			return new Fn(e);
		}(e)), t;
	}
	_$m(t) {
		gn(this._$3) || (this._$4(), this._$3 = []);
		let n = this._$3, r, i = 0;
		for (let a of t) i === n.length ? n.push(r = new e(this._$n(H()), this._$n(H()), this)) : r = n[i], r._$2(a), i++;
		i < n.length && (this._$4(r && r._$1.nextSibling), n.length = i);
	}
	_$4(e = this._$0.nextSibling) {
		for (; e !== this._$1;) {
			let t = e.nextSibling;
			e.remove(), e = t;
		}
	}
}, Cn = class {
	get tagName() {
		return this.element.tagName;
	}
	constructor(e, t, n) {
		this.type = 1, this._$3 = G, this.element = e, this.name = t, n.length > 2 || n[0] !== "" || n[1] !== "" ? (this._$3 = Array(n.length - 1).fill(/* @__PURE__ */ new String()), this.strings = n) : this._$3 = G;
	}
	_$2(e, t = this, n) {
		let r = this.strings, i = !1;
		if (r === void 0) e = q(this, e, t, 0), i = !U(e) || e !== this._$3 && e !== W, i && (this._$3 = e);
		else {
			let a = e, o, s;
			for (e = r[0], o = 0; o < r.length - 1; o++) s = q(this, a[n + o], t, o), s === W && (s = this._$3[o]), i ||= !U(s) || s !== this._$3[o], s === G ? e = G : e !== G && (e += (s ?? "") + r[o + 1]), this._$3[o] = s;
		}
		i && this._$p(e);
	}
	_$p(e) {
		e === G ? this.element.removeAttribute(this.name) : this.element.setAttribute(this.name, e ?? "");
	}
}, wn = class extends Cn {
	constructor() {
		super(...arguments), this.type = 3;
	}
	_$p(e) {
		this.element[this.name] = e === G ? void 0 : e;
	}
}, Tn = class extends Cn {
	constructor() {
		super(...arguments), this.type = 4;
	}
	_$p(e) {
		this.element.toggleAttribute(this.name, !!e && e !== G);
	}
}, J = V.createTreeWalker(V, 129), En = "$lit$", Y = `lit$${Math.random().toFixed(9).slice(2)}$`, Dn = "?" + Y, On = `<${Dn}>`, kn = "[ 	\n\f\r]", X = /<(?:(!--|\/[^a-zA-Z])|(\/?[a-zA-Z][^>\s]*)|(\/?$))/g, An = /--!?>/g, jn = />/g, Z = RegExp(`>|${kn}(?:([^\\s"'>=/]+)(${kn}*=${kn}*(?:[^ \t\n\f\r"'\`<>=]|("|')|))|$)`, "g"), Mn = /'/g, Nn = /"/g, Pn = /^(?:script|style|textarea|title)$/i, Fn = class {
	constructor({ strings: e, _$mnHtmlType$: t }) {
		let n;
		this.parts = [];
		let r = 0, i = 0, a = e.length - 1, o = this.parts, [s, c] = ((e, t) => {
			let n = e.length - 1, r = [], i, a = t === 2 ? "<svg>" : "", o = X;
			for (let t = 0; t < n; t++) {
				let n = e[t], s, c, l = -1, u = 0;
				for (; u < n.length && (o.lastIndex = u, c = o.exec(n), c !== null);) u = o.lastIndex, o === X ? c[1] === "!--" ? n[u] === ">" ? u++ : n[u] === "-" && n[u + 1] === ">" ? u += 2 : o = An : c[1] === void 0 ? c[2] === void 0 ? c[3] !== void 0 && (o = Z) : (Pn.test(c[2]) && (i = RegExp(`</${c[2]}(?=[ \t\n\f\r/>])`, "gi")), o = Z) : o = jn : o === Z ? c[0] === ">" ? (o = i ?? X, l = -1) : c[1] === void 0 ? l = -2 : (l = o.lastIndex - c[2].length, s = c[1], o = c[3] === void 0 ? Z : c[3] === "\"" ? Nn : Mn) : o === Nn || o === Mn ? o = Z : o === An || o === jn ? o = X : (o = Z, i = void 0);
				let d = o === Z && e[t + 1].startsWith("/>") ? " " : "";
				a += o === X ? n + On : l >= 0 ? (r.push(s), n.slice(0, l) + En + n.slice(l) + Y + d) : n + Y + (l === -2 ? t : d);
			}
			return [yn(e, a + (e[n] || "<?>") + (t === 2 ? "</svg>" : "")), r];
		})(e, t);
		this.el = ((e) => {
			let t = V.createElement("template");
			return t.innerHTML = e, t;
		})(s), J.currentNode = this.el.content;
		try {
			if (t === 2) {
				let e = this.el.content.firstChild;
				e.replaceWith(...e.childNodes);
			}
			for (; (n = J.nextNode()) !== null && o.length < a;) {
				if (n.nodeType === 1) {
					if (n.hasAttributes()) {
						for (let e of n.getAttributeNames()) if (e.endsWith(En)) {
							let t = c[i++], a = n.getAttribute(e).split(Y), s = /([.?@])?(.*)/.exec(t);
							if (bn(s[1], s[2], n)) throw Error(`MN_HTML_EVENT_BINDING: ${t} is not supported; use Marionette events or triggers.`);
							o.push({
								type: 1,
								index: r,
								name: s[2],
								strings: a,
								ctor: s[1] === "." ? wn : s[1] === "?" ? Tn : Cn
							}), n.removeAttribute(e);
						} else if (e.startsWith(Y)) throw Error("MN_HTML_ELEMENT_BINDING: bind a child, attribute, property or boolean; use Marionette ui or a child View for element access.");
					}
					if (Pn.test(n.tagName)) {
						let e = n.textContent.split(Y), t = e.length - 1;
						if (t > 0) {
							n.textContent = B ? B.emptyScript : "";
							for (let i = 0; i < t; i++) n.append(e[i], H()), J.nextNode(), o.push({
								type: 2,
								index: ++r
							});
							n.append(e[t], H());
						}
					}
				} else if (n.nodeType === 8) {
					if (n.data === Dn) o.push({
						type: 2,
						index: r
					});
					else {
						let e = -1;
						for (; (e = n.data.indexOf(Y, e + 1)) !== -1;) o.push({
							type: 7,
							index: r
						}), e += Y.length - 1;
					}
				}
				r++;
			}
		} finally {
			J.currentNode = V;
		}
	}
}, In = /* @__PURE__ */ new WeakMap();
function Ln(e, t) {
	let n = In.get(e);
	if (!n) {
		let t = e.ownerDocument.createComment(""), r = e.ownerDocument.createComment("");
		e.replaceChildren(t, r), n = new Sn(t, r, void 0), In.set(e, n);
	}
	n._$2(t);
}
var Rn = {
	setContents: Ln,
	detachContents: function(e) {
		In.delete(e), e.replaceChildren();
	}
}, zn = Vn, Bn = {
	type: "object",
	properties: {
		theme: { enum: ["light", "dark"] },
		compact: { type: "boolean" }
	},
	required: ["theme", "compact"],
	additionalProperties: !1
};
function Vn(e, { instancePath: t = "", parentData: n, parentDataProperty: r, rootData: i = e } = {}) {
	let a = null, o = 0;
	if (e && typeof e == "object" && !Array.isArray(e)) {
		if (e.theme === void 0) {
			let e = {
				instancePath: t,
				schemaPath: "#/required",
				keyword: "required",
				params: { missingProperty: "theme" },
				message: "must have required property 'theme'"
			};
			a === null ? a = [e] : a.push(e), o++;
		}
		if (e.compact === void 0) {
			let e = {
				instancePath: t,
				schemaPath: "#/required",
				keyword: "required",
				params: { missingProperty: "compact" },
				message: "must have required property 'compact'"
			};
			a === null ? a = [e] : a.push(e), o++;
		}
		for (let n in e) if (n !== "theme" && n !== "compact") {
			let e = {
				instancePath: t,
				schemaPath: "#/additionalProperties",
				keyword: "additionalProperties",
				params: { additionalProperty: n },
				message: "must NOT have additional properties"
			};
			a === null ? a = [e] : a.push(e), o++;
		}
		if (e.theme !== void 0) {
			let n = e.theme;
			if (n !== "light" && n !== "dark") {
				let e = {
					instancePath: t + "/theme",
					schemaPath: "#/properties/theme/enum",
					keyword: "enum",
					params: { allowedValues: Bn.properties.theme.enum },
					message: "must be equal to one of the allowed values"
				};
				a === null ? a = [e] : a.push(e), o++;
			}
		}
		if (e.compact !== void 0 && typeof e.compact != "boolean") {
			let e = {
				instancePath: t + "/compact",
				schemaPath: "#/properties/compact/type",
				keyword: "type",
				params: { type: "boolean" },
				message: "must be boolean"
			};
			a === null ? a = [e] : a.push(e), o++;
		}
	} else {
		let e = {
			instancePath: t,
			schemaPath: "#/type",
			keyword: "type",
			params: { type: "object" },
			message: "must be object"
		};
		a === null ? a = [e] : a.push(e), o++;
	}
	return Vn.errors = a, o === 0;
}
//#endregion
//#region projects/ajv/index.js
mn(Rn);
var Hn = fn.extend({
	ui: {
		form: "form",
		input: "textarea",
		output: "output",
		checkButton: "button"
	},
	template: () => _n`<form>
    <label>Preferences <textarea>{"theme":"dark","compact":false}</textarea></label>
    <button type="button">Check</button><output aria-live="polite"></output>
  </form>`,
	events: {
		"click @ui.checkButton": "check",
		"submit @ui.form": "check"
	},
	check(e) {
		e.preventDefault();
		let t = this.getUI("output")[0], n;
		try {
			n = JSON.parse(this.getUI("input")[0].value);
		} catch {
			t.textContent = "Enter valid JSON";
			return;
		}
		t.textContent = zn(n) ? "Valid preferences" : (zn.errors || []).map((e) => e.message).join("; ");
	}
}), Un = new dn({ el: "#stage" }), Q, $;
function Wn() {
	Q || (Q = new Hn(), Un.show(Q));
}
function Gn() {
	Q &&= ($ = Q, Un.empty(), void 0);
}
document.querySelector("#mount").addEventListener("click", Wn), document.querySelector("#unmount").addEventListener("click", Gn), window.demoProof = {
	get active() {
		return Q;
	},
	get prior() {
		return $;
	},
	retired() {
		return !!$ && !$.el.isConnected && $.isDestroyed();
	}
}, Wn();
//#endregion
