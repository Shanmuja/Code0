# Borrow Board

Borrow Board is a local dashboard for a student club or lab equipment desk. It replaces a paper or chat-based lending log with a list of who borrowed each item, when it is due, and whether it came back.

- Record an item, borrower alias, and due date.
- See open, overdue, and returned loans; open includes overdue.
- Close a loan without losing its history. Repeating the same return request keeps its original timestamp.
- Refresh the page without losing saved loans.

## Architecture

```text
Browser: React UI (client/) -> Vite proxy -> Express API on Node (server/)
                                                |
                                          Mongoose -> MongoDB
```

Vite serves the UI at port 5173 and forwards relative `/api` requests to Express at port 3001. The API validates requests before using Mongoose to read and write the `loans` collection. Dates due are stored as calendar strings (`YYYY-MM-DD`), not UTC timestamps, so a due date displays without shifting across time zones. The UI compares that string to the browser's local day; an item due today is not overdue. `returnedAt` is a timestamp and takes precedence over the due date.

| Request | Result |
|---|---|
| `GET /api/loans` | 200, most recent loans first |
| `POST /api/loans` | 201, saved loan; 400 for invalid fields |
| `PATCH /api/loans/:id/return` | 200, returned loan; 400 for malformed ID; 404 for unknown ID |

Empty or oversized names and nonexistent dates are rejected. The API limits JSON size, returns readable validation errors, and does not expose stack traces. The interface disables duplicate button clicks while requests are in flight and keeps entered data on a failed save.

## Run locally

1. Install Node.js 22.12+ (or 24) and npm. Start a local MongoDB Community server on port 27017, or create an approved development MongoDB connection. Use demo data only.
2. From this folder run `npm ci`. For local MongoDB, no configuration is needed. For a different connection, copy `.env.example` to `.env` and set `MONGODB_URI`. Never commit `.env`.
3. Run `npm run dev` and open <http://127.0.0.1:5173>. Both services bind only to the local machine. Stop them with Ctrl+C. If the API exits, check that MongoDB is reachable and port 3001 is free.
4. `npm run build` verifies the frontend build. The `dist/` output is frontend-only; it is not a standalone deployment.

## Testing

Run `npm test` for the API integration suite. It starts a disposable MongoDB instance using mongodb-memory-server and never connects to the app's configured database. A compatible MongoDB binary may be downloaded on first run; Internet access and a supported OS are required for the download. To use an already-installed compatible binary, set `MONGOMS_SYSTEM_BINARY` to its path.

Browser demo: create a loan, reload to check persistence, filter overdue loans, mark a loan returned, then verify it moves to Returned. Try whitespace-only names and check the error message. See [test evidence](docs/verification.md) for what was actually run.

## Demo
![Borrow Board showing open, overdue and returned sample loans](docs/borrow-board.png)

## Code0 usage

[CodeZero VS Code extension](https://marketplace.visualstudio.com/items?itemName=frigga.code0)

The supplied source was prepared with AI assistance; the Code0 development requirement for this repository is **pending**. The prior Code0 work on a different repository is not evidence for Borrow Board. Before submission, add 3–5 real, source-checked Code0 development entries to the [usage log](docs/code0-usage.md) and summarize them here. Include what the tool contributed, what you independently verified, and the final outcome. If the tool misses a link or recommends no change, document that honestly.

## Known limitations

Single-user, loopback-only demo: no authentication, deployment, reminders, inventory quantity, or concurrent checkout prevention. It tracks loan records, not unique physical assets. The list is intentionally unpaginated for a small data set. No editing or deletion: returned loans remain in the record. Do not expose this unauthenticated app on the public Internet.
