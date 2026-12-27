# Local demonstration deployment

This is a single-user educational portfolio application, not a production school records service. **Use synthetic records only.** It has no login, role checks, HTTPS termination or multi-user authorization. Do not expose the application to the internet, a LAN, or a public reverse proxy. Public or real-data deployment requires an authentication and authorization design and a separate deployment security review.

## Prerequisites

Use Node.js 24.15.0 or newer within the 24.x line and npm 11. SQLite uses Node's built-in driver. The optional container workflow requires Docker Engine and Docker Compose v2.

## Environment configuration

The backend reads environment variables from the process. Defaults preserve the original two-terminal workflow. For a single-origin demo, copy the repository's [.env.example](../.env.example) to `.env` and use Node's explicit env-file option. Environment variables already present in the shell take precedence. The file is ignored by Git; do not put secrets in it.

| Variable | Default | Purpose |
| --- | --- | --- |
| `NODE_ENV` | `development` | Development API, or `production` for the built UI plus API. Test modes use isolated in-memory fixtures. |
| `APP_HOST` | `127.0.0.1` | Local-only listening address. |
| `APP_PORT` | `8080` | TCP port (0 selects an ephemeral port for smoke tests). |
| `APP_DB_PATH` | `db.sqlite` | Persistent file; relative paths resolve from the repository root. Must be outside the public frontend build. |
| `APP_ALLOW_CONTAINER_BIND` | unset | Explicitly permits `0.0.0.0` in production **only** for the isolated container with loopback port publishing. Do not set for host deployment. |

Test modes ignore these deployment settings (loopback, port 3000 and in-memory database). Invalid mode, port, host or database configuration fails startup without binding. Production also rejects non-local Host headers. The developer proxy uses port 8080; if choosing a different port for two-terminal development, update the local proxy target accordingly.

## Native single-origin deployment

Run from the repository root:

```sh
npm ci
cd frontend
npm ci
npm run build -- --configuration production
cd ..
```

Copy `.env.example` to `.env` (e.g. `cp .env.example .env` on Unix or `Copy-Item .env.example .env` in PowerShell) and edit the settings if needed.

For a new sample database only, use the same environment configuration before starting:

```sh
node --env-file=.env scripts/init-demo.cjs
```

Existing files are never erased or reseeded. Skip this step for existing data or to begin with an empty directory. Start the optimized application:

```sh
node --env-file=.env backend/index.js
```

Open http://127.0.0.1:8080/. Express serves the optimized Angular assets, known browser routes (including refresh-safe edit URLs) and the JSON API at `/api`. There is no Angular dev server, separate API origin, or test reset endpoint. Missing assets/unknown URLs return 404, not the SPA. The HTML CSP restricts scripts to the same origin; Angular styles permit inline styles. Critical-CSS inlining is disabled so the optimized build does not require an inline script.

Check readiness:

```sh
curl --fail http://127.0.0.1:8080/api/health
```

A ready application returns `{"status":"ok"}`; unavailable database tables return HTTP 503 with `{"status":"unavailable"}`. The probe exposes no database details. Startup applies pending migrations before listening and never seeds automatically. SIGINT/SIGTERM stop accepting requests, drain active work and close SQLite (with a ten-second shutdown deadline).

## Docker Compose (optional)

The multi-stage [Dockerfile](../Dockerfile) builds the locked production bundle and installs only backend runtime dependencies in the final Node 24 Debian slim image. The base tag follows the Node 24 patch line. [Compose](../compose.yaml) uses a non-root process, read-only root filesystem, temporary storage, dropped capabilities, no-new-privileges, a health check and a named data volume. Its host port is bound to loopback only.

```sh
docker compose up -d --build --wait
docker compose ps
```

Open http://127.0.0.1:8080/. For a different host port, set `DEMO_PORT` (for example 8081) before starting. The container still listens on port 8080 internally. Do not run the image with unrestricted port publishing.

If you want sample records in a **new** volume, initialize before the first start:

```sh
docker compose build
docker compose run --rm --no-deps app node scripts/init-demo.cjs
docker compose up -d --wait
```

Once the service has created a database, sample initialization refuses to overwrite it. Add synthetic records through the UI instead. `docker compose down` removes the container but retains the named volume; `docker compose up -d --wait` reuses it. **Do not run `docker compose down -v` unless you deliberately intend to delete all demo data.**

## Data safety and operation

- `npm run migrate` applies pending migrations without removing existing data. Ensure the chosen database directory exists when running the standalone migration command.
- `npm run db` is explicitly for a new sample file; it refuses to overwrite an existing file, even an empty one. Startup creates an empty database if no file exists. New native files are created with owner-only permissions on POSIX.
- Keep the database outside the public static directory, including symlink targets. Do not run multiple replicas against one SQLite file.
- Stop the process before copying the SQLite file (or use SQLite's backup mechanism). Back up the named volume before changing storage configuration. To restore, stop the app and replace the database from a known-good backup deliberately. Startup runs pending migrations.
- Inspect logs with `docker compose logs app`; the app reports generic startup/shutdown failures and does not log record payloads. It intentionally does not expose raw errors.

## Verification

The required GitHub Actions job runs the regular API, Angular, and browser suites, coverage thresholds, dependency/audit checks and the production browser/process tests. The latter load the actual optimized build with its CSP, edit a record, restart the service, and verify persistence; they also verify safe sample initialization, non-destructive migration and invalid configuration handling. The CI container smoke check builds the image, checks health, non-root execution and loopback publication, recreates the container and verifies that its named volume retains the test record. The smoke script creates and cleans up a separate Compose project.

After building the frontend and installing Chromium, run:

```sh
cd frontend
npm run test:deployment
```

Or run the full local engineering suite described in the [README](../README.md). To additionally run the Docker check on a Docker-enabled host, ensure port 18080 is free, run `node scripts/container-smoke.cjs` from the root, and let the script remove its isolated test volume.

No public service is provisioned by these steps.
