# Engineering verification and maintenance

Return to the [project README](../README.md).

## Testing and continuous integration

The suite contains **96 automated tests**: all 85 Phase 08 tests plus 11 new deployment regressions. The badge above shows the latest CI status on `main`.

| Suite | Passed | What it checks |
| --- | ---: | --- |
| [API](../backend/test/test.js) | 11 | Node's test runner and Supertest exercise record operations and lookups against in-memory SQLite. |
| [API security](../backend/test/security.test.js) | 12 | Validates request contracts, safe errors, headers, duplicate IDs and database integrity. |
| [API regressions](../backend/test/regression.test.js) | 8 | Boundary values, competing requests, record isolation, literal text, request encoding and rejected edits. |
| [Deployment API](../backend/test/deployment.test.js) | 8 | Configuration isolation, readiness, production routing, security headers and static assets. |
| [Angular](../frontend/src/app) | 31 | Vitest checks components, the router outlet, HTTP contracts, validation, state transitions and notices. |
| [Browser CRUD](../frontend/test/records.spec.js) | 8 | Playwright adds, edits, confirms deletion and searches both record types in Chromium. |
| [Browser usability](../frontend/test/usability.spec.js) | 12 | Form validation, duplicate-ID feedback, refresh-safe editing, search, retry, mobile layout, keyboard interaction, loading/saving states, mutation failure recovery, empty directories and safe text rendering. |
| [Production deployment](../frontend/test-production/deployment.test.cjs) | 3 | Real optimized browser build, CSP, process restart, persistence, safe initialization and invalid configuration. |
| [Proxy](../scripts/npm.test.cjs) | 3 | The npm launcher preserves existing settings and translates unsupported proxy aliases. |

