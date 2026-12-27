# Portfolio release checklist — v1.0.0

[Project README](../README.md) · [Changelog](../CHANGELOG.md) · [Engineering verification](engineering.md)

The first integrated 2026 portfolio edition of Sasiru Bandara's original 2022 UoM capstone was published on **27 December 2026** as [v1.0.0](https://github.com/sasirubandara/capstone-project-uom/releases/tag/v1.0.0). The tag points to [`3d88e97`](https://github.com/sasirubandara/capstone-project-uom/commit/3d88e970ca6fe5c0a9d34a21905a4cb15a0ca0e9), the verified protected `main` commit after PR #21.

## Release readiness

- [x] Core record workflows, hardening, dependency maintenance, and user experience improvements completed.
- [x] Native and Docker deployment verified in Phase 09; 96-test baseline and coverage thresholds established.
- [x] Maintain README, architecture/API reference, deployment/engineering docs, changelog, contribution guide, attribution review and actual fictional-data screenshots.
- [x] Align private backend/frontend packages and their root lock entries to 1.0.0.
- [x] Merged the final documentation PR through protected `main` with required CI passing (PR #20; commit `c9a97d2`).
- [x] Merged the course-material cleanup [PR #21](https://github.com/sasirubandara/capstone-project-uom/pull/21) through protected `main`; [main CI](https://github.com/sasirubandara/capstone-project-uom/actions/runs/52090491477) passed all 96 tests, coverage thresholds, npm audits (zero vulnerabilities), deployment and engineering checks, with coverage reports.
- [x] Verified that the release snapshot excludes the identified copied teaching documents, Classroom configuration and course fixtures; official links and attribution are retained. The public Git history was not rewritten.
- [ ] Confirm applicable redistribution terms for remaining starter-derived code and assets and historical copies. No blanket license or university permission is asserted; see [NOTICE.md](../NOTICE.md).
- [x] Created the GitHub tag `v1.0.0` on the verified commit and published the [portfolio release](https://github.com/sasirubandara/capstone-project-uom/releases/tag/v1.0.0) following the repository owner's release instruction. No npm publication.
- [x] Verified that the public release is marked Latest and the tag resolves to the intended commit. [Release-tag CI](https://github.com/sasirubandara/capstone-project-uom/actions/runs/52091087894) passed the same checks and produced coverage reports.

## Verification evidence

| Check | Release result |
| --- | --- |
| Automated tests | 96 passed |
| Backend line coverage | 97.58% |
| Frontend line coverage | 95.93% |
| Enforced coverage thresholds | Passed |
| Backend and frontend npm audits | Zero reported vulnerabilities |
| Engineering and native/container deployment checks | Passed |

The release metrics apply to the scoped modules defined in the [engineering guide](engineering.md). They describe the published snapshot, not a guarantee for future dependency updates.

## Published release summary

**School Information System — v1.0.0**

Modernized full-stack portfolio edition of the University of Moratuwa Trainee Full-Stack Developer capstone.

- Angular 22 / TypeScript 6 frontend and Node.js 24 / Express 5 / Knex / SQLite API.
- Student/teacher CRUD, case-insensitive search, responsive forms and accessible keyboard controls.
- Validated JSON contracts, parameterized operations, safe errors and duplicate-ID handling.
- Persistent SQLite, non-destructive migrations, local production and Docker Compose deployment, readiness probe.
- 96 automated tests; enforced backend/frontend coverage, audit and engineering checks, with container verification.
- Protected main branch, CI and coordinated automatic dependency monitoring.

**Scope:** educational local demo with fictional records; no authentication, authorization or public deployment. The upstream `dts-resolver` warning remains tracked. Course-derived material and license status are described in [NOTICE.md](../NOTICE.md).

See the [published release notes](https://github.com/sasirubandara/capstone-project-uom/releases/tag/v1.0.0) for the full announcement. Post-release documentation may clarify the publication record on `main`; it does not move the v1.0.0 tag or modify its source snapshot.
