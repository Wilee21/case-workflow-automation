// Fictional dataset for the mock platform. Every client, truck, terminal and driver here is made up.
// A seeded generator keeps runs reproducible; alert times are relative to `now` so deadlines look current.

export const CLIENTS = ['Acme Freight', 'Northwind Haulers', 'Blue Ridge Carriers'];
export const TERMINALS = ['North Yard', 'South Yard', 'East Depot', 'West Depot'];
export const ALERT_TYPES = ['hos_violation', 'harsh_braking', 'unassigned_driving'];

function mulberry32(seed) {
  return () => {
    seed |= 0; seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function generateData({ seed = 7, alerts = 60, now = Math.floor(Date.now() / 3600e3) * 3600e3 } = {}) {
  const rand = mulberry32(seed);
  const pick = (list) => list[Math.floor(rand() * list.length)];
  const trucks = Array.from({ length: 18 }, (_, i) => ({ id: `T-${100 + i}`, terminal: pick(TERMINALS), client: CLIENTS[i % CLIENTS.length] }));

  const alertList = Array.from({ length: alerts }, (_, i) => {
    const truck = pick(trucks);
    return {
      id: `A-${1000 + i}`,
      client: truck.client,
      type: pick(ALERT_TYPES),
      truck: truck.id,
      terminal: truck.terminal,
      createdAt: new Date(now - Math.floor(rand() * 72) * 3600e3).toISOString(),
    };
  });

  const cases = alertList.slice(0, 12).map((a, i) => ({
    id: `C-${500 + i}`,
    alertId: a.id,
    client: a.client,
    type: a.type,
    truck: a.truck,
    terminal: a.terminal,
    assignee: i % 3 === 0 ? 'analyst.b' : 'analyst.a',
    status: ['new', 'contacted', 'waiting_reply'][i % 3],
    openedAt: a.createdAt,
    notes: [],
  }));

  return { trucks, alerts: alertList, cases };
}
