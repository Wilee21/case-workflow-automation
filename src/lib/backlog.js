// Groups open unassigned-driving cases by terminal and truck, so one dispatch contact can close many cases.
export function groupBacklog(alerts) {
  const groups = new Map();
  for (const a of alerts.filter((x) => x.type === 'unassigned_driving')) {
    const key = `${a.terminal}|${a.truck}`;
    if (!groups.has(key)) groups.set(key, { terminal: a.terminal, truck: a.truck, client: a.client, alerts: [] });
    groups.get(key).alerts.push(a.id);
  }
  return [...groups.values()].sort((x, y) => y.alerts.length - x.alerts.length || x.terminal.localeCompare(y.terminal));
}
