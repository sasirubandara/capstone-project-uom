# Architecture

[Project README](../README.md) · [API](api.md) · [Deployment](deployment.md)

## Application layers

```mermaid
flowchart TD
    Browser["Browser: Angular routes, forms and tables"]
    Service["AppServiceService"]
    Dev["Development proxy: localhost:4200"]
    Prod["Production Express: localhost:8080"]
    API["Express API: /api in production"]
    Validation["Request validation and safe errors"]
    Repository["Teacher / student record queries"]
    SQLite["Knex + Node SQLite adapter"]
    DB[("Persistent db.sqlite")]
    Browser --> Service
    Service -->|development| Dev
    Service -->|production, same origin| Prod
    Dev -->|JSON to port 8080| API
    Prod --> API
    Prod -->|HTML, JS and CSS| Browser
    API --> Validation
    Validation --> Repository
    Repository --> SQLite
    SQLite --> DB
```

- [Routes and page wrappers](../frontend/src/app/app-routing.module.ts) select the shared [record list](../frontend/src/app/components/record-list/record-list.component.ts) and [record form](../frontend/src/app/components/record-form/record-form.component.ts) components. The edit route carries the ID in the query string to survive refresh.
- [AppServiceService](../frontend/src/app/app-service.service.ts) owns the HTTP contracts; [records.ts](../frontend/src/app/records.ts) normalizes input, maps errors and matches server validation. [RecordNoticeService](../frontend/src/app/record-notice.service.ts) carries a one-time success notice during navigation.
- [Express routes](../backend/server.js) accept validated JSON, invoke parameterized [Knex record queries](../backend/database.js), and use [safe error responses](../backend/api-errors.js). Affected-row counts detect missing updates/deletes without a separate lookup.
- [SQLite adapter](../backend/sqlite.js) uses the built-in Node SQLite driver and the pinned Knex dialect. [Configuration](../backend/config.js) validates the environment and anchors relative database paths to the repository. [Startup](../backend/index.js) applies migrations and closes the database on shutdown.
- [Production entry](../backend/production.js) serves the optimized UI and mounts the API at `/api`, rejecting unknown URLs and non-local Host values. No browser-test reset route is included in production.

## Record model

```mermaid
erDiagram
    TEACHER {
        integer id PK
        string name
        integer age
    }
    STUDENT {
        integer id PK
        string name
        integer age
        string hometown
    }
```

Teacher and student records have independent primary-key namespaces; there is no teacher/student relationship or account table in this capstone. The migration also retains the historical unused `dummyData` table from the teaching starter. See the [initial migration](../backend/migrations/20261008133047_create_school_tables.js).

The API enforces positive safe integer IDs, a whole-number age from 0 to 120 and non-blank trimmed strings of up to 255 UTF-16 code units without control characters. IDs are immutable in the edit form. Birth year is estimated from the current browser year and age.

## Data isolation and testing

| Mode | Frontend/API | Storage |
| --- | --- | --- |
| Development | Angular dev server and loopback API | Persistent configured SQLite file |
| Production demo | Express serves optimized Angular and `/api` | Persistent native file or Compose volume |
| Browser E2E | Angular test configuration and API on port 3000 | In-memory fixtures |
| Backend unit/integration | Supertest calls Express | In-memory fixtures |
| Native deployment smoke | Optimized build and temporary backend process | Disposable SQLite file |

The application has no authentication/authorization or multi-tenant boundary. Loopback-only demonstrations with synthetic data are the supported deployment scope. See the [deployment safety guidance](deployment.md).
