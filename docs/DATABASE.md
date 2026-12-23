# Database Guide

**Engine:** PostgreSQL 14+
**Schema:** `server/db/schema.sql` (version 2.4.0)
**Adapter:** `server/db/postgres.ts`

The application runs without PostgreSQL by using an in-memory server fallback.
That fallback is for local development only and is not durable across restarts.
Production authentication and data features require a real PostgreSQL database.

## Configuration

Use one of these forms in `.env`:

```env
DATABASE_URL=postgresql://user:password@host:5432/dbname
```

or:

```env
PGHOST=localhost
PGPORT=5432
PGDATABASE=uptoskills
PGUSER=postgres
PGPASSWORD=
```

`POSTGRES_URL` is also accepted as an alias for `DATABASE_URL`.

Never commit a real connection string. Use `.env.example` for placeholders.

## Migration behavior

On server startup, `PostgresService.runMigrations()` reads
`server/db/schema.sql` and executes it inside a transaction. The schema uses
`CREATE TABLE IF NOT EXISTS`, `ALTER TABLE ... ADD COLUMN IF NOT EXISTS`, and
`INSERT ... ON CONFLICT DO NOTHING`, so repeated startup is safe for the
existing objects.

There is no separate migration framework or version table yet. For schema
changes:

1. Add an idempotent statement to `server/db/schema.sql`.
2. Test it against a fresh database and an existing database.
3. Document the change in the pull request.
4. Do not add destructive statements to automatic startup migration.

## Tables

| Table | Purpose |
|---|---|
| `users` | Accounts, roles, profile fields, coins/XP, email verification |
| `sessions` | Hashed session tokens, role/identity snapshot, expiry |
| `tasks` | Intern tasks, proof submissions, ratings, feedback |
| `requests` | Intern leave/dispensation/escalation/technical requests |
| `competitions` | Hackathons, CTF, coding, and design competitions |
| `knowledge_documents` | Admin-ingested RAG knowledge with audience scoping |
| `password_reset_tokens` | Single-use password reset tokens |
| `email_verification_tokens` | Single-use email verification tokens |
| `certificates` | Public certificate verification registry |
| `job_applications` | Job applications submitted through the API |
| `inquiries` | Support, partner, college MOU, demo, and billing inquiries |

Roles allowed by the schema: `candidate`, `intern`, `team_lead`, `admin`,
`corporate`, `campus`, `guest`.

## Local setup

Create a database and apply the schema manually:

```powershell
createdb uptoskills
psql -d uptoskills -f server/db/schema.sql
```

Or let the server apply it at startup after setting `DATABASE_URL`:

```powershell
npm run server
```

Verify the connection:

```powershell
curl.exe http://localhost:5000/api/health
```

A healthy configured database reports `driver: "postgres"` and
`connectedToPostgres: true`. A missing or unreachable database reports
`offline_fallback` with an error; it must not be presented as connected.

## Security notes

- Passwords are hashed with scrypt and per-user salts in `server/security.ts`.
- Session tokens are random and stored hashed in the `sessions` table.
- Session cookies are `HttpOnly`, `SameSite=Lax` by default, and `Secure` in
  production. Set `COOKIE_SECURE=1` and an appropriate `COOKIE_SAMESITE` when
  the API and frontend are on different sites.
- Database errors should be logged without leaking credentials or SQL values.
- Use a least-privilege database user in production. The schema requires DDL
  permission at startup because migrations run automatically; if that is not
  acceptable, apply the schema out of band and disable automatic migration in a
  future change.

## Backup and recovery

No production database is provisioned by this repository. Before production
use:

1. Choose a managed PostgreSQL provider.
2. Enable automated backups and point-in-time recovery where available.
3. Store the connection string in the API host's secret manager, never in Git.
4. Test a restore into a separate database.
5. Run `GET /api/health` and a read-only query after restore.

## Known limitations

- No production database has been connected or verified in this environment.
- The in-memory fallback does not persist data.
- There is no migration version table.
- Multi-instance deployments need shared session/rate-limit storage; the current
  rate limiter is process-local.
