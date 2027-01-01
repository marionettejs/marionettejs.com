// Static code is readable/selectable without this bounded copy enhancement.
for (const block of document.querySelectorAll('[data-ecosystem-code]')) {
  const button = block.querySelector('[data-copy-ecosystem-code]');
  const code = block.querySelector('pre code');
  const status = block.querySelector('.ecosystem-copy-status');
  if (!button || !code || !status || !navigator.clipboard?.writeText) continue;
  button.hidden = false;
  button.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(code.textContent);
      status.textContent = 'Copied';
    } catch {
      status.textContent = 'Select the code to copy manually.';
    }
  });
}

// Trusted, site-hosted static examples only: no frame or request until clicked.
// Closing removes the browsing context; reopening starts a fresh demo.
for (const button of document.querySelectorAll('[data-run-toggle]')) {
  const host = document.getElementById(button.getAttribute('aria-controls'));
  if (!host || !host.dataset.runSrc || !host.dataset.runTitle) continue;
  let frame;
  button.hidden = false;
  button.addEventListener('click', () => {
    if (frame) {
      frame.remove();
      frame = undefined;
      host.hidden = true;
      button.setAttribute('aria-expanded', 'false');
      button.textContent = 'Run example';
      button.focus();
      return;
    }
    frame = document.createElement('iframe');
    frame.title = host.dataset.runTitle;
    frame.loading = 'lazy';
    frame.referrerPolicy = 'no-referrer';
    frame.src = host.dataset.runSrc;
    host.hidden = false;
    host.append(frame);
    button.setAttribute('aria-expanded', 'true');
    button.textContent = 'Close example';
  });
}
