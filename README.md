# School Information System

**University of Moratuwa · Trainee Full-Stack Developer Programme · 2026 portfolio edition**

A school administrator can search for teachers and students by name, add records, update details and remove entries. The Angular client calls an Express API that stores records in SQLite through Knex.

**Capstone implementation by [Sasiru Bandara](https://github.com/sasirubandara)** · [OpenUOM starter project and tasks](https://github.com/OpenUOM/Capstone-Project-Tasks) · [Course notes](docs/README.md)

## Try it locally

Use a disposable local environment with Node.js and npm. The course project uses Angular 10 and older dependencies. Use sample data only. The API has no authentication.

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
npm ci --legacy-peer-deps
npm start
```

On newer versions of Node.js, the legacy Angular bundler may report `ERR_OSSL_EVP_UNSUPPORTED`. For a local build in PowerShell, run the following in the frontend directory. The setting applies only to this terminal session and is removed after the build.

```powershell
$env:NODE_OPTIONS = "--openssl-legacy-provider"
try { npm run build } finally { Remove-Item Env:NODE_OPTIONS }
```

For the development server, substitute `npm start` for `npm run build`.

Open [Teachers](http://localhost:4200/) or [Students](http://localhost:4200/student). Try adding a student, changing their hometown and refreshing the page to verify that the edit persists.

## How a record moves through the application

1. An Angular form sends the record through the [HTTP service](frontend/src/app/app-service.service.ts).
2. The [development proxy](frontend/proxy.conf.json) forwards requests under `/api` to Express on port 8080.
3. The [route handlers](backend/server.js) call [parameterized SQL queries](backend/database.js) through Knex.
4. SQLite stores the ID, name and age for each person. Student records also include a hometown.

The tables estimate birth year from the browser's current year and the recorded age. Since the database stores no birthday, the estimate can differ by a year even when the age is up to date.

## Tests

Run `npm test` from the project root for the [Jest and Supertest API tests](backend/test/test.js). They use an in-memory database. The [TestCafe scenarios](frontend/test) cover adding, editing, deleting and searching in the browser.

## Course materials

This portfolio edition adapts the OpenUOM starter code, tests and teaching materials. The original Classroom grading configuration is archived under `.github/classroom` and does not run on pushes.
