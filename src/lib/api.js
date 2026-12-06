// Thin REST client for the case platform. Reads follow pagination until the last page.
export function apiClient(baseUrl = process.env.PLATFORM_URL || 'http://localhost:4010') {
  const get = async (path) => {
    const res = await fetch(new URL(path, baseUrl));
    if (!res.ok) throw new Error(`GET ${path} -> ${res.status}`);
    return res.json();
  };
  return {
    baseUrl,
    async allAlerts({ client } = {}) {
      const items = [];
      for (let page = 1, total = 1; page <= total; page++) {
        const q = new URLSearchParams({ page, pageSize: 20, ...(client ? { client } : {}) });
        const body = await get(`/api/alerts?${q}`);
        items.push(...body.items);
        total = body.totalPages;
      }
      return items;
    },
    cases: (assignee) => get(`/api/cases?assignee=${encodeURIComponent(assignee)}`),
    case: (id) => get(`/api/cases/${encodeURIComponent(id)}`),
    async addNote(id, text, step) {
      const res = await fetch(new URL(`/api/cases/${encodeURIComponent(id)}/notes`, baseUrl), {
        method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ text, step }),
      });
      if (!res.ok) throw new Error(`POST note on ${id} -> ${res.status}`);
      return res.json();
    },
  };
}
