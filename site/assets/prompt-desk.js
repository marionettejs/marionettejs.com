import { revision, runnerDocument, version as runtimeVersion } from './playground-runtime.js';
import { compileProject, compactArchive } from './demo-project-tools.js';
import { createSourceEditor } from './source-editor.js';

const page = document.querySelector('[data-prompt-desk]');
const find = selector => page.querySelector(selector);
const { bundles, vendorUrl } = JSON.parse(document.querySelector('#stage-config').textContent);
const acts = { before: 'Original', after: 'With handover' };
const switchHint = 'Switching resets the app and drafts. Code edits stay.';
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const bench = find('.desk-bench');
const fileTabs = find('.bench-files');
const editors = find('.bench-editor');
const status = find('#bench-status');
const errors = find('#bench-errors');
const preview = find('.bench-preview');
const sources = {};
const copies = {}, selectedFile = {};
let act = 'before', drafts, running, switching = false, runId = 0;
const insert = find('[data-insert]');
const errorLine = find('.desk-error');
const tools = [...page.querySelectorAll('[data-act],[data-act-jump],[data-bench-download],[data-bench-run],[data-bench-reset],[data-insert]')];
function lock(on) {
  switching = on;
  for (const button of tools) button.disabled = on || (!drafts && !button.hasAttribute('data-bench-reset')) ||
    (!window.MarionetteStage && (button.hasAttribute('data-act') || button.hasAttribute('data-act-jump')));
  bench.inert = on;
  if (!on) updateInsert();
}
function updateInsert() {
  const added = drafts?.['queue-views.js']?.includes('unclaimed:');
  insert.textContent = added ? 'Unclaimed added to your copy' : 'Add the line in my copy';
  insert.disabled = switching || !drafts || added;
}

const fetchText = async url => {
  const response = await fetch(url);
  if (!response.ok) throw new Error('A project file didn’t load. Try again.');
  return response.text();
};
const runtimeFiles = () => Promise.all([vendorUrl, '/vendor/DEMOS-LICENSE.txt'].map(fetchText));

// The bench edits copies. The desk on the stage above always runs the published files.
async function load(version) {
  sources[version] ??= JSON.parse(await fetchText(bundles[version].source));
}
function showProject(version) {
  drafts = copies[version] ??= { ...sources[version] };
  find('[data-download-version]').textContent = acts[version];
  find('#bench-version').textContent = `${acts[version]} · ${Object.keys(drafts).length} files`;
  const names = Object.keys(drafts).sort((a, b) => (b === 'desk-application.js') - (a === 'desk-application.js') || a.endsWith('.css') - b.endsWith('.css') || a.localeCompare(b));
  fileTabs.replaceChildren(...names.map(name => {
    const tab = Object.assign(document.createElement('button'), { type: 'button', role: 'tab', id: `file-${name}`, textContent: name });
    tab.setAttribute('aria-controls', 'bench-panel');
    tab.addEventListener('click', () => openFile(name));
    return tab;
  }));
  openFile(selectedFile[version] || names[0]);
  stopPreview();
  status.textContent = 'Change something, then run your copy.';
}

function openFile(name) {
  selectedFile[act] = name;
  for (const tab of fileTabs.children) {
    const selected = tab.textContent === name;
    tab.setAttribute('aria-selected', String(selected));
    tab.tabIndex = selected ? 0 : -1;
  }
  const panel = document.createElement('div');
  panel.id = 'bench-panel';
  panel.setAttribute('role', 'tabpanel');
  panel.setAttribute('aria-labelledby', `file-${name}`);
  const editor = document.createElement('textarea');
  editor.setAttribute('aria-label', `Source of ${name}`);
  editor.spellcheck = false;
  editor.value = drafts[name];
  editor.addEventListener('input', () => { drafts[name] = editor.value; updateInsert(); });
  editor.addEventListener('keydown', event => {
    if (event.key === 'Enter' && (event.metaKey || event.ctrlKey)) { event.preventDefault(); run(); }
  });
  panel.append(editor);
  editors.replaceChildren(panel);
  createSourceEditor(editor, name);
}
fileTabs.addEventListener('keydown', event => {
  const tabs = [...fileTabs.children];
  const step = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[event.key];
  const target = event.key === 'Home' ? 0 : event.key === 'End' ? tabs.length - 1
    : step && (tabs.indexOf(document.activeElement) + step + tabs.length) % tabs.length;
  if (target === undefined) return;
  event.preventDefault();
  tabs[target].click();
  tabs[target].focus();
});

