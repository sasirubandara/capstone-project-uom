# School Information System

[![CI](https://github.com/sasirubandara/capstone-project-uom/actions/workflows/ci.yml/badge.svg?branch=main)](https://github.com/sasirubandara/capstone-project-uom/actions/workflows/ci.yml)

**University of Moratuwa · Trainee Full-Stack Developer Programme · 2026 portfolio edition**

Manage student and teacher records in a full-stack school directory. Search by name, add a record, edit details and delete entries. Student records also track hometowns.

**Angular 22 · TypeScript 6 · Node.js 24 · Express 5 · Knex · SQLite**

[33 passing tests](https://github.com/sasirubandara/capstone-project-uom/actions/runs/51960915791) · [Local setup](#try-it-locally) · [Architecture](#how-a-record-moves-through-the-application) · [CI workflow](.github/workflows/ci.yml)

**Capstone implementation by [Sasiru Bandara](https://github.com/sasirubandara)** · [OpenUOM starter project and tasks](https://github.com/OpenUOM/Capstone-Project-Tasks) · [Course notes](docs/README.md)

## Testing and continuous integration

All **33 tests passed** in [CI run #1](https://github.com/sasirubandara/capstone-project-uom/actions/runs/51960915791). The badge above shows the latest status on `main`.

| Suite | Passed | What it checks |
| --- | ---: | --- |
| [API](backend/test/test.js) | 11 | Node's test runner and Supertest exercise record operations and lookups against in-memory SQLite. |
| [Angular](frontend/src/app) | 11 | Vitest checks components, the router outlet and the HTTP service. |
| [Browser](frontend/test/records.spec.js) | 8 | Playwright adds, edits, deletes and searches both record types in Chromium. |
| [Proxy](scripts/npm.test.cjs) | 3 | The npm launcher preserves existing settings and translates unsupported proxy aliases. |

GitHub Actions runs on pushes and pull requests. You can also [start a run manually](https://github.com/sasirubandara/capstone-project-uom/actions/workflows/ci.yml). Each run installs both locked dependency trees, checks them with `npm ls --all`, checks committed lockfile deprecation metadata, runs `npm audit` at the low severity threshold, checks ESLint and TypeScript, and builds the production client.

The workflow uses Ubuntu 24.04 and Node.js 24 with read-only repository access. Both actions are pinned to commit hashes. The npm cache key includes both lockfiles.

### Merging into `main`

Every change to `main` goes through a pull request, including changes from repository administrators. Force pushes and deletion of `main` are blocked. A separate reviewer approval is optional.

1. Push your changes to a feature branch and open a pull request against `main`.
2. Keep the branch up to date with `main`. If another change lands first, update your branch and let CI run again.
3. Wait for **Tests and engineering checks** from GitHub Actions. This required job covers all 33 tests and the engineering checks above. GitHub blocks merging while the check is pending or failing.

If a check fails, open the failed step in the pull request’s **Checks** tab, fix the issue and push to the same branch. Administrators cannot bypass these requirements.

## Try it locally

Use Node.js 24.15.0 or newer within the 24.x release line, and npm 11. The backend uses the SQLite driver included in Node.js, so no separate database server or native SQLite package is needed. Use sample data only. The API has no authentication.

**First run only** — `npm run db` deletes and recreates `db.sqlite` with sample data. Skip it on later starts to keep your changes.

In the first terminal, clone the project and start the API.

```sh
git clone https://github.com/sasirubandara/capstone-project-uom.git
cd capstone-project-uom
npm ci
npm run db
npm start
```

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

## Run all 33 tests locally

From the repository root, install Chromium once after completing the setup above. You can also set `CHROMIUM_PATH` to an existing executable.

```sh
node scripts/npm.cjs --prefix frontend exec -- playwright install chromium
```

Run both commands below. The first runs the three proxy tests. The second reinstalls dependencies, audits both packages, checks the full dependency trees and committed lockfile deprecation metadata, runs lint and type checks, builds the production client and runs the other 30 tests.

```sh
node --test scripts/npm.test.cjs
node scripts/check.cjs
```

Playwright starts its own API on port 3000 and Angular server on port 4401. Its in-memory database keeps browser tests separate from local records.

### Individual checks

| Working directory | Command | Purpose |
| --- | --- | --- |
| Project root | `npm test` | API tests |
| `frontend/` | `npm test` | Angular unit tests |
| `frontend/` | `npm run e2e` | Chromium workflows |
| `frontend/` | `npm run lint` | ESLint and TypeScript |
| `frontend/` | `npm run build -- --configuration production` | Production build |
| Both directories | `npm ls --all` and `npm audit` | Full dependency checks used in CI |
| Project root | `node scripts/check-deprecations.cjs` | Reports tracked and rejects unexpected lockfile deprecations |

### Managed workspaces

If npm warns about an unknown `http-proxy` setting, use [the project launcher](scripts/npm.cjs) from the repository root. For example, run `node scripts/npm.cjs ci` and `node scripts/npm.cjs --prefix frontend ci`. The launcher preserves a configured npm proxy or translates the unsupported alias for the child process. It leaves the parent shell and warning level unchanged.

## Dependency maintenance

The [SQLite adapter](backend/sqlite.js) uses the Knex SQLite dialect. Knex is pinned because the adapter uses its internal interface. Test migrations, seed data and the API before updating it.

The Angular 22 application uses the modern Angular build tooling. Angular framework, compiler, CLI, build tooling, TypeScript and the Angular Font Awesome integration are upgraded together to keep their peer dependencies compatible. The migration retains the existing eager change detection and template/type-checking settings. The frontend explicitly allows the install scripts for esbuild, LMDB, msgpackr-extract and Parcel's watcher.

The previous frontend security overrides are no longer necessary with the updated lockfile.

### Tracked upstream deprecation

As of the Angular 22.3.2 build-tool release, the dependency path is `@angular/build@22.3.2 → rolldown-plugin-dts@0.30.1 → dts-resolver@3.0.0`. The resolver is deprecated in favor of Oxc's integrated declaration resolver. The replacement plugin (0.31.x) requires Rolldown 1.5 or newer, but Angular pins Rolldown 1.3.1. Even the evaluated Angular 22.4.0-next.1 prerelease retains the deprecated dependency through plugin 0.30.5. Do not force overrides, downgrade the resolver or suppress npm warnings: the current stable Angular release does not provide a compatible removal.

The [lockfile deprecation check](scripts/check-deprecations.cjs) reports this specific upstream exception and fails for any other package marked deprecated in either committed lockfile. It does not modify npm's warning behavior, query the live registry, or replace either npm audit. When Dependabot proposes a compatible Angular build update, run `node scripts/npm.cjs --prefix frontend explain dts-resolver`, verify that the package is no longer in the tree and that clean installation emits no deprecation warning, remove the tracked exception, and run the full CI suite. Until then, the upstream warning remains visible.

Dependabot checks the backend, frontend and GitHub Actions weekly. The [Dependabot configuration](.github/dependabot.yml) groups Angular framework and build tooling, Font Awesome, TypeScript, RxJS, tslib and Zone.js. Angular-related security updates have a separate group. The compatible TypeScript range shared by Angular 22 and the current TypeScript ESLint parser is 6.0.x, so routine TypeScript version updates are limited to patches. Revisit that rule when both toolchains support a newer compiler. Security fixes still require urgent review, including coordinated upgrades if needed.

Vitest 5 and jsdom 31 power the Angular unit tests. Vitest and jsdom receive separate pull requests at every version level so each unit-test tool can be evaluated independently. Other frontend minor and patch updates remain grouped, and unrelated major updates remain individual. Review peer dependency constraints, migrations and required CI checks before merging.

Run `npm audit` separately in the repository root and in `frontend/` to check both lockfiles, including development dependencies.

## Course materials

This portfolio edition adapts the OpenUOM starter code, tests and teaching materials. The original Classroom grading configuration is archived under `.github/classroom` and does not run on pushes.
