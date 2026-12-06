import { createPlatform } from '../src/mock-platform/server.js';
import { generateData } from '../src/mock-platform/data.js';

export async function startPlatform(options) {
  const { server, data } = createPlatform(generateData(options));
  await new Promise((r) => server.listen(0, r));
  return { data, url: `http://127.0.0.1:${server.address().port}`, close: () => new Promise((r) => server.close(r)) };
}
