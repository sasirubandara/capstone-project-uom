# School Information System

[![CI](https://github.com/sasirubandara/capstone-project-uom/actions/workflows/ci.yml/badge.svg?branch=main)](https://github.com/sasirubandara/capstone-project-uom/actions/workflows/ci.yml)

**University of Moratuwa · Trainee Full-Stack Developer Programme · 2026 portfolio edition**

A school administrator can search for teachers and students by name, add records, update details and remove entries. The Angular client calls an Express API that stores records in SQLite through Knex.

**Capstone implementation by [Sasiru Bandara](https://github.com/sasirubandara)** · [OpenUOM starter project and tasks](https://github.com/OpenUOM/Capstone-Project-Tasks) · [Course notes](docs/README.md)

## Try it locally

Use Node.js 24 and npm 11. The backend uses the SQLite driver included in Node.js, so no separate database server or native SQLite package is needed. Use sample data only. The API has no authentication.

### Managed workspaces

If the host injects `npm_config_http_proxy` or `NPM_CONFIG_HTTP_PROXY`, npm can warn before it starts a package script. Use the checked-in launcher from the project root, including after a restart.

```sh
node scripts/npm.cjs ci
node scripts/npm.cjs --prefix frontend ci
node scripts/npm.cjs --prefix frontend exec -- playwright install chromium
node scripts/check.cjs
```

The launcher keeps an existing npm proxy or translates the unsupported alias into `npm_config_proxy` for the child process. It leaves the parent shell and npm warning level unchanged. Direct `npm` commands still use the host settings.

The check command reinstalls both dependency trees, audits them and runs API tests, frontend lint, type checking, unit tests, the production build and browser tests. Install Chromium once or set `CHROMIUM_PATH` to a local Chromium executable. Run `node --test scripts/npm.test.cjs` to verify the proxy handling independently.

### Standard local setup

From the project root, install the backend and prepare the sample database.

```sh
npm ci
npm run db
npm start
```

**Running `npm run db` deletes and recreates `db.sqlite`.** Skip this step on later starts to keep your changes.

Open a second terminal in the project root.

```sh
cd frontend
npm ci
npm start
```

Open [Teachers](http://localhost:4200/) or [Students](http://localhost:4200/student). Try adding a student, changing their hometown and refreshing the page to verify that the edit persists.

## How a record moves through the application

1. An Angular form sends the record through the [HTTP service](frontend/src/app/app-service.service.ts).
2. The [development proxy](frontend/proxy.conf.json) forwards requests under `/api` to Express on port 8080.
3. The [route handlers](backend/server.js) call [parameterized SQL queries](backend/database.js) through Knex.
4. SQLite stores the ID, name and age for each person. Student records also include a hometown.

The tables estimate birth year from the browser's current year and the recorded age. Since the database stores no birthday, the estimate can differ by a year even when the age is up to date.

## Tests

[GitHub Actions](.github/workflows/ci.yml) runs on pushes and pull requests. It checks both dependency trees, runs npm audits, lint and type checks, builds the production client and runs 33 tests (3 proxy, 11 API, 11 Angular and 8 Chromium). You can also start a run from the Actions tab.

Run `npm test` in the project root for the [API tests](backend/test/test.js). Node's test runner and Supertest exercise the Express routes against an in-memory database.

From `frontend/`, run the following commands after installing dependencies.

| Command | Purpose |
| --- | --- |
| `npm run lint` | Check the TypeScript source with ESLint and the TypeScript compiler |
| `npm test` | Run the Angular component and service tests with Vitest |
| `npm run build` | Build the Angular client |
| `npx playwright install chromium` | Install the browser once for end-to-end testing |
| `npm run e2e` | Run the [student and teacher workflows](frontend/test/records.spec.js) in Chromium |

Playwright starts its own API on port 3000 and Angular server on port 4401. The test API uses a separate in-memory database.

## Dependency maintenance

The [SQLite adapter](backend/sqlite.js) uses the Knex SQLite dialect. Knex is pinned because the adapter uses its internal interface. Test migrations, seed data and the API before updating it.

The Angular 21 build replaces the old Webpack plugin and its installation patch. The frontend explicitly allows the install scripts for esbuild, LMDB, msgpackr-extract and Parcel's watcher. A scoped npm override replaces deprecated glob 13 with glob 15 for the CLI's package tooling.

The frontend also pins patched versions of `beasties`, `semver`, `minimatch` and `tar` through npm overrides. The last two cross major versions. When upgrading Angular, check whether the upstream packages now resolve patched versions on their own. After changing overrides, run `npm ci`, `npm audit`, `npm ls --all`, the production build and the frontend tests.

Run `npm audit` separately in the repository root and in `frontend/` to check both lockfiles, including development dependencies.

## Course materials

This portfolio edition adapts the OpenUOM starter code, tests and teaching materials. The original Classroom grading configuration is archived under `.github/classroom` and does not run on pushes.
