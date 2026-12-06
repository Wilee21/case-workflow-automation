// Remembers which alerts earlier runs already saw, so each run reports only what is new.
import fs from 'node:fs';
import path from 'node:path';

export function loadSeen(file) {
  try { return new Set(JSON.parse(fs.readFileSync(file, 'utf8')).seen); } catch { return new Set(); }
}

export function saveSeen(file, ids) {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, JSON.stringify({ savedAt: new Date().toISOString(), seen: [...ids].sort() }, null, 2));
}

export function newSince(items, seen) {
  return items.filter((i) => !seen.has(i.id));
}
