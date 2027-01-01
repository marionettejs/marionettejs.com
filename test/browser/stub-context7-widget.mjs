// Keep ordinary UI tests independent from the live third-party chat widget.
export async function stubContext7Widget(context) {
  await context.route('https://context7.com/widget.js', route => route.fulfill({
    status: 200,
    contentType: 'text/javascript',
    body: '/* Context7 widget intercepted; no network. */'
  }));
}
export async function newPageWithStubbedContext7(browser, options) {
  const page = await browser.newPage(options);
  await stubContext7Widget(page.context());
  return page;
}
