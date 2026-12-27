# JSON API reference

[Project README](../README.md) · [Architecture](architecture.md) · [Deployment](deployment.md)

This reference documents the existing Express routes; it is not an authentication-enabled public API. Use local synthetic data only.

## Base URLs

| Mode | Base URL |
| --- | --- |
| Direct development API | `http://127.0.0.1:8080` |
| Angular development proxy | `http://localhost:4200/api` |
| Optimized deployment | `http://127.0.0.1:8080/api` |

All paths in the tables are relative to the chosen base URL. Production examples use the `/api` mount. Successful responses are JSON. POST requests require uncompressed `Content-Type: application/json` with a maximum body size of 8 KiB.

## Teacher records

| Method | Path | JSON request | Success response (200) |
| --- | --- | --- | --- |
| GET | `/listTeachers` | None | Array of teacher records, ordered by ID |
| POST | `/getTeacherInfo` | ID object | Array containing the requested teacher |
| POST | `/addTeacher` | Teacher record | Status object: Successfully inserted Teacher |
| POST | `/editTeacher` | Teacher record | Status object: Successfully updated Teacher |
| POST | `/deleteTeacher` | ID object | Status object: Successfully deleted Teacher |

Teacher record:

```json
{"id": 10099, "name": "Demo Teacher", "age": 35}
```

## Student records

| Method | Path | JSON request | Success response (200) |
| --- | --- | --- | --- |
| GET | `/listStudents` | None | Array of student records, ordered by ID |
| POST | `/getStudentInfo` | ID object | Array containing the requested student |
| POST | `/addStudent` | Student record | Status object: Successfully inserted Student |
| POST | `/editStudent` | Student record | Status object: Successfully updated Student |
| POST | `/deleteStudent` | ID object | Status object: Successfully deleted Student |

Student record:

```json
{"id": 20099, "name": "Demo Student", "age": 12, "hometown": "Galle"}
```

ID object: `{"id":20099}`. Updates require all record fields, not just changed fields. The specified ID identifies the existing record and is not replaced. A lookup of an existing record returns a one-element array; a missing record returns 404, not an empty array. A list may return an empty array.

## Validation

| Field | Accepted value |
| --- | --- |
| `id` | Positive safe integer, 1–9,007,199,254,740,991 |
| `age` | Whole number, 0–120 |
| `name` | String; trimmed length 1–255 UTF-16 code units, no control characters |
| `hometown` | Same text constraints; required for students only |

Integer fields also accept trimmed decimal-digit strings (including leading zeros), normalized to JSON numbers. Exponents, signed strings, fractions, booleans and null are rejected. Missing or unexpected fields are rejected. Teacher and student IDs are independent; duplicate IDs within one record type are rejected.

## Example: create, retrieve, edit and delete a synthetic record

Run against the optimized deployment. Use a free ID in your demo database.

```sh
curl -X POST http://127.0.0.1:8080/api/addStudent \
  -H 'Content-Type: application/json' \
  -d '{"id":20099,"name":"Demo Student","age":12,"hometown":"Galle"}'
```

```json
{"status":"Successfully inserted Student"}
```

```sh
curl -X POST http://127.0.0.1:8080/api/getStudentInfo \
  -H 'Content-Type: application/json' -d '{"id":20099}'
```

```json
[{"id":20099,"name":"Demo Student","age":12,"hometown":"Galle"}]
```

```sh
curl -X POST http://127.0.0.1:8080/api/editStudent \
  -H 'Content-Type: application/json' \
  -d '{"id":20099,"name":"Demo Student","age":12,"hometown":"Colombo"}'

curl -X POST http://127.0.0.1:8080/api/deleteStudent \
  -H 'Content-Type: application/json' -d '{"id":20099}'
```

## Errors

CRUD errors use a consistent object:

```json
{"error":{"code":"RECORD_NOT_FOUND","message":"Record not found."}}
```

| HTTP status | Error code | Meaning |
| --- | --- | --- |
| 400 | `INVALID_INPUT` | Missing/unexpected fields or invalid value |
| 400 | `INVALID_JSON` | Malformed JSON |
| 400 | `INVALID_HOST` | Non-local Host in production |
| 404 | `RECORD_NOT_FOUND` | Requested record does not exist |
| 404 | `NOT_FOUND` | Unknown endpoint |
| 409 | `DUPLICATE_ID` | Duplicate record ID |
| 413 | `PAYLOAD_TOO_LARGE` | Body exceeds 8 KiB |
| 415 | `UNSUPPORTED_MEDIA_TYPE` | Unsupported type, encoding or charset |
| 500 | `INTERNAL_ERROR` | Generic server failure |

Responses use no-store caching, MIME-sniffing and framing protections, a restrictive API CSP, same-origin resource policy and a no-referrer policy. Express fingerprinting and ETags are disabled. This is not a substitute for authentication, rate limiting, HTTPS or a public deployment review. The server does not expose raw SQL errors or record payloads in logs.

## Readiness

`GET /health` returns HTTP 200 with `{"status":"ok"}` if both record tables are accessible, or HTTP 503 with `{"status":"unavailable"}`. The probe is separate from CRUD error envelopes and exposes no record or database path details.

The fixture reset endpoint exists only in the isolated browser-test process under `NODE_ENV=test`; it is not part of the supported API.

Implementation: [server.js](../backend/server.js), [validation.js](../backend/validation.js), [api-errors.js](../backend/api-errors.js), [database.js](../backend/database.js).
