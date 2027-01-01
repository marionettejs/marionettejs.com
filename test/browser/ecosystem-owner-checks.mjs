import assert from 'node:assert/strict';

export async function checkEcosystemOwners({ browser, base, localOnly }) {
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  try {
    await localOnly(page);
    await page.addInitScript(() => {
      const Native = IntersectionObserver;
      window.ownerObserverCallbacks = [];
      window.IntersectionObserver = class extends Native {
        constructor(callback, options) {
          super(callback, options);
          window.ownerObserverCallbacks.push(callback);
        }
      };
    });
    await page.goto(base + '/ecosystem/');
    await page.getByRole('searchbox', { name: 'Search the ecosystem' }).waitFor();
    const result = await page.evaluate(async () => {
      const { EcosystemBrands } = await import(document.querySelector('script[src*="/assets/ecosystem.js"]').src);
      const root = document.querySelector('[data-ecosystem-brands]').cloneNode(true);
      const pause = document.querySelector('[data-brand-pause]').cloneNode(true);
      document.body.prepend(root, pause);
      const view = new EcosystemBrands({ el: root, pauseControl: pause });
      const callback = window.ownerObserverCallbacks.at(-1);
      view.stopMotion();
      const bound = view.getUI('tiles').length === view.tiles.length;
      root.style.display = 'none';
      const hidden = view.tiles.every(tile => tile.getClientRects().length === 0);
      view.advance();
      const finite = Number.isFinite(view.cursor);
      view.stopMotion();
      root.style.display = '';
      view.advance();
      const resumes = !!view.transition;
      view.destroy();
      // Deliver an already-captured native observer callback after owner retirement.
      callback([{ isIntersecting: true, intersectionRatio: 1 }]);
      const retired = { pauseHidden: pause.hidden, timer: !!view.timer, destroyed: view.isDestroyed() };
      view.stopMotion();
      pause.remove();
      return { bound, hidden, finite, resumes, retired };
    });
    assert.deepEqual(result, { bound: true, hidden: true, finite: true, resumes: true, retired: { pauseHidden: true, timer: false, destroyed: true } });
    console.log('PASS adopted named UI, hidden tile recovery, retired observer cannot restart owner');
  } finally { await page.close(); }
}
