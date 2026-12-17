// Per-process FIFO cache. Bound both item count and serialized payload size.
const entries = new Map();

export async function cacheGet(key) {
  const entry = entries.get(key);
  if (!entry) return null;
  if (entry.expires <= Date.now()) {
    entries.delete(key);
    return null;
  }
  return JSON.parse(entry.json);
}

export async function cacheSet(key, value, ttlSeconds = 3600) {
  const json = JSON.stringify(value);
  if (!json || Buffer.byteLength(json) > 65536 || key.length > 1024) return false;
  entries.delete(key);
  if (entries.size >= 128) entries.delete(entries.keys().next().value);
  entries.set(key, { json, expires: Date.now() + ttlSeconds * 1000 });
  return true;
}

export async function cacheDel(key) {
  return entries.delete(key);
}
