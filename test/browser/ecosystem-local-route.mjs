// Browser-only fixture boundary. Keep all application and run requests local.
// The existing shared site's single main-page analytics script is answered
// locally (no egress) and separately recorded; demo frame requests are denied.
export const interceptedMainAnalytics = [];
export const deniedHomeAnalytics = [];

export const ecosystemLocalRoute = (base, forbidden) => route => {
  const request = route.request(), url = new URL(request.url()), origin = new URL(base).origin;
  if (url.origin === origin) return route.continue();
  if (url.href === 'https://context7.com/docs7-analytics.js' && request.resourceType() === 'script') {
    let frame;
    try { frame = request.frame(); } catch {}
    if (frame && !frame.parentFrame()) {
      const owner = new URL(frame.url());
      if (owner.origin === origin && owner.pathname === '/') {
        deniedHomeAnalytics.push(url.href);
        return route.abort();
      }
      if (owner.origin === origin && /^\/ecosystem\/(?:[a-z0-9-]+\/)?$/.test(owner.pathname)) {
        interceptedMainAnalytics.push(owner.pathname);
        return route.fulfill({ status:200, contentType:'application/javascript', body:'/* Existing host analytics intercepted by browser test; no network. */' });
      }
    }
  }
  // The chat widget is part of the shared top-level shell, never a demo runtime.
  if (url.href === 'https://context7.com/widget.js' && request.resourceType() === 'script') {
    let frame;
    try { frame = request.frame(); } catch {}
    if (frame && !frame.parentFrame()) {
      const owner = new URL(frame.url());
      if (owner.origin === origin && (owner.pathname === '/' || /^\/ecosystem\/(?:[a-z0-9-]+\/)?$/.test(owner.pathname))) {
        return route.fulfill({ status:200, contentType:'application/javascript', body:'/* Shared chat intercepted by browser test; no network. */' });
      }
    }
  }
  forbidden.push(url.href);
  return route.abort();
};