GitHub Actions runs on pushes and pull requests. You can also [start a run manually](https://github.com/sasirubandara/capstone-project-uom/actions/workflows/ci.yml). Each run installs both locked dependency trees, checks them with `npm ls --all`, checks committed lockfile deprecation metadata, runs `npm audit` at the low severity threshold, checks maintained documentation links and release version metadata, checks ESLint and both application and test TypeScript projects, enforces coverage thresholds, builds the production client, runs native and container deployment smoke checks, and verifies that tracked files remain unchanged.

The workflow uses Ubuntu 24.04 and Node.js 24 with read-only repository access. All actions are pinned to commit hashes. The npm cache key includes both lockfiles.

### Coverage and quality gates

The required CI job enforces aggregate coverage minimums, measured by the Node test runner for backend modules and by Vitest's V8 provider for Angular application TypeScript. These are initial regression guards, not a claim that every possible behavior is tested.

| Coverage metric | Backend minimum | Angular minimum |
| --- | ---: | ---: |
| Lines | 95% | 90% |
| Branches | 90% | 80% |
| Functions | 90% | 90% |
| Statements | — | 90% |

Backend coverage includes the API, validation, record queries, SQLite adapter, database and production configuration under `backend/*.js`; it excludes the process entry point, fixtures, migrations and test helpers. Angular coverage includes application TypeScript under `src/app/` and excludes test files. Playwright exercises the integrated application separately; its browser coverage is not combined with either unit-test metric.

The backend report appears in CI logs. The Angular HTML report, LCOV file and JSON summary are generated under `frontend/coverage/capstone-frontend/`. CI uploads both suites' reports as the **test-coverage** artifact, retained for 14 days. Coverage output is ignored by Git.

### Merging into `main`

Every change to `main` goes through a pull request, including changes from repository administrators. Force pushes and deletion of `main` are blocked. A separate reviewer approval is optional.

1. Push your changes to a feature branch and open a pull request against `main`.
2. Keep the branch up to date with `main`. If another change lands first, update your branch and let CI run again.
3. Wait for **Tests and engineering checks** from GitHub Actions. This required job covers all 96 tests and the engineering checks above. GitHub blocks merging while the check is pending or failing.

If a check fails, open the failed step in the pull request’s **Checks** tab, fix the issue and push to the same branch. Administrators cannot bypass these requirements.

## Run all 96 tests locally

From the repository root, install Chromium once after completing the setup above. You can also set `CHROMIUM_PATH` to an existing executable.

```sh
node scripts/npm.cjs --prefix frontend exec -- playwright install chromium
```

Run both commands below. The first runs the three proxy tests. The second verifies the release documentation, reinstalls dependencies, audits both packages, checks the full dependency trees and committed lockfile deprecation metadata, runs lint and type checks, enforces coverage thresholds, builds the production client and runs the other 93 tests (including production deployment tests). Docker is additionally verified in CI; the optional local container smoke command is `node scripts/container-smoke.cjs`.

```sh
node --test scripts/npm.test.cjs
node scripts/check.cjs
```

Playwright starts its own API on port 3000 and Angular server on port 4401. Its in-memory database keeps browser tests separate from local records.

### Individual checks

| Working directory | Command | Purpose |
| --- | --- | --- |
| Project root | `npm test` | API, security and additional regression tests |
| Project root | `npm run test:coverage` | Backend V8 coverage and minimum thresholds |
| `frontend/` | `npm test` | Angular unit tests |
| `frontend/` | `npm run test:coverage` | Angular V8 coverage reports and minimum thresholds |
| `frontend/` | `npm run e2e` | Chromium workflows |
| `frontend/` | `npm run test:deployment` | Optimized-build browser and process tests (build first) |
| Project root | `node scripts/container-smoke.cjs` | Docker Compose deployment smoke checks (optional locally) |
| `frontend/` | `npm run lint` | ESLint and TypeScript |
| `frontend/` | `npm run build -- --configuration production` | Production build |
| Both directories | `npm ls --all` and `npm audit` | Full dependency checks used in CI |
| Project root | `node scripts/check-docs.cjs` | Maintained documentation links, screenshots and version metadata |
| Project root | `node scripts/check-deprecations.cjs` | Reports tracked and rejects unexpected lockfile deprecations |

### Managed workspaces

If npm warns about an unknown `http-proxy` setting, use [the project launcher](../scripts/npm.cjs) from the repository root. For example, run `node scripts/npm.cjs ci` and `node scripts/npm.cjs --prefix frontend ci`. The launcher preserves a configured npm proxy or translates the unsupported alias for the child process. It leaves the parent shell and warning level unchanged.

## Dependency maintenance

The [SQLite adapter](../backend/sqlite.js) uses the Knex SQLite dialect. Knex is pinned because the adapter uses its internal interface. Test migrations, seed data and the API before updating it.

The Angular 22 application uses modern Angular build tooling. Angular framework, compiler, CLI, build tooling and TypeScript are upgraded together to keep their peer dependencies compatible. The previous icon-only actions were replaced with labelled text controls; the unused Font Awesome packages were removed. The migration retains the existing eager change detection and template/type-checking settings. The frontend explicitly allows the install scripts for esbuild, LMDB, msgpackr-extract and Parcel's watcher.

The previous frontend security overrides are no longer necessary with the updated lockfile. The backend uses Express’s built-in JSON middleware rather than declaring the same parser as a separate direct dependency; its transitive dependency remains locked through Express.

### Tracked upstream deprecation

As of the Angular 22.3.2 build-tool release, the dependency path is `@angular/build@22.3.2 → rolldown-plugin-dts@0.30.1 → dts-resolver@3.0.0`. The resolver is deprecated in favor of Oxc's integrated declaration resolver. The replacement plugin (0.31.x) requires Rolldown 1.5 or newer, but Angular pins Rolldown 1.3.1. Even the evaluated Angular 22.4.0-next.1 prerelease retains the deprecated dependency through plugin 0.30.5. Do not force overrides, downgrade the resolver or suppress npm warnings: the current stable Angular release does not provide a compatible removal.

The [lockfile deprecation check](../scripts/check-deprecations.cjs) reports this specific upstream exception and fails for any other package marked deprecated in either committed lockfile. It does not modify npm's warning behavior, query the live registry, or replace either npm audit. When Dependabot proposes a compatible Angular build update, run `node scripts/npm.cjs --prefix frontend explain dts-resolver`, verify that the package is no longer in the tree and that clean installation emits no deprecation warning, remove the tracked exception, and run the full CI suite. Until then, the upstream warning remains visible.

Dependabot checks the backend, frontend and GitHub Actions weekly. The [Dependabot configuration](../.github/dependabot.yml) groups Angular framework and build tooling, TypeScript, RxJS, tslib and Zone.js (and retains the Font Awesome matching pattern if the integration is ever restored). Angular-related security updates have a separate group. The compatible TypeScript range shared by Angular 22 and the current TypeScript ESLint parser is 6.0.x, so routine TypeScript version updates are limited to patches. Revisit that rule when both toolchains support a newer compiler. Security fixes still require urgent review, including coordinated upgrades if needed.

Vitest 5 and jsdom 31 power the Angular unit tests. The Vitest runner and its exact-version V8 coverage provider are grouped for coordinated version and security updates. jsdom receives separate pull requests at every version level so it can be evaluated independently. Other frontend minor and patch updates remain grouped, and unrelated major updates remain individual. Review peer dependency constraints, migrations and required CI checks before merging.

Run `npm audit` separately in the repository root and in `frontend/` to check both lockfiles, including development dependencies.
