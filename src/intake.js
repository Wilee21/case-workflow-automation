// Alert intake: reads every alert through the REST API (optionally for one client), keeps only those
// not seen in earlier runs and writes a follow-up report ordered by deadline.
// Usage: node src/intake.js [--client "Acme Freight"] [--state state/seen.json]
import fs from 'node:fs';
import { parseArgs } from 'node:util';
import { apiClient } from './lib/api.js';
import { loadSeen, saveSeen, newSince } from './lib/state.js';
import { followUpReport, toMarkdown } from './lib/deadlines.js';

const { values: opt } = parseArgs({ options: { client: { type: 'string' }, state: { type: 'string', default: 'state/seen.json' } } });
const api = apiClient();
const alerts = await api.allAlerts({ client: opt.client });
const seen = loadSeen(opt.state);
const fresh = newSince(alerts, seen);
const report = followUpReport(fresh);

fs.mkdirSync('reports', { recursive: true });
const file = `reports/follow-up-${opt.client ? opt.client.toLowerCase().replace(/\W+/g, '-') + '-' : ''}${new Date().toISOString().slice(0, 16).replace(/:/g, '')}.md`;
fs.writeFileSync(file, `# Follow-up report\n\n${fresh.length} new of ${alerts.length} alerts${opt.client ? ` for ${opt.client}` : ''}.\n\n${toMarkdown(report)}\n`);
saveSeen(opt.state, new Set([...seen, ...alerts.map((a) => a.id)]));
console.log(`${fresh.length} new alerts (of ${alerts.length}). Report: ${file}`);
