// Delivery log kept only in this browser tab. The server never stores or exposes one.
const STORAGE_KEY = "apex-inspector-log";
const MAX_ENTRIES = 20;
const EMPTY = [];

const listeners = new Set();
let entries = null;

function load() {
  try {
    const saved = JSON.parse(sessionStorage.getItem(STORAGE_KEY));
    return Array.isArray(saved) ? saved.filter((entry) => entry?.payload?.id) : EMPTY;
  } catch {
    return EMPTY;
  }
}

function update(nextEntries) {
  entries = nextEntries;
  try {
    sessionStorage.setItem(STORAGE_KEY, JSON.stringify(entries));
  } catch {
    // Storage can be blocked or full. The in-memory copy still works until a reload.
  }
  listeners.forEach((listener) => listener());
}

// These three functions match the useSyncExternalStore signature.
export function subscribe(listener) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function getEntries() {
  entries ??= load();
  return entries;
}

export function getServerEntries() {
  return EMPTY;
}

export function addEntry(delivery) {
  update([delivery, ...getEntries()].slice(0, MAX_ENTRIES));
}

export function clearEntries() {
  update(EMPTY);
}
