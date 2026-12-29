# SpendWise: Local PostgreSQL -> Render PostgreSQL data migration plan

**Status:** PLAN ONLY. Nothing is executed. Review this plan and the script, then confirm before running.

## 1. Inspected artifacts

- `prisma/schema.prisma` — User, Account, Category, Transaction, Budget
- `prisma/migrations/20261211105134_init/migration.sql` — initial tables + FKs
- `prisma/migrations/20261211164521/migration.sql` — `Budget(userId, month)` unique index
- `.env.example` — documents `DATABASE_URL`, `SESSION_SECRET`, `PORT`, OAuth vars
- `.env` exists locally (contents **never** printed or logged)

## 2. Data model relationships

- `User` (id cuid, email unique) owns `transactions`, `categories`, `budgets`, `accounts`
- `Account.userId -> User.id` (cascade); unique `(provider, providerAccountId)` — **auth-linked; never touched**
- `Category.userId -> User.id` (cascade); `budgetLimit Decimal(12,2)`; related `transactions` via `Transaction.cat / categoryId`
- `Transaction.userId -> User.id` (cascade); `categoryId -> Category.id` (set null); denormalized `category` string preserved as-is
- `Budget.userId -> User.id` (cascade); unique `(userId, month)`

## 3. Matching strategy (requirement 4)

Users are matched **by email only**, never by raw database id.

- Source user `email` is looked up in production `User` table (exact match; case-insensitive fallback).
- If no production user exists with that email: the source user is **reported as unmatched and skipped** — no production user is created or modified automatically (avoids creating auth users without credentials).
- All transferred categories, transactions, and budgets are re-keyed to the **production user's id**.
- `categoryId` on transactions is remapped: source category id -> matched/created target category id for that user; if no match, `null` (denormalized `category` string is still preserved).

## 4. Safety rules (requirements 5-9)

- **Read-only on users and accounts:** production `User` and `Account` rows are never inserted, updated, or deleted. Auth/session logic is untouched.
- **Insert/upsert only:** categories, transactions, budgets are created only when missing. Existing production rows are never overwritten.
- **Duplicate prevention:**
  - Categories: skipped if a category with the same `(userId, name)` already exists in production.
  - Transactions: skipped if a row with the same `id` already exists in production.
  - Budgets: skipped if a row with the same `(userId, month)` already exists (unique constraint).
- **No deletes:** the script never issues `DELETE`, `TRUNCATE`, or `DROP`.
- **No secrets:** database URLs, passwords, and secrets are never logged, printed, or written to files.
- **Dry-run by default:** the script reports what it *would* do and writes nothing unless `MIGRATION_DRY_RUN=false` is explicitly set.

## 5. Back up both databases BEFORE running

### Local database (source)
Do not print `$LOCAL_DATABASE_URL`. Run from a terminal where it is set:

```powershell
# Create backup folder
New-Item -ItemType Directory -Path "backups" -Force | Out-Null

# Full dump (schema + data)
pg_dump $env:LOCAL_DATABASE_URL > "backups\spendwise_local_$(Get-Date -Format 'yyyy-MM-dd_HH-mm-ss').sql"

# Schema-only dump (optional reference)
pg_dump --schema-only $env:LOCAL_DATABASE_URL > "backups\spendwise_local_schema_$(Get-Date -Format 'yyyy-MM-dd_HH-mm-ss').sql"
```

Verify the dump is non-empty: `Get-Item backups\*.sql | Select-Object Name, Length`.

### Render production database (target)
1. In the Render dashboard, open your PostgreSQL service and trigger a **manual backup** (or confirm an automated backup exists and download it from the Backups tab).
2. Alternatively, from a machine with network access to Render, dump using the Render connection string copied from the Render dashboard (never echo it):

```powershell
pg_dump $env:RENDER_DATABASE_URL > "backups\spendwise_render_production_$(Get-Date -Format 'yyyy-MM-dd_HH-mm-ss').sql"
```

Store both backups somewhere safe outside the repo (they may contain user data). `.env` containing URLs is already gitignored; do not add dumps to git.

## 6. Pre-run checklist

- [ ] Local `DATABASE_URL` points to the local SpendWise PostgreSQL instance and the server is reachable.
- [ ] Render `DATABASE_URL` (from Render dashboard, not printed) is reachable from where the script runs.
- [ ] Target schema is current: run `prisma migrate deploy` against the production database (Render shell or local with `DATABASE_URL` set to Render) so tables/indexes match `schema.prisma`.
- [ ] Backups for both databases exist and are verified non-empty.
- [ ] Run the script once with default dry-run (`MIGRATION_DRY_RUN` unset or `true`) and review the summary.
- [ ] Confirm counts look right, then re-run with `MIGRATION_DRY_RUN=false`.

## 7. How to run (after you approve)

Environment variables (set in your shell; never printed):

- `LOCAL_DATABASE_URL` — local PostgreSQL connection string
- `RENDER_DATABASE_URL` — Render PostgreSQL connection string
- `MIGRATION_DRY_RUN` — `true` (default, safe) or `false` to actually write

```powershell
# Dry run (default): shows planned changes, writes nothing
npx tsx scripts/migrate-local-to-render.ts

# Live run: only after reviewing dry-run output
$env:MIGRATION_DRY_RUN="false"
npx tsx scripts/migrate-local-to-render.ts
```

If `tsx` is unavailable: `npx tsc scripts/migrate-local-to-render.ts --outDir dist/scripts --module nodenext --moduleResolution nodenext --target ES2022 --esModuleInterop --skipLibCheck`, then `node dist/scripts/migrate-local-to-render.js`.

The script writes a run log to `migration-run-<timestamp>.json` (counts only, no row data, no secrets) for auditing and optional targeted rollback.

## 8. Verification after a live run

Compare per-user row counts between source and target (run locally and against Render, diff the outputs):

```sql
SELECT 'categories' AS t, userId, count(*) FROM categories GROUP BY userId;
SELECT 'transactions' AS t, userId, count(*) FROM transactions GROUP BY userId;
SELECT 'budgets' AS t, userId, count(*) FROM budgets GROUP BY userId;
```

Spot-check a few titles/amounts/months manually. Counts should match for migrated users (production-only pre-existing rows may make target counts higher, which is expected).

## 9. Rollback

- The script is insert/upsert-only, so the safest rollback is restoring the pre-migration production backup from Render.
- For a targeted undo, use `migration-run-<timestamp>.json` to identify inserted ids and delete only those rows (categories by id, transactions by id, budgets by id) — users and accounts are never touched by the script, so they need no rollback.

## 10. What is NOT in scope

- No changes to authentication, sessions, OAuth, or application source code.
- No creation of production users for unmatched local emails (reported for manual review instead).
- No modification or deletion of any existing production row.
