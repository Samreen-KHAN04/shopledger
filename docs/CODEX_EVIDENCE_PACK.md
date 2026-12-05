# ShopLedger Codex Evidence Pack

**Prepared:** 2026-12-05
**Repository:** ShopLedger (`package.json`, version 0.8.4)
**Purpose:** A concise, source-linked snapshot of the repository for review and for future Codex work. Claims below describe repository contents; they are not a security audit, production readiness assessment, or proof of runtime behavior.

## Project at a glance

ShopLedger is a Node.js and Express application for shop billing, inventory, customer accounts, and sales reporting. It serves a browser UI from `public/`, exposes API routes under `/api`, and persists application data through a local JSON store. A printable HTML invoice is served at `/orders/:id/invoice`.

## Evidence map

| Area | Evidence in this repository | What it supports |
| --- | --- | --- |
| Runtime and routes | `server.js` | Express app setup, static UI, route mounting, invoice endpoint, and app export. |
| API behavior | `routes/orders.js`, `routes/products.js`, `routes/customers.js`, `routes/reports.js` | Order, product, customer, and report route handlers. |
| Domain logic | `lib/` | Pricing, tax, invoice rendering, inventory, ledger, orders, reports, coupons, and date helpers are separated into modules. |
| Persistence | `lib/store.js`, `data/` | Local JSON-backed storage and repository data files. Treat `data/db.json` as persisted ledger data. |
| Browser UI | `public/index.html`, `public/js/app.js`, `public/css/style.css` | Client-facing interface and browser behavior. |
| Architecture | `docs/architecture.svg` | Diagram of the UI, server, routes, libraries, configuration, storage, and order flow. |
| Package and scripts | `package.json` | Express/body-parser dependencies, `npm start`, and current `npm test` script. |
| Existing test source | `test/invoice.test.js` | Node built-in test cases for invoice and checkout totals, including coupon scenarios. |

## Observable behavior from source

- The server mounts product, order, customer, and reporting routers beneath `/api` (`server.js`).
- Order creation rejects an empty item list, unknown product IDs, insufficient stock, invalid coupons, and Khata billing without a registered customer (`routes/orders.js`).
- Order creation computes totals using shared pricing logic, reserves inventory, records an audit event, and writes the updated store (`routes/orders.js`).
- Invoice figures are calculated through `lib/pricing.js`; invoice rows include HSN, quantity, GST rate, line tax, and line gross (`lib/invoice.js`).
- The invoice renderer escapes displayed text fields and includes a notice when its computed total differs from the stored order total (`lib/invoice.js`).

These are source-level observations only. They do not establish that every path works correctly with live data or under concurrent requests.

## Verification status

- A test file exists at `test/invoice.test.js` and uses Node's built-in `node:test` API.
- `package.json` currently defines `test` as a placeholder that prints `Error: no test specified` and exits with status 1. Therefore `npm test` is not a configured passing test command, and the test file is not shown as wired into an npm script.
- No tests or server checks were run while preparing this pack. Runtime behavior remains unverified here.
- The repository guidance in `AGENTS.md` likewise states that no test framework/script is configured and recommends manual exercise for changes.

## Review notes for future work

- Preserve the local ledger data when changing application behavior; `AGENTS.md` identifies `data/db.json` as persisted data.
- Before relying on invoice output, compare invoice totals with the order totals and test discount/tax combinations. The existing invoice test source contains representative cases, but the package script does not currently run it.
- `server.js` contains a commented, unfinished PDF route. Do not describe PDF export as implemented based on that comment.

## How to refresh this pack

Update the evidence map and behavior notes when routes, persistence, scripts, or tests change. Record commands and outcomes only when they have actually been run, and distinguish source inspection from runtime verification.
