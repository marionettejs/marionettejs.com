// Recaptures the still images behind the stage from the running, built app.
// Usage: npm run build && node scripts/capture-prompt-desk.mjs
import { mkdir, writeFile } from 'node:fs/promises';
import { chromium } from 'playwright';
import { builtSite } from '../test/browser/built-site.mjs';

const { base, close } = await builtSite();
const browser = await chromium.launch();
const directory = new URL('../site/assets/prompt-desk/', import.meta.url);
await mkdir(directory, { recursive: true });
try {
  for (const [name, width, height, viewport] of [['still', 1280, 680, 1392], ['still-narrow', 370, 610, 390]]) {
    const page = await browser.newPage({ viewport: { width: viewport, height: 1000 }, reducedMotion: 'reduce', deviceScaleFactor: 2 });
    await page.route(url => url.origin !== new URL(base).origin, route => route.abort());
    await page.goto(base + '/demos/prompt-desk/');
    await page.locator('.stage-host .entry').first().waitFor({ state: 'attached' });
    await page.addStyleTag({ content: `.stage-app { --desk-height:${height}px } .desk-page { width:${width}px; padding-inline:0; }` });
    const png = (await page.locator('.stage-app').screenshot()).toString('base64');
    // Chromium encodes WebP, so this needs no image package.
    const webp = await page.evaluate(async ({ png, width, height }) => {
      const image = new Image();
      image.src = `data:image/png;base64,${png}`;
      await image.decode();
      const canvas = Object.assign(document.createElement('canvas'), { width, height });
      const context = canvas.getContext('2d');
      context.imageSmoothingQuality = 'high';
      context.drawImage(image, 0, 0, width, height);
      return canvas.toDataURL('image/webp', .86).split(',')[1];
    }, { png, width: name === 'still' ? width : width * 2, height: name === 'still' ? height : height * 2 });
    await writeFile(new URL(`${name}.webp`, directory), Buffer.from(webp, 'base64'));
    await page.close();
  }
} finally { await browser.close(); await close(); }
