# Case workflow automation

Automation patterns for a case-handling operations workflow, built in Node.js with a person approving every write.

In a fleet safety operations role, much of each case was the same lookups, notes and follow-ups repeated across several platforms. I automated that work for my own use. This repository rebuilds the main ideas from scratch against a **mock platform with fictional data**, so they can be shared: no code, data, names or endpoints from any real company are included.

## What it does

| Script | Purpose |
|---|---|
| `src/intake.js` | Reads every alert through the REST API (following pagination, optionally for one client), keeps only the ones not seen in earlier runs and writes a follow-up report ordered by deadline. |
| `src/watcher.js` | Checks an analyst's assigned cases on an interval, works out the next SOP step for each and **asks for approval before writing anything**. |
| `src/backlog.js` | Groups open unassigned-driving alerts by terminal and truck, so one dispatch contact can close many cases at once. |
| `src/evidence.js` | Opens each case page in a headless browser (Playwright) and saves a timestamped screenshot as evidence. |
| `src/mock-platform/` | A small REST API and HTML case page with seeded, fictional data, so everything runs end to end locally. |

## Design choices

- **Human in the loop.** The watcher proposes a step and its note; nothing reaches the platform until the analyst types `y`. End of input counts as "no".
- **Procedures as data.** The SOP lives in `src/lib/sop.js` as a status → next step table, so changing the procedure means editing a rule, not the watcher.
- **Run-to-run diffs.** Intake stores the alert ids it has seen in `state/`, so each run reports only what is new.
- **Deadlines by type.** Each alert type has a response window (4 h, 24 h, 8 days); the report sorts by what is due first and marks overdue items.
- **Evidence for every action.** Screenshots are named by case and timestamp, leaving a trail that can be attached to the case.
- **Injected I/O.** The review logic takes `ask` and `write` functions, so the same code runs in the terminal and in tests.

## Run it

Requires Node.js 20 or later.

```bash
npm install
npm run mock                                 # mock platform on http://localhost:4010

# in another terminal
npm run intake -- --client "Acme Freight"    # follow-up report in reports/
npm run backlog
npm run watch -- --assignee analyst.a --once
npx playwright install chromium              # once, for evidence capture
npm run evidence -- C-500 C-501
```

Set `PLATFORM_URL` to point the scripts at another instance of the mock.

## Tests

```bash
npm test
```

The tests use Node's built-in test runner against a mock platform started on a random port. They cover pagination and client filtering, run-to-run diffs, deadline windows and ordering, the approval gate (nothing written on "no", note and status change on "yes", no repeated prompts) and backlog grouping. GitHub Actions runs them on every push and pull request.

## License

MIT