const project = () => {
  const { 'style.css': css, ...files } = drafts;
  return { title: 'Prompt Desk', css, files };
};

function stopPreview() {
  runId++;
  clearTimeout(running?.timeout);
  running?.port?.close();
  running = undefined;
  preview.replaceChildren();
  errors.hidden = true;
}
function report(message) {
  errors.textContent = message;
  errors.hidden = !message;
  if (message) status.textContent = 'Your copy hit a snag. The published desk above is fine.';
}
async function run() {
  if (switching) return;
  stopPreview();
  const id = runId;
  try {
    const { app, project: compiled } = compileProject(project());
    status.textContent = 'Starting your copy…';
    const [vendor] = await runtimeFiles();
    if (id !== runId) return;
    const token = crypto.randomUUID();
    const frame = document.createElement('iframe');
    frame.title = 'Your copy of Prompt Desk';
    frame.setAttribute('sandbox', 'allow-scripts');
    frame.setAttribute('referrerpolicy', 'no-referrer');
    frame.setAttribute('allow', "camera 'none'; microphone 'none'; geolocation 'none'; clipboard-read 'none'; clipboard-write 'none'; tools 'none'");
    running = { frame, token, timeout: setTimeout(() => report('Your copy did not start within five seconds.'), 5000) };
    frame.srcdoc = runnerDocument({ app, project: compiled, vendor, token });
    preview.replaceChildren(frame);
    frame.scrollIntoView({ block: 'nearest', behavior: reduced.matches ? 'auto' : 'smooth' });
  } catch (error) { report(error.message); }
}
addEventListener('message', event => {
  const session = running;
  if (!session || session.port || event.source !== session.frame.contentWindow || event.data?.type !== 'pg-ready' || event.data.token !== session.token) return;
  const channel = new MessageChannel();
  session.port = channel.port1;
  session.port.onmessage = ({ data }) => {
    if (running !== session || data?.type !== 'snapshot') return;
    clearTimeout(session.timeout);
    if (data.snapshot.ready) status.textContent = 'Running your copy.';
    report(data.snapshot.errors.join('\n\n'));
  };
  session.frame.contentWindow.postMessage({ type: 'pg-connect', token: session.token }, '*', [channel.port2]);
});

async function download() {
  if (switching || !drafts) return;
  const version = act;
  const snapshot = project();
  try {
    const [vendor, license] = await runtimeFiles();
    const readme = await fetchText('/demos/prompt-desk/README.md');
    const archive = await compactArchive({ ...snapshot, readme, includeSource:false }, vendor, license, { version: runtimeVersion, revision });
    const link = Object.assign(document.createElement('a'), { href: URL.createObjectURL(archive), download: `prompt-desk-${version === 'before' ? 'original' : 'handover'}.zip` });
    link.click();
    setTimeout(() => URL.revokeObjectURL(link.href), 1000);
  } catch (error) { report(error.message); }
}

async function setAct(stage, version) {
  if (switching || version === act) return;
  lock(true);
  errorLine.textContent = '';
  find('#act-note').textContent = 'Loading version…';
  try {
    // Prepare the source first. A failed download leaves the live app and
    // the editable project together on the previous version.
    await load(version);
    if (!await stage.open(version)) return;
    act = version;
    showProject(version);
    for (const button of page.querySelectorAll('[data-act]')) button.setAttribute('aria-pressed', String(button.dataset.act === version));
  } catch {
    errorLine.textContent = 'Couldn’t load this version. Select it again to retry.';
  } finally {
    find('#act-note').textContent = switchHint;
    lock(false);
  }
}
function connectStage(stage) {
  if (drafts && !switching) lock(false);
  for (const button of page.querySelectorAll('[data-act]')) {
    button.addEventListener('click', () => setAct(stage, button.dataset.act));
  }
  const jump = find('[data-act-jump]');
  jump.addEventListener('click', async () => {
    await setAct(stage, jump.dataset.actJump);
    find('.act-switch').scrollIntoView({ behavior: reduced.matches ? 'auto' : 'smooth' });
    find(`[data-act=${act}]`).focus({ preventScroll: true });
  });
}

