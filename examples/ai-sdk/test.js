import { test } from 'node:test';
import assert from 'node:assert/strict';
import { chromium, firefox } from 'playwright-core';

const browserName = process.env.PLAYWRIGHT_BROWSER ?? 'firefox';
const browserType = { chromium, firefox }[browserName];
assert.ok(browserType && ['chromium', 'firefox'].includes(browserName), 'Choose chromium or firefox');
const executablePath = process.env.PLAYWRIGHT_BROWSER_EXECUTABLE;

test('built word count example', { timeout: 60000 }, async t => {
  const browser = await browserType.launch({ executablePath });
  t.after(() => browser.close());
  const page = await browser.newPage();
  page.setDefaultTimeout(5500);
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  page.on('request', req => {
    if (!req.url().startsWith('file:')) errors.push(req.url());
  });
  await page.route('**/*', route => route.request().url().startsWith('file:')
    ? route.continue() : route.abort());
  await page.goto(new URL('index.html', import.meta.url).href);
  await page.evaluate(() => demo.ready.then(() => true));
  const input = page.getByLabel('Message', { exact: true });
  const send = async text => {
    await input.fill(text);
    await input.press('Enter');
  };
  const wait = text => page.getByText(text, { exact: true }).waitFor();
  const stop = () => page.getByRole('button', { name: 'Stop' }).click();
  const history = () => page.evaluate(() => demo.app.messages);
  const expectDiscard = async () => {
    await page.locator('button[type=submit]:enabled').waitFor();
    assert.equal(await page.getByRole('status').innerText(), 'Incomplete reply. Turn discarded.');
  };
  await page.evaluate(() => {
    window.framesSeen = [];
    const root = document.querySelector('main');
    new MutationObserver(() => framesSeen.push(root.innerText))
      .observe(root, { childList: true, subtree: true, characterData: true });
    window.view = demo.app.getView();
    window.composer = document.querySelector('input');
    const transport = demo.app.getOption('transport');
    const original = transport.sendMessages;
    window.aborts = window.closes = 0;
    transport.close = () => closes++;
    transport.sendMessages = options => {
      framesSeen.length = 0;
      window.sentHistory = structuredClone(options.messages.slice(0, -1));
      options.abortSignal.addEventListener('abort', () => aborts++);
      const text = options.messages.at(-1).parts[0].text;
      if (text === 'fail') throw Error('synthetic failure');
      if (text === 'late') return new Promise(resolve => {
        window.resolveLate = () => resolve(new ReadableStream({
          start(controller) {
            for (const chunk of [
              { type: 'start', messageId: 'obsolete-message' },
              { type: 'text-start', id: 'obsolete-text' },
              { type: 'text-delta', id: 'obsolete-text', delta: 'Obsolete reply' },
              { type: 'text-end', id: 'obsolete-text' },
              { type: 'tool-input-available', toolCallId: 'obsolete-count', toolName: 'countWords', input: { text } },
              { type: 'tool-output-available', toolCallId: 'obsolete-count', output: { count: 1 } },
              { type: 'finish', finishReason: 'stop' }
            ]) controller.enqueue(chunk);
          },
          pull(controller) { controller.close(); },
          cancel() { window.lateCancelled = true; }
        }));
      });
      if (text.startsWith('two tools: ')) return new ReadableStream({
        start(controller) {
          const outcome = text.slice('two tools: '.length);
          const chunks = [
            { type: 'start', messageId: crypto.randomUUID() },
            { type: 'tool-input-available', toolCallId: 'first', toolName: 'countWords', input: { text: 'one' } },
            { type: 'tool-output-available', toolCallId: 'first', output: { count: 1 } }
          ];
          const toolName = outcome === 'other' ? 'otherTool' : 'countWords';
          chunks.push({ type: 'tool-input-available', toolCallId: 'second', toolName,
            dynamic: outcome === 'dynamic', input: { text: 'two words' } });
          if (outcome === 'error') chunks.push({ type: 'tool-output-error', toolCallId: 'second', errorText: 'synthetic tool failed' });
          else if (outcome !== 'pending') chunks.push({
            type: 'tool-output-available', toolCallId: 'second', output: { count: outcome === 'invalid' ? -1 : 2 },
            preliminary: outcome === 'preliminary'
          });
          chunks.push({ type: 'finish', finishReason: 'stop' });
          for (const chunk of chunks) controller.enqueue(chunk);
          controller.close();
        }
      });
      if (text === 'error chunk') return new ReadableStream({
        start(controller) { controller.enqueue({ type: 'error', errorText: 'synthetic failure' }); },
        cancel() { window.failedSourceCancelled = true; }
      });
      if (text === 'stalled') return new ReadableStream({
        cancel() { window.stalledCancelled = true; }
      });
      if (['length', 'pending', 'preliminary'].includes(text)) {
        return original(options).then(stream => stream.pipeThrough(new TransformStream({
          transform(chunk, controller) {
            if (text === 'pending' && chunk.type === 'tool-output-available') return;
            if (text === 'preliminary' && chunk.type === 'tool-output-available') chunk.preliminary = true;
            if (text === 'length' && chunk.type === 'finish') chunk.finishReason = 'length';
            controller.enqueue(chunk);
          }
        })));
      }
      return original(options);
    };
  });

  await t.test('one retained composer, intermediate text, tool and committed pair', async () => {
    await send('one two three');
    await wait('Streaming…');
    await input.fill('draft for later');
    await input.evaluate(el => el.setSelectionRange(1, 4));
    await wait('Words · 3');
    await wait('Saved turns · 1');
    const frames = await page.evaluate(() => framesSeen);
    assert.ok(frames.some(frame => frame.includes('Here is') && !frame.includes('your word count')));
    assert.ok(frames.some(frame => frame.includes('Counting…')));
    assert.equal(await input.inputValue(), 'draft for later');
    assert.deepEqual(await input.evaluate(el => [
      demo.app.getView() === view, el === composer, document.activeElement === el,
      el.selectionStart, el.selectionEnd
    ]), [true, true, true, 1, 4]);
    assert.equal(await page.locator('article').count(), 2);
  });
  const committed = await history();
  assert.equal(committed.length, 2);
  for (const scenario of ['input', 'output']) {
    await t.test('clean EOF after tool ' + scenario + ' rolls back before the next request', async () => {
      await page.selectOption('#scenario', scenario);
      await send('cut short');
      await expectDiscard();
      const expected = scenario === 'input' ? 'Counting…' : 'Words · 2';
      const frames = await page.evaluate(() => framesSeen);
      assert.ok(frames.some(frame => frame.includes(expected) && frame.includes('Saved turns · 1')));
      assert.ok(!frames.some(frame => frame.includes('Saved turns · 2')));
      assert.equal(await page.locator('article').count(), 2);
      assert.deepEqual(await history(), committed);
      await page.selectOption('#scenario', 'complete');
      await send('discard');
      await wait('Streaming…');
      assert.deepEqual(await page.evaluate(() => sentHistory), committed);
      await stop();
      await wait('Stopped');
      assert.deepEqual(await history(), committed);
    });
  }
  await t.test('failed, length-limited, pending and preliminary results stay out of history', async () => {
    for (const text of ['fail', 'length', 'pending', 'preliminary']) {
      await send(text);
      await expectDiscard();
      assert.deepEqual(await history(), committed);
    }
    await send('<img> test');
    await wait('Saved turns · 2');
    await wait('Words · 2');
    assert.equal(await page.locator('img').count(), 0);
    assert.equal(await page.locator('article').count(), 4);
    assert.deepEqual(await page.evaluate(() => sentHistory), committed);
  });
  await t.test('all count calls must be valid and final before history is saved', async () => {
    const before = await history();
    for (const outcome of ['pending', 'error', 'preliminary', 'invalid', 'other', 'dynamic']) {
      await send('two tools: ' + outcome);
      await expectDiscard();
      assert.deepEqual(await history(), before);
    }
    await send('two tools: complete');
    await page.locator('button[type=submit]:enabled').waitFor();
    const after = await history();
    assert.equal(after.length, before.length + 2);
    assert.deepEqual(after.slice(0, -2), before);
    assert.deepEqual(after.at(-1).parts.map(part => part.output?.count), [1, 2]);
  });
  await t.test('an error chunk cancels an upstream source that stays open', async () => {
    const before = await history();
    await send('error chunk');
    await expectDiscard();
    await page.waitForFunction(() => window.failedSourceCancelled);
    assert.deepEqual(await history(), before);
  });
  await t.test('new chat releases a stalled read, keeps the View and draft, resets history', async () => {
    const id = await page.evaluate(() => demo.app.chatId);
    await send('stalled');
    await input.fill('keep me');
    await page.getByRole('button', { name: 'New chat' }).click();
    await page.waitForFunction(() => window.stalledCancelled);
    await wait('Saved turns · 0');
    assert.notEqual(await page.evaluate(() => demo.app.chatId), id);
    assert.equal(await page.evaluate(() => demo.app.getView() === view && composer === document.querySelector('input')), true);
    assert.equal(await input.inputValue(), 'keep me');
    assert.deepEqual(await history(), []);
    assert.equal(await page.locator('article').count(), 0);
  });
  await t.test('Region removal, stop, stale arrival and terminal disposal', async () => {
    const baseline = await page.evaluate(() => aborts);
    await send('empty');
    await page.evaluate(() => demo.app.getRegion().empty());
    assert.equal(await page.locator('input').count(), 0);
    assert.equal(await page.evaluate(() => aborts), baseline + 1);
    await page.evaluate(async () => { await demo.app.restart(); });
    await send('stop');
    await page.evaluate(() => { demo.app.stop(); });
    assert.equal(await page.evaluate(() => aborts), baseline + 2);
    await page.evaluate(async () => { await demo.app.start(); });
    await send('late');
    await stop();
    await send('destroy');
    await page.evaluate(() => resolveLate());
    await page.waitForFunction(() => window.lateCancelled);
    await wait('Streaming…');
    assert.equal(await page.getByText('destroy', { exact: true }).count(), 1);
    assert.equal(await page.getByText('Obsolete reply', { exact: true }).count(), 0);
    assert.ok(!(await page.evaluate(() => framesSeen)).some(frame => frame.includes('Obsolete reply')));
    assert.deepEqual(await history(), []);
    await wait('Saved turns · 1');
    const current = await history();
    assert.deepEqual(current.map(message => message.role), ['user', 'assistant']);
    assert.equal(current[0].parts[0].text, 'destroy');
    assert.ok(!JSON.stringify(current).includes('Obsolete reply'));
    assert.ok(!(await page.evaluate(() => framesSeen)).some(frame => frame.includes('Obsolete reply')));
    await send('stalled');
    await page.evaluate(() => { demo.app.destroy(); demo.app.destroy(); });
    assert.deepEqual(await page.evaluate(() => [aborts, closes]), [baseline + 4, 1]);
    assert.equal(await page.locator('main').innerText(), '');
  });
  assert.deepEqual(errors, []);
});
