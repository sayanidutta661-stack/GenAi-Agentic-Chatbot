# Database Handover

## Adapter

`server/db/postgres.ts` — `PostgresService` with:
- `DATABASE_URL` / `POSTGRES_URL` or individual `PG*` variables.
- `checkConnection()`
- `runMigrations()`
- `query()`
- honest offline fallback when PostgreSQL is unavailable.

## Schema

`server/db/schema.sql` defines:
`users`, `sessions`, `tasks`, `requests`, `competitions`, `knowledge_documents`, plus `password_reset_tokens`, `email_verification_tokens`, `certificates`, `job_applications`, and `inquiries`.

Automatic destructive demo-account purges were removed for production safety.

## Setup

```powershell
Copy-Item .env.example .env
# Edit .env with your PostgreSQL credentials
npm run server
```

The server runs `runMigrations()` on startup and reports the result.

## Safe development reset (development only)

Never run this against production.

```sql
DROP SCHEMA public CASCADE;
CREATE SCHEMA public;
```

Then restart the server so `schema.sql` recreates the tables. Ensure `NODE_ENV=development` and use a non-production database.

## Notes

- No live PostgreSQL was available during this mission.
- `users.email_verified` was added; existing production databases receive it through `CREATE TABLE IF NOT EXISTS` plus `ALTER TABLE ... ADD COLUMN IF NOT EXISTS` only if you add the ALTER statement. The current schema uses `CREATE TABLE IF NOT EXISTS`; for an existing production database, run the ALTER statements manually or through your migration tool.
- Replace credentials through `.env` only; no code changes are required.