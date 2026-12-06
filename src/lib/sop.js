// Standard operating procedure as data: given a case, what is the next step and what note should it leave.
// The watcher only proposes these; a person approves each one before anything is written.
const RULES = {
  new: { action: 'Contact the driver and dispatch', note: (c) => `Contacted dispatch about ${c.type.replace(/_/g, ' ')} on truck ${c.truck}.`, nextStatus: 'contacted' },
  contacted: { action: 'Send follow-up and wait for reply', note: (c) => `Follow-up sent to ${c.client} for truck ${c.truck}.`, nextStatus: 'waiting_reply' },
  waiting_reply: { action: 'Escalate to the client contact', note: (c) => `No reply received; escalated to ${c.client} per escalation rules.`, nextStatus: 'escalated' },
};

export function nextStep(c) {
  const rule = RULES[c.status];
  if (!rule) return null;
  return { caseId: c.id, action: rule.action, note: rule.note(c), nextStatus: rule.nextStatus };
}
