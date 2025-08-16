# WB Tariffs Service

Service that:
- hourly fetches Wildberries "box tariffs" and stores a daily snapshot in PostgreSQL (hourly updates overwrite the same day),
- regularly exports current day's tariffs to an arbitrary list of Google Sheets (sheet name: `stocks_coefs`), sorted by coefficient.

Runs fully in Docker with a single command.

## Stack
- Node.js + TypeScript
- PostgreSQL + Knex migrations
- axios, node-cron
- googleapis for Sheets API
- Docker + docker-compose

## Data model
Table: `tariffs_box_daily`
- snapshot_date (date, unique): UTC date of the snapshot
- raw (jsonb): raw WB API response for transparency
- items (jsonb): normalized array used to export to Sheets
- updated_at (timestamp): last update time during the day

Snapshots are upserted by `snapshot_date`. Hourly fetches within a day keep the same row and update raw/items/updated_at.

## Configuration
Copy `.env.example` to `.env` (for local run) and fill in values. For Docker compose, environment variables are read from your shell or `.env` file.

Required values:
- DB: POSTGRES_USER=postgres, POSTGRES_PASSWORD=postgres, POSTGRES_DB=postgres (fixed per task)
- WB_API_TOKEN: token provided by WB (place exact value)
- GOOGLE_SERVICE_ACCOUNT_JSON: the full JSON of a service account that has edit access to target spreadsheets
- GOOGLE_SHEETS_IDS: comma-separated list of Sheet IDs to update
- CRON_WB_FETCH: default `0 * * * *` (top of every hour)
- CRON_SHEETS_EXPORT: default `15 * * * *` (15 min after every hour)
- TZ: default `UTC`

The exporter writes to a sheet (tab) named `stocks_coefs` in each spreadsheet. Create that tab in each spreadsheet and share the spreadsheet with the service account email.

## Run with Docker

1. Ensure Docker and docker-compose are installed.
2. Optionally create `.env` in project root with your env variables (WB token, sheets IDs, service account JSON). Example:

```
WB_API_TOKEN=YOUR_TOKEN
GOOGLE_SERVICE_ACCOUNT_JSON={"type":"service_account","project_id":"...","private_key_id":"...","private_key":"-----BEGIN PRIVATE KEY-----\n...\n-----END PRIVATE KEY-----\n","client_email":"...@...iam.gserviceaccount.com","client_id":"...","auth_uri":"https://accounts.google.com/o/oauth2/auth","token_uri":"https://oauth2.googleapis.com/token","auth_provider_x509_cert_url":"https://www.googleapis.com/oauth2/v1/certs","client_x509_cert_url":"..."}
GOOGLE_SHEETS_IDS=sheetId1,sheetId2
```

3. Start services:

```
docker compose up --build
```

The app will:
- run DB migrations,
- perform an initial WB fetch and store the snapshot,
- start cron jobs for hourly fetching and exporting.

Logs will show up in the console.

## Local development (optional)

Install deps and run:

```
npm install
npm run migrate
npm run dev
```

Provide a running Postgres (can use docker-compose `db` service by running `docker compose up db`) and env variables in a local `.env`.

## Notes on WB API structure
The response structure can change. The code attempts to normalize `data.boxes` or `data` to an array of items. If the real structure differs, adjust `extractItemsFromResponse` in `src/tariffRepo.ts` accordingly.

## Testing Sheets Export
- Create one or more spreadsheets.
- Add a sheet/tab named `stocks_coefs` in each.
- Share the spreadsheets with the service account email.
- Set `GOOGLE_SERVICE_ACCOUNT_JSON` and `GOOGLE_SHEETS_IDS` and run docker compose.

## Project structure
- src/ -> app code
- migrations/ -> Knex migrations
- knexfile.ts -> Knex config
- Dockerfile, docker-compose.yml -> containerization
- .env.example -> config template

## License
MIT
