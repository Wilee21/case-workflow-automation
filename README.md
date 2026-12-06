# Case workflow automation

Scripts that take the repetitive parts out of handling operations cases (pulling new alerts, working out deadlines, writing the next note on each case) while a person still approves everything that gets written.

I built tools like these for my own day-to-day work in fleet safety operations. This repository is a from-scratch rebuild of the main ideas against a mock platform with invented data, so it can be public. It contains no code, names, data or endpoints from any real company.

## What's in it

`src/intake.js` reads every alert through the platform's REST API, following pagination and optionally filtering by client. It remembers which alerts earlier runs already saw, so each run reports only what is new, sorted by deadline. Each alert type has its own response window (4 hours, 24 hours or 8 days), and overdue alerts are marked.

`src/watcher.js` checks an analyst's cases every minute and proposes the next step of the procedure for each one, along with the note it would leave. Nothing is written until the analyst types `y`. The procedure lives in [`src/lib/sop.js`](src/lib/sop.js) as a small table from status to next step, so changing the procedure does not touch the watcher.

`src/backlog.js` groups open unassigned-driving alerts by terminal and truck. When one truck has six open alerts, one call to dispatch can close all six.

`src/evidence.js` opens each case page in a headless browser with Playwright and saves a timestamped screenshot to attach to the case.

`src/mock-platform/` is the stand-in for the real system: a REST API and an HTML case page served with Node's `http` module, with seeded fictional data.

## Running it

Node.js 20 or later.

```bash
npm install
npm run mock      # mock platform on http://localhost:4010
```

Then, in another terminal:

```bash
npm run intake -- --client "Acme Freight"    # writes a report to reports/
npm run backlog
npm run watch -- --assignee analyst.a --once
npx playwright install chromium              # first time only
npm run evidence -- C-500 C-501
```

`PLATFORM_URL` points the scripts at a different instance.

## Tests

`npm test` starts the mock platform on a random port and checks the parts that matter most: pagination and client filters, that a second intake run reports only new alerts, the deadline windows and their order, and the approval gate. On the approval side, a "no" writes nothing, a "yes" writes the note and moves the case forward, and the same case is never proposed twice. GitHub Actions runs the suite on Node 20 and 22.

## License

MIT
