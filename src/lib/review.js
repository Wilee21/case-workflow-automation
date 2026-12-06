// One pass of the human-in-the-loop review: propose the next SOP step for each case, ask, and write only
// what was approved. `ask` and `write` are injected, so the same logic runs in the terminal and in tests.
import { nextStep } from './sop.js';

export async function reviewCases(cases, { ask, write, handled = new Set(), log = console.log }) {
  const done = [];
  for (const c of cases) {
    const step = nextStep(c);
    const key = `${c.id}:${c.status}`;
    if (!step || handled.has(key)) continue;
    handled.add(key);
    const answer = await ask(`\n${c.id} (${c.client}, truck ${c.truck}, status ${c.status})\n  Next step: ${step.action}\n  Note: "${step.note}"\nApprove? [y/N] `);
    if (answer.trim().toLowerCase() === 'y') { await write(c.id, step.note, step); done.push(step); log('  written'); }
    else log('  skipped');
  }
  return done;
}
