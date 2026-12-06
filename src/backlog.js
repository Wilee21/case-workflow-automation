// Prints open unassigned-driving alerts grouped by terminal and truck, biggest groups first.
import { apiClient } from './lib/api.js';
import { groupBacklog } from './lib/backlog.js';

const groups = groupBacklog(await apiClient().allAlerts());
const total = groups.reduce((n, g) => n + g.alerts.length, 0);
console.log(`${total} unassigned-driving alerts in ${groups.length} truck groups\n`);
for (const g of groups) console.log(`${g.terminal.padEnd(11)} ${g.truck}  ${String(g.alerts.length).padStart(2)} alerts  (${g.client})`);
