# School Information System client

The Angular 22 client uses the [project setup and test instructions](../README.md). Use Node.js 24.15.0 or later in the 24.x line and npm 11. Run `npm ci` here and start the API from the repository root before running `npm start`.

The development server forwards `/api` requests to port 8080. Playwright runs a separate test configuration that sends `/test` requests to port 3000. To use an existing Chromium installation, set `CHROMIUM_PATH` to its executable before running `npm run e2e`.

## Production build and portfolio screenshots

For single-origin deployment and safe SQLite configuration, follow the [deployment guide](../docs/deployment.md). Build before running the native production checks:

```sh
npm run build -- --configuration production
npm run test:deployment
```

With the backend dependencies also installed and Chromium available, `npm run screenshots` captures the optimized application to [docs/screenshots](../docs/screenshots) using a disposable SQLite file and deliberately fictional records. It never reads the developer's persistent database.

See the [API reference](../docs/api.md) and [engineering guide](../docs/engineering.md) for contracts, lint, coverage and full CI commands.
