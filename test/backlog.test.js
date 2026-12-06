import { test } from 'node:test';
import assert from 'node:assert/strict';
import { groupBacklog } from '../src/lib/backlog.js';
import { generateData } from '../src/mock-platform/data.js';

test('groups only unassigned-driving alerts by terminal and truck, largest first', () => {
  const alerts = [
    { id: '1', type: 'unassigned_driving', truck: 'T-1', terminal: 'North Yard', client: 'A' },
    { id: '2', type: 'unassigned_driving', truck: 'T-1', terminal: 'North Yard', client: 'A' },
    { id: '3', type: 'unassigned_driving', truck: 'T-2', terminal: 'East Depot', client: 'B' },
    { id: '4', type: 'hos_violation', truck: 'T-1', terminal: 'North Yard', client: 'A' },
  ];
  const groups = groupBacklog(alerts);
  assert.equal(groups.length, 2);
  assert.deepEqual(groups[0], { terminal: 'North Yard', truck: 'T-1', client: 'A', alerts: ['1', '2'] });
});

test('every generated unassigned alert lands in exactly one group', () => {
  const { alerts } = generateData({ alerts: 200 });
  const total = groupBacklog(alerts).reduce((n, g) => n + g.alerts.length, 0);
  assert.equal(total, alerts.filter((a) => a.type === 'unassigned_driving').length);
});
