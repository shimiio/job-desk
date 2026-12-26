# Job Desk

A small self-hosted tracker for a job search: applications, next steps, notes and history in one place.

> Status: front-end prototype. Data is stored in the browser (`localStorage`) and starts with fictional demo entries.

## Stack

- **Web:** SolidJS 1.9, TypeScript, Vite, Tailwind CSS
- **API (planned):** ASP.NET Core Minimal API, EF Core, SQLite

## Development

```sh
cd web
npm install
npm run dev
```

`npm run build` type-checks and builds the site into `web/dist`.

## Layout

- `web/src/lib/repository.ts` is the only place that reads or writes stored data. The API client will replace it.
- `web/src/lib/settings.ts` holds user settings: the board, defaults for new applications and the no-reply limit.
- `web/src/lib/portals.ts` holds the job portals and recognizes them by posting link.
- `web/src/lib/hotkeys.ts` lists and handles keyboard shortcuts.
- `web/src/lib/backup.ts` saves and restores all data as a JSON file.
- `web/src/lib/bookmarklet.ts` builds the browser button that fills in a posting from the current page.
- `web/src/lib/store.ts` holds application state and the rules for status changes and history.
