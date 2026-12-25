// Stands in for a real API so the demo runs anywhere: asynchronous, sometimes
// slow, sometimes unavailable, and able to push changes nobody here asked for.
import { eveningFeed, me, notes, show } from './show-data.js';

const latency = { good: 320, slow: 2600, out: 700 };
const opened = Date.now();
const startedAt = 18 * 60 + 51;

const records = new Map(notes.map(note => [note.id, structuredClone(note)]));
const feed = [...eveningFeed];
const listeners = new Set();
let connection = 'good';
let paused = false;
let feedTimer;
let nextEntry = 0;

const summary = ({ entries, ...record }) => ({ ...record });
const clockTime = () => {
  const minutes = startedAt + Math.floor((Date.now() - opened) / 60000);
  return `${Math.floor(minutes / 60) - 12}:${String(minutes % 60).padStart(2, '0')}`;
};

function respond(signal, respondWith) {
  return new Promise((resolve, reject) => {
    signal?.throwIfAborted();
    const timer = setTimeout(() => {
      if (connection === 'out') reject(new Error('The backstage Wi-Fi dropped.'));
      else resolve(structuredClone(respondWith()));
    }, latency[connection]);
    signal?.addEventListener('abort', () => {
      clearTimeout(timer);
      reject(signal.reason);
    }, { once: true });
  });
}

function addEntry(record, author, text) {
  const entry = { id: `${record.id}/new-${nextEntry++}`, time: clockTime(), author, text };
  record.entries.push(entry);
  return entry;
}

function publishNext() {
  const { add, id, author, text, changes } = feed.shift();
  if (add) {
    const record = { ...add, entries: add.entries.map(entry => ({ ...entry, time: clockTime() })) };
    records.set(record.id, record);
    listeners.forEach(listener => listener({ note: summary(record) }));
    return;
  }
  const record = Object.assign(records.get(id), changes);
  const entry = addEntry(record, author, text);
  listeners.forEach(listener => listener({ note: summary(record), entry: { ...entry } }));
}

function scheduleFeed() {
  clearTimeout(feedTimer);
  if (paused || !listeners.size || !feed.length || connection === 'out') return;
  feedTimer = setTimeout(() => {
    publishNext();
    scheduleFeed();
  }, 9000);
}

export const showService = {
  secondsToCurtain() {
    return Math.max(0, show.curtain * 60 - startedAt * 60 - 48 - Math.floor((Date.now() - opened) / 1000));
  },
  loadShow({ signal }) {
    return respond(signal, () => ({ show, notes: [...records.values()].map(summary) }));
  },
  loadEntries(id, { signal }) {
    return respond(signal, () => records.get(id).entries);
  },
  saveNote(id, changes) {
    return respond(undefined, () => summary(Object.assign(records.get(id), changes)));
  },
  sendReply(id, text) {
    return respond(undefined, () => addEntry(records.get(id), me, text));
  },
  subscribe(listener) {
    listeners.add(listener);
    scheduleFeed();
    return () => {
      listeners.delete(listener);
      scheduleFeed();
    };
  },
  getConnection: () => connection,
  setConnection(value) {
    connection = value;
    scheduleFeed();
  },
  setPaused(value) {
    paused = value;
    scheduleFeed();
  },
};
