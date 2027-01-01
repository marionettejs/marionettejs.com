import assert from 'node:assert/strict';
import { newsPosts } from '../../content/news.mjs';

// Verify only our shared page integration, never the third-party app or a live chat.
export async function checkContext7Widget({ browser, base }) {
  const origin = new URL(base).origin;
  const widget = 'https://context7.com/widget.js';
  const selector = 'script[src="https://context7.com/widget.js"]';
  const ordinary = [
    '/', '/why/', '/docs/', '/ecosystem/', '/ecosystem/zag/', '/demos/',
    '/news/', ...newsPosts.map(post => post.path), '/privacy/', '/thanks/',
    '/case-studies/', '/404.html'
  ];
  const context = await browser.newContext({ reducedMotion: 'reduce', viewport: { width: 390, height: 844 } });
  const requests = [], foreign = [], errors = [];
  try {
    await context.route('**/*', route => {
      const req = route.request();
      const url = new URL(req.url());
      if (url.origin === origin) return route.continue();
      if (req.resourceType() === 'script' && [widget, 'https://context7.com/docs7-analytics.js'].includes(url.href)) {
        const frame = req.frame();
        const owner = new URL(frame.url());
        if (!frame.parentFrame() && owner.origin === origin && ordinary.includes(owner.pathname)) {
          if (url.href === widget) requests.push(owner.pathname);
          return route.fulfill({ status: 200, contentType: 'text/javascript', body: '/* External script intercepted; no network. */' });
        }
      }
      foreign.push(req.url());
      return route.abort();
    });
    const page = await context.newPage();
    page.on('pageerror', error => errors.push(error.message));
    page.on('console', message => {
      if (message.type() === 'error') errors.push(message.text());
    });
    for (const path of ordinary) {
      const before = requests.length;
      const response=await page.goto(base + path);
      assert.equal(response.status(),200,path);
      assert.equal(await page.locator('main').count(),1,path);
      assert.equal(await page.locator(selector).count(),1,path);
      assert.equal(await page.locator(selector).getAttribute('async'),'',path);
      assert.equal(await page.locator(selector).getAttribute('data-library'),'/marionettejs/marionette',path);
      assert.match(await page.locator(selector).getAttribute('data-welcome-message'),/Questions are sent to Context7\./);
      assert.deepEqual(requests.slice(before),[path],path);
    }
    const before = requests.length;
    for (const path of ['/ecosystem/zag/run/', '/zh-CN/news/react-show-your-work/']) {
      const response = await page.goto(base+path);
      assert.equal(response.status(),200,path);
      assert.equal(await page.locator(selector).count(),0,path);
    }
    assert.equal(requests.length,before);
    await page.goto(base+'/ecosystem/zag/');
    await page.getByRole('button',{name:'Run example',exact:true}).click();
    const frame=await (await page.locator('iframe').first().elementHandle()).contentFrame();
    await frame.waitForURL('**/ecosystem/zag/run/');
    await frame.locator('body').waitFor();
    assert.equal(await frame.locator(selector).count(),0);
    assert.equal(await page.locator(selector).count(),1);
    assert.deepEqual(requests.slice(before),['/ecosystem/zag/']);
    assert.deepEqual(foreign,[]);
    assert.deepEqual(errors,[]);
    console.log(`PASS shared Context7 widget: all ${ordinary.length} representative public pages, one script each, standalone and guide iframe excluded; no external requests or script errors.`);
  } finally {
    await context.close();
  }
}
