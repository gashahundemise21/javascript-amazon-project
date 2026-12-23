// localStorage can be missing, full or blocked, so keep a copy in memory too.
const memory = new Map();

export function load(key, fallback) {
  if (memory.has(key)) return structuredClone(memory.get(key));
  try {
    return JSON.parse(localStorage.getItem(key)) ?? fallback;
  } catch {
    return fallback;
  }
}

export function save(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
    memory.delete(key);
  } catch {
    memory.set(key, structuredClone(value));
  }
}
