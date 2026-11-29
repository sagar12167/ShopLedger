# Repository Guidelines

## Project Structure & Module Organization

ShopLedger is a small Node.js/Express POS and Khata ledger app. `server.js` wires the Express app and routes; `config.js` holds shop, tax, inventory, and coupon settings. API handlers live in `routes/`, business logic in `lib/`, and the browser interface in `public/` (`index.html`, `css/`, and `js/`). Persistent sample and runtime data is in `data/db.json`. There is no separate test directory in this repository.

## Build, Test, and Development Commands

- `npm start` launches the local server on port 3000 (or `PORT` if set).
- `npm test` currently exits with “no test specified”; it is not a functioning test suite.

Dependencies are declared in `package.json` and pinned through `package-lock.json`. Do not assume a build, lint, or format command exists; none is configured here.

## Coding Style & Naming Conventions

Follow the existing CommonJS and callback-based style. Use two spaces for indentation, semicolons, single-quoted strings, and `var` to match surrounding files. Use descriptive lower camel case for functions and variables; route files and library modules use short lowercase names such as `orders.js` and `pricing.js`. Keep HTTP handling in `routes/` and reusable business rules in `lib/`.

## Testing Guidelines

No test framework, coverage target, or test files are currently configured. For changes to pricing, tax, inventory, or ledger behavior, include focused tests when adding a test framework, and document the command to run them. Until then, describe any manual verification performed in the pull request; do not present `npm test` as passing coverage.

## Commit & Pull Request Guidelines

Recent commits use short, descriptive, lowercase summaries (for example, `support hsn gst slabs and coupon maxDiscount caps`). Follow that style and keep each commit focused. Pull requests should explain the behavior change, identify affected routes/modules, note data or configuration implications, and include screenshots for visible UI changes. Mention verification performed and any known limitations.

## Security & Data Handling

The app stores orders, customer balances, and audit entries in `data/db.json`; treat it as sensitive operational data. Avoid committing real customer records or secrets. Configuration currently includes shop details and an admin key, so keep deployment-specific values out of public repositories and review access controls before exposing the server.
