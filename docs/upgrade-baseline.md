# Student Management System Upgrade Baseline

## Existing technology

- Node.js 20+, Express 4, EJS, MySQL via mysql2, bcryptjs, express-session, and express-mysql-session.
- Server-rendered UI with role-aware dashboards and service queues.

## Existing schema

- `users`: account identity, password hash, role, student number, active state.
- `services`: active campus service definitions.
- `queue_tickets`: student, service, status, timestamps, and queue caller.

## Existing authentication and authorization

- Login and registration use bcrypt password hashes and session regeneration.
- CSRF protection is applied to state-changing POST requests.
- Existing roles are `admin`, `staff`, and `student`.
- Queue staff and student ownership restrictions remain enforced by `middleware/auth.js` and route queries.

## Existing behavior preserved

- Student registration and login
- Queue joining, cancellation, staff call-next, and status updates
- Admin service management
- Role-specific dashboards
- Parameterized SQL through mysql2

## Upgrade foundation in this batch

- Added `registrar`, `teacher`, and `finance` roles.
- Added centralized permission definitions.
- Added student profile, profile history, audit, and authentication activity tables.
- Added registrar profile search/update routes and student self-profile viewing.
- Secure document upload and downstream academic/financial modules remain separate incremental work.
