import { createStrings, stringsStyle } from './strings.js';

document.head.append(Object.assign(document.createElement('style'), { textContent: stringsStyle }));

// The versioned URLs come from the page, so a rebuild never pairs old and new bundles.
const { bundles } = JSON.parse(document.querySelector('#stage-config').textContent);
const plural = (count, word) => `${count} ${word}${count === 1 ? '' : 's'}`;
const isClock = view => view.el?.classList.contains('clock');

// Each version of the desk brings its own stylesheet, swapped only once it is ready.
function applyStyle(href) {
  const current = document.querySelector('#desk-style');
  if (current.getAttribute('href') === href) return;
  return new Promise((resolve, reject) => {
    const next = Object.assign(document.createElement('link'), { rel: 'stylesheet', href });
    next.onerror = () => { next.remove(); reject(new Error('Stylesheet unavailable')); };
    next.onload = () => { current.remove(); next.id = 'desk-style'; resolve(); };
    current.after(next);
  });
}

export async function mountStage(element) {
  const surface = element.querySelector('.stage-surface');
  const mount = element.querySelector('.stage-app');
  const cord = element.querySelector('[data-cord]');
  const ledger = element.querySelector('.stage-ledger');
  const cells = element.querySelector('.ledger-cells');
  const text = element.querySelector('.ledger-text');
  const strike = element.querySelector('[data-strike]');
  let desk, region, strings, showService, openedAt, touched, loading = 0;

  function report({ live, added, rendered, destroyed, first }) {
    // The first conversation arrives a moment after the desk does. Until someone touches it, that is still the opening.
    first ||= !touched && performance.now() - openedAt < 1500;
    const fresh = new Set(added), again = new Set(rendered);
    cells.replaceChildren(...live.map(({ owner, visible }) => {
      const cell = document.createElement('i');
      cell.dataset.state = first ? 'kept' : fresh.has(owner) ? 'added' : again.has(owner) ? 'rendered' : 'kept';
      if (!visible) cell.dataset.offstage = '';
      return cell;
    }));
    const moved = first ? 0 : added.length + rendered.length;
    if (!live.length) {
      text.innerHTML = '<strong>No active Views.</strong> The app has stopped.';
    } else if (first) {
      text.innerHTML = `<strong>${plural(live.length, 'View')} in the app.</strong> Switch notes to see which Views render.`;
    } else {
      const detail = [added.length && `${added.length} new`, destroyed && `${destroyed} retired`, rendered.length && `${rendered.length} rendered`].filter(Boolean).join(', ');
      text.innerHTML = `<strong>${live.length - moved} of ${plural(live.length, 'View')} carried over without rendering.</strong> ${detail[0].toUpperCase() + detail.slice(1)}.`;
    }
  }

  function setStrings(on) {
    if (on) strings.show(); else strings.hide();
    cord.setAttribute('aria-pressed', String(on));
    cord.querySelector('.cord-label').textContent = on ? 'Hide the strings' : 'Show the strings';
  }

  async function open(version) {
    const request = ++loading;
    const showing = cord.getAttribute('aria-pressed') === 'true';
    const module = await import(bundles[version].script);
    await applyStyle(bundles[version].style);
    if (request !== loading) return false;
    strings?.stop();
    desk?.destroy();
    region?.destroy();
    const host = document.createElement('div');
    host.className = 'stage-host';
    mount.replaceChildren(host);
    ({ showService } = module);
    region = new module.Region({ el: host });
    desk = new module.DeskApplication();
    strings = createStrings({ root: desk, rootName: 'desk', surface, onBeat: report, ignore: isClock,
      locate(info) {
        const detail = { ...info, version };
        element.dispatchEvent(new CustomEvent('desk:locate', { bubbles:true, detail }));
        return detail.source || {};
      },
      reveal(detail) {
        element.dispatchEvent(new CustomEvent('desk:reveal', { bubbles:true, detail }));
      } });
    element.dataset.version = version;
    strike.textContent = 'Stop app';
    ledger.hidden = false;
    cord.disabled = false;
    if (showing) strings.show();
    [openedAt, touched] = [performance.now(), false];
    await desk.open({ region });
    return true;
  }

  for (const event of ['click', 'input']) surface.addEventListener(event, () => { touched = true; }, { capture: true });
  cord.addEventListener('click', () => {
    setStrings(cord.getAttribute('aria-pressed') !== 'true');
    if (cord.getAttribute('aria-pressed') === 'true' && surface.getBoundingClientRect().bottom > innerHeight) {
      element.scrollIntoView({block:'start'});
    }
  });
  strike.addEventListener('click', async () => {
    if (desk.isRunning()) {
      setStrings(false);
      cord.disabled = true;
      desk.stop();
      strike.textContent = 'Restart app';
    } else {
      cord.disabled = false;
      strike.textContent = 'Stop app';
      [openedAt, touched] = [performance.now(), false];
      await desk.open({ region });
    }
  });

  await open(element.dataset.version);
  const api = {
    open, setStrings,
    inspect: () => ({ version: element.dataset.version, running: desk.isRunning(), ownership: strings.outline() }),
    setConnection: value => showService.setConnection(value),
  };
  return api;
}

const element = document.querySelector('[data-stage]');
export const ready = mountStage(element).then(stage => {
  window.MarionetteStage = stage;
  element.dispatchEvent(new CustomEvent('stage:ready', { bubbles: true, detail: stage }));
  return stage;
});
ready.catch(() => element.classList.add('stage-unavailable'));
