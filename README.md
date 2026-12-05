# ShopLedger

ShopLedger is a small Node.js and Express point-of-sale app for product sales, inventory, customer Khata credit, GST calculations, reports, and printable invoices. It stores working data in a local JSON file.

## Requirements

- Node.js with support for the built-in `node:test` runner
- npm

## Setup

Install dependencies and create a local database from the sanitized example:

```powershell
npm install
Copy-Item data/db.example.json data/db.json
npm start
```

On macOS or Linux, use `cp data/db.example.json data/db.json` instead of `Copy-Item`.

Open `http://localhost:3130` in a browser.

The local `data/db.json` file is ignored by Git. It contains the app's working records; do not commit real customer or shop data. The checked-in `data/db.example.json` is an empty starter database.

## Screenshots

These screenshots use synthetic demo records only.

### POS dashboard

![ShopLedger POS dashboard with demo products](docs/screenshots/dashboard.png)

### Order history

![ShopLedger order history with demo orders](docs/screenshots/orders.png)

### Khata ledger

![ShopLedger Khata accounts and demo settlement](docs/screenshots/khata-ledger.png)

### GST invoice

![ShopLedger printable GST invoice for a demo order](docs/screenshots/invoice.png)

## Tests

Run the built-in Node test suite:

```sh
npm test
```

## Configuration

Environment variables configure the server, shop identity, and optional database export key. Defaults are generic or empty.

- `PORT` changes the server port (default `3130`).
- `SHOP_NAME`, `SHOP_TAGLINE`, `SHOP_ADDRESS`, `SHOP_PHONE`, `SHOP_GSTIN`, and `SHOP_STATE_CODE` configure invoice and dashboard details.
- `ADMIN_KEY` enables `GET /api/admin/export`. The endpoint returns HTTP 403 unless this variable is set and the matching `key` query parameter is provided.

Keep real keys and business details in the environment, not in committed files. The JSON database is intended for local development and is not a concurrent multi-user database.

## Project layout

- `server.js`: Express setup and route mounting.
- `routes/`: Product, order, customer, and report API handlers.
- `lib/`: Inventory, orders, pricing, tax, Khata ledger, JSON storage, invoice, and report logic.
- `public/`: Browser UI.
- `data/db.example.json`: Empty sanitized starter database.
- `docs/`: Architecture diagram and project evidence notes.
