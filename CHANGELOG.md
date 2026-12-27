# Changelog

This changelog summarizes the portfolio modernization, not the original coursework creation date.

## v1.0.0 — 2026-12-27

First integrated portfolio release of the School Information System, based on the 2022 University of Moratuwa capstone and modernized in 2026. Published as [v1.0.0](https://github.com/sasirubandara/capstone-project-uom/releases/tag/v1.0.0) from verified protected `main` commit [`3d88e97`](https://github.com/sasirubandara/capstone-project-uom/commit/3d88e970ca6fe5c0a9d34a21905a4cb15a0ca0e9). The [release-tag CI](https://github.com/sasirubandara/capstone-project-uom/actions/runs/52091087894) passed all 96 tests, coverage thresholds, dependency audits and native/container deployment checks. See the [release checklist](docs/release.md) for verification evidence and the remaining redistribution caveat.

### Added

- GitHub Actions CI, branch protection, and coordinated Dependabot updates for the Angular stack, Vitest coverage provider and GitHub Actions.
- Accessible responsive teacher/student directories and shared forms, validation, search, retry/empty/loading states, refresh-safe editing and deletion confirmation.
- Validated environment configuration, readiness endpoint, automatic non-destructive migrations, single-origin production deployment and non-root Docker Compose runtime with persistent SQLite volume.
- 96 automated tests across backend, Angular, Chromium, proxy and native deployment; additional Docker smoke verification, coverage thresholds and downloadable reports.
- Architecture diagram, complete API reference, actual UI screenshots, deployment/engineering guidance, attribution notice and contribution policy.

### Changed

- Migrated the Angular stack to Angular 22 with TypeScript 6 and modern Vitest/jsdom tooling; Node.js 24 and Express 5 power the API.
- Replaced the native SQLite addon with Node's built-in driver and a pinned Knex adapter.
- Hardened request validation, response headers, safe errors and parameterized record mutations; kept original CRUD endpoint contracts.
- Replaced destructive sample initialization with an explicit new-file-only command and retained data through restart/migration.
- Removed unused icon packages and redundant direct JSON parser dependency; normalized workspace npm proxy settings without suppressing warnings.

### Removed

- Removed the copied teaching chapters, assignment instructions, obsolete Classroom grading configuration and unused course dummy-data seed. Replaced the course fixtures and legacy CRUD checks with synthetic records and equivalent contract regressions. Official course documentation is linked from [the documentation index](docs/README.md).

### Known limitations

- The tracked upstream `dts-resolver@3.0.0` deprecation remains visible until a compatible Angular toolchain removes it.
- This is a local, synthetic-data demonstration, not a public deployed service. No authentication, authorization, real-school-data support, or full accessibility conformance audit.
- No repository-wide license is assumed; see [NOTICE.md](NOTICE.md).
