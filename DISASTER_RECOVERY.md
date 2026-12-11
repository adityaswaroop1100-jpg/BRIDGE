# BRIDGE Disaster Recovery & Database Operations

## 1. Recovery Targets (Fill Before Production Launch)
| Metric | Target | Current Status |
|---|---|---|
| **RPO (Recovery Point Objective)** | _TBD by Operations Owner (recommended: <= 24 hours with daily backups)_ | Pending owner sign-off (`HT-10`) |
| **RTO (Recovery Time Objective)** | _TBD by Operations Owner (recommended: <= 2 hours)_ | Pending owner sign-off (`HT-10`) |
| **Retention Period (`RETENTION_DAYS`)** | `365` days default (configurable via env) | Pending legal review (`HT-05`) |

## 2. Least-Privilege Database Role (PostgreSQL)
Never run the FastAPI application as the PostgreSQL superuser (`postgres`). Create a dedicated app role for migrations vs runtime:
```sql
CREATE ROLE bridge_app LOGIN PASSWORD 'REPLACE_WITH_STRONG_SECRET';
REVOKE CREATE ON SCHEMA public FROM PUBLIC;
GRANT USAGE ON SCHEMA public TO bridge_app;
GRANT SELECT, INSERT, UPDATE, DELETE ON ALL TABLES IN SCHEMA public TO bridge_app;
ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT SELECT, INSERT, UPDATE, DELETE ON TABLES TO bridge_app;
```
Run `alembic upgrade head` using a separate migration role during CI/CD deploy steps only.

## 3. Monthly Backup & Restore Drill
1. Take backup: `DATABASE_URL=postgresql://... ./backend/scripts/backup_restore.sh backup backups/$(date +%F).dump`
2. Restore to **staging** (never production): `DATABASE_URL=postgresql://... ./backend/scripts/backup_restore.sh restore backups/$(date +%F).dump`
3. Verify row counts and run `GET /api/ready` on staging.
4. Record drill date and result in operations log.
