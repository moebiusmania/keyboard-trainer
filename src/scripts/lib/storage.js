// A thin wrapper around localStorage: if it is not available
// (private browsing, blocked data, no space left) the game works all the same,
// and the values last until the page is closed.
const PREFIX = "tasto-dopo-tasto:";

/** What could not be saved: key → JSON */
const memory = new Map();

export function load(key, fallback = null) {
  try {
    const value = memory.get(key) ?? localStorage.getItem(PREFIX + key);
    return value === null ? fallback : JSON.parse(value);
  } catch {
    return fallback;
  }
}

export function save(key, value) {
  const json = JSON.stringify(value);
  try {
    localStorage.setItem(PREFIX + key, json);
    memory.delete(key);
  } catch {
    memory.set(key, json);
  }
}

export function remove(key) {
  memory.delete(key);
  try {
    localStorage.removeItem(PREFIX + key);
  } catch {
    // ignored
  }
}
