# Contributing

Thank you for reviewing this educational portfolio. Keep changes focused on the scope of the School Information System, use synthetic data and preserve attribution. Review [NOTICE.md](NOTICE.md) before redistributing course-derived content.

## Workflow

1. Open or review an issue for the intended change.
2. Start from current `main` on a focused branch (e.g. `fix/record-validation`, `test/api-regression`, or `docs/setup`).
3. Keep API contracts and database data safe. Add a test for changed behavior, avoid unrelated dependency upgrades, and update maintained documentation.
4. Run the required checks below and commit a descriptive message.
5. Open a pull request against `main`. Include the purpose, scope, tests, migration implications and any limitations.
6. Update the PR branch if `main` changes. Wait for **Tests and engineering checks** to succeed; squash-merge and delete the feature branch after review.

Do not bypass branch protection, force push `main`, commit generated coverage/build files, SQLite databases, secrets or real records.

## Verification

Use Node.js 24.15.0+ within the 24.x line, npm 11 and Chromium. From the root, follow the [engineering guide](docs/engineering.md):

```sh
node scripts/npm.cjs --prefix frontend exec -- playwright install chromium
node --test scripts/npm.test.cjs
node scripts/check.cjs
```

On a Docker-enabled host with port 18080 free, also run `node scripts/container-smoke.cjs` to verify the isolated container project. CI covers this check as well.

Review [architecture](docs/architecture.md), [API contracts](docs/api.md) and [deployment scope](docs/deployment.md) before changing the backend or frontend. Coordinate coupled dependencies according to the [Dependabot configuration](.github/dependabot.yml).

Report security or privacy concerns privately to the repository maintainer, without including sensitive records, credentials or exploit payloads in public issues. This project is not an authenticated production system.
