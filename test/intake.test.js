import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { startPlatform } from './helpers.js';
import { apiClient } from '../src/lib/api.js';
import { loadSeen, saveSeen, newSince } from '../src/lib/state.js';
import { followUpReport, withDeadline } from '../src/lib/deadlines.js';

test('reads every page of alerts and filters by client', async () => {
  const p = await startPlatform({ alerts: 47 });
  try {
    const api = apiClient(p.url);
    assert.equal((await api.allAlerts()).length, 47);
    const acme = await api.allAlerts({ client: 'Acme Freight' });
    assert.ok(acme.length > 0 && acme.every((a) => a.client === 'Acme Freight'));
  } finally { await p.close(); }
});

test('a second run reports only alerts it has not seen', () => {
  const file = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'seen-')), 'seen.json');
  const first = [{ id: 'A-1' }, { id: 'A-2' }];
  assert.equal(newSince(first, loadSeen(file)).length, 2);
  saveSeen(file, new Set(first.map((a) => a.id)));
  const fresh = newSince([...first, { id: 'A-3' }], loadSeen(file));
  assert.deepEqual(fresh.map((a) => a.id), ['A-3']);
});

test('deadlines follow the response window of each alert type', () => {
  const at = '2026-12-01T00:00:00.000Z';
  assert.equal(withDeadline({ type: 'hos_violation', createdAt: at }).dueAt, '2026-12-01T04:00:00.000Z');
  assert.equal(withDeadline({ type: 'harsh_braking', createdAt: at }).dueAt, '2026-12-02T00:00:00.000Z');
  assert.equal(withDeadline({ type: 'unassigned_driving', createdAt: at }).dueAt, '2026-12-09T00:00:00.000Z');
  assert.throws(() => withDeadline({ type: 'unknown', createdAt: at }));
});

test('the follow-up report puts the earliest deadline first', () => {
  const report = followUpReport([
    { id: 'late', type: 'unassigned_driving', createdAt: '2026-12-01T00:00:00Z' },
    { id: 'soon', type: 'hos_violation', createdAt: '2026-12-01T00:00:00Z' },
  ], Date.parse('2026-12-01T01:00:00Z'));
  assert.deepEqual(report.map((a) => a.id), ['soon', 'late']);
  assert.equal(report[0].hoursLeft, 3);
});
