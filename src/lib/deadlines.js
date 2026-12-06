// Response windows per alert type, and a follow-up report ordered by what is due first.
export const WINDOWS_HOURS = { hos_violation: 4, harsh_braking: 24, unassigned_driving: 8 * 24 };

export function withDeadline(alert) {
  const hours = WINDOWS_HOURS[alert.type];
  if (hours === undefined) throw new Error(`No response window for type ${alert.type}`);
  return { ...alert, dueAt: new Date(Date.parse(alert.createdAt) + hours * 3600e3).toISOString() };
}

export function followUpReport(alerts, now = Date.now()) {
  return alerts.map(withDeadline)
    .map((a) => ({ ...a, hoursLeft: Math.round((Date.parse(a.dueAt) - now) / 3600e3) }))
    .sort((a, b) => Date.parse(a.dueAt) - Date.parse(b.dueAt));
}

export function toMarkdown(report) {
  const rows = report.map((a) => `| ${a.id} | ${a.client} | ${a.type} | ${a.truck} | ${a.dueAt.slice(0, 16).replace('T', ' ')} | ${a.hoursLeft < 0 ? `overdue ${-a.hoursLeft} h` : `${a.hoursLeft} h`} |`);
  return ['| Alert | Client | Type | Truck | Due (UTC) | Time left |', '|---|---|---|---|---|---|', ...rows].join('\n');
}
