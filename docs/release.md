# Portfolio release checklist — v1.0.0

[Project README](../README.md) · [Changelog](../CHANGELOG.md) · [Engineering verification](engineering.md)

The release target is the first integrated 2026 portfolio edition of Sasiru Bandara's original 2022 UoM capstone. Do not tag an unmerged feature branch or claim a release before publication.

## Release readiness

- [x] Core record workflows, hardening, dependency maintenance, and user experience improvements completed.
- [x] Native and Docker deployment verified in Phase 09; 96-test baseline and coverage thresholds established.
- [x] Maintain README, architecture/API reference, deployment/engineering docs, changelog, contribution guide, attribution review and actual fictional-data screenshots.
- [x] Align private backend/frontend packages and their root lock entries to 1.0.0.
- [x] Merged the final documentation PR through protected `main` with required CI passing (PR #20; commit `c9a97d2`).
- [ ] Merge the course-material cleanup PR through protected `main` and verify the resulting commit: 96 tests, coverage thresholds, zero npm audit vulnerabilities, deployment and engineering checks, coverage artifact.
- [ ] Verify that the release snapshot excludes the identified copied teaching documents, Classroom configuration and course fixtures; confirm applicable redistribution terms for remaining starter-derived code and assets. Keep the attribution notice; do not add an unverified blanket license.
- [ ] Once authorized, create the GitHub tag `v1.0.0` on that exact verified `main` commit and publish the release using the notes below. Do not publish to npm.
- [ ] Verify the public release points to the intended commit and that README / release links resolve.

## Proposed release notes

**School Information System — v1.0.0**

Modernized full-stack portfolio edition of the University of Moratuwa Trainee Full-Stack Developer capstone.

- Angular 22 / TypeScript 6 frontend and Node.js 24 / Express 5 / Knex / SQLite API.
- Student/teacher CRUD, case-insensitive search, responsive forms and accessible keyboard controls.
- Validated JSON contracts, parameterized operations, safe errors and duplicate-ID handling.
- Persistent SQLite, non-destructive migrations, local production and Docker Compose deployment, readiness probe.
- 96 automated tests; enforced backend/frontend coverage, audit and engineering checks, with container verification.
- Protected main branch, CI and coordinated automatic dependency monitoring.

**Scope:** educational local demo with fictional records; no authentication, authorization or public deployment. The upstream `dts-resolver` warning remains tracked. Course-derived material and license status are described in [NOTICE.md](../NOTICE.md).

The release notes describe the intended release only; use the actual post-merge CI result when publishing.
