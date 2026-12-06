// Mock case platform: a small REST API plus an HTML case page, so the automation can run end to end
// without touching any real system. Node's built-in http module only.
import http from 'node:http';
import { pathToFileURL } from 'node:url';
import { generateData } from './data.js';

const json = (res, code, body) => { res.writeHead(code, { 'content-type': 'application/json' }); res.end(JSON.stringify(body)); };
const escape = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);

export function createPlatform(data = generateData()) {
  const server = http.createServer(async (req, res) => {
    const url = new URL(req.url, 'http://localhost');
    const parts = url.pathname.split('/').filter(Boolean);

    if (req.method === 'GET' && url.pathname === '/api/alerts') {
      const client = url.searchParams.get('client');
      const page = Math.max(1, Number(url.searchParams.get('page') || 1));
      const pageSize = Math.min(50, Number(url.searchParams.get('pageSize') || 20));
      const all = data.alerts.filter((a) => !client || a.client === client);
      return json(res, 200, { items: all.slice((page - 1) * pageSize, page * pageSize), page, totalPages: Math.max(1, Math.ceil(all.length / pageSize)) });
    }
    if (req.method === 'GET' && url.pathname === '/api/cases') {
      const assignee = url.searchParams.get('assignee');
      return json(res, 200, data.cases.filter((c) => !assignee || c.assignee === assignee));
    }
    const caseId = parts[0] === 'api' && parts[1] === 'cases' ? parts[2] : parts[0] === 'cases' ? parts[1] : undefined;
    const found = caseId ? data.cases.find((c) => c.id === caseId) : null;
    if (req.method === 'POST' && parts[0] === 'api' && parts[1] === 'cases' && parts[3] === 'notes') {
      if (!found) return json(res, 404, { error: 'case not found' });
      let body = '';
      for await (const chunk of req) body += chunk;
      const { text, step } = JSON.parse(body || '{}');
      if (!text) return json(res, 400, { error: 'text is required' });
      const note = { text, at: new Date().toISOString() };
      found.notes.push(note);
      if (step?.nextStatus) found.status = step.nextStatus;
      return json(res, 201, note);
    }
    if (req.method === 'GET' && parts[0] === 'api' && parts[1] === 'cases' && parts.length === 3) {
      return found ? json(res, 200, found) : json(res, 404, { error: 'case not found' });
    }
    if (req.method === 'GET' && parts[0] === 'cases' && found) {
      res.writeHead(200, { 'content-type': 'text/html; charset=utf-8' });
      return res.end(`<!doctype html><html><head><title>${found.id}</title><style>body{font:15px system-ui;margin:2rem;max-width:40rem}dt{font-weight:600}</style></head><body>
<h1>Case ${escape(found.id)}</h1><dl>${['client', 'type', 'truck', 'terminal', 'status', 'assignee'].map((k) => `<dt>${k}</dt><dd>${escape(found[k])}</dd>`).join('')}</dl>
<h2>Notes</h2><ul>${found.notes.map((n) => `<li>${escape(n.at)}: ${escape(n.text)}</li>`).join('') || '<li>No notes yet</li>'}</ul></body></html>`);
    }
    json(res, 404, { error: 'not found' });
  });
  return { server, data };
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  const port = Number(process.env.PORT || 4010);
  createPlatform().server.listen(port, () => console.log(`Mock platform on http://localhost:${port}`));
}
