# TURNOVER NOTE — Student Queuing System

Written: 2026-12-17
Prepared By: Project team

## 1. Accounts

Record the approved team members for GitHub, hosting, database, and domain administration. The named accounts and owners have not been finalized in this repository.

## 2. Secrets

Database credentials and `SESSION_SECRET` belong only in the hosting provider's environment settings. Authorized administrators should rotate both after suspected exposure and update the application environment. Never place them in source or documentation.

## 3. When the Website Fails

1. Check hosting-provider status.
2. Inspect application logs.
3. Check `/health`.
4. Verify MySQL connectivity.
5. Verify all environment variables.

## 4. Backups

No database backup schedule or restore test is implemented here. The next administrator must configure provider backups, document retention, and perform a restore test before relying on production data.

## 5. Known Issues

See the README Known Issues section and [docs/testing/defect-log.md](../testing/defect-log.md).

## 6. Next Steps

1. Deploy with an approved provider and managed MySQL database.
2. Complete live smoke tests and capture evidence.
3. Complete a signed clean-clone test with another group.
