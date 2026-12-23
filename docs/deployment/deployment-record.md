# Deployment Record

## Deployment 1

- Date and Time: Pending
- Deployed By: Pending
- Git Commit: Pending
- Hosting Provider: Pending approved provider
- Application Name: Pending
- Public URL: Pending

## Changes Included

- Portable environment-variable configuration
- Node.js 20 engine declaration
- MySQL-backed session support
- `/health` route
- Student registration route
- CSRF protection
- Automated tests and deployment documentation

## Database

- Database Provider: Pending
- Schema Applied: Pending
- Date Applied: Pending

## Environment

- `NODE_ENV`: `production`
- HTTPS: Pending provider confirmation
- Database Connection: Pending live verification

## Smoke Test

- [ ] Health check returned HTTP 200
- [ ] Login worked
- [ ] Student joined a queue
- [ ] Staff updated a ticket
- [ ] Logout redirected to login

## Rollback Procedure

Redeploy the previous known-good Git commit in the hosting dashboard. Restore a verified database backup if the deployment included incompatible schema or data changes. Confirm `/health` and login after rollback.
