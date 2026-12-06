// Evidence capture: opens each case page in a headless browser and saves a timestamped screenshot,
// so every action on a case has something to point back to.
// Usage: node src/evidence.js C-500 [C-501 ...]   (needs `npx playwright install chromium` once)
import fs from 'node:fs';
import { chromium } from 'playwright';

export async function captureEvidence(baseUrl, ids, dir = 'evidence') {
  fs.mkdirSync(dir, { recursive: true });
  const browser = await chromium.launch();
  const files = [];
  try {
    const page = await browser.newPage({ viewport: { width: 1000, height: 700 } });
    for (const id of ids) {
      await page.goto(new URL(`/cases/${encodeURIComponent(id)}`, baseUrl).href);
      await page.getByRole('heading', { name: `Case ${id}` }).waitFor();
      const file = `${dir}/${id}-${new Date().toISOString().replace(/[:.]/g, '-')}.png`;
      await page.screenshot({ path: file, fullPage: true });
      files.push(file);
    }
  } finally { await browser.close(); }
  return files;
}

if (process.argv[1]?.endsWith('evidence.js')) {
  const files = await captureEvidence(process.env.PLATFORM_URL || 'http://localhost:4010', process.argv.slice(2));
  console.log(files.join('\n') || 'Pass at least one case id.');
}