const prompt = find('#desk-prompt');
for (const button of page.querySelectorAll('[data-request]')) {
  button.disabled = false;
  button.addEventListener('click', () => {
    const chosen = find('[data-request][aria-pressed=true]');
    prompt.value = prompt.value.replace(chosen.querySelector('span').textContent, button.querySelector('span').textContent);
    chosen.setAttribute('aria-pressed', 'false');
    button.setAttribute('aria-pressed', 'true');
  });
}
const copy = find('[data-prompt-copy]');
copy.disabled = false;
copy.addEventListener('click', async () => {
  try {
    await navigator.clipboard.writeText(prompt.value);
    find('#prompt-status').textContent = 'Copied. Your agent’s turn.';
  } catch {
    prompt.select();
    find('#prompt-status').textContent = 'Your browser kept the clipboard to itself. The prompt is selected, ready to copy.';
  }
});

for (const button of page.querySelectorAll('[data-bench-download]')) button.addEventListener('click', download);
find('[data-bench-run]').addEventListener('click', run);
async function resetCopy() {
  lock(true);
  try {
    await load(act);
    delete copies[act];
    showProject(act);
    find('#act-note').textContent = switchHint;
  } catch (error) { report(error.message + ' Use Reset copy to retry.'); }
  finally { bench.hidden = false; lock(false); }
}
find('[data-bench-reset]').addEventListener('click', resetCopy);
resetCopy();

function jump(file, start, length) {
  openFile(file);
  const editor = editors.querySelector('textarea');
  const tab = find('.bench-files [aria-selected=true]');
  tab.scrollIntoView({ block:'nearest', inline:'nearest' });
  editor.focus({preventScroll:true});
  editor.setSelectionRange(start, start + length);
  editor.scrollTop = Math.max(0, (editor.value.slice(0,start).split('\n').length - 4) * parseFloat(getComputedStyle(editor).lineHeight));
  bench.scrollIntoView({ block:'start' });
}
insert.addEventListener('click', () => {
  const file = 'queue-views.js', key = 'const tabs = {';
  const line = "  unclaimed: { label: 'Unclaimed', includes: note => note.get('status') === 'open' && !note.get('assignee') },";
  if (!drafts[file].includes(key)) return report('Couldn’t find the tabs object in your copy. Reset the copy to try again.');
  const start = drafts[file].indexOf(key) + key.length;
  drafts[file] = drafts[file].slice(0,start) + '\n' + line + drafts[file].slice(start);
  jump(file, start+1, line.length);
  updateInsert();
  status.textContent = 'One line added. Run my copy to try the new tab.';
});

// Match the mounted class to the declaration in this exact published version.
page.addEventListener('desk:locate', ({detail}) => {
  const { name, slot, kind, owner, version } = detail;
  let symbol = kind === 'Application' ? (name === 'desk' ? 'DeskApplication' : 'NoteApplication')
    : name === 'desk-loading' ? (owner.el.querySelector('button') ? 'DeskError' : 'DeskLoading')
    : slot === 'handover' ? 'Handover' : null;
  for (const [file, text] of Object.entries(sources[version] || {})) {
    if (!file.endsWith('.js')) continue;
    const index = text.indexOf(`className: '${name}'`);
    const label = symbol || (index >= 0 && [...text.slice(0,index).matchAll(/const (\w+) = /g)].at(-1)?.[1]);
    if (!label) continue;
    const anchor = `const ${label} = `;
    const pos = text.indexOf(anchor);
    if (pos < 0) continue;
    detail.source = { file, symbol:label, anchor, line:text.slice(0,pos).split('\n').length };
    return;
  }
});
page.addEventListener('desk:reveal', ({detail:{file,anchor}}) => {
  if (switching) return;
  if (!drafts?.[file]) { errorLine.textContent = 'Source unavailable. Use Reset copy to reload the editor.'; return; }
  const pos = drafts[file].indexOf(anchor);
  jump(file, Math.max(0,pos), pos < 0 ? 0 : anchor.length);
  status.textContent = pos < 0 ? 'The declaration changed in your copy.' : 'Selected the owner in your copy. Run it to preview edits.';
});

if (window.MarionetteStage) connectStage(window.MarionetteStage);
else page.addEventListener('stage:ready', ({ detail }) => connectStage(detail), { once: true });
