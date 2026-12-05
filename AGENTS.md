# Repository Guidelines

## Project Structure & Module Organization

This repository is a small Node.js/Express shop ledger. `server.js` wires the app and mounts API routes from `routes/`; business logic and persistence helpers live in `lib/`. The browser interface is in `public/` (`index.html`, `css/`, and `js/`). `data/db.json` is the local JSON datastore, `config.js` holds runtime configuration, and `docs/` contains architecture assets. Keep new route handlers in `routes/` and reusable domain logic in `lib/`.

## Build, Test, and Development Commands

- `npm install` installs the dependencies declared in `package.json`.
- `npm start` runs `node server.js`; open the printed localhost URL to use the app.
- `npm test` is currently a placeholder that exits with an error because no test suite is configured. Do not treat it as a passing verification command.

## Coding Style & Naming Conventions

Match the existing CommonJS JavaScript style (`require`, `module.exports`) and use two spaces for indentation. Existing files commonly use `var` and callback functions; keep changes consistent with nearby code unless modernizing a whole module. Use descriptive lowercase filenames (for example, `reports.js`), camelCase for variables and functions, and route modules organized by resource. Keep API and business rules in the server modules rather than duplicating them in browser code.

## Testing Guidelines

There is no test framework or test directory configured yet. For changes, manually exercise the affected API or UI flow with `npm start` and inspect the relevant behavior. If adding automated tests, introduce a framework and runnable scripts in `package.json`, and use clear names such as `orders.test.js`.

## Commit & Pull Request Guidelines

No established commit convention is documented in the project files. Use concise imperative subjects (for example, `Handle missing product records`). In pull requests, summarize the behavior change, list the affected routes or screens, include reproduction or verification steps, and add screenshots for visible UI changes.

## Security & Configuration Tips

Keep credentials and machine-specific settings out of source control. Review `.gitignore` before adding local files, and take care when changing `data/db.json`: it is the app's persisted ledger data.
