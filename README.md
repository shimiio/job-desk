# Job Desk

A small self-hosted tracker for a job search: applications, next steps, notes and history in one place.

> Status: the front end works on its own, the API is being built. For now data is stored in the browser (`localStorage`) and starts with fictional demo entries.

## Stack

- **Web:** SolidJS 1.9, TypeScript, Vite, Tailwind CSS
- **API (in progress):** ASP.NET Core 10 Minimal API, EF Core, SQLite

## Development

```sh
cd web
npm install
npm run dev
```

`npm run build` type-checks and builds the site into `web/dist`.

The API needs the .NET 10 SDK. It creates and updates its database, `api/data/job-desk.db`, on start:

```sh
cd api
dotnet run
```

Run the API tests from the repository root with `dotnet test`. Stop a running API first: on Windows it locks its own files.

## Layout

- `web/src/lib/repository.ts` is the only place that reads or writes stored data. The API client will replace it.
- `web/src/lib/settings.ts` holds user settings: the board, defaults for new applications and the no-reply limit.
- `web/src/lib/portals.ts` holds the job portals and recognizes them by posting link.
- `web/src/lib/hotkeys.ts` lists and handles keyboard shortcuts.
- `web/src/lib/backup.ts` saves and restores all data as a JSON file.
- `web/src/lib/bookmarklet.ts` builds the browser button that fills in a posting from the current page.
- `web/src/lib/store.ts` holds application state and the rules for status changes and history.
- `api/Models` describes an application and its history, matching `web/src/lib/types.ts`.
- `api/Storage` holds the database context and migrations.
- `api/Endpoints` holds the HTTP API; `api/requests.http` has requests to try it.
- `api/Json` keeps the JSON in the formats the web client uses.
- `api.tests` calls the API over HTTP, each test with a new temporary database.
