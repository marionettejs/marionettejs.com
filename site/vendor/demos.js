// site/vendor/marionette.js
var getObjectTag = Function.call.bind(Object.prototype.toString);
function isString(value) {
  return getObjectTag(value) === "[object String]";
}
function setProperty(target, key, value) {
  if (key === "__proto__") {
    Object.defineProperty(target, key, {
      configurable: true,
      enumerable: true,
      value,
      writable: true
    });
  } else {
    target[key] = value;
  }
}
function extendRuntime(protoProps, staticProps) {
  const parent = this;
  let child;
  if (protoProps && Object.hasOwn(protoProps, "constructor")) {
    child = protoProps.constructor;
  } else {
    child = function() {
      return parent.apply(this, arguments);
    };
  }
  for (const key in parent) {
    setProperty(child, key, parent[key]);
  }
  Object.defineProperties(child, Object.getOwnPropertyDescriptors({
    ...staticProps
  }));
  child.prototype = Object.create(parent.prototype, Object.getOwnPropertyDescriptors({
    ...protoProps,
    constructor: child
  }));
  child.__super__ = parent.prototype;
  return child;
}
var extend = extendRuntime;
var errorProps = ["code", "description", "fileName", "lineNumber", "name", "message", "number", "url"];
var MarionetteError = extend.call(Error, {
  urlRoot: "https://marionettejs.com/docs/",
  url: "",
  constructor: function(options) {
    const nativeError = Reflect.construct(Error, [options.message], new.target ?? this.constructor);
    const error = nativeError;
    const nativeProperties = {};
    const optionProperties = {};
    for (const property of errorProps) {
      const value = error[property];
      if (property in error) {
        nativeProperties[property] = value;
      }
    }
    const optionSource = Object(options);
    for (const property of errorProps) {
      const value = optionSource[property];
      if (property in optionSource) {
        optionProperties[property] = value;
      }
    }
    Object.assign(error, nativeProperties, optionProperties);
    error.captureStackTrace(nativeError);
    error.url = typeof error.code === "string" ? `https://marionettejs.com/errors/${encodeURIComponent(error.code)}/` : error.urlRoot + error.url;
    if (!new.target) {
      Object.defineProperties(this, {
        ...Object.getOwnPropertyDescriptors(error),
        stack: {
          value: error.stack,
          writable: true,
          configurable: true
        }
      });
    }
    return error;
  },
  captureStackTrace(fallbackError) {
    if (typeof Error.captureStackTrace !== "function") {
      this.stack = fallbackError.stack;
      return;
    }
    Error.captureStackTrace(this, MarionetteError);
  },
  toString() {
    return `${this.name}: ${this.message} See: ${this.url}`;
  }
});
function getValue(object, property, fallback) {
  const value = object == null ? void 0 : object[property];
  const resolvedValue = value === void 0 ? fallback : value;
  return typeof resolvedValue === "function" ? resolvedValue.call(object) : resolvedValue;
}
function getOption(optionName) {
  if (optionName == null) {
    return;
  }
  const context = this;
  if (context.options && context.options[optionName] !== void 0) {
    return context.options[optionName];
  } else {
    return context[optionName];
  }
}
var propertyIsEnumerable$1 = Object.prototype.propertyIsEnumerable;
function mergeOptions(options, keys) {
  if (options == null) {
    return;
  }
  const optionKeys = keys;
  const length = optionKeys.length;
  for (let index = 0; index < length; index++) {
    const key = optionKeys[index];
    if (typeof key !== "string" || !propertyIsEnumerable$1.call(options, key)) {
      continue;
    }
    const option = options[key];
    if (option !== void 0) {
      setProperty(this, key, option);
    }
  }
}
var resolveMethod = function(context, method, name) {
  if (typeof method === "function") {
    return method;
  }
  const methodName = method;
  const resolvedMethod = isString(methodName) ? context[methodName] : void 0;
  if (typeof resolvedMethod !== "function") {
    const methodLabel = typeof methodName === "string" ? methodName : "<invalid>";
    throw new MarionetteError({
      code: "MN0019",
      message: `The handler "${methodLabel}" for "${name}" must resolve to a function.`
    });
  }
  return resolvedMethod;
};
function normalizeMethods(hash) {
  if (!hash) {
    return;
  }
  const normalizedHash = {};
  for (const name of Object.keys(hash)) {
    setProperty(normalizedHash, name, resolveMethod(this, hash[name], name));
  }
  return normalizedHash;
}
var splitter = /(^|:)(\w)/gi;
var methodCache = /* @__PURE__ */ Object.create(null);
function getEventName(match, prefix, eventName) {
  return eventName.toUpperCase();
}
var getOnMethodName = function(event) {
  if (!methodCache[event]) {
    methodCache[event] = "on" + event.replace(splitter, getEventName);
  }
  return methodCache[event];
};
function triggerMethod(event, ...args) {
  const methodName = getOnMethodName(event);
  const method = this[methodName];
  let result;
  if (typeof method === "function") {
    result = method.apply(this, args);
  }
  this.trigger.apply(this, arguments);
  return result;
}
var propertyIsEnumerable = Object.prototype.propertyIsEnumerable;
function normalizeBindings(context, bindings) {
  if (propertyIsEnumerable.call(bindings, "__proto__")) {
    throw new MarionetteError({
      code: "MN0026",
      message: 'Entity event maps cannot include an own "__proto__" event name.'
    });
  }
  return normalizeMethods.call(context, bindings);
}
function bindEvents(entity, bindings) {
  if (!entity || !bindings) {
    return this;
  }
  this.listenTo(entity, normalizeBindings(this, bindings));
  return this;
}
function unbindEvents(entity, bindings) {
  if (!entity) {
    return this;
  }
  if (!bindings) {
    this.stopListening(entity);
    return this;
  }
  this.stopListening(entity, normalizeBindings(this, bindings));
  return this;
}
function bindRequests(channel, bindings) {
  if (!channel || !bindings) {
    return this;
  }
  channel.reply(normalizeMethods.call(this, bindings), this);
  return this;
}
function unbindRequests(channel, bindings) {
  if (!channel) {
    return this;
  }
  if (!bindings) {
    channel.stopReplying(null, null, this);
    return this;
  }
  channel.stopReplying(normalizeMethods.call(this, bindings), this);
  return this;
}
function buildEventArgs(name, callback, context, listener) {
  if (name && typeof name === "object") {
    const eventContext = context === void 0 ? callback : context;
    const eventArgs = [];
    const names = Object.keys(name);
    for (let i = 0; i < names.length; i++) {
      const key = names[i];
      eventArgs.push({
        name: key,
        callback: name[key],
        context: eventContext,
        listener
      });
    }
    return eventArgs;
  }
  return [{
    name,
    callback,
    context,
    listener
  }];
}
function callHandler(callback, context, args = []) {
  switch (args.length) {
    case 0:
      return callback.call(context);
    case 1:
      return callback.call(context, args[0]);
    case 2:
      return callback.call(context, args[0], args[1]);
    case 3:
      return callback.call(context, args[0], args[1], args[2]);
    default:
      return callback.apply(context, args);
  }
}
function onceWrap(callback, offCallback) {
  let called = false;
  let result;
  function onceCallback() {
    if (called) {
      return result;
    }
    called = true;
    offCallback(onceCallback);
    result = callback.apply(this, arguments);
    return result;
  }
  onceCallback._callback = callback;
  return onceCallback;
}
var idCounter = 0;
function uniqueId(prefix) {
  const id = `${++idCounter}`;
  return prefix ? prefix + id : id;
}
var objectKeys = Object.keys;
var listening;
function getKeys(object) {
  return object == null ? [] : objectKeys(object);
}
var onApi = function({
  events,
  name,
  callback,
  context,
  ctx,
  listener
}) {
  let handlers = Object.hasOwn(events, name) ? events[name] : void 0;
  if (!handlers) {
    handlers = [];
    setProperty(events, name, handlers);
  }
  handlers.push({
    callback,
    context,
    ctx: context || ctx,
    listener
  });
  return events;
};
var onReducer = function(events, {
  name,
  callback,
  context
}) {
  if (!callback) {
    return events;
  }
  const listener = listening;
  events = onApi({
    events,
    name,
    callback,
    context,
    ctx: this,
    listener
  });
  if (listener) {
    const listeners = this._rdListeners || (this._rdListeners = {});
    listeners[listener.listenerId] = listener;
    listener.count++;
    listener.interop = false;
  }
  return events;
};
var cleanupListener = function({
  obj,
  listeneeId,
  listenerId,
  listeningTo
}) {
  delete listeningTo[listeneeId];
  if (obj._rdListeners) {
    delete obj._rdListeners[listenerId];
  }
};
var offReducer = function(events, {
  name,
  callback,
  context
}, relationship) {
  const names = name == null ? getKeys(events) : [name];
  for (let nameIndex = 0, namesLength = names.length; nameIndex < namesLength; nameIndex++) {
    const key = names[nameIndex];
    const handlers = Object.hasOwn(events, key) ? events[key] : void 0;
    if (!handlers) {
      continue;
    }
    const remaining = [];
    for (let index = 0, length = handlers.length; index < length; index++) {
      const handler = handlers[index];
      if (callback && callback !== handler.callback && callback !== handler.callback._callback || context && context !== handler.context || relationship && relationship !== handler.listener) {
        remaining.push(handler);
        continue;
      }
      if (handler.listener) {
        const listener = handler.listener;
        listener.count--;
        if (!listener.count) {
          cleanupListener(listener);
        }
      }
    }
    events[key] = remaining;
    if (!events[key].length) {
      delete events[key];
    }
  }
  return events;
};
var getListener = function(obj, listenerObj) {
  const listeneeId = obj._rdListenId || (obj._rdListenId = uniqueId("l"));
  const listeningTo = listenerObj._rdListeningTo || (listenerObj._rdListeningTo = {});
  const listener = listeningTo[listeneeId];
  if (!listener) {
    const listenerId = listenerObj._rdListenId || (listenerObj._rdListenId = uniqueId("l"));
    listeningTo[listeneeId] = {
      obj,
      listeneeId,
      listenerId,
      listeningTo,
      count: 0,
      interop: true,
      _rdEvents: {}
    };
    return listeningTo[listeneeId];
  }
  return listener;
};
var listenToApi = function(name, callback, context, listener) {
  const previousListening = listening;
  listening = listener;
  try {
    listener.obj.on(name, callback, context);
  } finally {
    listening = previousListening;
  }
  if (listener.interop) {
    listener._rdEvents = onApi({
      events: listener._rdEvents,
      name,
      callback,
      context,
      ctx: context
    });
  }
};
function buildOnceMap(eventArgs, offCallback) {
  const events = {};
  for (let index = 0, length = eventArgs.length; index < length; index++) {
    const {
      name,
      callback
    } = eventArgs[index];
    if (!callback) {
      continue;
    }
    const onceCallback = onceWrap(callback, (callbackToRemove) => {
      offCallback(name, callbackToRemove);
    });
    setProperty(events, name, onceCallback);
  }
  return events;
}
var triggerApi = function({
  events,
  name,
  args
}) {
  const objEvents = Object.hasOwn(events, name) ? events[name] : void 0;
  const registeredAllEvents = Object.hasOwn(events, "all") ? events.all : void 0;
  const allEvents = objEvents && registeredAllEvents ? registeredAllEvents.slice() : registeredAllEvents;
  if (objEvents) {
    triggerEvents(objEvents, args);
  }
  if (allEvents) {
    triggerEvents(allEvents, [name].concat(args));
  }
};
var triggerEvents = function(events, args) {
  for (let index = 0, length = events.length; index < length; index++) {
    const {
      callback,
      ctx
    } = events[index];
    callHandler(callback, ctx, args);
  }
};
function reduceEventArgs(context, eventArgs, events, reducer) {
  for (let index = 0, length = eventArgs.length; index < length; index++) {
    events = reducer.call(context, events, eventArgs[index]);
  }
  return events;
}
var Events = {
  on(name, callback, context) {
    const eventArgs = buildEventArgs(name, callback, context);
    this._rdEvents = reduceEventArgs(this, eventArgs, this._rdEvents || {}, onReducer);
    return this;
  },
  off(name, callback, context) {
    if (!this._rdEvents) {
      return this;
    }
    if (name == null && !context && !callback) {
      this._rdEvents = void 0;
      const listeners = this._rdListeners;
      const listenerIds = getKeys(listeners);
      for (let index = 0, length = listenerIds.length; index < length; index++) {
        const listenerId = listenerIds[index];
        cleanupListener(listeners[listenerId]);
      }
      return this;
    }
    const eventArgs = buildEventArgs(name, callback, context);
    this._rdEvents = reduceEventArgs(void 0, eventArgs, this._rdEvents, offReducer);
    return this;
  },
  once(name, callback, context) {
    const eventArgs = buildEventArgs(name, callback, context);
    const events = buildOnceMap(eventArgs, this.off.bind(this));
    if (typeof name === "string" && context == null) {
      callback = void 0;
    }
    return this.on(events, callback, context);
  },
  listenTo(obj, name, callback) {
    if (!obj) {
      return this;
    }
    const eventArgs = buildEventArgs(name, callback, this);
    let listener;
    for (let index = 0, length = eventArgs.length; index < length; index++) {
      const args = eventArgs[index];
      if (!args.callback) {
        continue;
      }
      listener ??= getListener(obj, this);
      listenToApi(args.name, args.callback, this, listener);
    }
    return this;
  },
  listenToOnce(obj, name, callback) {
    const eventArgs = buildEventArgs(name, callback, this);
    const events = buildOnceMap(eventArgs, this.stopListening.bind(this, obj));
    return this.listenTo(obj, events);
  },
  stopListening(obj, name, callback) {
    const listeningTo = this._rdListeningTo;
    if (!listeningTo) {
      return this;
    }
    const eventArgs = buildEventArgs(name, callback, this);
    const listenerIds = obj ? [obj._rdListenId] : getKeys(listeningTo);
    for (let i = 0, listenerIdsLength = listenerIds.length; i < listenerIdsLength; i++) {
      const listener = listeningTo[listenerIds[i]];
      if (!listener) {
        break;
      }
      const source = listener.obj;
      const ownsRelationship = source.off === Events.off && source._rdListeners?.[listener.listenerId] === listener;
      for (let index = 0, length = eventArgs.length; index < length; index++) {
        const args = eventArgs[index];
        if (ownsRelationship) {
          offReducer(source._rdEvents, args, listener);
        } else {
          source.off(args.name, args.callback, this);
          if (listener.interop) {
            listener._rdEvents = offReducer(listener._rdEvents, args);
            if (!getKeys(listener._rdEvents).length) {
              cleanupListener(listener);
            }
          }
        }
      }
    }
    return this;
  },
  trigger(name, ...args) {
    const events = this._rdEvents;
    if (!events) {
      return this;
    }
    triggerApi({
      events,
      name,
      args
    });
    return this;
  },
  triggerMethod
};
function createDebug() {
  let shouldDebug = false;
  const hooks = {
    debugLog: warn,
    log: logActivity
  };
  function setDebug(setShouldDebug = true) {
    shouldDebug = setShouldDebug;
  }
  function debugLog2(warning, eventName, channelName) {
    if (shouldDebug) {
      hooks.debugLog(warning, eventName, channelName);
    }
  }
  function log2(channelName, eventName, ...args) {
    hooks.log(channelName, eventName, ...args);
  }
  return {
    hooks,
    setDebug,
    debugLog: debugLog2,
    log: log2
  };
}
function warn(warning, eventName, channelName) {
  console.warn(warning + (channelName ? ` on the ${channelName} channel` : "") + `: "${eventName}"`);
}
function logActivity(channelName, eventName, ...args) {
  console.log(`[${channelName}] "${eventName}"`, args);
}
var defaultDebug = createDebug();
var {
  debugLog,
  log
} = defaultDebug;
var objectKeys2 = Object.keys;
function makeCallback(callback) {
  if (typeof callback === "function") {
    return callback;
  }
  const result = function() {
    return callback;
  };
  result._callback = callback;
  return result;
}
function getDebugLog(channel) {
  return channel._debugLog || debugLog;
}
function getKeys2(object) {
  const type = typeof object;
  return object != null && (type === "object" || type === "function") ? objectKeys2(object) : [];
}
var registerReply = function(requests, name, callback, context) {
  if (Object.hasOwn(requests, name)) {
    getDebugLog(this)("A request was overwritten", name, this.channelName);
  }
  setProperty(requests, name, {
    callback: makeCallback(callback),
    context: context || this
  });
  return requests;
};
var stopReducer = function(requests, {
  name,
  callback,
  context
}) {
  const names = name == null ? getKeys2(requests) : [name];
  for (let index = 0, length = names.length; index < length; index++) {
    const key = names[index];
    const handler = Object.hasOwn(requests, key) ? requests[key] : void 0;
    if (!handler || callback && callback !== handler.callback && callback !== handler.callback._callback || context && context !== handler.context) {
      continue;
    }
    delete requests[key];
  }
  return requests;
};
function dispatchOverload(receiver, method, name, callback, context) {
  if (name && typeof name === "object") {
    const names = getKeys2(name);
    const mapContext = context || callback;
    for (let index = 0, length = names.length; index < length; index++) {
      const key = names[index];
      receiver[method](key, name[key], mapContext);
    }
    return true;
  }
  return false;
}
var Requests = {
  reply(name, callback, context) {
    if (dispatchOverload(this, "reply", name, callback, context)) {
      return this;
    }
    this._rdRequests = registerReply.call(this, this._rdRequests || {}, name, callback, context);
    return this;
  },
  replyOnce(name, callback, context) {
    if (dispatchOverload(this, "replyOnce", name, callback, context)) {
      return this;
    }
    const onceCallback = onceWrap(makeCallback(callback), (callbackToRemove) => {
      this.stopReplying(name, callbackToRemove);
    });
    onceCallback._callback = callback;
    return this.reply(name, onceCallback, context);
  },
  stopReplying(name, callback, context) {
    if (dispatchOverload(this, "stopReplying", name, callback, context)) {
      return this;
    }
    if (!this._rdRequests) {
      return this;
    }
    if (name == null && !callback && !context) {
      this._rdRequests = void 0;
      return this;
    }
    this._rdRequests = stopReducer.call(this, this._rdRequests, {
      name,
      callback,
      context
    });
    return this;
  },
  request(name, ...args) {
    if (name && typeof name === "object") {
      const replies = {};
      const names = getKeys2(name);
      for (let index = 0, length = names.length; index < length; index++) {
        const key = names[index];
        const result = this.request(key, name[key], ...args);
        setProperty(replies, key, result);
      }
      return replies;
    }
    const channelName = this.channelName;
    const requests = this._rdRequests;
    if (channelName && this._tunedIn) {
      (this._log || log)(channelName, name, ...args);
    }
    if (requests) {
      const hasRequest = Object.hasOwn(requests, name);
      const handler = hasRequest ? requests[name] : Object.hasOwn(requests, "default") ? requests.default : void 0;
      if (handler) {
        if (hasRequest) {
          return callHandler(handler.callback, handler.context, args);
        }
        return callHandler(handler.callback, handler.context, arguments);
      }
    }
    getDebugLog(this)("An unhandled request was fired", name, channelName);
  }
};
function buildRadio(debug) {
  const _logs = /* @__PURE__ */ Object.create(null);
  function getChannelLog(channelName) {
    return _logs[channelName] || (_logs[channelName] = debug.log.bind(Radio2, channelName));
  }
  const Radio2 = debug.hooks;
  Object.assign(Radio2, {
    setDebug: debug.setDebug,
    tuneIn(channelName) {
      const channel = Radio2.channel(channelName);
      channel._tunedIn = true;
      channel.on("all", getChannelLog(channelName));
      return Radio2;
    },
    tuneOut(channelName) {
      const channel = Radio2.channel(channelName);
      channel._tunedIn = false;
      channel.off("all", getChannelLog(channelName));
      delete _logs[channelName];
      return Radio2;
    }
  });
  const _channels = /* @__PURE__ */ Object.create(null);
  Radio2.channel = function(channelName) {
    if (!channelName) {
      throw new MarionetteError({
        code: "MN0017",
        message: "You must provide a name for the channel."
      });
    }
    if (_channels[channelName]) {
      return _channels[channelName];
    }
    return _channels[channelName] = new Radio2.Channel(channelName);
  };
  function RadioChannel(channelName) {
    this.channelName = channelName;
  }
  Object.assign(RadioChannel.prototype, Events, Requests, {
    reset() {
      this.off();
      this.stopListening();
      this.stopReplying();
      return this;
    }
  });
  Object.defineProperties(RadioChannel.prototype, {
    _debugLog: {
      configurable: true,
      value: debug.debugLog,
      writable: true
    },
    _log: {
      configurable: true,
      value: debug.log,
      writable: true
    }
  });
  Radio2.Channel = RadioChannel;
  for (const system of [Events, Requests]) {
    for (const methodName of Object.keys(system)) {
      setProperty(Radio2, methodName, function(channelName, ...args) {
        const channel = Radio2.channel(channelName);
        return callHandler(channel[methodName], channel, args);
      });
    }
  }
  Radio2.reset = function(channelName) {
    if (!arguments.length) {
      const channelNames = Object.keys(_channels);
      for (let index = 0, length = channelNames.length; index < length; index++) {
        _channels[channelNames[index]].reset();
      }
      return;
    }
    if (!channelName) {
      Radio2.channel(channelName);
    }
    const channel = _channels[channelName];
    if (!channel) {
      throw new MarionetteError({
        code: "MN0021",
        message: "Radio channel does not exist."
      });
    }
    channel.reset();
  };
  return Radio2;
}
function createRadio() {
  return buildRadio(createDebug());
}
var Radio = buildRadio(defaultDebug);
var Channel = Radio.Channel;
var extend2 = extend;
function eachChild(children, iteratee) {
  const length = children.length;
  for (let index = 0; index < length; index++) {
    iteratee(children[index]);
  }
}
function triggerMethodChildren(view, event, shouldTrigger) {
  eachChild(view._getImmediateChildren(), (child) => {
    if (!shouldTrigger(child)) {
      return;
    }
    child.triggerMethod(event, child);
  });
}
function shouldTriggerAttach(view) {
  return !view._isAttached;
}
function shouldAttach(view) {
  if (!shouldTriggerAttach(view)) {
    return false;
  }
  view._isAttached = true;
  return true;
}
function shouldTriggerDetach(view) {
  return view._isAttached;
}
function shouldDetach(view) {
  view._isAttached = false;
  return true;
}
function triggerDOMRefresh(view) {
  if (view._isAttached && view._isRendered) {
    view.triggerMethod("dom:refresh", view);
  }
}
function triggerDOMRemove(view) {
  if (view._isAttached && view._isRendered) {
    view.triggerMethod("dom:remove", view);
  }
}
function handleBeforeAttach() {
  triggerMethodChildren(this, "before:attach", shouldTriggerAttach);
}
function handleAttach() {
  this.Dom?.notifyAttach?.(this.el);
  triggerMethodChildren(this, "attach", shouldAttach);
  triggerDOMRefresh(this);
}
function handleBeforeDetach() {
  triggerMethodChildren(this, "before:detach", shouldTriggerDetach);
  triggerDOMRemove(this);
}
function handleDetach() {
  this.Dom?.notifyDetach?.(this.el);
  triggerMethodChildren(this, "detach", shouldDetach);
}
function handleBeforeRender() {
  triggerDOMRemove(this);
}
function handleRender() {
  triggerDOMRefresh(this);
}
function monitorViewEvents(view) {
  if (view._areViewEventsMonitored || view.monitorViewEvents === false) {
    return;
  }
  view._areViewEventsMonitored = true;
  view.on({
    "before:attach": handleBeforeAttach,
    "attach": handleAttach,
    "before:detach": handleBeforeDetach,
    "detach": handleDetach,
    "before:render": handleBeforeRender,
    "render": handleRender
  });
}
var TemplateRenderMixin = {
  _renderTemplate(template) {
    const data = this.mixinTemplateContext(this.serializeData()) || {};
    const html2 = this._renderHtml(template, data);
    this.attachElContent(html2);
  },
  getTemplate() {
    return this.template;
  },
  mixinTemplateContext(serializedData) {
    const templateContext = getValue(this, "templateContext");
    if (!templateContext) {
      return serializedData;
    }
    if (!serializedData) {
      return templateContext;
    }
    return {
      ...serializedData,
      ...templateContext
    };
  },
  serializeData() {
    if (this.model != null) {
      return this.serializeModel();
    }
    if (this.collection != null) {
      return {
        models: this.serializeCollection()
      };
    }
  },
  serializeModel() {
    return this.Data.serialize(this.model);
  },
  serializeCollection() {
    return this.Data.models(this.collection).map((model) => this.Data.serialize(model));
  },
  _renderHtml(template, data) {
    return template(data);
  },
  attachElContent(html2) {
    this.Dom.setContents(this.el, html2);
  }
};
var CommonMixin = {
  initialize() {
  },
  normalizeMethods,
  _setOptions(options, classOptions) {
    this.options = {
      ...getValue(this, "options"),
      ...options
    };
    this.mergeOptions(options, classOptions);
  },
  mergeOptions,
  getOption,
  bindEvents,
  unbindEvents,
  bindRequests,
  unbindRequests
};
Object.assign(CommonMixin, Events);
var DestroyMixin = {
  _isDestroyed: false,
  isDestroyed() {
    return this._isDestroyed;
  },
  destroy(options) {
    if (this._isDestroyed || this._isDestroying) {
      return this;
    }
    this._isDestroying = true;
    this.triggerMethod("before:destroy", this, options);
    this._isDestroyed = true;
    this._destroyRadio?.();
    this._destroyState?.();
    this.triggerMethod("destroy", this, options);
    this.stopListening();
    this.off();
    return this;
  }
};
var RadioMixin = {
  Radio,
  _initRadio() {
    const channelName = getValue(this, "channelName");
    if (!channelName) {
      return;
    }
    const channel = this._channel = this.Radio.channel(channelName);
    const radioEvents = getValue(this, "radioEvents");
    this.bindEvents(channel, radioEvents);
    const radioRequests = getValue(this, "radioRequests");
    this.bindRequests(channel, radioRequests);
  },
  _destroyRadio() {
    const channel = this._channel;
    if (!channel) {
      return this;
    }
    channel.stopReplying(null, null, this);
    this.stopListening(channel);
    return this;
  },
  getChannel() {
    return this._channel;
  }
};
function setStateApi$1(mixin) {
  this.prototype.State = {
    ...this.prototype.State,
    ...mixin
  };
  return this;
}
var StateApi = {
  subscribe() {
    throw new MarionetteError({
      code: "MN0037",
      name: "StateApiError",
      message: "The default StateApi cannot observe stateEvents. Configure a StateApi that supports this state source or remove stateEvents."
    });
  }
};
function subscribeBindings(context, Api, source, bindings, shouldDeliver) {
  const handlers = normalizeBindings(context, bindings);
  const cleanups = Object.keys(handlers).map((name) => {
    const callback = handlers[name];
    const handler = shouldDeliver ? (...args) => {
      if (shouldDeliver(context)) {
        return callback.apply(context, args);
      }
    } : callback;
    return Api.subscribe(source, name, handler, context);
  });
  return function() {
    cleanups.forEach((cleanup) => cleanup());
  };
}
var StateMixin = {
  State: StateApi,
  _initState(options = {}) {
    const stateOption = options != null && Object.hasOwn(options, "state") ? options.state : void 0;
    const hasStateOption = stateOption !== void 0;
    const state = hasStateOption ? stateOption : this.state;
    if (hasStateOption || state !== void 0) {
      this._state = state;
      return;
    }
    if (this.createState !== StateMixin.createState) {
      this._stateOptions = options;
    }
  },
  _initStateEvents(shouldDeliver) {
    if (this._isDestroyed) {
      return this;
    }
    const stateEvents = getValue(this, "stateEvents");
    if (stateEvents && !this._isDestroyed) {
      this._stateEventCleanup = subscribeBindings(this, this.State, this.getState(), stateEvents, shouldDeliver);
    }
    return this;
  },
  getState() {
    if (Object.hasOwn(this, "_state")) {
      return this._state;
    }
    const options = this._stateOptions;
    const state = this.createState(options);
    if (options !== void 0) {
      this._stateOptions = void 0;
    }
    this._state = state;
    this._ownsState = true;
    if (this._isDestroyed) {
      this._destroyState();
    }
    return state;
  },
  _destroyState() {
    if (!Object.hasOwn(this, "_state") || this._stateReleased) {
      return this;
    }
    const state = this._state;
    const cleanup = this._stateEventCleanup;
    const ownsState = this._ownsState;
    const disposeOwned = this.State.disposeOwned;
    this._stateReleased = true;
    if (cleanup) {
      this._stateEventCleanup = void 0;
    }
    if (ownsState) {
      this._ownsState = void 0;
    }
    cleanup?.();
    if (ownsState && disposeOwned) {
      disposeOwned.call(this.State, state);
    }
    return this;
  },
  createState() {
    return {};
  }
};
var ClassOptions$3 = ["channelName", "radioEvents", "radioRequests", "stateEvents"];
var MarionetteObject = function(options) {
  this._setOptions(options, ClassOptions$3);
  this.cid = uniqueId(this.cidPrefix);
  this._initRadio();
  this._initState(options);
  this.initialize.apply(this, arguments);
  this._initStateEvents();
};
Object.assign(MarionetteObject, {
  extend: extend2,
  setStateApi: setStateApi$1
});
Object.assign(MarionetteObject.prototype, CommonMixin, DestroyMixin, RadioMixin, StateMixin, {
  cidPrefix: "mno"
});
var defaultRuntimeId = {};
var runtimeId = /* @__PURE__ */ Symbol("MarionetteRuntime");
function isElAttached(el, Dom, documentEl = Dom.getDocumentEl(el)) {
  if (!documentEl) {
    return false;
  }
  let current = el;
  while (current) {
    if (Dom.hasEl(documentEl, current)) {
      return true;
    }
    const root = current.getRootNode();
    if (root.nodeType !== 11) {
      return false;
    }
    const host = root.host;
    if (host === documentEl) {
      return Dom.hasEl(root, current);
    }
    current = host;
  }
  return false;
}
function isView(view) {
  return typeof view?.render === "function" && typeof view.destroy === "function";
}
function isViewClass(ViewClass) {
  return isView(ViewClass.prototype);
}
function renderView(view) {
  if (view._isRendered) {
    return;
  }
  view.render();
  view._isRendered = true;
}
function destroyView(view, disableDetachEvents) {
  view._disableDetachEvents = disableDetachEvents;
  view.destroy();
}
function setDomApi$1(mixin) {
  this.prototype.Dom = {
    ...this.prototype.Dom,
    ...mixin
  };
  return this;
}
var DomApi = {
  notifyAttach(_el) {
  },
  notifyDetach(_el) {
  },
  createElement(tagName) {
    return document.createElement(tagName);
  },
  createBuffer() {
    return document.createDocumentFragment();
  },
  getDocumentEl(el) {
    return el.ownerDocument.documentElement;
  },
  findEl(el, selector) {
    return el.querySelectorAll(selector);
  },
  hasEl(el, childEl) {
    return el.contains(childEl && childEl.parentNode);
  },
  detachEl(el) {
    if (el.parentNode) {
      el.parentNode.removeChild(el);
    }
  },
  replaceEl(newEl, oldEl) {
    if (newEl === oldEl) {
      return;
    }
    const parent = oldEl.parentNode;
    if (!parent) {
      return;
    }
    parent.replaceChild(newEl, oldEl);
  },
  setContents(el, html2) {
    el.innerHTML = html2 ?? "";
  },
  setUnsafeHtml(el, markup) {
    el.innerHTML = markup;
  },
  setAttributes(el, attrs) {
    const attrsType = typeof attrs;
    if (attrs == null || attrsType !== "object" && attrsType !== "function") {
      return;
    }
    const attrNames = Object.keys(attrs);
    for (let index = 0, length = attrNames.length; index < length; index++) {
      const attr = attrNames[index];
      const value = attrs[attr];
      if (value === null) {
        el.removeAttribute(attr);
      } else if (value !== void 0) {
        el.setAttribute(attr, value);
      }
    }
  },
  appendContents(el, contents) {
    el.appendChild(contents);
  },
  moveEl(el, parent, before = null) {
    if (el.parentNode === parent && typeof parent.moveBefore === "function") {
      parent.moveBefore(el, before);
      return;
    }
    parent.insertBefore(el, before);
  },
  hasContents(el) {
    return !!el && el.hasChildNodes();
  },
  detachContents(el) {
    el.textContent = "";
  }
};
var classErrorName$4 = "RegionError";
var RegionClassOptions = ["allowMissingEl", "parentEl", "replaceElement"];
var Region$1 = function(options) {
  this._setOptions(options, RegionClassOptions);
  this.cid = uniqueId(this.cidPrefix);
  this._initEl = this.el = this.getOption("el");
  this.initialize.apply(this, arguments);
};
Region$1.extend = extend2;
Region$1.setDomApi = setDomApi$1;
Object.assign(Region$1.prototype, CommonMixin, {
  Dom: DomApi,
  cidPrefix: "mnr",
  replaceElement: false,
  _isReplaced: false,
  _isSwappingView: false,
  show(view, options) {
    if (this._isDestroyed || this._isDestroying) {
      return this;
    }
    if (!this._ensureElement(options)) {
      return;
    }
    view = this._getView(view, options);
    if (view === this.currentView) {
      return this;
    }
    if (view._parent) {
      throw new MarionetteError({
        code: "MN0003",
        name: classErrorName$4,
        message: "View is already managed by an Application, Region, or CollectionView"
      });
    }
    this._isSwappingView = !!this.currentView;
    this.triggerMethod("before:show", this, view, options);
    if (this.currentView || !view._isAttached) {
      this.empty(options);
    }
    this._setupChildView(view);
    this.currentView = view;
    renderView(view);
    this._attachView(view, options);
    this.triggerMethod("show", this, view, options);
    this._isSwappingView = false;
    return this;
  },
  _setEl(el) {
    if (el !== null && typeof el === "object") {
      this.el = el;
      return;
    }
    if (!el) {
      throw new MarionetteError({
        code: "MN0004",
        name: classErrorName$4,
        message: 'An "el" must be specified for a region.'
      });
    }
    this.el = this.getEl(el);
  },
  _setElement(el) {
    if (el === this.el) {
      return this;
    }
    const shouldReplace = this._isReplaced;
    this._restoreEl();
    this._setEl(el);
    if (this.currentView) {
      const view = this.currentView;
      if (shouldReplace) {
        this._replaceEl(view);
      } else {
        this.attachHtml(view);
      }
    }
    return this;
  },
  _setupChildView(view) {
    view._parent = this;
    this._proxyChildViewEvents(view);
    view.on("destroy", this._empty, this);
  },
  _proxyChildViewEvents(view) {
    const parentView = this._parentView;
    if (!parentView) {
      return;
    }
    parentView._proxyChildViewEvents(view);
  },
  _shouldDisableMonitoring() {
    return this._parentView && this._parentView.monitorViewEvents === false;
  },
  _isElAttached() {
    return isElAttached(this.el, this.Dom);
  },
  _attachView(view, {
    replaceElement
  } = {}) {
    const shouldTriggerAttach2 = !view._isAttached && this._isElAttached() && !this._shouldDisableMonitoring();
    const shouldReplaceEl = typeof replaceElement === "undefined" ? !!getValue(this, "replaceElement") : !!replaceElement;
    if (shouldTriggerAttach2) {
      view.triggerMethod("before:attach", view);
    }
    if (shouldReplaceEl) {
      this._replaceEl(view);
    } else {
      this.attachHtml(view);
    }
    if (shouldTriggerAttach2) {
      view._isAttached = true;
      view.triggerMethod("attach", view);
    }
    view._isShown = true;
  },
  _ensureElement(options = {}) {
    this._setEl(this.el ?? this._initEl);
    if (!this.el) {
      const allowMissingEl = typeof options.allowMissingEl === "undefined" ? !!getValue(this, "allowMissingEl") : !!options.allowMissingEl;
      if (allowMissingEl) {
        return false;
      } else {
        throw new MarionetteError({
          code: "MN0005",
          name: classErrorName$4,
          message: `An "el" must exist in DOM for this region ${this.cid}`
        });
      }
    }
    return true;
  },
  _getView(view) {
    if (view._isDestroyed) {
      throw new MarionetteError({
        code: "MN0007",
        name: classErrorName$4,
        message: `View (cid: "${view.cid}") has already been destroyed and cannot be used.`
      });
    }
    return view;
  },
  getEl(el) {
    const context = getValue(this, "parentEl");
    return this.Dom.findEl(context || document, el)[0];
  },
  _replaceEl(view) {
    this._restoreEl();
    view.on("before:destroy", this._restoreEl, this);
    this.Dom.replaceEl(view.el, this.el);
    this._isReplaced = true;
  },
  _restoreEl() {
    if (!this._isReplaced) {
      return;
    }
    const view = this.currentView;
    if (!view) {
      return;
    }
    view.off("before:destroy", this._restoreEl, this);
    this._detachView(view);
    this._isReplaced = false;
  },
  isReplaced() {
    return !!this._isReplaced;
  },
  isSwappingView() {
    return !!this._isSwappingView;
  },
  attachHtml(view) {
    this.Dom.appendContents(this.el, view.el);
  },
  empty(options = {
    allowMissingEl: true
  }) {
    if (this._isDestroyed) {
      return this;
    }
    const view = this.currentView;
    if (!view) {
      if (this._ensureElement(options)) {
        this.detachHtml();
      }
      return this;
    }
    this._empty(view, true);
    return this;
  },
  _empty(view, shouldDestroy) {
    view.off("destroy", this._empty, this);
    this.triggerMethod("before:empty", this, view);
    this._restoreEl();
    this.currentView = void 0;
    if (!view._isDestroyed) {
      if (shouldDestroy) {
        this.removeView(view);
      } else {
        this._detachView(view);
      }
    }
    view._isShown = false;
    this._stopChildViewEvents(view);
    view._parent = void 0;
    this.triggerMethod("empty", this, view);
  },
  _stopChildViewEvents(view) {
    const parentView = this._parentView;
    if (!parentView) {
      return;
    }
    this._parentView.stopListening(view);
  },
  destroyView(view) {
    if (view._isDestroyed) {
      return view;
    }
    destroyView(view, this._shouldDisableMonitoring());
    return view;
  },
  removeView(view) {
    this.destroyView(view);
  },
  detachView() {
    if (this._isDestroyed || this._isDestroying) {
      return;
    }
    const view = this.currentView;
    if (!view) {
      return;
    }
    this._empty(view);
    return view;
  },
  _detachView(view) {
    const shouldTriggerDetach2 = view._isAttached && !this._shouldDisableMonitoring();
    const shouldRestoreEl = this._isReplaced;
    if (shouldTriggerDetach2) {
      view.triggerMethod("before:detach", view);
    }
    if (shouldRestoreEl) {
      this.Dom.replaceEl(this.el, view.el);
    } else {
      this.detachHtml();
    }
    if (shouldTriggerDetach2) {
      view._isAttached = false;
      view.triggerMethod("detach", view);
    }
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
  reset(options) {
    if (this._isDestroyed) {
      return this;
    }
    this.empty(options);
    this.el = this._initEl;
    return this;
  },
  _isDestroyed: false,
  isDestroyed() {
    return this._isDestroyed;
  },
  destroy(options) {
    if (this._isDestroyed || this._isDestroying) {
      return this;
    }
    this._isDestroying = true;
    this.triggerMethod("before:destroy", this, options);
    this.reset(options);
    this._isDestroyed = true;
    const parentView = this._parentView;
    const name = this._name;
    delete this._parentView;
    delete this._name;
    if (parentView && name !== void 0) {
      parentView._removeReferences(name);
    }
    this.triggerMethod("destroy", this, options);
    this.stopListening();
    this.off();
    return this;
  }
});
Object.defineProperty(Region$1.prototype, runtimeId, {
  value: defaultRuntimeId
});
function throwRegionRegistrationConflict$1(message) {
  throw new MarionetteError({
    code: "MN0030",
    name: "RegionError",
    message
  });
}
function buildRegion(definition, defaults) {
  if (definition instanceof Region$1) {
    if (definition[runtimeId] !== (defaults[runtimeId] || defaultRuntimeId)) {
      throwRegionRegistrationConflict$1("A Region instance must belong to the same Marionette runtime as its owner.");
    }
    return definition;
  }
  if (isString(definition)) {
    return buildRegionFromObject(defaults, {
      el: definition
    });
  }
  if (typeof definition === "function") {
    return buildRegionFromObject(defaults, {
      regionClass: definition
    });
  }
  return buildRegionFromObject(defaults, definition);
}
function buildRegionFromObject(defaults, definition) {
  const options = {
    ...defaults,
    ...definition
  };
  const RegionClass = options.regionClass;
  const RegionRuntimeId = RegionClass.prototype[runtimeId];
  if (RegionRuntimeId && RegionRuntimeId !== (defaults[runtimeId] || defaultRuntimeId)) {
    throwRegionRegistrationConflict$1("A Region class must belong to the same Marionette runtime as its owner.");
  }
  delete options.regionClass;
  return new RegionClass(options);
}
function addBehavior(view, behaviorDefinition) {
  const options = typeof behaviorDefinition === "function" ? {} : behaviorDefinition;
  const BehaviorClass = typeof behaviorDefinition === "function" ? behaviorDefinition : behaviorDefinition.behaviorClass;
  const behavior = new BehaviorClass(options, view);
  if (!behavior._isDestroyed) {
    view._behaviors.push(behavior);
  }
  parseBehaviors(view, getValue(behavior, "behaviors"));
}
function parseBehaviors(view, behaviors) {
  if (Array.isArray(behaviors)) {
    for (let index = 0, length = behaviors.length; index < length; index++) {
      addBehavior(view, behaviors[index]);
    }
  } else if (behaviors) {
    const definitions = behaviors;
    for (const name of Object.keys(definitions)) {
      addBehavior(view, definitions[name]);
    }
  }
}
function eachBehavior(behaviors, iteratee) {
  if (behaviors == null) {
    return;
  }
  for (let index = 0, length = behaviors.length; index < length; index++) {
    iteratee(behaviors[index]);
  }
}
var BehaviorsMixin = {
  _initBehaviors() {
    this._behaviors = [];
    parseBehaviors(this, getValue(this, "behaviors"));
  },
  _delegateBehaviorViewEvents() {
    eachBehavior(this._behaviors, (behavior) => behavior._delegateViewEvents(this));
  },
  _undelegateBehaviorViewEvents() {
    eachBehavior(this._behaviors, (behavior) => behavior._undelegateViewEvents());
  },
  _delegateBehaviorEntityEvents() {
    eachBehavior(this._behaviors, (behavior) => behavior.delegateEntityEvents());
  },
  _undelegateBehaviorEntityEvents() {
    eachBehavior(this._behaviors, (behavior) => behavior.undelegateEntityEvents());
  },
  _destroyBehaviors(options) {
    eachBehavior(this._behaviors, (behavior) => behavior.destroy(options));
  },
  _removeBehavior(behavior) {
    if (this._isDestroyed) {
      return;
    }
    const remainingBehaviors = [];
    for (let index = 0, length = this._behaviors.length; index < length; index++) {
      const currentBehavior = this._behaviors[index];
      if (currentBehavior !== behavior) {
        remainingBehaviors.push(currentBehavior);
      }
    }
    this._behaviors = remainingBehaviors;
  },
  _bindBehaviorUIElements() {
    eachBehavior(this._behaviors, (behavior) => behavior.bindUIElements());
  },
  _unbindBehaviorUIElements() {
    eachBehavior(this._behaviors, (behavior) => behavior.unbindUIElements());
  },
  _triggerEventOnBehaviors(eventName, view, options) {
    eachBehavior(this._behaviors, (behavior) => behavior.triggerMethod(eventName, view, options));
  }
};
var DelegateEntityEventsMixin = {
  _delegateEntityEvents(model, collection, Data) {
    if (this._modelEventCleanup || this._collectionEventCleanup) {
      this._undelegateEntityEvents();
    }
    if (model != null) {
      const modelEvents = getValue(this, "modelEvents");
      if (modelEvents) {
        this._modelEventCleanup = subscribeBindings(this, Data, model, modelEvents);
      }
    }
    if (collection != null) {
      const collectionEvents = getValue(this, "collectionEvents");
      if (collectionEvents) {
        this._collectionEventCleanup = subscribeBindings(this, Data, collection, collectionEvents);
      }
    }
  },
  _undelegateEntityEvents() {
    const modelCleanup = this._modelEventCleanup;
    const collectionCleanup = this._collectionEventCleanup;
    if (!modelCleanup && !collectionCleanup) {
      return;
    }
    if (modelCleanup) {
      this._modelEventCleanup = void 0;
    }
    if (collectionCleanup) {
      this._collectionEventCleanup = void 0;
    }
    modelCleanup?.();
    collectionCleanup?.();
  }
};
function getUIBindings() {
  const uiBindings = getValue(this, "_uiBindings");
  return uiBindings || getValue(this, "ui");
}
var normalizeUIKeys = function(hash, ui) {
  const normalizedHash = {};
  if (!hash) {
    return normalizedHash;
  }
  for (const key of Object.keys(hash)) {
    const normalizedKey = normalizeUIString(key, ui);
    setProperty(normalizedHash, normalizedKey, hash[key]);
  }
  return normalizedHash;
};
var uiRegEx = /@ui\.[a-zA-Z-_$0-9]*/g;
var hasOwnProperty = Object.prototype.hasOwnProperty;
var normalizeUIString = function(uiString, ui) {
  return uiString.replace(uiRegEx, (r) => {
    const name = r.slice(4);
    if (!name) {
      throw new MarionetteError({
        code: "MN0018",
        message: "The ui reference must include a key name."
      });
    }
    const hasSelector = ui && hasOwnProperty.call(ui, name);
    const selector = hasSelector ? ui[name] : void 0;
    if (!hasSelector) {
      throw new MarionetteError({
        code: "MN0018",
        message: `The ui reference "${name}" must be declared as an own ui key.`
      });
    }
    return selector;
  });
};
var normalizeUIValues = function(hash, ui, property) {
  for (const key of Object.keys(hash)) {
    const val = hash[key];
    if (isString(val)) {
      hash[key] = normalizeUIString(val, ui);
    } else if (val) {
      const propertyVal = val[property];
      if (isString(propertyVal)) {
        val[property] = normalizeUIString(propertyVal, ui);
      }
    }
  }
  return hash;
};
var UIMixin = {
  normalizeUIKeys(hash, uiBindings = this._getUIBindings()) {
    return normalizeUIKeys(hash, uiBindings);
  },
  normalizeUIString(uiString, uiBindings = this._getUIBindings()) {
    return normalizeUIString(uiString, uiBindings);
  },
  normalizeUIValues(hash, property, uiBindings = this._getUIBindings()) {
    return normalizeUIValues(hash, uiBindings, property);
  },
  _getUIBindings: getUIBindings,
  _bindUIElements() {
    if (!this.ui) {
      return;
    }
    if (!this._uiBindings) {
      this._uiBindings = this.ui;
    }
    const bindings = getValue(this, "_uiBindings") ?? {};
    this._ui = {};
    for (const key of Object.keys(bindings)) {
      setProperty(this._ui, key, this.$(bindings[key]));
    }
    this.ui = this._ui;
  },
  _unbindUIElements() {
    if (!this.ui || !this._uiBindings) {
      return;
    }
    for (const name of Object.keys(this.ui)) {
      delete this.ui[name];
    }
    this.ui = this._uiBindings;
    this._uiBindings = void 0;
    this._ui = void 0;
  },
  _getUI(name) {
    if (!this.ui) {
      throw new MarionetteError({
        code: "MN0023",
        message: "A ui map must be declared before calling getUI()."
      });
    }
    if (!this._ui) {
      throw new MarionetteError({
        code: "MN0023",
        message: "UI elements must be bound before calling getUI()."
      });
    }
    return this._ui[name];
  }
};
function setEventDelegator$1(delegator) {
  Object.defineProperty(this.prototype, "EventDelegator", {
    configurable: true,
    enumerable: true,
    value: delegator,
    writable: false
  });
  return this;
}
var EventDelegator = {
  delegate({
    eventName,
    selector,
    handler,
    rootEl
  }) {
    const capture = eventName === "focus" || eventName === "blur";
    let eventHandler = handler;
    if (selector) {
      eventHandler = function(evt) {
        let node = evt.target;
        for (; node && node !== rootEl; node = node.parentNode) {
          if (node.nodeType === 1 && node.matches(selector)) {
            evt.delegateTarget = node;
            handler(evt);
            break;
          }
        }
      };
    }
    rootEl.addEventListener(eventName, eventHandler, capture);
    let isRemoved;
    return () => {
      if (isRemoved) {
        return;
      }
      isRemoved = true;
      rootEl.removeEventListener(eventName, eventHandler, capture);
    };
  }
};
var delegateEventSplitter = /^(\S+)\s*(.*)$/;
function buildViewTrigger(view, triggerDef) {
  if (isString(triggerDef)) {
    triggerDef = {
      event: triggerDef
    };
  }
  const eventName = triggerDef.event;
  const shouldPreventDefault = triggerDef.preventDefault !== false;
  const shouldStopPropagation = triggerDef.stopPropagation !== false;
  return function(event, ...args) {
    if (shouldPreventDefault) {
      event.preventDefault();
    }
    if (shouldStopPropagation) {
      event.stopPropagation();
    }
    view.triggerMethod(eventName, view, event, ...args);
  };
}
var ViewEventsMixin = {
  EventDelegator,
  _initViewEvents() {
    this._domEvents = [];
  },
  _undelegateViewEvents() {
    const cleanups = this._domEvents.splice(0);
    for (let index = cleanups.length; index--; ) {
      cleanups[index]();
    }
  },
  _delegateViewEvents(view = this, events) {
    if (!events && !this.events && !this.triggers) {
      return;
    }
    const uiBindings = this._getUIBindings();
    const delegates = [];
    this._delegateEvents(delegates, uiBindings, events);
    this._delegateTriggers(delegates, uiBindings, view);
    for (let index = 0; index < delegates.length; index += 2) {
      this._delegate(delegates[index], delegates[index + 1]);
    }
  },
  _delegateEvents(delegates, uiBindings, events) {
    const eventMap = events || getValue(this, "events");
    if (!eventMap) {
      return;
    }
    for (const key of Object.keys(eventMap)) {
      const handler = resolveMethod(this, eventMap[key], key);
      delegates.push(handler.bind(this), this.normalizeUIString(key, uiBindings));
    }
  },
  _delegateTriggers(delegates, uiBindings, view) {
    if (!this.triggers) {
      return;
    }
    const triggers = getValue(this, "triggers") ?? {};
    for (const key of Object.keys(triggers)) {
      delegates.push(buildViewTrigger(view, triggers[key]), this.normalizeUIString(key, uiBindings));
    }
  },
  _delegate(handler, key) {
    const match = key.match(delegateEventSplitter);
    const cleanup = this.EventDelegator.delegate({
      eventName: match[1],
      selector: match[2],
      handler,
      rootEl: this.el
    });
    this._domEvents.push(cleanup);
  }
};
var noop = function() {
};
function setDataApi$1(mixin) {
  this.prototype.Data = {
    ...this.prototype.Data,
    ...mixin
  };
  return this;
}
var DataApi = {
  key(model) {
    return model;
  },
  get(model, attribute) {
    return Object.hasOwn(model, attribute) ? model[attribute] : void 0;
  },
  has(model, attribute) {
    return Object.hasOwn(Object(model), attribute);
  },
  serialize(model) {
    return model;
  },
  models(collection) {
    return collection;
  },
  subscribe(entity, eventName, callback, context) {
    if (typeof entity?.on !== "function" || typeof entity?.off !== "function") {
      throw new MarionetteError({
        code: "MN0037",
        name: "DataApiError",
        message: "The default DataApi cannot observe modelEvents or collectionEvents on a plain value. Configure a DataApi that supports this source or remove the event map."
      });
    }
    let isSubscribed = true;
    entity.on(eventName, callback, context);
    return function() {
      if (!isSubscribed) {
        return;
      }
      isSubscribed = false;
      entity.off(eventName, callback, context);
    };
  },
  observeCollection(collection) {
    if (Array.isArray(collection)) {
      return noop;
    }
    throw new MarionetteError({
      code: "MN0037",
      name: "DataApiError",
      message: "The default DataApi can observe only static plain arrays. Configure a DataApi that supports this collection source."
    });
  }
};
var ViewOptions = ["attributes", "className", "collection", "el", "events", "id", "model", "tagName"];
var ViewMixin = {
  tagName: "div",
  preinitialize() {
  },
  Dom: DomApi,
  Data: DataApi,
  _getEl() {
    const elOption = getValue(this, "el");
    if (!elOption) {
      const el = this.Dom.createElement(getValue(this, "tagName"));
      this.Dom.setAttributes(el, this._getAttributes());
      return el;
    }
    return elOption;
  },
  _getAttributes() {
    const attrs = {
      ...getValue(this, "attributes")
    };
    if ("id" in this) {
      attrs.id = getValue(this, "id");
    }
    if ("className" in this) {
      attrs.class = getValue(this, "className");
    }
    return attrs;
  },
  renderAttributes() {
    if (this._isDestroying || this._isDestroyed) {
      return this;
    }
    this.Dom.setAttributes(this.el, this._getAttributes());
    return this;
  },
  $(selector) {
    return this.Dom.findEl(this.el, selector);
  },
  _isElAttached() {
    return isElAttached(this.el, this.Dom);
  },
  _isDestroyed: false,
  isDestroyed() {
    return !!this._isDestroyed;
  },
  _isRendered: false,
  isRendered() {
    return !!this._isRendered;
  },
  _isAttached: false,
  isAttached() {
    return !!this._isAttached;
  },
  delegateEvents(events) {
    if (this._isDestroying || this._isDestroyed) {
      return this;
    }
    this.undelegateEvents();
    this._buildEventProxies();
    this._delegateViewEvents(this, events);
    this._delegateBehaviorViewEvents();
    return this;
  },
  undelegateEvents() {
    if (this._isDestroyed || this._isDestroying) {
      return this;
    }
    this._undelegateViewEvents();
    this._undelegateBehaviorViewEvents();
    return this;
  },
  delegateEntityEvents() {
    if (this._isDestroyed || this._isDestroying) {
      return this;
    }
    this._delegateEntityEvents(this.model, this.collection, this.Data);
    this._delegateBehaviorEntityEvents();
    return this;
  },
  undelegateEntityEvents() {
    this._undelegateEntityEvents();
    this._undelegateBehaviorEntityEvents();
    return this;
  },
  destroy(options) {
    if (this._isDestroyed || this._isDestroying) {
      return this;
    }
    this._isDestroying = true;
    this.triggerMethod("before:destroy", this, options);
    const shouldTriggerDetach2 = this._isAttached && !this._disableDetachEvents;
    if (shouldTriggerDetach2) {
      this.triggerMethod("before:detach", this);
    }
    this.unbindUIElements();
    this._undelegateViewEvents();
    this.Dom.detachEl(this.el);
    if (shouldTriggerDetach2) {
      this._isAttached = false;
      this.triggerMethod("detach", this);
    }
    this._removeChildren();
    this._isDestroyed = true;
    this._isRendered = false;
    const dataObserverCleanup = this._dataObserverCleanup;
    if (dataObserverCleanup) {
      this._dataObserverCleanup = void 0;
      dataObserverCleanup();
    }
    this._undelegateEntityEvents();
    this._destroyBehaviors(options);
    this._destroyState();
    this.triggerMethod("destroy", this, options);
    this._triggerEventOnBehaviors("destroy", this, options);
    this.stopListening();
    this.off();
    return this;
  },
  bindUIElements() {
    if (this._isDestroyed || this._isDestroying) {
      return this;
    }
    this._bindUIElements();
    this._bindBehaviorUIElements();
    return this;
  },
  unbindUIElements() {
    this._unbindUIElements();
    this._unbindBehaviorUIElements();
    return this;
  },
  getUI(name) {
    return this._getUI(name);
  },
  _buildEventProxies() {
    this._childViewEvents = this.normalizeMethods(getValue(this, "childViewEvents"));
    this._childViewTriggers = getValue(this, "childViewTriggers");
    this._eventPrefix = this._getEventPrefix();
  },
  _getEventPrefix() {
    const prefix = getValue(this, "childViewEventPrefix", false);
    return prefix === false ? prefix : prefix + ":";
  },
  _proxyChildViewEvents(view) {
    if (this._childViewEvents || this._childViewTriggers || this._eventPrefix) {
      this.listenTo(view, "all", this._childViewEventHandler);
    }
  },
  _childViewEventHandler(eventName, ...args) {
    const childViewEvents = this._childViewEvents;
    if (childViewEvents && Object.hasOwn(childViewEvents, eventName)) {
      childViewEvents[eventName].apply(this, args);
    }
    const childViewTriggers = this._childViewTriggers;
    if (childViewTriggers && Object.hasOwn(childViewTriggers, eventName) && childViewTriggers[eventName]) {
      this.triggerMethod(childViewTriggers[eventName], ...args);
    }
    if (this._eventPrefix) {
      this.triggerMethod(this._eventPrefix + eventName, ...args);
    }
  }
};
Object.assign(ViewMixin, BehaviorsMixin, CommonMixin, DelegateEntityEventsMixin, StateMixin, TemplateRenderMixin, UIMixin, ViewEventsMixin);
function setRenderer$1(renderer) {
  this.prototype._renderHtml = renderer;
  return this;
}
var classErrorName$3 = "RegionError";
function assertRegionName(name) {
  if (name.length > 0) {
    return;
  }
  throw new MarionetteError({
    code: "MN0032",
    name: classErrorName$3,
    message: "A Region name must be a non-empty string."
  });
}
function setRegion(regions, definition, name) {
  assertRegionName(name);
  Object.defineProperty(regions, name, {
    configurable: true,
    enumerable: true,
    value: definition,
    writable: true
  });
  return regions;
}
function getOwnRegion(regions, name) {
  assertRegionName(name);
  return regions[name];
}
function getRequiredRegion(region, name) {
  if (region) {
    return region;
  }
  throw new MarionetteError({
    code: "MN0020",
    name: classErrorName$3,
    message: `Region "${name}" does not exist.`
  });
}
function getRegionForChild(view, name) {
  assertRegionName(name);
  if (!view._isRendered) {
    view.render();
  }
  return getRequiredRegion(view.getRegion(name), name);
}
function throwRegionRegistrationConflict(message) {
  throw new MarionetteError({
    code: "MN0030",
    name: classErrorName$3,
    message
  });
}
function isSameRegionRegistration(view, region, name) {
  return region._parentView === view && region._name === name && getOwnRegion(view._regions, name) === region;
}
function assertRegionCanRegister(view, region, name) {
  if (isSameRegionRegistration(view, region, name)) {
    return;
  }
  if (region._parentView !== void 0) {
    throwRegionRegistrationConflict("A Region instance cannot be registered with more than one owner or name.");
  }
  if (region._isDestroying || region._isDestroyed) {
    throwRegionRegistrationConflict("A destroying or destroyed Region cannot be registered.");
  }
  if (getOwnRegion(view._regions, name)) {
    throwRegionRegistrationConflict(`Region name "${name}" is already registered.`);
  }
}
function assertRegionDefinitionsCanRegister(view, definitions) {
  const seenRegions = /* @__PURE__ */ new Set();
  for (const name of Object.keys(definitions)) {
    const definition = definitions[name];
    if (!(definition instanceof Region$1)) {
      if (getOwnRegion(view._regions, name)) {
        throwRegionRegistrationConflict(`Region name "${name}" is already registered.`);
      }
      continue;
    }
    if (seenRegions.has(definition)) {
      throwRegionRegistrationConflict("A Region instance cannot be registered under more than one name.");
    }
    seenRegions.add(definition);
    assertRegionCanRegister(view, definition, name);
  }
}
var RegionsMixin = {
  regionClass: Region$1,
  _initRegions() {
    this.regions = this.regions || {};
    this._regions = /* @__PURE__ */ Object.create(null);
    this.addRegions(getValue(this, "regions"));
  },
  _reInitRegions() {
    for (const name of Object.keys(this._regions)) {
      this._regions[name].reset();
    }
  },
  addRegion(name, definition) {
    const regions = setRegion({}, definition, name);
    return this.addRegions(regions)[name];
  },
  addRegions(regions) {
    if (regions == null || Object.keys(regions).length === 0) {
      return;
    }
    for (const name of Object.keys(regions)) {
      assertRegionName(name);
    }
    const definitions = {};
    for (const name of Object.keys(regions)) {
      const definition = regions[name];
      setRegion(definitions, typeof definition === "object" && !(definition instanceof Region$1) ? {
        ...definition
      } : definition, name);
    }
    regions = this.normalizeUIValues(definitions, "el");
    assertRegionDefinitionsCanRegister(this, regions);
    const allRegions = {};
    for (const name of Object.keys(this.regions)) {
      setRegion(allRegions, this.regions[name], name);
    }
    for (const name of Object.keys(regions)) {
      setRegion(allRegions, regions[name], name);
    }
    this.regions = allRegions;
    return this._addRegions(regions);
  },
  _addRegions(regionDefinitions) {
    const defaults = {
      [runtimeId]: this[runtimeId],
      regionClass: this.regionClass,
      parentEl: () => getValue(this, "el")
    };
    const regions = {};
    for (const name of Object.keys(regionDefinitions)) {
      const region = buildRegion(regionDefinitions[name], defaults);
      this._addRegion(region, name);
      setRegion(regions, region, name);
    }
    return regions;
  },
  _addRegion(region, name) {
    if (isSameRegionRegistration(this, region, name)) {
      return;
    }
    assertRegionCanRegister(this, region, name);
    region._parentView = this;
    region._name = name;
    this._regions[name] = region;
  },
  removeRegion(name) {
    const region = getRequiredRegion(getOwnRegion(this._regions, name), name);
    region.destroy();
    return region;
  },
  removeRegions() {
    const regions = this._getRegions();
    for (const name of Object.keys(regions)) {
      regions[name].destroy();
    }
    return regions;
  },
  _removeReferences(name) {
    delete this.regions[name];
    delete this._regions[name];
  },
  emptyRegions() {
    if (!this._isRendered) {
      this.render();
    }
    const regions = this.getRegions();
    for (const name of Object.keys(regions)) {
      regions[name].empty();
    }
    return regions;
  },
  hasRegion(name) {
    return !!getOwnRegion(this._regions, name);
  },
  getRegion(name) {
    return getOwnRegion(this._regions, name);
  },
  _getRegions() {
    const regions = {};
    for (const name of Object.keys(this._regions)) {
      setRegion(regions, this._regions[name], name);
    }
    return regions;
  },
  getRegions() {
    return this._getRegions();
  },
  showChildView(name, view, options) {
    const region = getRegionForChild(this, name);
    region.show(view, options);
    return view;
  },
  detachChildView(name) {
    return getRegionForChild(this, name).detachView();
  },
  getChildView(name) {
    return getRegionForChild(this, name).currentView;
  }
};
var ViewClassOptions = ["attributes", "behaviors", "childViewEventPrefix", "childViewEvents", "childViewTriggers", "className", "collection", "collectionEvents", "el", "events", "id", "model", "modelEvents", "regionClass", "regions", "stateEvents", "tagName", "template", "templateContext", "triggers", "ui"];
function childReducer(children, region) {
  if (region.currentView) {
    children.push(region.currentView);
  }
  return children;
}
var View$1 = function(options) {
  this.cid = uniqueId(this.cidPrefix);
  this._setOptions(options, ViewClassOptions);
  this.preinitialize.apply(this, arguments);
  this.mergeOptions(options, ViewOptions);
  this._initViewEvents();
  this.el = this._getEl();
  this._isRendered = this.Dom.hasContents(this.el);
  this._isAttached = this._isElAttached();
  if (this._isRendered) {
    this.bindUIElements();
  }
  this.delegateEvents();
  if (this._isAttached && this.monitorViewEvents !== false) {
    this.Dom.notifyAttach?.(this.el);
  }
  monitorViewEvents(this);
  this._initState(options);
  this._initBehaviors();
  this._initRegions();
  this._buildEventProxies();
  this.initialize.apply(this, arguments);
  if (this._isDestroyed || this._isDestroying) {
    return;
  }
  this._initStateEvents();
  this.delegateEntityEvents();
  this._triggerEventOnBehaviors("initialize", this, options);
};
Object.assign(View$1, {
  extend: extend2,
  setRenderer: setRenderer$1,
  setDomApi: setDomApi$1,
  setEventDelegator: setEventDelegator$1,
  setDataApi: setDataApi$1,
  setStateApi: setStateApi$1
});
Object.assign(View$1.prototype, ViewMixin, RegionsMixin, {
  cidPrefix: "mnv",
  render() {
    if (this._isDestroyed) {
      return this;
    }
    const template = this.getTemplate();
    if (template === false) {
      return this;
    }
    this.triggerMethod("before:render", this);
    if (this._isRendered) {
      this._reInitRegions();
    }
    this._renderTemplate(template);
    this.bindUIElements();
    this._isRendered = true;
    this.triggerMethod("render", this);
    return this;
  },
  _removeChildren() {
    this.removeRegions();
  },
  _getImmediateChildren() {
    const children = [];
    for (const name of Object.keys(this._regions)) {
      childReducer(children, this._regions[name]);
    }
    return children;
  }
});
var classErrorName$2 = "CollectionViewError";
function createIndex() {
  return /* @__PURE__ */ Object.create(null);
}
var Container = function(dataApi = DataApi) {
  this.Data = dataApi;
  this._init();
};
function assertCount(count) {
  if (!Number.isInteger(count) || count < 0) {
    throw new MarionetteError({
      code: "MN0024",
      name: classErrorName$2,
      message: "ChildViewContainer count must be a nonnegative integer."
    });
  }
  return count;
}
function stringComparator(Data, comparator, view) {
  return view.model != null && Data.has(view.model, comparator) ? Data.get(view.model, comparator) : void 0;
}
function compareCriteria(left, right) {
  const leftCriteria = left.criteria;
  const rightCriteria = right.criteria;
  if (leftCriteria !== rightCriteria) {
    if (leftCriteria > rightCriteria || leftCriteria === void 0) {
      return 1;
    }
    if (leftCriteria < rightCriteria || rightCriteria === void 0) {
      return -1;
    }
  }
  return left.index - right.index;
}
function sortByCriteria(views, comparator, context) {
  const decoratedViews = views.map((view, index) => ({
    criteria: comparator.call(context, view),
    index,
    view
  }));
  decoratedViews.sort(compareCriteria);
  return decoratedViews.map(({
    view
  }) => view);
}
Object.assign(Container.prototype, {
  each(callback, context) {
    const length = this._views.length;
    for (let index = 0; index < length; index++) {
      callback.call(context, this._views[index], index);
    }
    return this;
  },
  map(callback, context) {
    const length = this._views.length;
    const results = Array(length);
    for (let index = 0; index < length; index++) {
      results[index] = callback.call(context, this._views[index], index);
    }
    return results;
  },
  reduce(callback, initialValue, context) {
    const length = this._views.length;
    const hasInitialValue = arguments.length > 1;
    let index = 0;
    let accumulator = initialValue;
    if (!hasInitialValue) {
      if (!length) {
        throw new MarionetteError({
          code: "MN0024",
          name: classErrorName$2,
          message: "Reduce of empty ChildViewContainer with no initial value."
        });
      }
      accumulator = this._views[index++];
    }
    for (; index < length; index++) {
      accumulator = callback.call(context, accumulator, this._views[index], index);
    }
    return accumulator;
  },
  find(predicate, context) {
    const length = this._views.length;
    for (let index = 0; index < length; index++) {
      const view = this._views[index];
      if (predicate.call(context, view, index)) {
        return view;
      }
    }
  },
  filter(predicate, context) {
    const results = [];
    const length = this._views.length;
    for (let index = 0; index < length; index++) {
      const view = this._views[index];
      if (predicate.call(context, view, index)) {
        results.push(view);
      }
    }
    return results;
  },
  reject(predicate, context) {
    const results = [];
    const length = this._views.length;
    for (let index = 0; index < length; index++) {
      const view = this._views[index];
      if (!predicate.call(context, view, index)) {
        results.push(view);
      }
    }
    return results;
  },
  every(predicate, context) {
    const length = this._views.length;
    for (let index = 0; index < length; index++) {
      if (!predicate.call(context, this._views[index], index)) {
        return false;
      }
    }
    return true;
  },
  some(predicate, context) {
    const length = this._views.length;
    for (let index = 0; index < length; index++) {
      if (predicate.call(context, this._views[index], index)) {
        return true;
      }
    }
    return false;
  },
  contains(view) {
    return this._views.indexOf(view) !== -1;
  },
  invoke(methodName, ...args) {
    const length = this._views.length;
    const results = Array(length);
    for (let index = 0; index < length; index++) {
      const view = this._views[index];
      const method = view[methodName];
      results[index] = method.apply(view, args);
    }
    return results;
  },
  toArray() {
    return this._views.slice();
  },
  first(count) {
    if (count === void 0) {
      return this._views[0];
    }
    return this._views.slice(0, assertCount(count));
  },
  initial(count = 1) {
    const end = Math.max(this._views.length - assertCount(count), 0);
    return this._views.slice(0, end);
  },
  rest(count = 1) {
    return this._views.slice(assertCount(count));
  },
  last(count) {
    if (count === void 0) {
      return this._views[this._views.length - 1];
    }
    const start = Math.max(this._views.length - assertCount(count), 0);
    return this._views.slice(start);
  },
  without(...excludedViews) {
    const results = [];
    const length = this._views.length;
    for (let index = 0; index < length; index++) {
      const view = this._views[index];
      if (excludedViews.indexOf(view) === -1) {
        results.push(view);
      }
    }
    return results;
  },
  isEmpty() {
    return this._views.length === 0;
  },
  pluck(key) {
    const length = this._views.length;
    const results = Array(length);
    for (let index = 0; index < length; index++) {
      results[index] = this._views[index][key];
    }
    return results;
  },
  partition(predicate, context) {
    const matching = [];
    const rejected = [];
    const length = this._views.length;
    for (let index = 0; index < length; index++) {
      const view = this._views[index];
      (predicate.call(context, view, index) ? matching : rejected).push(view);
    }
    return [matching, rejected];
  },
  _init() {
    this._views = [];
    this._viewsByCid = createIndex();
    this._indexByModel = /* @__PURE__ */ new Map();
    this._keyByView = /* @__PURE__ */ new Map();
    this._updateLength();
  },
  _add(view, index = this._views.length) {
    this._addViewIndexes(view);
    if (index === this._views.length) {
      this._views.push(view);
    } else {
      this._views.splice(index, 0, view);
    }
    this._updateLength();
  },
  _addViewIndexes(view) {
    this._viewsByCid[view.cid] = view;
    if (view.model != null) {
      const key = this.Data.key(view.model);
      this._indexByModel.set(key, view);
      this._keyByView.set(view, key);
    }
  },
  _sort(comparator, context) {
    if (typeof comparator === "string") {
      return this._sortBy((view) => stringComparator(this.Data, comparator, view));
    }
    if (comparator.length === 1) {
      return this._sortBy(comparator, context);
    }
    return this._views.sort(comparator.bind(context));
  },
  _sortBy(comparator, context) {
    const sortedViews = sortByCriteria(this._views, comparator, context);
    this._set(sortedViews);
    return sortedViews;
  },
  _set(views, shouldReset) {
    if (views !== this._views) {
      this._views.length = 0;
      this._views.push.apply(this._views, views);
    }
    if (shouldReset) {
      this._viewsByCid = createIndex();
      this._indexByModel = /* @__PURE__ */ new Map();
      this._keyByView = /* @__PURE__ */ new Map();
      for (const view of views) {
        this._addViewIndexes(view);
      }
      this._updateLength();
    }
  },
  _swap(view1, view2) {
    const view1Index = this.findIndexByView(view1);
    const view2Index = this.findIndexByView(view2);
    if (view1Index === -1 || view2Index === -1) {
      return;
    }
    const swapView = this._views[view1Index];
    this._views[view1Index] = this._views[view2Index];
    this._views[view2Index] = swapView;
  },
  findByModel(model) {
    return this._indexByModel.get(this.Data.key(model));
  },
  findByKey(key) {
    return this._indexByModel.get(key);
  },
  findByIndex(index) {
    return this._views[index];
  },
  findIndexByView(view) {
    return this._views.indexOf(view);
  },
  findByCid(cid) {
    return this._viewsByCid[cid];
  },
  hasView(view) {
    return this.findByCid(view.cid) === view;
  },
  _remove(view) {
    if (!this.hasView(view)) {
      return;
    }
    if (view.model != null) {
      const modelKey = this._keyByView.get(view);
      if (this._indexByModel.get(modelKey) === view) {
        this._indexByModel.delete(modelKey);
      }
      this._keyByView.delete(view);
    }
    delete this._viewsByCid[view.cid];
    const index = this.findIndexByView(view);
    this._views.splice(index, 1);
    this._updateLength();
  },
  _updateLength() {
    this.length = this._views.length;
  }
});
Container.prototype[Symbol.iterator] = function() {
  return this._views[Symbol.iterator]();
};
var classErrorName$1 = "CollectionViewError";
function sameValueZero(left, right) {
  return left === right || Object.is(left, right);
}
function throwCollectionProtocolError(message) {
  throw new MarionetteError({
    code: "MN0039",
    name: classErrorName$1,
    message
  });
}
function buildCollectionSnapshot(Data, collection, previous) {
  const models = Data.models(collection);
  const keys = /* @__PURE__ */ new Set();
  const modelEntries = /* @__PURE__ */ new Map();
  const snapshot = Array(models.length);
  for (let index = 0; index < models.length; index++) {
    const model = models[index];
    const key = Data.key(model);
    if (key == null) {
      throwCollectionProtocolError(`DataApi.key() returned a missing key for model at index ${index}.`);
    }
    if (keys.has(key)) {
      throwCollectionProtocolError(modelEntries.has(model) ? `The same model appears more than once in the collection (index ${index}). Each model must appear only once.` : `DataApi.key() returned duplicate key "${String(key)}" for distinct models (index ${index}). Return a unique key for each model.`);
    }
    const previousEntry = previous?.get(model);
    if (previousEntry && !sameValueZero(previousEntry.key, key)) {
      throwCollectionProtocolError("DataApi.key() changed while a model remained in the CollectionView.");
    }
    const entry = {
      model,
      key
    };
    snapshot[index] = entry;
    keys.add(key);
    modelEntries.set(model, entry);
  }
  return {
    entries: snapshot,
    models: modelEntries
  };
}
function normalizeCollectionChange(change, previous, current) {
  if (change.kind !== "update") {
    return change;
  }
  const added = new Set(change.added);
  const removed = new Set(change.removed);
  return {
    kind: "update",
    added: added.size ? current.entries.filter((entry) => added.has(entry.model)) : [],
    removed: removed.size ? previous.entries.filter((entry) => removed.has(entry.model)) : [],
    updated: change.updated.map((pair) => ({
      key: current.models.get(pair.current).key,
      previous: pair.previous,
      current: pair.current
    }))
  };
}
function canDetachContents(container, children) {
  if (container.childElementCount !== children.length || !children.every((view) => view.el.parentNode === container)) {
    return false;
  }
  return container.childNodes.length === children.length || Array.from(container.childNodes).every((node) => node.nodeType === 1 || node.nodeType === 3 && !/[^\t\n\f\r ]/.test(node.textContent));
}
function modelAttributesMatcher(Data, predicate) {
  const keys = Object.keys(predicate);
  const length = keys.length;
  const values = Array(length);
  for (let index = 0; index < length; index++) {
    values[index] = predicate[keys[index]];
  }
  return function(view) {
    const model = view.model;
    if (model == null) {
      return length === 0;
    }
    for (let index = 0; index < length; index++) {
      const key = keys[index];
      if (!Data.has(model, key) || values[index] !== Data.get(model, key)) {
        return false;
      }
    }
    return true;
  };
}
var ClassOptions$2 = ["RegionClass", "attributes", "behaviors", "childView", "childViewContainer", "childViewEventPrefix", "childViewEvents", "childViewOptions", "childViewTriggers", "className", "collection", "collectionEvents", "el", "emptyView", "emptyViewOptions", "events", "id", "model", "modelEvents", "stateEvents", "sortWithCollection", "tagName", "template", "templateContext", "triggers", "ui", "viewComparator", "viewFilter"];
var CollectionView$1 = function(options) {
  this.cid = uniqueId(this.cidPrefix);
  this._setOptions(options, ClassOptions$2);
  this.preinitialize.apply(this, arguments);
  this.mergeOptions(options, ViewOptions);
  this._initViewEvents();
  this.el = this._getEl();
  this._isAttached = this._isElAttached();
  this.delegateEvents();
  if (this._isAttached && this.monitorViewEvents !== false) {
    this.Dom.notifyAttach?.(this.el);
  }
  monitorViewEvents(this);
  this._initState(options);
  this._initChildViewStorage();
  this._initBehaviors();
  this._buildEventProxies();
  this.initialize.apply(this, arguments);
  if (this._isDestroyed || this._isDestroying) {
    return;
  }
  this._initStateEvents();
  this.getEmptyRegion();
  this.delegateEntityEvents();
  this._triggerEventOnBehaviors("initialize", this, options);
};
Object.assign(CollectionView$1, {
  extend: extend2,
  setRenderer: setRenderer$1,
  setDomApi: setDomApi$1,
  setEventDelegator: setEventDelegator$1,
  setDataApi: setDataApi$1,
  setStateApi: setStateApi$1
});
Object.assign(CollectionView$1.prototype, ViewMixin, {
  cidPrefix: "mncv",
  sortWithCollection: true,
  _initChildViewStorage() {
    this._children = new Container(this.Data);
    this.children = new Container(this.Data);
  },
  getEmptyRegion() {
    if (this._isDestroyed && this._emptyRegion) {
      return this._emptyRegion;
    }
    const emptyEl = this.container || this.el;
    if (this._emptyRegion && !this._emptyRegion.isDestroyed()) {
      this._emptyRegion._setElement(emptyEl);
      return this._emptyRegion;
    }
    const RegionClass = this.RegionClass || Region$1;
    this._emptyRegion = new RegionClass({
      el: emptyEl,
      replaceElement: false
    });
    this._emptyRegion._parentView = this;
    return this._emptyRegion;
  },
  _initialEvents() {
    if (this._isRendered || this._dataObserverCleanup) {
      return;
    }
    this._dataObserverCleanup = this.Data.observeCollection(this.collection, this._onCollectionChange, this);
  },
  _onCollectionChange(change) {
    if (this._isDestroying || this._isDestroyed) {
      return;
    }
    const previous = this._collectionObservedSnapshot || this._collectionSnapshot;
    const current = buildCollectionSnapshot(this.Data, this.collection, previous.models);
    const normalized = normalizeCollectionChange(change, previous, current);
    const notification = {
      change: normalized,
      snapshot: current
    };
    this._collectionObservedSnapshot = current;
    if (this._collectionChangeQueue) {
      this._collectionChangeQueue.push(notification);
      return;
    }
    const queue = this._collectionChangeQueue = [notification];
    try {
      while (queue.length) {
        const {
          change: pendingChange,
          snapshot
        } = queue[0];
        if (pendingChange.kind === "reorder") {
          this._onCollectionReorder();
        } else if (pendingChange.kind === "reset") {
          this._onCollectionReset(snapshot);
        } else {
          this._onCollectionUpdate(pendingChange);
        }
        this._collectionSnapshot = snapshot;
        queue.shift();
      }
    } finally {
      this._collectionChangeQueue = void 0;
      this._collectionObservedSnapshot = void 0;
    }
  },
  _onCollectionReorder() {
    if (this._isDestroying || this._isDestroyed) {
      return;
    }
    if (!this.sortWithCollection) {
      return;
    }
    this.sort();
  },
  _onCollectionReset(snapshot) {
    if (this._isDestroying || this._isDestroyed) {
      return;
    }
    this._destroyChildren();
    this._addChildModels(snapshot.entries);
    this.sort();
  },
  _onCollectionUpdate(changes) {
    if (this._isDestroying || this._isDestroyed) {
      return;
    }
    const replacementEntries = [];
    for (const {
      key,
      previous,
      current
    } of changes.updated) {
      if (previous === current) {
        continue;
      }
      const view = this._children.findByKey(key);
      if (view) {
        replacementEntries.push({
          current,
          view
        });
      }
    }
    const replacementViews = replacementEntries.map(({
      current
    }) => this._createChildView(current));
    const removedViews = [];
    let replacementIndex = 0;
    for (const {
      key
    } of changes.removed) {
      const view = this._children.findByKey(key);
      if (!view) {
        continue;
      }
      this._removeChild(view);
      removedViews.push(view);
    }
    for (const {
      model,
      key
    } of changes.added) {
      if (this._children.findByKey(key)?.model === model) {
        continue;
      }
      const view = this._createChildView(model);
      this._addChild(view);
    }
    for (const {
      view
    } of replacementEntries) {
      const childIndex = this._children.findIndexByView(view);
      this._removeChild(view);
      removedViews.push(view);
      const replacementView = replacementViews[replacementIndex++];
      this._addChild(replacementView, childIndex);
    }
    this._detachChildren(removedViews);
    this.sort();
    this._removeChildViews(removedViews);
  },
  _setChildrenFromSnapshot(snapshot) {
    const sourceViews = snapshot.entries.map(({
      key
    }) => this._children.findByKey(key)).filter(Boolean);
    const sourceViewSet = new Set(sourceViews);
    const manualViews = this._children._views.filter((view) => !sourceViewSet.has(view));
    const views = sourceViews.concat(manualViews);
    this._children._set(views);
  },
  _removeChild(view) {
    this.triggerMethod("before:remove:child", this, view);
    this.children._remove(view);
    this._children._remove(view);
    this.triggerMethod("remove:child", this, view);
  },
  _addChildModels(entries) {
    for (const {
      model
    } of entries) {
      this._addChild(this._createChildView(model));
    }
  },
  _createChildView(model) {
    const ChildView = this._getChildView(model);
    const childViewOptions = this._getChildViewOptions(model);
    const view = this.buildChildView(model, ChildView, childViewOptions);
    return view;
  },
  _addChild(view, index, deferred) {
    this.triggerMethod("before:add:child", this, view);
    this._setupChildView(view);
    this._children._add(view, index);
    this.children._add(view, index);
    if (deferred) {
      view._isShown = isElAttached(view.el, this.Dom, this.el) && (!this._isAttached || this.monitorViewEvents === false || view._isAttached);
    }
    this.triggerMethod("add:child", this, view);
  },
  _getChildView(child) {
    const childView = this.childView;
    if (!childView) {
      throw new MarionetteError({
        code: "MN0011",
        name: classErrorName$1,
        message: 'A "childView" must be specified'
      });
    }
    return this._getView(childView, child);
  },
  _getView(view, child) {
    if (isViewClass(view)) {
      return view;
    }
    return view.call(this, child);
  },
  _getChildViewOptions(child) {
    if (typeof this.childViewOptions === "function") {
      return this.childViewOptions(child);
    }
    return this.childViewOptions;
  },
  buildChildView(child, ChildViewClass, childViewOptions) {
    const options = childViewOptions == null ? {
      model: child
    } : {
      model: child,
      ...childViewOptions
    };
    return new ChildViewClass(options);
  },
  _setupChildView(view) {
    view._parent = this;
    view.on("destroy", this.removeChildView, this);
    this._proxyChildViewEvents(view);
  },
  _getImmediateChildren() {
    const children = this.children._views.filter((view) => view._isShown);
    const emptyView2 = this._emptyRegion?.currentView;
    return emptyView2 ? [...children, emptyView2] : children;
  },
  render() {
    if (this._isDestroyed) {
      return this;
    }
    this.triggerMethod("before:render", this);
    this._destroyChildren();
    if (this.collection != null) {
      this._collectionSnapshot = buildCollectionSnapshot(this.Data, this.collection);
      this._addChildModels(this._collectionSnapshot.entries);
      this._initialEvents();
    }
    const template = this.getTemplate();
    if (template) {
      this._renderTemplate(template);
      this.bindUIElements();
    }
    this._getChildViewContainer();
    this.sort();
    this._isRendered = true;
    this.triggerMethod("render", this);
    return this;
  },
  _getChildViewContainer() {
    const childViewContainer = getValue(this, "childViewContainer");
    this.container = childViewContainer ? this.$(childViewContainer)[0] : this.el;
    if (!this.container) {
      throw new MarionetteError({
        code: "MN0013",
        name: classErrorName$1,
        message: `The specified "childViewContainer" was not found: ${childViewContainer}`
      });
    }
  },
  sort() {
    this._sortChildren();
    this.filter();
    return this;
  },
  _sortChildren() {
    if (!this._children.length) {
      return;
    }
    let viewComparator = this.getComparator();
    const notification = this._collectionChangeQueue?.[0];
    if (viewComparator) {
      this.triggerMethod("before:sort", this);
    }
    if (notification && this.sortWithCollection && viewComparator !== defaultViewComparator && notification.change.kind !== "reset") {
      this._setChildrenFromSnapshot(notification.snapshot);
    }
    if (!viewComparator) {
      return;
    }
    if (viewComparator === defaultViewComparator && this._children.length) {
      const indexByModel = /* @__PURE__ */ new Map();
      const models = notification ? notification.snapshot.entries.map((entry) => entry.model) : this.Data.models(this.collection);
      for (let index = 0; index < models.length; index++) {
        indexByModel.set(models[index], index);
      }
      viewComparator = (view) => indexByModel.get(view.model) ?? -1;
    }
    this._children._sort(viewComparator, this);
    this.triggerMethod("sort", this);
  },
  setComparator(comparator, {
    preventRender
  } = {}) {
    const comparatorChanged = this.viewComparator !== comparator;
    const shouldSort = comparatorChanged && !preventRender;
    this.viewComparator = comparator;
    if (shouldSort) {
      this.sort();
    }
    return this;
  },
  removeComparator(options) {
    return this.setComparator(null, options);
  },
  getComparator() {
    if (this.viewComparator) {
      return this.viewComparator;
    }
    if (!this.sortWithCollection || this.viewComparator === false || this.collection == null) {
      return false;
    }
    return this._viewComparator;
  },
  _viewComparator(view) {
    return this.Data.models(this.collection).indexOf(view.model);
  },
  filter() {
    if (this._isDestroyed) {
      return this;
    }
    this._filterChildren();
    this._renderChildren();
    return this;
  },
  _filterChildren() {
    if (!this._children.length) {
      return;
    }
    const viewFilter = this._getFilter();
    if (!viewFilter) {
      const shouldReset = this.children.length !== this._children.length;
      this.children._set(this._children._views, shouldReset);
      return;
    }
    this.triggerMethod("before:filter", this);
    const attachViews = [];
    const detachViews = [];
    const children = this._children._views;
    const length = children.length;
    for (let index = 0; index < length; index++) {
      const view = children[index];
      (viewFilter.call(this, view, index, children) ? attachViews : detachViews).push(view);
    }
    this._detachChildren(detachViews);
    this.children._set(attachViews, true);
    this.triggerMethod("filter", this, attachViews, detachViews);
  },
  _getFilter() {
    const viewFilter = this.getFilter();
    if (!viewFilter) {
      return false;
    }
    if (typeof viewFilter === "function") {
      return viewFilter;
    }
    if (typeof viewFilter === "string") {
      return (view) => view.model != null && this.Data.has(view.model, viewFilter) && this.Data.get(view.model, viewFilter);
    }
    return modelAttributesMatcher(this.Data, viewFilter);
  },
  getFilter() {
    return this.viewFilter;
  },
  setFilter(filter, {
    preventRender
  } = {}) {
    const filterChanged = this.viewFilter !== filter;
    const shouldRender = filterChanged && !preventRender;
    this.viewFilter = filter;
    if (shouldRender) {
      this.filter();
    }
    return this;
  },
  removeFilter(options) {
    return this.setFilter(null, options);
  },
  _detachChildren(detachingViews) {
    const length = detachingViews.length;
    for (let index = 0; index < length; index++) {
      this._detachChildView(detachingViews[index]);
    }
  },
  _detachChildView(view) {
    const shouldTriggerDetach2 = view._isAttached && this.monitorViewEvents !== false;
    if (shouldTriggerDetach2) {
      view.triggerMethod("before:detach", view);
    }
    this.detachHtml(view);
    if (shouldTriggerDetach2) {
      view._isAttached = false;
      view.triggerMethod("detach", view);
    }
    view._isShown = false;
  },
  detachHtml(view) {
    this.Dom.detachEl(view.el);
  },
  _renderChildren() {
    const views = this.children._views;
    this.triggerMethod("before:render:children", this, views);
    if (this.isEmpty()) {
      this._showEmptyView();
    } else {
      this._destroyEmptyView();
      const documentEl = this.container.ownerDocument;
      const activeElement = documentEl.activeElement;
      const selection = activeElement && typeof activeElement.selectionStart === "number" && {
        end: activeElement.selectionEnd,
        start: activeElement.selectionStart,
        direction: activeElement.selectionDirection
      };
      for (const view of views) {
        renderView(view);
      }
      const attaching = views.filter((view) => !view._isShown || view.el.parentNode !== this.container);
      if (attaching.length) {
        this._attachChildren(this._getBuffer(attaching), attaching);
      }
      if (attaching.length !== views.length && attaching.every((view) => view.el.parentNode === this.container)) {
        let childEls;
        let first = this.container.firstChild;
        let last = this.container.lastChild;
        let start = 0;
        let end = views.length - 1;
        while (start <= end) {
          const firstEl = views[start].el;
          if (first !== firstEl) {
            childEls ||= new Set(views.map((view) => view.el));
            while (first && !childEls.has(first)) {
              first = first.nextSibling;
            }
          }
          if (firstEl === first) {
            first = first.nextSibling;
            start++;
            continue;
          }
          while (last && !childEls.has(last)) {
            last = last.previousSibling;
          }
          const lastEl = views[end].el;
          if (lastEl === last) {
            last = last.previousSibling;
            end--;
          } else if (lastEl === first) {
            first = first.nextSibling;
            this.Dom.moveEl(lastEl, this.container, last.nextSibling);
            end--;
          } else if (firstEl === last) {
            last = last.previousSibling;
            this.Dom.moveEl(firstEl, this.container, first);
            start++;
          } else {
            this.Dom.moveEl(firstEl, this.container, first);
            start++;
          }
        }
      }
      if (activeElement && activeElement.isConnected && documentEl.activeElement !== activeElement && views.some((view) => view.el.contains(activeElement))) {
        activeElement.focus({
          preventScroll: true
        });
        if (selection) {
          activeElement.setSelectionRange(selection.start, selection.end, selection.direction);
        }
      }
    }
    this.triggerMethod("render:children", this, views);
  },
  _getBuffer(views) {
    const elBuffer = this.Dom.createBuffer();
    const length = views.length;
    for (let index = 0; index < length; index++) {
      const view = views[index];
      view._isShown = true;
      this.Dom.appendContents(elBuffer, view.el);
    }
    return elBuffer;
  },
  _attachChildren(els, views) {
    const shouldTriggerAttach2 = this._isAttached && this.monitorViewEvents !== false;
    views = shouldTriggerAttach2 ? views : [];
    const beforeAttachLength = views.length;
    for (let index = 0; index < beforeAttachLength; index++) {
      const view = views[index];
      if (view._isAttached) {
        continue;
      }
      view.triggerMethod("before:attach", view);
    }
    this.attachHtml(els, this.container);
    const attachLength = views.length;
    for (let index = 0; index < attachLength; index++) {
      const view = views[index];
      if (view._isAttached) {
        continue;
      }
      view._isAttached = true;
      view.triggerMethod("attach", view);
    }
  },
  attachHtml(els, container) {
    this.Dom.appendContents(container, els);
  },
  isEmpty() {
    return !this.children.length;
  },
  _showEmptyView() {
    for (const view of this.children._views) {
      if (view._isShown) {
        this._detachChildView(view);
      }
    }
    const EmptyView = this._getEmptyView();
    if (!EmptyView) {
      this._destroyEmptyView();
      return;
    }
    const options = this._getEmptyViewOptions();
    const emptyRegion = this.getEmptyRegion();
    emptyRegion.show(new EmptyView(options));
  },
  _getEmptyView() {
    const emptyView2 = this.emptyView;
    if (emptyView2 == null || emptyView2 === false) {
      return;
    }
    if (isViewClass(emptyView2)) {
      return emptyView2;
    }
    return emptyView2.call(this);
  },
  _destroyEmptyView() {
    const emptyRegion = this.getEmptyRegion();
    if (emptyRegion.hasView()) {
      emptyRegion.empty();
    }
  },
  _getEmptyViewOptions() {
    const emptyViewOptions = this.emptyViewOptions || this.childViewOptions;
    if (typeof emptyViewOptions === "function") {
      return emptyViewOptions.call(this);
    }
    return emptyViewOptions;
  },
  swapChildViews(view1, view2) {
    if (!this._children.hasView(view1) || !this._children.hasView(view2)) {
      throw new MarionetteError({
        code: "MN0015",
        name: classErrorName$1,
        message: "Both views must be children of the collection view to swap."
      });
    }
    this._children._swap(view1, view2);
    const el1 = view1.el;
    const el2 = view2.el;
    const parent1 = el1.parentNode;
    const parent2 = el2.parentNode;
    if (el1 !== el2 && parent1 && parent2) {
      const next1 = el1.nextSibling;
      const next2 = el2.nextSibling;
      if (el2 !== next1) {
        this.Dom.moveEl(el2, parent1, next1);
      }
      if (el1 !== next2) {
        this.Dom.moveEl(el1, parent2, next2);
      }
    }
    if (this.children.hasView(view1) !== this.children.hasView(view2)) {
      this.filter();
    } else {
      this.children._swap(view1, view2);
    }
    return this;
  },
  addChildView(view, index, options = {}) {
    if (this._isDestroying || this._isDestroyed) {
      return view;
    }
    if (!view || view._isDestroyed) {
      return view;
    }
    if (view._parent) {
      throw new MarionetteError({
        code: "MN0003",
        name: classErrorName$1,
        message: "View is already managed by an Application, Region, or CollectionView"
      });
    }
    const indexType = typeof index;
    if (index !== null && (indexType === "object" || indexType === "function")) {
      options = index;
    }
    if (options.index != null) {
      index = options.index;
    }
    if (!this._isRendered) {
      this.render();
    }
    const childIndex = typeof index === "number" ? index : void 0;
    this._addChild(view, childIndex, options.preventRender);
    if (options.preventRender) {
      if (view._parent === this && this.children.hasView(view) && (view._isShown || isElAttached(view.el, this.Dom, this.el))) {
        view._isShown = true;
        if (this._isAttached && this.monitorViewEvents !== false && !view._isAttached) {
          view.triggerMethod("before:attach", view);
          view._isAttached = true;
          view.triggerMethod("attach", view);
        }
      }
      return view;
    }
    if (childIndex !== void 0) {
      this._renderChildren();
    } else {
      this.sort();
    }
    return view;
  },
  detachChildView(view) {
    this.removeChildView(view, {
      shouldDetach: true
    });
    return view;
  },
  removeChildView(view, options) {
    if (!view || !this._children.hasView(view)) {
      return view;
    }
    this._removeChildView(view, options);
    this._removeChild(view);
    if (this.isEmpty()) {
      this._showEmptyView();
    }
    return view;
  },
  _removeChildViews(views) {
    for (const view of views) {
      this._removeChildView(view);
    }
  },
  _removeChildView(view, {
    shouldDetach: shouldDetach2
  } = {}) {
    view.off("destroy", this.removeChildView, this);
    shouldDetach2 ? this._detachChildView(view) : this._destroyChildView(view);
    this.stopListening(view);
    view._parent = void 0;
  },
  _destroyChildView(view) {
    if (view._isDestroyed) {
      return;
    }
    const shouldDisableEvents = this.monitorViewEvents === false;
    destroyView(view, shouldDisableEvents);
  },
  _removeChildren() {
    const emptyRegion = this.getEmptyRegion();
    this._destroyChildren();
    emptyRegion.destroy();
  },
  _destroyChildren() {
    if (!this._children.length) {
      return;
    }
    this.triggerMethod("before:destroy:children", this);
    const children = this._children._views;
    const container = this.container;
    if (this.monitorViewEvents === false && canDetachContents(container, children)) {
      this.Dom.detachContents(container);
    }
    this._removeChildViews(children);
    this._children._init();
    this.children._init();
    this.triggerMethod("destroy:children", this);
  }
});
var defaultViewComparator = CollectionView$1.prototype._viewComparator;
var ClassOptions$1 = ["collectionEvents", "events", "modelEvents", "stateEvents", "triggers", "ui"];
var Behavior$1 = function(options, view) {
  this.view = view;
  this._setOptions(options, ClassOptions$1);
  this.cid = uniqueId(this.cidPrefix);
  this._initViewEvents();
  this.el = view.el;
  this._initState(options);
  this.ui = {
    ...getValue(this, "ui"),
    ...getUIBindings.call(view)
  };
  this.listenTo(view, "all", this.triggerMethod);
  this.initialize.apply(this, arguments);
  this._initStateEvents();
  if (this._isDestroyed) {
    return;
  }
  this._delegateViewEvents(this.view);
};
Object.assign(Behavior$1, {
  extend: extend2,
  setEventDelegator: setEventDelegator$1,
  setStateApi: setStateApi$1
});
Object.assign(Behavior$1.prototype, CommonMixin, DelegateEntityEventsMixin, StateMixin, UIMixin, ViewEventsMixin, {
  cidPrefix: "mnb",
  $() {
    return this.view.$.apply(this.view, arguments);
  },
  destroy() {
    this._isDestroyed = true;
    this._undelegateViewEvents();
    this._destroyState();
    this.stopListening();
    this.view._removeBehavior(this);
    this._undelegateEntityEvents();
    return this;
  },
  bindUIElements() {
    if (this.view._isDestroying || this.view._isDestroyed) {
      return this;
    }
    this._bindUIElements();
    return this;
  },
  unbindUIElements() {
    this._unbindUIElements();
    return this;
  },
  getUI(name) {
    return this._getUI(name);
  },
  delegateEntityEvents() {
    if (this.view._isDestroying || this.view._isDestroyed) {
      return this;
    }
    this._delegateEntityEvents(this.view.model, this.view.collection, this.view.Data);
    return this;
  },
  undelegateEntityEvents() {
    this._undelegateEntityEvents();
    return this;
  }
});
var ClassOptions = ["channelName", "radioEvents", "radioRequests", "region", "regionClass", "stateEvents", "viewEvents"];
var classErrorName = "ApplicationError";
var Application$1 = function(options) {
  this._setOptions(options, ClassOptions);
  this.cid = uniqueId(this.cidPrefix);
  this.preinitialize.apply(this, arguments);
  this._initRegion();
  this._initRadio();
  this._initState(options);
  const declaration = this.getOption("childApps");
  const childApps = typeof declaration === "function" ? declaration.call(this) : declaration;
  if (childApps) {
    for (const [name, ChildApp] of Object.entries(childApps)) {
      this.addChildApp(name, new ChildApp());
    }
  }
  this.initialize.apply(this, arguments);
  this._initStateEvents(isApplicationRunning);
};
function isApplicationRunning(application) {
  return application._isRunning;
}
function throwApplicationOwnershipConflict(message) {
  throw new MarionetteError({
    code: "MN0031",
    name: classErrorName,
    message
  });
}
function isTerminal(application) {
  return application._isDestroying || application._isDestroyed;
}
function hasStoppingOwner(application) {
  let owner = application._parentApp;
  while (owner) {
    if (isTerminal(owner) || owner._isStopping) {
      return true;
    }
    owner = owner._parentApp;
  }
  return false;
}
function isSameChildApp(owner, name, application) {
  return application._parentApp === owner && application._name === name && owner._childApps?.get(name) === application;
}
function assertChildAppCanRegister(owner, name, application) {
  if (name.length === 0) {
    throwApplicationOwnershipConflict("A child Application name must be a non-empty string.");
  }
  if (application[runtimeId] !== owner[runtimeId]) {
    throwApplicationOwnershipConflict("A child Application must belong to the same Marionette runtime as its owner.");
  }
  if (isSameChildApp(owner, name, application)) {
    return;
  }
  if (application === owner) {
    throwApplicationOwnershipConflict("An Application cannot own itself.");
  }
  if (application._parentApp !== void 0) {
    throwApplicationOwnershipConflict("An Application instance cannot be registered with more than one owner or name.");
  }
  if (owner._childApps?.has(name)) {
    throwApplicationOwnershipConflict(`Child Application name "${name}" is already registered.`);
  }
  let parent = owner;
  while (parent) {
    if (parent === application) {
      throwApplicationOwnershipConflict("A child Application cannot be an ancestor of its owner.");
    }
    parent = parent._parentApp;
  }
}
function removeChildAppReference(owner, name, application) {
  owner._childApps.delete(name);
  application._parentApp = void 0;
  application._name = void 0;
  if (owner._childApps.size === 0) {
    owner._childApps = void 0;
  }
}
function destroyChildApps(application, options) {
  for (const child of application._childApps.values()) {
    child.destroy(options);
  }
}
function releasePreparedView(application) {
  const view = application._preparedView;
  if (!view) {
    return;
  }
  application._preparedView = void 0;
  view.off("destroy", onPreparedViewDestroyed, application);
  if (view._parent === application) {
    view._parent = void 0;
  }
  return view;
}
function onPreparedViewDestroyed() {
  releasePreparedView(this);
}
function releaseDisplayedView(application, view = application._displayedView, region = application.getRegion()) {
  if (!view || application._displayedView !== view) {
    return;
  }
  application._displayedView = void 0;
  region?.off("empty", onDisplayedRegionEmpty, application);
  return view;
}
function onDisplayedRegionEmpty(region, view) {
  releaseDisplayedView(this, view, region);
}
function emptyView(application, options) {
  releasePreparedView(application)?.destroy();
  const region = application.getRegion();
  const displayed = releaseDisplayedView(application);
  if (region?.currentView && (application._ownsRegion || region.currentView === displayed)) {
    region.empty(options);
  }
}
function cancelStart(application) {
  const pending = application._pendingStart;
  if (!pending) {
    return;
  }
  application._pendingStart = void 0;
  pending.resolve(false);
  pending.controller.abort();
}
function replaceStartRegion(application, region) {
  if (region === application._region) {
    return;
  }
  if (region[runtimeId] !== application[runtimeId]) {
    throw new MarionetteError({
      code: "MN0030",
      name: "RegionError",
      message: "A Region instance must belong to the same Marionette runtime as its owner."
    });
  }
  const current = application._region;
  const owned = application._ownsRegion;
  const displayed = releaseDisplayedView(application);
  if (displayed && current?.currentView === displayed) {
    current.empty();
  }
  if (owned) {
    current?.destroy();
  }
  if (isTerminal(application)) {
    return;
  }
  application._region = region;
  application._ownsRegion = false;
}
async function prepareApplication(application, pending, options, region) {
  if (application._pendingStart !== pending) {
    return false;
  }
  if (region) {
    replaceStartRegion(application, region);
  }
  if (application._pendingStart !== pending) {
    return false;
  }
  application.triggerMethod("before:start", application, options);
  if (application._pendingStart !== pending) {
    return false;
  }
  const result = await application.prepareStart?.(options, {
    signal: pending.controller.signal
  });
  if (application._pendingStart !== pending) {
    return false;
  }
  application._pendingStart = void 0;
  application._isRunning = true;
  application.triggerMethod("start", application, options, result);
  return true;
}
function beginStart(application, options, region) {
  const previous = application._pendingStart;
  const {
    promise,
    resolve,
    reject
  } = Promise.withResolvers();
  const pending = {
    controller: new AbortController(),
    promise,
    resolve
  };
  application._pendingStart = pending;
  previous?.resolve(false);
  previous?.controller.abort();
  prepareApplication(application, pending, options, region).then(resolve, (error) => {
    if (application._pendingStart === pending) {
      application._pendingStart = void 0;
    }
    reject(error);
  });
  return promise;
}
function stopApplication(application, options, notify = application._isRunning || !!application._pendingStart) {
  if (application._isStopping) {
    return;
  }
  application._isStopping = true;
  cancelStart(application);
  if (application._isDestroyed) {
    return;
  }
  if (notify) {
    application.triggerMethod("before:stop", application, options);
  }
  application._childApps?.forEach((child) => child.stop(options));
  if (application._isDestroyed) {
    return;
  }
  application._isRunning = false;
  emptyView(application, options);
  application._isStopping = false;
  if (notify && !application._isDestroyed) {
    application.triggerMethod("stop", application, options);
  }
}
var ApplicationBase = /* @__PURE__ */ ((methods) => {
  Object.assign(Application$1, {
    extend: extend2,
    setStateApi: setStateApi$1
  });
  Object.assign(Application$1.prototype, CommonMixin, DestroyMixin, RadioMixin, StateMixin, methods);
  Object.defineProperty(Application$1.prototype, runtimeId, {
    value: defaultRuntimeId
  });
  return Application$1;
})({
  preinitialize() {
  },
  cidPrefix: "mna",
  _isRunning: false,
  isRunning() {
    return isApplicationRunning(this);
  },
  start(options) {
    if (isTerminal(this) || this._isStopping || hasStoppingOwner(this)) {
      return Promise.resolve(false);
    }
    if (this._isRunning) {
      return Promise.resolve(true);
    }
    return this._pendingStart?.promise || beginStart(this, options, options?.region);
  },
  stop(options) {
    if (!isTerminal(this)) {
      stopApplication(this, options);
    }
    return true;
  },
  restart(options) {
    if (isTerminal(this) || this._isStopping || hasStoppingOwner(this)) {
      return Promise.resolve(false);
    }
    return beginStart(this, options);
  },
  destroy(options) {
    if (isTerminal(this)) {
      return true;
    }
    const notifyStop = this._isRunning || !!this._pendingStart;
    this._isDestroying = true;
    this._isRunning = false;
    stopApplication(this, options, notifyStop);
    if (this._isStopping) {
      this._childApps?.forEach((child) => child.stop(options));
      emptyView(this, options);
    }
    this.triggerMethod("before:destroy", this, options);
    if (this._childApps) {
      destroyChildApps(this, options);
    }
    if (this._ownsRegion) {
      this._region?.destroy(options);
    }
    delete this._region;
    delete this._ownsRegion;
    this._isDestroyed = true;
    if (this._parentApp) {
      removeChildAppReference(this._parentApp, this._name, this);
    }
    this._destroyRadio();
    this._destroyState();
    this.triggerMethod("destroy", this, options);
    this.stopListening();
    this.off();
    return true;
  },
  addChildApp(name, application) {
    if (isTerminal(this)) {
      return application;
    }
    if (application[runtimeId] === this[runtimeId] && isTerminal(application)) {
      return application;
    }
    assertChildAppCanRegister(this, name, application);
    if (isSameChildApp(this, name, application)) {
      return application;
    }
    const children = this._childApps || (this._childApps = /* @__PURE__ */ new Map());
    application._parentApp = this;
    application._name = name;
    children.set(name, application);
    return application;
  },
  removeChildApp(name, options) {
    const application = this.getChildApp(name);
    application?.destroy(options);
    return application;
  },
  hasChildApp(name) {
    return !!this._childApps?.has(name);
  },
  getChildApp(name) {
    return this._childApps?.get(name);
  },
  getChildApps() {
    const applications = {};
    this._childApps?.forEach((application, name) => {
      setProperty(applications, name, application);
    });
    return applications;
  },
  getName() {
    return this._name;
  },
  regionClass: Region$1,
  _initRegion() {
    const region = this.region;
    if (!region) {
      return;
    }
    const defaults = {
      [runtimeId]: this[runtimeId],
      regionClass: this.regionClass
    };
    this._region = buildRegion(region, defaults);
    if (!(region instanceof Region$1)) {
      this._ownsRegion = true;
    }
  },
  getRegion() {
    return this._region;
  },
  setView(view) {
    if (isTerminal(this)) {
      return view;
    }
    if (view._isDestroyed) {
      throw new MarionetteError({
        code: "MN0007",
        name: "ApplicationError",
        message: `View (cid: "${view.cid}") has already been destroyed and cannot be used.`
      });
    }
    if (view._parent && view !== this._preparedView && view !== this._displayedView) {
      throw new MarionetteError({
        code: "MN0003",
        name: "ApplicationError",
        message: "View is already managed by an Application, Region, or CollectionView"
      });
    }
    const declaration = this._viewEventViews?.has(view) ? void 0 : getValue(this, "viewEvents");
    const bindings = declaration && normalizeBindings(this, declaration);
    if (view !== this._preparedView) {
      releasePreparedView(this)?.destroy();
      if (isTerminal(this)) {
        return view;
      }
      if (view !== this._displayedView) {
        this._preparedView = view;
        view._parent = this;
        view.on("destroy", onPreparedViewDestroyed, this);
      }
    }
    if (bindings) {
      this.listenTo(view, bindings);
      (this._viewEventViews || (this._viewEventViews = /* @__PURE__ */ new WeakSet())).add(view);
    }
    return view;
  },
  showView(view, ...args) {
    if (isTerminal(this)) {
      return view;
    }
    if (view) {
      this.setView(view);
    }
    if (isTerminal(this)) {
      return view;
    }
    const root = this.getView();
    if (!root) {
      return;
    }
    const region = this.getRegion();
    if (!region) {
      throw new MarionetteError({
        code: "MN0041",
        name: "ApplicationError",
        message: "Configure the Application region before calling showView() with a root View."
      });
    }
    if (root === region.currentView) {
      return root;
    }
    root._parent = void 0;
    region.show(root, ...args);
    if (region.currentView === root) {
      releasePreparedView(this);
      this._displayedView = root;
      region.on("empty", onDisplayedRegionEmpty, this);
    } else {
      root._parent = this;
    }
    return root;
  },
  getView() {
    return this._preparedView || this._displayedView;
  }
});
var version = "5.2.1";
function copyApi(api) {
  return {
    ...api
  };
}
var DefaultDataApi = copyApi(DataApi);
var DefaultDomApi = copyApi(DomApi);
var DefaultEventDelegator = copyApi(EventDelegator);
var DefaultStateApi = copyApi(StateApi);
function composeClass(BaseClass, properties) {
  return BaseClass.extend(properties);
}
function setClassReference(Class, name, value) {
  Object.defineProperty(Class.prototype, name, {
    configurable: true,
    value,
    writable: true
  });
}
function setDomApiFor(CollectionView2, Region2, View2, mixin) {
  CollectionView2.setDomApi(mixin);
  Region2.setDomApi(mixin);
  View2.setDomApi(mixin);
}
function setDataApiFor(CollectionView2, View2, mixin) {
  CollectionView2.setDataApi(mixin);
  View2.setDataApi(mixin);
}
function setStateApiFor(Application2, Behavior2, CollectionView2, MnObject2, View2, mixin) {
  Application2.setStateApi(mixin);
  Behavior2.setStateApi(mixin);
  CollectionView2.setStateApi(mixin);
  MnObject2.setStateApi(mixin);
  View2.setStateApi(mixin);
}
function setRendererFor(CollectionView2, View2, renderer) {
  CollectionView2.setRenderer(renderer);
  View2.setRenderer(renderer);
}
function setEventDelegatorFor(Behavior2, CollectionView2, View2, delegator) {
  Behavior2.setEventDelegator(delegator);
  CollectionView2.setEventDelegator(delegator);
  View2.setEventDelegator(delegator);
}
var Region = Region$1;
var View = View$1;
var CollectionView = CollectionView$1;
var Behavior = Behavior$1;
var MnObject = MarionetteObject;
var Application = ApplicationBase;
function setDomApi(mixin) {
  setDomApiFor(CollectionView, Region, View, mixin);
}
function setDataApi(mixin) {
  setDataApiFor(CollectionView, View, mixin);
}
function setStateApi(mixin) {
  setStateApiFor(Application, Behavior, CollectionView, MnObject, View, mixin);
}
function setRenderer(renderer) {
  setRendererFor(CollectionView, View, renderer);
}
function setEventDelegator(delegator) {
  setEventDelegatorFor(Behavior, CollectionView, View, delegator);
}
function createMarionette() {
  const Data = copyApi(DefaultDataApi);
  const Dom = copyApi(DefaultDomApi);
  const Delegator = copyApi(DefaultEventDelegator);
  const State = copyApi(DefaultStateApi);
  const runtimeRadio = createRadio();
  const isolatedRuntimeId = {};
  const RuntimeRegion = composeClass(Region$1, {
    Dom
  });
  const RuntimeView = composeClass(View$1, {
    Data,
    Dom,
    EventDelegator: Delegator,
    State,
    _renderHtml: TemplateRenderMixin._renderHtml,
    regionClass: RuntimeRegion
  });
  const RuntimeCollectionView = composeClass(CollectionView$1, {
    Data,
    Dom,
    EventDelegator: Delegator,
    State,
    _renderHtml: TemplateRenderMixin._renderHtml
  });
  const RuntimeBehavior = composeClass(Behavior$1, {
    EventDelegator: Delegator,
    State
  });
  const RuntimeMnObject = composeClass(MarionetteObject, {
    Radio: runtimeRadio,
    State
  });
  const RuntimeApplication = composeClass(ApplicationBase, {
    Radio: runtimeRadio,
    State,
    regionClass: RuntimeRegion
  });
  setClassReference(RuntimeRegion, runtimeId, isolatedRuntimeId);
  setClassReference(RuntimeView, runtimeId, isolatedRuntimeId);
  setClassReference(RuntimeCollectionView, "RegionClass", RuntimeRegion);
  setClassReference(RuntimeApplication, runtimeId, isolatedRuntimeId);
  return {
    Application: RuntimeApplication,
    Behavior: RuntimeBehavior,
    CollectionView: RuntimeCollectionView,
    DataApi: Data,
    DomApi: Dom,
    Events,
    MarionetteError,
    MnObject: RuntimeMnObject,
    Radio: runtimeRadio,
    Region: RuntimeRegion,
    StateApi: State,
    VERSION: version,
    View: RuntimeView,
    extend: extend2,
    monitorViewEvents,
    setDataApi(mixin) {
      setDataApiFor(RuntimeCollectionView, RuntimeView, mixin);
    },
    setDomApi(mixin) {
      setDomApiFor(RuntimeCollectionView, RuntimeRegion, RuntimeView, mixin);
    },
    setEventDelegator(delegator) {
      setEventDelegatorFor(RuntimeBehavior, RuntimeCollectionView, RuntimeView, delegator);
    },
    setRenderer(renderer) {
      setRendererFor(RuntimeCollectionView, RuntimeView, renderer);
    },
    setStateApi(mixin) {
      setStateApiFor(RuntimeApplication, RuntimeBehavior, RuntimeCollectionView, RuntimeMnObject, RuntimeView, mixin);
    }
  };
}

// node_modules/@mnjs/utils/dist/index.js
var getObjectTag2 = Function.call.bind(Object.prototype.toString);
function setProperty2(target, key, value) {
  if (key === "__proto__") {
    Object.defineProperty(target, key, {
      configurable: true,
      enumerable: true,
      value,
      writable: true
    });
  } else {
    target[key] = value;
  }
}
function extendRuntime2(protoProps, staticProps) {
  const parent = this;
  let child;
  if (protoProps && Object.hasOwn(protoProps, "constructor")) {
    child = protoProps.constructor;
  } else {
    child = function() {
      return parent.apply(this, arguments);
    };
  }
  for (const key in parent) {
    setProperty2(child, key, parent[key]);
  }
  Object.defineProperties(child, Object.getOwnPropertyDescriptors({
    ...staticProps
  }));
  child.prototype = Object.create(parent.prototype, Object.getOwnPropertyDescriptors({
    ...protoProps,
    constructor: child
  }));
  child.__super__ = parent.prototype;
  return child;
}
var extend3 = extendRuntime2;
var errorProps2 = ["code", "description", "fileName", "lineNumber", "name", "message", "number", "url"];
var MarionetteError2 = extend3.call(Error, {
  urlRoot: "https://marionettejs.com/docs/",
  url: "",
  constructor: function(options) {
    const nativeError = Reflect.construct(Error, [options.message], new.target ?? this.constructor);
    const error = nativeError;
    const nativeProperties = {};
    const optionProperties = {};
    for (const property of errorProps2) {
      const value = error[property];
      if (property in error) {
        nativeProperties[property] = value;
      }
    }
    const optionSource = Object(options);
    for (const property of errorProps2) {
      const value = optionSource[property];
      if (property in optionSource) {
        optionProperties[property] = value;
      }
    }
    Object.assign(error, nativeProperties, optionProperties);
    error.captureStackTrace(nativeError);
    error.url = typeof error.code === "string" ? `https://marionettejs.com/errors/${encodeURIComponent(error.code)}/` : error.urlRoot + error.url;
    if (!new.target) {
      Object.defineProperties(this, {
        ...Object.getOwnPropertyDescriptors(error),
        stack: {
          value: error.stack,
          writable: true,
          configurable: true
        }
      });
    }
    return error;
  },
  captureStackTrace(fallbackError) {
    if (typeof Error.captureStackTrace !== "function") {
      this.stack = fallbackError.stack;
      return;
    }
    Error.captureStackTrace(this, MarionetteError2);
  },
  toString() {
    return `${this.name}: ${this.message} See: ${this.url}`;
  }
});
var splitter2 = /(^|:)(\w)/gi;
var methodCache2 = /* @__PURE__ */ Object.create(null);
function getEventName2(match, prefix, eventName) {
  return eventName.toUpperCase();
}
var getOnMethodName2 = function(event) {
  if (!methodCache2[event]) {
    methodCache2[event] = "on" + event.replace(splitter2, getEventName2);
  }
  return methodCache2[event];
};
function triggerMethod2(event, ...args) {
  const methodName = getOnMethodName2(event);
  const method = this[methodName];
  let result;
  if (typeof method === "function") {
    result = method.apply(this, args);
  }
  this.trigger.apply(this, arguments);
  return result;
}
function buildEventArgs2(name, callback, context, listener) {
  if (name && typeof name === "object") {
    const eventContext = context === void 0 ? callback : context;
    const eventArgs = [];
    const names = Object.keys(name);
    for (let i = 0; i < names.length; i++) {
      const key = names[i];
      eventArgs.push({
        name: key,
        callback: name[key],
        context: eventContext,
        listener
      });
    }
    return eventArgs;
  }
  return [{
    name,
    callback,
    context,
    listener
  }];
}
function callHandler2(callback, context, args = []) {
  switch (args.length) {
    case 0:
      return callback.call(context);
    case 1:
      return callback.call(context, args[0]);
    case 2:
      return callback.call(context, args[0], args[1]);
    case 3:
      return callback.call(context, args[0], args[1], args[2]);
    default:
      return callback.apply(context, args);
  }
}
function onceWrap2(callback, offCallback) {
  let called = false;
  let result;
  function onceCallback() {
    if (called) {
      return result;
    }
    called = true;
    offCallback(onceCallback);
    result = callback.apply(this, arguments);
    return result;
  }
  onceCallback._callback = callback;
  return onceCallback;
}
var idCounter2 = 0;
function uniqueId2(prefix) {
  const id = `${++idCounter2}`;
  return prefix ? prefix + id : id;
}
var objectKeys3 = Object.keys;
var listening2;
function getKeys3(object) {
  return object == null ? [] : objectKeys3(object);
}
var onApi2 = function({
  events,
  name,
  callback,
  context,
  ctx,
  listener
}) {
  let handlers = Object.hasOwn(events, name) ? events[name] : void 0;
  if (!handlers) {
    handlers = [];
    setProperty2(events, name, handlers);
  }
  handlers.push({
    callback,
    context,
    ctx: context || ctx,
    listener
  });
  return events;
};
var onReducer2 = function(events, {
  name,
  callback,
  context
}) {
  if (!callback) {
    return events;
  }
  const listener = listening2;
  events = onApi2({
    events,
    name,
    callback,
    context,
    ctx: this,
    listener
  });
  if (listener) {
    const listeners = this._rdListeners || (this._rdListeners = {});
    listeners[listener.listenerId] = listener;
    listener.count++;
    listener.interop = false;
  }
  return events;
};
var cleanupListener2 = function({
  obj,
  listeneeId,
  listenerId,
  listeningTo
}) {
  delete listeningTo[listeneeId];
  if (obj._rdListeners) {
    delete obj._rdListeners[listenerId];
  }
};
var offReducer2 = function(events, {
  name,
  callback,
  context
}, relationship) {
  const names = name == null ? getKeys3(events) : [name];
  for (let nameIndex = 0, namesLength = names.length; nameIndex < namesLength; nameIndex++) {
    const key = names[nameIndex];
    const handlers = Object.hasOwn(events, key) ? events[key] : void 0;
    if (!handlers) {
      continue;
    }
    const remaining = [];
    for (let index = 0, length = handlers.length; index < length; index++) {
      const handler = handlers[index];
      if (callback && callback !== handler.callback && callback !== handler.callback._callback || context && context !== handler.context || relationship && relationship !== handler.listener) {
        remaining.push(handler);
        continue;
      }
      if (handler.listener) {
        const listener = handler.listener;
        listener.count--;
        if (!listener.count) {
          cleanupListener2(listener);
        }
      }
    }
    events[key] = remaining;
    if (!events[key].length) {
      delete events[key];
    }
  }
  return events;
};
var getListener2 = function(obj, listenerObj) {
  const listeneeId = obj._rdListenId || (obj._rdListenId = uniqueId2("l"));
  const listeningTo = listenerObj._rdListeningTo || (listenerObj._rdListeningTo = {});
  const listener = listeningTo[listeneeId];
  if (!listener) {
    const listenerId = listenerObj._rdListenId || (listenerObj._rdListenId = uniqueId2("l"));
    listeningTo[listeneeId] = {
      obj,
      listeneeId,
      listenerId,
      listeningTo,
      count: 0,
      interop: true,
      _rdEvents: {}
    };
    return listeningTo[listeneeId];
  }
  return listener;
};
var listenToApi2 = function(name, callback, context, listener) {
  const previousListening = listening2;
  listening2 = listener;
  try {
    listener.obj.on(name, callback, context);
  } finally {
    listening2 = previousListening;
  }
  if (listener.interop) {
    listener._rdEvents = onApi2({
      events: listener._rdEvents,
      name,
      callback,
      context,
      ctx: context
    });
  }
};
function buildOnceMap2(eventArgs, offCallback) {
  const events = {};
  for (let index = 0, length = eventArgs.length; index < length; index++) {
    const {
      name,
      callback
    } = eventArgs[index];
    if (!callback) {
      continue;
    }
    const onceCallback = onceWrap2(callback, (callbackToRemove) => {
      offCallback(name, callbackToRemove);
    });
    setProperty2(events, name, onceCallback);
  }
  return events;
}
var triggerApi2 = function({
  events,
  name,
  args
}) {
  const objEvents = Object.hasOwn(events, name) ? events[name] : void 0;
  const registeredAllEvents = Object.hasOwn(events, "all") ? events.all : void 0;
  const allEvents = objEvents && registeredAllEvents ? registeredAllEvents.slice() : registeredAllEvents;
  if (objEvents) {
    triggerEvents2(objEvents, args);
  }
  if (allEvents) {
    triggerEvents2(allEvents, [name].concat(args));
  }
};
var triggerEvents2 = function(events, args) {
  for (let index = 0, length = events.length; index < length; index++) {
    const {
      callback,
      ctx
    } = events[index];
    callHandler2(callback, ctx, args);
  }
};
function reduceEventArgs2(context, eventArgs, events, reducer) {
  for (let index = 0, length = eventArgs.length; index < length; index++) {
    events = reducer.call(context, events, eventArgs[index]);
  }
  return events;
}
var Events2 = {
  on(name, callback, context) {
    const eventArgs = buildEventArgs2(name, callback, context);
    this._rdEvents = reduceEventArgs2(this, eventArgs, this._rdEvents || {}, onReducer2);
    return this;
  },
  off(name, callback, context) {
    if (!this._rdEvents) {
      return this;
    }
    if (name == null && !context && !callback) {
      this._rdEvents = void 0;
      const listeners = this._rdListeners;
      const listenerIds = getKeys3(listeners);
      for (let index = 0, length = listenerIds.length; index < length; index++) {
        const listenerId = listenerIds[index];
        cleanupListener2(listeners[listenerId]);
      }
      return this;
    }
    const eventArgs = buildEventArgs2(name, callback, context);
    this._rdEvents = reduceEventArgs2(void 0, eventArgs, this._rdEvents, offReducer2);
    return this;
  },
  once(name, callback, context) {
    const eventArgs = buildEventArgs2(name, callback, context);
    const events = buildOnceMap2(eventArgs, this.off.bind(this));
    if (typeof name === "string" && context == null) {
      callback = void 0;
    }
    return this.on(events, callback, context);
  },
  listenTo(obj, name, callback) {
    if (!obj) {
      return this;
    }
    const eventArgs = buildEventArgs2(name, callback, this);
    let listener;
    for (let index = 0, length = eventArgs.length; index < length; index++) {
      const args = eventArgs[index];
      if (!args.callback) {
        continue;
      }
      listener ??= getListener2(obj, this);
      listenToApi2(args.name, args.callback, this, listener);
    }
    return this;
  },
  listenToOnce(obj, name, callback) {
    const eventArgs = buildEventArgs2(name, callback, this);
    const events = buildOnceMap2(eventArgs, this.stopListening.bind(this, obj));
    return this.listenTo(obj, events);
  },
  stopListening(obj, name, callback) {
    const listeningTo = this._rdListeningTo;
    if (!listeningTo) {
      return this;
    }
    const eventArgs = buildEventArgs2(name, callback, this);
    const listenerIds = obj ? [obj._rdListenId] : getKeys3(listeningTo);
    for (let i = 0, listenerIdsLength = listenerIds.length; i < listenerIdsLength; i++) {
      const listener = listeningTo[listenerIds[i]];
      if (!listener) {
        break;
      }
      const source = listener.obj;
      const ownsRelationship = source.off === Events2.off && source._rdListeners?.[listener.listenerId] === listener;
      for (let index = 0, length = eventArgs.length; index < length; index++) {
        const args = eventArgs[index];
        if (ownsRelationship) {
          offReducer2(source._rdEvents, args, listener);
        } else {
          source.off(args.name, args.callback, this);
          if (listener.interop) {
            listener._rdEvents = offReducer2(listener._rdEvents, args);
            if (!getKeys3(listener._rdEvents).length) {
              cleanupListener2(listener);
            }
          }
        }
      }
    }
    return this;
  },
  trigger(name, ...args) {
    const events = this._rdEvents;
    if (!events) {
      return this;
    }
    triggerApi2({
      events,
      name,
      args
    });
    return this;
  },
  triggerMethod: triggerMethod2
};

// node_modules/@mnjs/data/dist/index.js
var modelId = 0;
function getDefaults(model) {
  const defaults = model.defaults;
  return typeof defaults === "function" ? defaults.call(model) : defaults;
}
function noChange(model) {
  if (!model._isDestroyed) {
    model.changed = {};
  }
  return model;
}
function update(model, attributes, options = {}, removed = []) {
  if (model._isDestroyed) {
    return model;
  }
  options = options == null ? {} : options;
  const previous = {};
  const changed = {};
  const changedKeys = [];
  for (const key of removed) {
    if (!Object.hasOwn(model.attributes, key)) {
      continue;
    }
    setProperty2(previous, key, model.attributes[key]);
    setProperty2(changed, key, void 0);
    changedKeys.push(key);
    delete model.attributes[key];
  }
  for (const key of Object.keys(attributes)) {
    const value = attributes[key];
    const hadKey = Object.hasOwn(model.attributes, key);
    if (hadKey && Object.is(model.attributes[key], value)) {
      continue;
    }
    if (hadKey) {
      setProperty2(previous, key, model.attributes[key]);
    }
    setProperty2(changed, key, value);
    changedKeys.push(key);
    setProperty2(model.attributes, key, value);
  }
  if (!changedKeys.length) {
    model.changed = changed;
    return model;
  }
  model.id = model.get(model.idAttribute);
  model.changed = changed;
  const change = {
    ...options,
    changed,
    previous
  };
  for (const key of changedKeys) {
    model.triggerMethod(`change:${key}`, model, changed[key], change);
  }
  model.triggerMethod("change", model, change);
  return model;
}
var Model = function(attributes = {}, options = {}) {
  this.cid = `mnd${++modelId}`;
  this.attributes = {};
  const defaults = getDefaults(this);
  const merged = {
    ...defaults,
    ...attributes
  };
  for (const key of Object.keys(merged)) {
    setProperty2(this.attributes, key, merged[key]);
  }
  this.id = this.get(this.idAttribute);
  this.changed = {};
  this.initialize(attributes, options);
};
Model.extend = extend3;
Object.assign(Model.prototype, Events2, {
  idAttribute: "id",
  _isDestroyed: false,
  initialize() {
  },
  get(key) {
    return Object.hasOwn(this.attributes, key) ? this.attributes[key] : void 0;
  },
  has(key) {
    return Object.hasOwn(this.attributes, key);
  },
  set(key, value, options) {
    if (key == null) {
      return noChange(this);
    }
    const attributes = typeof key === "object" ? key : {
      [key]: value
    };
    return update(this, attributes, typeof key === "object" ? value : options);
  },
  unset(key, options) {
    return key == null ? noChange(this) : update(this, {}, options, [key]);
  },
  clear(options) {
    return update(this, {}, options, Object.keys(this.attributes));
  },
  reset(attributes = {}, options) {
    if (this._isDestroyed) {
      return this;
    }
    const next = {
      ...getDefaults(this),
      ...attributes
    };
    const removed = Object.keys(this.attributes).filter((key) => !Object.hasOwn(next, key));
    return update(this, next, options, removed);
  },
  toObject() {
    return {
      ...this.attributes
    };
  },
  isDestroyed() {
    return this._isDestroyed;
  },
  destroy(options) {
    if (this._isDestroyed) {
      return this;
    }
    this._isDestroyed = true;
    this.triggerMethod("destroy", this, options);
    this.stopListening();
    this.off();
    return this;
  }
});
function asArray(models) {
  if (models == null) {
    return [];
  }
  return Array.isArray(models) ? models : [models];
}
function normalizeOptions(options) {
  return options == null ? {} : options;
}
function sameValueZero2(left, right) {
  return left === right || Number.isNaN(left) && Number.isNaN(right);
}
function assertUniqueModels(models) {
  const knownModels = /* @__PURE__ */ new Set();
  const knownIds = /* @__PURE__ */ new Set();
  for (const model of models) {
    if (knownModels.has(model) || model.id != null && knownIds.has(model.id)) {
      throw new TypeError("@mnjs/data Collection models must have unique instances and ids.");
    }
    knownModels.add(model);
    if (model.id != null) {
      knownIds.add(model.id);
    }
  }
}
function indexModels(models) {
  const identities = /* @__PURE__ */ new Map();
  for (const model of models) {
    identities.set(model.cid, model);
  }
  for (let index = models.length; index--; ) {
    const model = models[index];
    if (model.id != null) {
      identities.set(model.id, model);
    }
  }
  for (const model of models) {
    identities.set(model, model);
  }
  return identities;
}
function replaceModels(collection, models) {
  const preparedModels = asArray(models).map((model) => collection._prepareModel(model));
  assertUniqueModels(preparedModels);
  collection._replaceBindings(collection.models, preparedModels);
  collection.models = preparedModels;
  collection.length = preparedModels.length;
}
var Collection = function(models = [], options = {}) {
  options = normalizeOptions(options);
  this.models = [];
  this.length = 0;
  if (options.model) {
    this.model = options.model;
  }
  replaceModels(this, models);
  this.initialize(models, options);
};
Collection.extend = extend3;
Object.assign(Collection.prototype, Events2, {
  model: Model,
  _isDestroyed: false,
  initialize() {
  },
  _prepareModel(model) {
    const ModelClass = this.model;
    return model instanceof Model ? model : new ModelClass(model);
  },
  _bindModel(model) {
    model.on("all", this._onModelEvent, this);
  },
  _unbindModel(model) {
    model.off("all", this._onModelEvent, this);
  },
  _bindModels(models) {
    for (const model of models) {
      this._bindModel(model);
    }
  },
  _replaceBindings(previousModels, currentModels) {
    let added = currentModels;
    let removed = previousModels;
    if (previousModels.length && currentModels.length) {
      const previous = new Set(previousModels);
      const current = new Set(currentModels);
      added = currentModels.filter((model) => !previous.has(model));
      removed = previousModels.filter((model) => !current.has(model));
    }
    this._bindModels(added);
    for (const model of removed) {
      this._unbindModel(model);
    }
  },
  _onModelEvent(eventName, model, ...args) {
    if (eventName === "destroy") {
      this.remove(model, args[0]);
    }
    this.triggerMethod(eventName, model, ...args);
  },
  at(index) {
    return this.models.at(index);
  },
  get(identity) {
    if (identity == null) {
      return void 0;
    }
    if (identity instanceof Model && this.models.includes(identity)) {
      return identity;
    }
    return this.models.find((model) => sameValueZero2(model.id, identity)) || this.models.find((model) => model.cid === identity);
  },
  indexOf(model) {
    return this.models.indexOf(model);
  },
  forEach(callback, context) {
    this.models.forEach(callback, context);
  },
  map(callback, context) {
    return this.models.map(callback, context);
  },
  add(models, options = {}) {
    options = normalizeOptions(options);
    if (this._isDestroyed) {
      return Array.isArray(models) ? [] : void 0;
    }
    const added = [];
    const knownModels = new Set(this.models);
    const knownIds = /* @__PURE__ */ new Set();
    for (const model of this.models) {
      if (model.id != null) {
        knownIds.add(model.id);
      }
    }
    for (const candidate of asArray(models)) {
      if (!(candidate instanceof Model) && candidate != null && typeof candidate === "object") {
        const idAttribute = this.model.prototype.idAttribute;
        const rawId = Object.hasOwn(candidate, idAttribute) ? candidate[idAttribute] : void 0;
        if (rawId != null && knownIds.has(rawId)) {
          continue;
        }
      }
      const model = this._prepareModel(candidate);
      if (knownModels.has(model) || model.id != null && knownIds.has(model.id)) {
        continue;
      }
      added.push(model);
      knownModels.add(model);
      if (model.id != null) {
        knownIds.add(model.id);
      }
    }
    if (!added.length) {
      return Array.isArray(models) ? added : void 0;
    }
    this._bindModels(added);
    const at2 = Number.isInteger(options.at) ? Math.max(0, Math.min(options.at, this.models.length)) : this.models.length;
    this.models.splice(at2, 0, ...added);
    this.length = this.models.length;
    const change = {
      kind: "update",
      added,
      removed: [],
      updated: []
    };
    for (const model of added) {
      this.triggerMethod("add", model, this, options);
    }
    this.triggerMethod("update", this, {
      ...options,
      changes: change
    });
    return Array.isArray(models) ? added : added[0];
  },
  remove(models, options = {}) {
    options = normalizeOptions(options);
    if (this._isDestroyed) {
      return Array.isArray(models) ? [] : void 0;
    }
    const removed = [];
    const removing = /* @__PURE__ */ new Set();
    const candidates = asArray(models);
    const identities = candidates.length > 1 ? indexModels(this.models) : void 0;
    for (const candidate of candidates) {
      const model = identities ? identities.get(candidate) : this.get(candidate);
      if (!model || removing.has(model)) {
        continue;
      }
      removed.push(model);
      removing.add(model);
    }
    if (!removed.length) {
      return Array.isArray(models) ? removed : void 0;
    }
    const nextModels = this.models.filter((model) => !removing.has(model));
    for (const model of removed) {
      this._unbindModel(model);
    }
    this.models = nextModels;
    this.length = this.models.length;
    const change = {
      kind: "update",
      added: [],
      removed,
      updated: []
    };
    for (const model of removed) {
      this.triggerMethod("remove", model, this, options);
    }
    this.triggerMethod("update", this, {
      ...options,
      changes: change
    });
    return Array.isArray(models) ? removed : removed[0];
  },
  reset(models = [], options = {}) {
    options = normalizeOptions(options);
    if (this._isDestroyed) {
      return this;
    }
    replaceModels(this, models);
    this.triggerMethod("reset", this, options);
    return this;
  },
  move(model, index, options = {}) {
    options = normalizeOptions(options);
    const currentModel = this.get(model);
    if (!currentModel || this._isDestroyed) {
      return void 0;
    }
    if (!Number.isInteger(index)) {
      throw new TypeError("@mnjs/data Collection.move() requires an integer index.");
    }
    const previousIndex = this.models.indexOf(currentModel);
    const nextIndex = Math.max(0, Math.min(index, this.models.length - 1));
    if (previousIndex === nextIndex) {
      return currentModel;
    }
    this.models.splice(previousIndex, 1);
    this.models.splice(nextIndex, 0, currentModel);
    this.triggerMethod("sort", this, options);
    return currentModel;
  },
  sort(comparator = this.comparator, options = {}) {
    options = normalizeOptions(options);
    if (this._isDestroyed) {
      return this;
    }
    if (typeof comparator === "string") {
      this.models.sort((left, right) => {
        const leftValue = left.get(comparator);
        const rightValue = right.get(comparator);
        return leftValue < rightValue ? -1 : leftValue > rightValue ? 1 : 0;
      });
    } else if (typeof comparator === "function") {
      this.models.sort(comparator.bind(this));
    } else {
      return this;
    }
    this.triggerMethod("sort", this, options);
    return this;
  },
  toArray() {
    return this.models.map((model) => model.toObject());
  },
  isDestroyed() {
    return this._isDestroyed;
  },
  destroy(options) {
    if (this._isDestroyed) {
      return this;
    }
    this._isDestroyed = true;
    for (let index = this.models.length; index--; ) {
      this._unbindModel(this.models[index]);
    }
    this.triggerMethod("destroy", this, options);
    this.stopListening();
    this.off();
    return this;
  }
});
Collection.prototype[Symbol.iterator] = function() {
  return this.models[Symbol.iterator]();
};
function subscribe(source, eventName, callback, context) {
  if (typeof source?.on !== "function" || typeof source?.off !== "function") {
    throw new TypeError("@mnjs/data can subscribe only to sources with on() and off().");
  }
  let subscribed = true;
  source.on(eventName, callback, context);
  return function() {
    if (!subscribed) {
      return;
    }
    subscribed = false;
    source.off(eventName, callback, context);
  };
}
var StateApi2 = {
  subscribe,
  disposeOwned(source) {
    source?.destroy?.();
  }
};
var DataApi2 = {
  key(model) {
    return model.cid;
  },
  get(model, property) {
    return model instanceof Model ? model.get(property) : Object.hasOwn(Object(model), property) ? model[property] : void 0;
  },
  has(model, property) {
    return model instanceof Model ? model.has(property) : Object.hasOwn(Object(model), property);
  },
  serialize(model) {
    return model instanceof Model ? model.attributes : model;
  },
  models(collection) {
    if (!(collection instanceof Collection)) {
      throw new TypeError("@mnjs/data DataApi.models() requires a Collection.");
    }
    return collection.models.slice();
  },
  subscribe,
  observeCollection(collection, callback, context) {
    const onUpdate = function(_, {
      changes
    }) {
      callback.call(context, changes);
    };
    const onReset = function() {
      callback.call(context, {
        kind: "reset"
      });
    };
    const onSort = function() {
      callback.call(context, {
        kind: "reorder"
      });
    };
    return subscribe(collection, {
      update: onUpdate,
      reset: onReset,
      sort: onSort
    }, context);
  }
};

// node_modules/@mnjs/html/dist/renderer.js
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
var N = globalThis;
var J = void 0;
var X = N.trustedTypes;
var Y = X ? X.createPolicy("mnjs-html", { createHTML: (t) => t }) : void 0;
var Z = document;
var l = () => Z.createComment("");
var U = (t) => null === t || "object" != typeof t && "function" != typeof t;
var tt = Array.isArray;
var it = (t) => (i, ...s) => ({ _$mnHtmlType$: t, strings: i, values: s });
var html = it(1);
var svg = it(2);
var mathml = it(3);
var noChange2 = /* @__PURE__ */ Symbol.for("mn-html-noChange");
var nothing = /* @__PURE__ */ Symbol.for("mn-html-nothing");
var st = /* @__PURE__ */ new WeakMap();
var et = Z.createTreeWalker(Z, 129);
function nt(t, i) {
  if (!tt(t) || !t.hasOwnProperty("raw")) {
    throw new Error("invalid template strings array");
  }
  return void 0 !== Y ? Y.createHTML(i) : i;
}
var ot = (t, i, s) => "@" === t || /^on/i.test(i) && (void 0 === t || ("." === t ? i === i.toLowerCase() && i in s : i.toLowerCase() in s));
var ht = (t, i) => {
  const s = Z.createElement("template");
  return s.innerHTML = t, s;
};
var rt;
var _installTemplatePreparation = (t) => {
  rt ??= t;
};
function at(t, i, s = t, e) {
  if (i === noChange2) return i;
  let n = void 0 !== e ? s._$13?.[e] : s._$v;
  const o = U(i) ? void 0 : i._$mnHtmlDirective$;
  return n?.constructor !== o && (n?._$notifyDirectiveConnectionChanged?.(false), void 0 === o ? n = void 0 : (n = new o(t), n._$6(t, s, e)), void 0 !== e ? (s._$13 ??= [])[e] = n : s._$v = n), void 0 !== n && (i = at(t, n._$5(t, i.values), n, e)), i;
}
var ct = class {
  constructor(t, i) {
    this._$14 = [], this._$0 = void 0, this._$15 = t, this._$1 = i;
  }
  get parentNode() {
    return this._$1.parentNode;
  }
  get _$7() {
    return this._$1._$7;
  }
  _$16(t) {
    const { el: { content: i }, parts: s } = this._$15, e = (t?.creationScope ?? Z).importNode(i, true);
    et.currentNode = e;
    let n = et.nextNode(), o = 0, h = 0, r = s[0];
    for (; void 0 !== r; ) {
      if (o === r.index) {
        let i2;
        2 === r.type ? i2 = new p(n, n.nextSibling, this, t) : 1 === r.type ? i2 = new r.ctor(n, r.name, r.strings, this, t) : 6 === r.type && (i2 = new gt(n, this, t)), this._$14.push(i2), r = s[++h];
      }
      o !== r?.index && (n = et.nextNode(), o++);
    }
    return et.currentNode = Z, e;
  }
  _$17(t) {
    let i = 0;
    for (const s of this._$14) void 0 !== s && (void 0 !== s.strings ? (s._$9(t, s, i), i += s.strings.length - 2) : s._$9(t[i])), i++;
  }
};
var p = class _p {
  get _$7() {
    return this._$1?._$7 ?? this._$18;
  }
  constructor(t, i, s, e) {
    this.type = 2, this._$2 = nothing, this._$0 = void 0, this._$b = t, this._$c = i, this._$1 = s, this.options = e, this._$18 = e?.isConnected ?? true;
  }
  get parentNode() {
    let t = this._$b.parentNode;
    const i = this._$1;
    return void 0 !== i && 11 === t?.nodeType && (t = i.parentNode), t;
  }
  get startNode() {
    return this._$b;
  }
  get endNode() {
    return this._$c;
  }
  _$9(t, i = this) {
    t = at(this, t, i), U(t) ? t === nothing || null == t || "" === t ? (this._$2 !== nothing && this._$d(), this._$2 = nothing) : t !== this._$2 && t !== noChange2 && this._$19(t) : void 0 !== t._$mnHtmlType$ ? this._$1a(t) : void 0 !== t.nodeType ? this._$1b(t) : ((t2) => tt(t2) || "function" == typeof t2?.[Symbol.iterator])(t) ? this._$1c(t) : this._$19(t);
  }
  _$1d(t) {
    return this._$b.parentNode.insertBefore(t, this._$c);
  }
  _$1b(t) {
    this._$2 !== t && (this._$d(), this._$2 = this._$1d(t));
  }
  _$19(t) {
    if (this._$2 !== nothing && U(this._$2)) {
      const i = this._$b.nextSibling;
      i.data = t;
    } else this._$1b(Z.createTextNode(t));
    this._$2 = t;
  }
  _$1a(t) {
    const { values: i } = t, s = this._$1e(t);
    if (this._$2?._$15 === s) this._$2._$17(i);
    else {
      const t2 = new ct(s, this), e = t2._$16(this.options);
      t2._$17(i), this._$1b(e), this._$2 = t2;
    }
  }
  _$1e(t) {
    let i = st.get(t.strings);
    if (void 0 === i) {
      if (void 0 === rt) throw new Error("MN_HTML_TEMPLATE_PREPARATION: import the public renderer entrypoint.");
      st.set(t.strings, i = rt(t, this.options));
    }
    return i;
  }
  _$1c(t) {
    tt(this._$2) || (this._$d(), this._$2 = []);
    const i = this._$2;
    let s, e = 0;
    for (const n of t) e === i.length ? i.push(s = new _p(this._$1d(l()), this._$1d(l()), this, this.options)) : s = i[e], s._$9(n), e++;
    e < i.length && (this._$d(s && s._$c.nextSibling, e), i.length = e);
  }
  _$d(t = this._$b.nextSibling, i) {
    for (this._$3?.(false, true, i); t !== this._$c; ) {
      const i2 = t.nextSibling;
      t.remove(), t = i2;
    }
  }
  setConnected(t) {
    void 0 === this._$1 && (this._$18 = t, this._$3?.(t));
  }
};
var lt = class {
  get tagName() {
    return this.element.tagName;
  }
  get _$7() {
    return this._$1._$7;
  }
  constructor(t, i, s, e, n) {
    this.type = 1, this._$2 = nothing, this._$0 = void 0, this.element = t, this.name = i, this._$1 = e, this.options = n, s.length > 2 || "" !== s[0] || "" !== s[1] ? (this._$2 = new Array(s.length - 1).fill(new String()), this.strings = s) : this._$2 = nothing;
  }
  _$9(t, i = this, s, e) {
    const n = this.strings;
    let o = false;
    if (void 0 === n) t = at(this, t, i, 0), o = !U(t) || t !== this._$2 && t !== noChange2, o && (this._$2 = t);
    else {
      const e2 = t;
      let h, r;
      for (t = n[0], h = 0; h < n.length - 1; h++) {
        if (r = at(this, e2[s + h], i, h), r === noChange2 && (r = this._$2[h], r === noChange2)) return;
        o ||= !U(r) || r !== this._$2[h], r === nothing ? t = nothing : t !== nothing && (t += (r ?? "") + n[h + 1]), this._$2[h] = r;
      }
    }
    o && !e && this._$1f(t);
  }
  _$1f(t) {
    t === nothing ? this.element.removeAttribute(this.name) : this.element.setAttribute(this.name, t ?? "");
  }
};
var ut = class extends lt {
  constructor() {
    super(...arguments), this.type = 3;
  }
  _$1f(t) {
    this.element[this.name] = t === nothing ? void 0 : t;
  }
};
var dt = class extends lt {
  constructor() {
    super(...arguments), this.type = 4;
  }
  _$1f(t) {
    this.element.toggleAttribute(this.name, !!t && t !== nothing);
  }
};
var gt = class {
  constructor(t, i, s) {
    this.element = t, this.type = 6, this._$0 = void 0, this._$1 = i, this.options = s;
  }
  get _$7() {
    return this._$1._$7;
  }
  _$9(t) {
    at(this, t);
  }
};
var render = (t, i, s) => {
  const e = s?.renderBefore ?? i;
  let n = e._$mnHtmlPart$;
  if (void 0 === n) {
    const t2 = s?.renderBefore ?? null;
    e._$mnHtmlPart$ = n = new p(i.insertBefore(l(), t2), t2, void 0, s ?? {});
  }
  return n._$9(t), n;
};

// node_modules/@mnjs/html/dist/template.js
var Z2 = document;
var et2 = Z2.createTreeWalker(Z2, 129);
var _t = "$lit$";
var vt = `lit$${Math.random().toFixed(9).slice(2)}$`;
var yt = "?" + vt;
var xt = `<${yt}>`;
var Tt = "[ 	\n\f\r]";
var Et = /<(?:(!--|\/[^a-zA-Z])|(\/?[a-zA-Z][^>\s]*)|(\/?$))/g;
var Mt = /--!?>/g;
var bt = />/g;
var At = new RegExp(`>|${Tt}(?:([^\\s"'>=/]+)(${Tt}*=${Tt}*(?:[^ 	
\f\r"'\`<>=]|("|')|))|$)`, "g");
var Nt = /'/g;
var Pt = /"/g;
var Bt = /^(?:script|style|textarea|title)$/i;
var kt = class {
  constructor({ strings: t, _$mnHtmlType$: e }, s) {
    let r;
    this.parts = [];
    let i = 0, n = 0;
    const o = t.length - 1, a2 = this.parts, [p2, g] = ((t2, e2) => {
      const s2 = t2.length - 1, r2 = [];
      let i2, n2 = 2 === e2 ? "<svg>" : 3 === e2 ? "<math>" : "", o2 = Et;
      for (let e3 = 0; e3 < s2; e3++) {
        const s3 = t2[e3];
        let a4, l3, p3 = -1, g2 = 0;
        for (; g2 < s3.length && (o2.lastIndex = g2, l3 = o2.exec(s3), null !== l3); ) g2 = o2.lastIndex, o2 === Et ? "!--" === l3[1] ? ">" === s3[g2] ? g2++ : "-" === s3[g2] && ">" === s3[g2 + 1] ? g2 += 2 : o2 = Mt : void 0 !== l3[1] ? o2 = bt : void 0 !== l3[2] ? (Bt.test(l3[2]) && (i2 = new RegExp(`</${l3[2]}`, "g")), o2 = At) : void 0 !== l3[3] && (o2 = At) : o2 === At ? ">" === l3[0] ? (o2 = i2 ?? Et, p3 = -1) : void 0 === l3[1] ? p3 = -2 : (p3 = o2.lastIndex - l3[2].length, a4 = l3[1], o2 = void 0 === l3[3] ? At : '"' === l3[3] ? Pt : Nt) : o2 === Pt || o2 === Nt ? o2 = At : o2 === Mt || o2 === bt ? o2 = Et : (o2 = At, i2 = void 0);
        const c = o2 === At && t2[e3 + 1].startsWith("/>") ? " " : "";
        n2 += o2 === Et ? s3 + xt : p3 >= 0 ? (r2.push(a4), s3.slice(0, p3) + _t + s3.slice(p3) + vt + c) : s3 + vt + (-2 === p3 ? e3 : c);
      }
      const a3 = n2 + (t2[s2] || "<?>") + (2 === e2 ? "</svg>" : 3 === e2 ? "</math>" : "");
      return [nt(t2, a3), r2];
    })(t, e);
    this.el = ht(p2, s), et2.currentNode = this.el.content;
    try {
      if (2 === e || 3 === e) {
        const t2 = this.el.content.firstChild;
        t2.replaceWith(...t2.childNodes);
      }
      for (; null !== (r = et2.nextNode()) && a2.length < o; ) {
        if (1 === r.nodeType) {
          if (r.hasAttributes()) for (const t2 of r.getAttributeNames()) if (t2.endsWith(_t)) {
            const e2 = g[n++], s2 = r.getAttribute(t2).split(vt), o2 = /([.?@])?(.*)/.exec(e2);
            if (ot(o2[1], o2[2], r)) throw new Error(`MN_HTML_EVENT_BINDING: ${e2} is not supported; use Marionette events or triggers.`);
            a2.push({ type: 1, index: i, name: o2[2], strings: s2, ctor: "." === o2[1] ? ut : "?" === o2[1] ? dt : lt }), r.removeAttribute(t2);
          } else t2.startsWith(vt) && (a2.push({ type: 6, index: i }), r.removeAttribute(t2));
          if (Bt.test(r.tagName)) {
            const t2 = r.textContent.split(vt), e2 = t2.length - 1;
            if (e2 > 0) {
              r.textContent = X ? X.emptyScript : "";
              for (let s2 = 0; s2 < e2; s2++) r.append(t2[s2], l()), et2.nextNode(), a2.push({ type: 2, index: ++i });
              r.append(t2[e2], l());
            }
          }
        } else if (8 === r.nodeType) if (r.data === yt) a2.push({ type: 2, index: i });
        else {
          let t2 = -1;
          for (; -1 !== (t2 = r.data.indexOf(vt, t2 + 1)); ) a2.push({ type: 7, index: i }), t2 += vt.length - 1;
        }
        i++;
      }
      J && J({ kind: "template prep", template: this, clonableTemplate: this.el, parts: this.parts, strings: t });
    } finally {
      et2.currentNode = Z2;
    }
  }
};
var prepareTemplate = (t, e) => new kt(t, e);
_installTemplatePreparation(prepareTemplate);

// node_modules/@mnjs/html/dist/index.js
/** @license Copyright 2017 Google LLC. SPDX-License-Identifier: BSD-3-Clause */

// node_modules/@mnjs/html/dist/marionette-core.js
/**
 * @license
 * Adapter derived from Marionette's MIT-licensed lit-html adapter.
 * Copyright (c) 2020 Paul Falgout
 * See THIRD_PARTY_NOTICES.md for its complete license and provenance.
 */
var F = /* @__PURE__ */ new WeakMap();
var I = /* @__PURE__ */ new WeakSet();
function setContents(t, e) {
  let n = F.get(t);
  if (!n) {
    const e2 = t.ownerDocument.createComment(""), o = t.ownerDocument.createComment("");
    t.replaceChildren(e2, o), n = new p(e2, o, void 0, { isConnected: I.has(t), renderBefore: o }), F.set(t, n);
  }
  n._$9(e);
}
function notifyAttach(t) {
  I.add(t), F.get(t)?.setConnected(true);
}
function notifyDetach(t) {
  I.delete(t), F.get(t)?.setConnected(false);
}
var HtmlDomApi = { setContents, notifyAttach, notifyDetach, detachContents: function(t) {
  F.get(t)?.setConnected(false), F.delete(t), t.replaceChildren();
} };
var marionette_core_default = HtmlDomApi;

// node_modules/@mnjs/html/dist/marionette.js
/**
 * @license
 * Adapter derived from Marionette's MIT-licensed lit-html adapter.
 * Copyright (c) 2020 Paul Falgout
 * See THIRD_PARTY_NOTICES.md for its complete license and provenance.
 */

// node_modules/@mnjs/html/dist/directive.js
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
var PartType = { ATTRIBUTE: 1, CHILD: 2, PROPERTY: 3, BOOLEAN_ATTRIBUTE: 4, ELEMENT: 6 };
var directive = (t) => (...e) => ({ _$mnHtmlDirective$: t, values: e });
var Directive = class {
  constructor(t) {
  }
  get _$7() {
    return this._$1._$7;
  }
  _$6(t, e, i) {
    this._$8 = t, this._$1 = e, this._$a = i;
  }
  _$5(t, e) {
    return this.update(t, e);
  }
  update(t, e) {
    return this.render(...e);
  }
};

// node_modules/@mnjs/html/dist/directive-helpers.js
/**
 * @license
 * Copyright 2020 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
var isSingleExpression = (t) => void 0 === t.strings;
var l2 = () => document.createComment("");
var insertPart = (t, e, o) => {
  const s = t._$b.parentNode, n = void 0 === e ? t._$c : e._$b;
  if (void 0 === o) {
    const e2 = s.insertBefore(l2(), n), r = s.insertBefore(l2(), n);
    o = new p(e2, r, t, t.options);
  } else {
    const e2 = o._$c.nextSibling, r = o._$1, i = r !== t;
    if (i) {
      let e3;
      o._$4?.(t), o._$1 = t, void 0 !== o._$3 && (e3 = t._$7) !== r._$7 && o._$3(e3);
    }
    if (e2 !== n || i) {
      const t2 = o._$b, r2 = o._$c;
      let i2 = t2;
      const c = s, p2 = i2.parentNode === s && "function" == typeof c.moveBefore;
      for (; i2 !== e2; ) {
        const e3 = i2.nextSibling;
        p2 && i2 !== t2 && i2 !== r2 ? c.moveBefore(i2, n) : s.insertBefore(i2, n), i2 = e3;
      }
    }
  }
  return o;
};
var setChildPartValue = (t, e, o = t) => (t._$9(e, o), t);
var a = {};
var setCommittedValue = (t, e = a) => t._$2 = e;
var getCommittedValue = (t) => t._$2;
var removePart = (t) => {
  t._$d(), t._$b.remove();
};

// node_modules/@mnjs/html/dist/directives/live.js
/**
 * @license
 * Copyright 2020 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
var live = directive(class extends Directive {
  constructor(r) {
    if (super(r), r.type !== PartType.PROPERTY && r.type !== PartType.ATTRIBUTE && r.type !== PartType.BOOLEAN_ATTRIBUTE) throw new Error("The `live` directive is not allowed on child or event bindings");
    if (!isSingleExpression(r)) throw new Error("`live` bindings can only contain a single expression");
  }
  render(r) {
    return r;
  }
  update(r, [e]) {
    if (e === noChange2 || e === nothing) return e;
    const i = r.element, n = r.name;
    if (r.type === PartType.PROPERTY) {
      if (e === i[n]) return noChange2;
    } else if (r.type === PartType.BOOLEAN_ATTRIBUTE) {
      if (!!e === i.hasAttribute(n)) return noChange2;
    } else if (r.type === PartType.ATTRIBUTE && i.getAttribute(n) === String(e)) return noChange2;
    return setCommittedValue(r), e;
  }
});

// node_modules/@mnjs/html/dist/directives/repeat.js
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
var V = (e, s, r) => {
  const t = /* @__PURE__ */ new Map();
  for (let o = s; o <= r; o++) t.set(e[o], o);
  return t;
};
var q = (e) => {
  const s = e._$v;
  void 0 !== s && (s._$notifyDirectiveConnectionChanged?.(false), e._$v = void 0), removePart(e), e._$c?.remove();
};
var repeat = directive(class extends Directive {
  constructor(e) {
    if (super(e), e.type !== PartType.CHILD) throw new Error("repeat() can only be used in text expressions");
  }
  _$w(e, s, r) {
    let t;
    void 0 === r ? r = s : void 0 !== s && (t = s);
    const o = [], n = [];
    let i = 0;
    for (const s2 of e) o[i] = t ? t(s2, i) : i, n[i] = r(s2, i), i++;
    return { values: n, keys: o };
  }
  render(e, s, r) {
    return this._$w(e, s, r).values;
  }
  update(e, [s, r, t]) {
    const o = getCommittedValue(e), { values: n, keys: i } = this._$w(s, r, t);
    if (!Array.isArray(o)) return this._$x = i, n;
    const l3 = this._$x ??= [], f = [];
    let c, u, d = 0, p2 = o.length - 1, a2 = 0, h = n.length - 1;
    for (; d <= p2 && a2 <= h; ) if (null === o[d]) d++;
    else if (null === o[p2]) p2--;
    else if (l3[d] === i[a2]) f[a2] = setChildPartValue(o[d], n[a2]), d++, a2++;
    else if (l3[p2] === i[h]) f[h] = setChildPartValue(o[p2], n[h]), p2--, h--;
    else if (l3[d] === i[h]) f[h] = setChildPartValue(o[d], n[h]), insertPart(e, f[h + 1], o[d]), d++, h--;
    else if (l3[p2] === i[a2]) f[a2] = setChildPartValue(o[p2], n[a2]), insertPart(e, o[d], o[p2]), p2--, a2++;
    else if (void 0 === c && (c = V(i, a2, h), u = V(l3, d, p2)), c.has(l3[d])) if (c.has(l3[p2])) {
      const s2 = u.get(i[a2]), r2 = void 0 !== s2 ? o[s2] : null;
      if (null === r2) {
        const s3 = insertPart(e, o[d]);
        setChildPartValue(s3, n[a2]), f[a2] = s3;
      } else f[a2] = setChildPartValue(r2, n[a2]), insertPart(e, o[d], r2), o[s2] = null;
      a2++;
    } else q(o[p2]), p2--;
    else q(o[d]), d++;
    for (; a2 <= h; ) {
      const s2 = insertPart(e, f[h + 1]);
      setChildPartValue(s2, n[a2]), f[a2++] = s2;
    }
    for (; d <= p2; ) {
      const e2 = o[d++];
      null !== e2 && q(e2);
    }
    return this._$x = i, setCommittedValue(e, f), noChange2;
  }
});
export {
  Application,
  Behavior,
  Collection,
  CollectionView,
  DataApi2 as DataApi,
  DomApi,
  Events,
  HtmlDomApi,
  MarionetteError,
  MnObject,
  Model,
  Radio,
  Region,
  StateApi2 as StateApi,
  version as VERSION,
  View,
  createMarionette,
  Application as demoPackage0_0,
  Behavior as demoPackage0_1,
  StateApi as demoPackage0_10,
  version as demoPackage0_11,
  View as demoPackage0_12,
  createMarionette as demoPackage0_13,
  extend2 as demoPackage0_14,
  monitorViewEvents as demoPackage0_15,
  setDataApi as demoPackage0_16,
  setDomApi as demoPackage0_17,
  setEventDelegator as demoPackage0_18,
  setRenderer as demoPackage0_19,
  CollectionView as demoPackage0_2,
  setStateApi as demoPackage0_20,
  DataApi as demoPackage0_3,
  DomApi as demoPackage0_4,
  Events as demoPackage0_5,
  MarionetteError as demoPackage0_6,
  MnObject as demoPackage0_7,
  Radio as demoPackage0_8,
  Region as demoPackage0_9,
  Collection as demoPackage1_0,
  DataApi2 as demoPackage1_1,
  Model as demoPackage1_2,
  StateApi2 as demoPackage1_3,
  triggerMethod2 as demoPackage1_4,
  html as demoPackage2_0,
  mathml as demoPackage2_1,
  noChange2 as demoPackage2_2,
  nothing as demoPackage2_3,
  render as demoPackage2_4,
  svg as demoPackage2_5,
  HtmlDomApi as demoPackage3_0,
  marionette_core_default as demoPackage3_1,
  notifyAttach as demoPackage3_2,
  notifyDetach as demoPackage3_3,
  setContents as demoPackage3_4,
  live as demoPackage4_0,
  repeat as demoPackage5_0,
  extend2 as extend,
  html,
  monitorViewEvents,
  setDataApi,
  setDomApi,
  setEventDelegator,
  setRenderer,
  setStateApi
};
