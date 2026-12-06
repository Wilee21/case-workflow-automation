// Case watcher: checks the analyst's assigned cases on an interval, works out the next SOP step for each,
// and asks for approval before writing anything to the platform. Nothing is written without a "y".
// Usage: node src/watcher.js --assignee analyst.a [--interval 60] [--once]
import readline from 'node:readline';
import { parseArgs } from 'node:util';
import { apiClient } from './lib/api.js';
import { reviewCases } from './lib/review.js';

const { values: opt } = parseArgs({ options: {
  assignee: { type: 'string', default: 'analyst.a' }, interval: { type: 'string', default: '60' }, once: { type: 'boolean', default: false },
} });
const api = apiClient();
const rl = readline.createInterface({ input: process.stdin, terminal: false });
const lines = rl[Symbol.asyncIterator]();
// Reads answers line by line, so piped input works too; end of input counts as "no".
const ask = async (q) => { process.stdout.write(q); const { value, done } = await lines.next(); return done ? 'n' : value; };
const handled = new Set();

const tick = async () => reviewCases(await api.cases(opt.assignee), {
  ask, write: (id, note, step) => api.addNote(id, note, step), handled,
});

await tick();
if (opt.once) rl.close();
else {
  console.log(`\nWatching cases for ${opt.assignee} every ${opt.interval} s. Ctrl+C to stop.`);
  setInterval(() => tick().catch((e) => console.error('tick failed:', e.message)), Number(opt.interval) * 1000);
}
