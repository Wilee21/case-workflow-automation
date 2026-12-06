import { test } from 'node:test';
import assert from 'node:assert/strict';
import { startPlatform } from './helpers.js';
import { apiClient } from '../src/lib/api.js';
import { reviewCases } from '../src/lib/review.js';
import { nextStep } from '../src/lib/sop.js';

const quiet = () => {};

test('nothing is written when the analyst does not approve', async () => {
  const p = await startPlatform();
  try {
    const api = apiClient(p.url);
    const cases = await api.cases('analyst.a');
    const done = await reviewCases(cases, { ask: async () => 'n', write: (id, n, s) => api.addNote(id, n, s), log: quiet });
    assert.equal(done.length, 0);
    for (const c of cases) assert.equal((await api.case(c.id)).notes.length, 0);
  } finally { await p.close(); }
});

test('an approved step writes its note and advances the case', async () => {
  const p = await startPlatform();
  try {
    const api = apiClient(p.url);
    const [first] = (await api.cases('analyst.a')).filter((c) => c.status === 'contacted');
    let asked = 0;
    const done = await reviewCases([first], { ask: async () => { asked++; return 'y'; }, write: (id, n, s) => api.addNote(id, n, s), log: quiet });
    assert.equal(asked, 1);
    const after = await api.case(first.id);
    assert.equal(after.notes[0].text, done[0].note);
    assert.equal(after.status, 'waiting_reply');
  } finally { await p.close(); }
});

test('the same case and status is not proposed twice', async () => {
  const handled = new Set();
  const c = { id: 'C-1', client: 'Acme Freight', truck: 'T-1', type: 'hos_violation', status: 'new' };
  let asked = 0;
  const opts = { ask: async () => { asked++; return 'n'; }, write: async () => {}, handled, log: quiet };
  await reviewCases([c], opts);
  await reviewCases([c], opts);
  assert.equal(asked, 1);
});

test('closed or unknown statuses have no next step', () => {
  assert.equal(nextStep({ id: 'C-1', status: 'escalated', type: 'hos_violation', truck: 'T-1', client: 'X' }), null);
});
