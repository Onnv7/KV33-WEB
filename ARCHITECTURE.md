# Architecture

- `app/` owns Next.js routes, route groups, layouts, and app-wide styles.
- `features/` owns domain screens, components, hooks, API clients, services, schemas, and types. Facility workbook and statistics logic also lives here.
- `shared/` owns reusable UI, hooks, HTTP and session utilities, formatting, and Excel infrastructure.

## Dependencies

Follow `app → features → shared`. Routes may use shared modules directly.
Shared modules must never import app or feature modules. Features must never import app modules.
Feature-to-feature imports must be one-way and serve a specific domain need.

| Feature         | Uses                                              |
| --------------- | ------------------------------------------------- |
| Auth            | Profile                                           |
| Batch           | Auth                                              |
| Catalog         | None                                              |
| Daily report    | Account, auth, catalog, inspection                |
| Dashboard       | Auth, industry                                    |
| Facility        | Auth, batch, dashboard, industry                  |
| Figures random  | Daily report                                      |
| Inspection      | Account, auth, catalog, facility, inspection docs |
| Inspection docs | Daily word                                        |
| Notify          | Auth, daily report, daily word                    |
| Settings        | Auth                                              |
| Table column    | Catalog                                           |

## Adding a feature

Put domain code in `features/<name>/`. Add its route or layout under `app/`
and have that entry point compose the feature screen. Put domain-neutral
utilities and UI in `shared/`. Pass data or callbacks from the composing
component if a direct feature import would create a cycle.

## Code style

- Do not write comments; use clear English names instead.
- Vietnamese appears only in text shown to users.
- Each account has exactly one role.
