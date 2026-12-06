import { test } from 'node:test';
import assert from 'node:assert/strict';
import { startPlatform } from './helpers.js';

test('the mock platform rejects notes without text and unknown cases', async () => {
  const p = await startPlatform();
  try {
    const post = (id, body) => fetch(`${p.url}/api/cases/${id}/notes`, { method: 'POST', body: JSON.stringify(body) });
    assert.equal((await post('C-500', {})).status, 400);
    assert.equal((await post('C-999', { text: 'x' })).status, 404);
    assert.equal((await fetch(`${p.url}/cases/C-500`)).headers.get('content-type'), 'text/html; charset=utf-8');
  } finally { await p.close(); }
});
