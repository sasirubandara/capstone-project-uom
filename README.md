# School Information System

[![CI](https://github.com/sasirubandara/capstone-project-uom/actions/workflows/ci.yml/badge.svg?branch=main)](https://github.com/sasirubandara/capstone-project-uom/actions/workflows/ci.yml)

Search, add and edit student and teacher records in a local school directory. The Angular interface calls an Express API that validates records and saves them in SQLite. Use fictional data for the demo.

I built this directory in 2022 for the University of Moratuwa’s Trainee Full-Stack Developer Programme. In 2026, I modernized it with a responsive interface, automated browser tests and a Docker setup.

**Angular 22 · TypeScript 6 · Node.js 24 · Express 5 · Knex · SQLite**

[Completed project · Maintenance mode](#maintenance) · [Sasiru Bandara](https://github.com/sasirubandara)

[Quick start](#quick-start) · [Architecture](#architecture) · [API reference](docs/api.md) · [Deployment](docs/deployment.md) · [Engineering checks](docs/engineering.md) · [Changelog](CHANGELOG.md) · [Release v1.0.0](https://github.com/sasirubandara/capstone-project-uom/releases/tag/v1.0.0)

## Interface preview

![School Information System student directory showing five fictional sample records, name search and edit/delete actions](docs/screenshots/student-directory.png)

*The directory and editor use fictional student records. Screenshots were captured in Chromium.*

<details>
<summary>Compare the student editor on desktop and mobile</summary>

| Desktop · 1280 px | Mobile · 390 px |
| --- | --- |
| [![Student editor on a desktop screen](docs/screenshots/student-editor.png)](docs/screenshots/student-editor.png) | [![Student editor on a phone screen](docs/screenshots/mobile-editor.png)](docs/screenshots/mobile-editor.png) |

Select either screenshot to view it at full size.

</details>

## What the application does

- **Student and teacher management:** create, read, edit, delete and search records; student records also include hometowns.
- **Usability and accessibility:** responsive forms and tables, keyboard navigation, labelled controls, inline validation, loading and retry states, and confirmation before deleting.
- **Reliable data handling:** parameterized queries, validation at the API boundary, duplicate-ID conflict handling, non-destructive migrations and persistent storage.
- **Deployment readiness:** single-origin optimized build, environment configuration, health endpoint and non-root Docker Compose runtime with a persistent volume.
- **Engineering workflow:** automated tests, enforced coverage gates, dependency audits, Dependabot and protected `main` with required CI.

## Architecture

```mermaid
flowchart LR
    UI["Angular browser UI"] -->|JSON /api| Route["Dev proxy or production mount"]
    Route --> API["Express routes and validation"]
    API --> Records["Knex record queries"]
    Records --> Adapter["Node SQLite adapter"]
    Adapter --> DB[("Persistent SQLite")]
    API -->|JSON response| UI
```

In development, the Angular server proxies the API to port 8080. The optimized production build uses one origin: Express serves the frontend and mounts the API at `/api`. Tests use isolated in-memory fixtures or a disposable database.

See [architecture and data model](docs/architecture.md) for the application layers and [API reference](docs/api.md) for endpoint, request and response contracts.

## Quick start

Use Node.js **24.15.0 or newer within the 24.x line**, npm 11 and Git. A separate SQLite server is not needed.

> **Local demonstration only.** Use synthetic records. The application has no authentication or authorization and must not be exposed to a public network or used with real school data.

In terminal 1, clone the repository and start the API:

```sh
git clone https://github.com/sasirubandara/capstone-project-uom.git
cd capstone-project-uom
npm ci
npm run db
npm start
```

Run `npm run db` only to initialize a new sample database. It refuses to overwrite an existing SQLite file. Skip it for existing data or to start with an empty directory; startup applies pending migrations automatically.

In terminal 2, from the repository root:

```sh
cd frontend
npm ci
npm start
```

Open [http://localhost:4200](http://localhost:4200/). Add a sample record, edit its details, and refresh to verify that data persists.

### Docker Compose

With Docker Engine and Compose v2 installed:

```sh
docker compose up -d --build --wait
```

Open [http://127.0.0.1:8080](http://127.0.0.1:8080/). The default container database starts empty and persists in a named volume. `docker compose down` stops the service without deleting the volume. The [deployment guide](docs/deployment.md) explains sample initialization, environment variables, native production builds, readiness, storage and backup precautions.

## Testing and continuous integration

**96 automated tests** protect the application, in addition to the Docker deployment smoke check.

| Test suite | Tests |
| --- | ---: |
| Backend API and security | 39 |
| Angular unit tests | 31 |
| Playwright browser workflows | 20 |
| Proxy regression tests | 3 |
| Native production deployment | 3 |
| **Total** | **96** |

Verified [v1.0.0 release baseline](https://github.com/sasirubandara/capstone-project-uom/actions/runs/52091087894): **97.58% backend** and **95.93% frontend** line coverage. The CI badge shows the latest `main` result; coverage reports are downloadable from each successful workflow run. The enforced line thresholds are 95% and 90%, respectively, with additional branch/function/statement gates. These metrics cover scoped backend modules and Angular application TypeScript, not the entire system.

From the root after installing Chromium:

```sh
node scripts/npm.cjs --prefix frontend exec -- playwright install chromium
node --test scripts/npm.test.cjs
node scripts/check.cjs
```

CI runs clean installs, audits, dependency-tree/deprecation checks, documentation and type checks, coverage gates, the optimized build, browser tests and native/container deployment checks. Protected `main` requires the **Tests and engineering checks** job to succeed before merging. See the [engineering guide](docs/engineering.md) for individual commands, coverage scope, dependency upgrade rules and the known upstream `dts-resolver` deprecation.

## Repository guide

| Path | Responsibility |
| --- | --- |
| [frontend/](frontend/README.md) | Angular UI, shared record components, unit/browser tests |
| [backend/](backend) | Express API, database access, SQLite migration and tests |
| [scripts/](scripts) | Quality checks, initialization, dependency tooling, container verification |
| [docs/](docs/README.md) | Architecture, API, deployment, engineering and official course references |
| [.github/](.github) | Required CI workflow and Dependabot |

## Release and contribution

The first portfolio release, **[v1.0.0](https://github.com/sasirubandara/capstone-project-uom/releases/tag/v1.0.0)**, was published on **27 December 2026** from protected `main` commit [`3d88e97`](https://github.com/sasirubandara/capstone-project-uom/commit/3d88e970ca6fe5c0a9d34a21905a4cb15a0ca0e9). Both the [main CI run](https://github.com/sasirubandara/capstone-project-uom/actions/runs/52090491477) and [release-tag CI run](https://github.com/sasirubandara/capstone-project-uom/actions/runs/52091087894) passed all 96 automated tests, coverage gates, npm audits and deployment/engineering checks.

The [changelog](CHANGELOG.md) summarizes the modernization, while the [release checklist](docs/release.md) records the publication and verification evidence. Contributions follow the [protected-branch workflow](CONTRIBUTING.md). The published tag remains fixed at the verified release snapshot; subsequent documentation updates do not change it.

## Maintenance

The repository remains public and unarchived. The published v1.0.0 snapshot is preserved; future maintenance changes are made through pull requests to protected `main`.

- Review coordinated Dependabot updates for compatibility and security; merge only after the required CI job succeeds.
- Address verified defects, security advisories, regressions, and documentation corrections when necessary. Resolve the tracked upstream `dts-resolver` deprecation when a compatible upgrade is available.
- Retain automated testing, coverage thresholds, dependency audits and deployment verification. Keep attribution and unresolved redistribution considerations documented in [NOTICE.md](NOTICE.md).

New features, public hosting, authentication and authorization are not planned within the completed portfolio scope. The application remains a local educational demonstration using synthetic records.

## Attribution and limitations

The project adapts the [OpenUOM Capstone Project Tasks](https://github.com/OpenUOM/Capstone-Project-Tasks) starter software; original teaching materials are referenced through [official external links](docs/README.md#original-course-references-external), not copied into the current tree. This is an individual portfolio implementation, not an official university product. The 2022 coursework origin is distinct from the 2026 modernization. See [NOTICE.md](NOTICE.md) for the reviewed licensing and attribution information.

The UI estimates birth year from age, not date of birth. Accessibility checks cover selected keyboard and mobile behaviors in Chromium and do not establish formal WCAG compliance or comprehensive cross-browser compatibility. This release is a focused educational demonstration, not a multi-user administration system or public school service.
