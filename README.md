# Student Queuing System

## 1. Project Description

The Student Queuing System lets students join active campus service queues, receive ticket numbers, and view or cancel their tickets. Queue staff call waiting tickets and update statuses. Administrators manage services.

## 2. User Roles

- Student: register/login, join services, view/cancel own tickets.
- Queue Staff: view selected-service queues, call tickets, update statuses.
- Administrator: perform staff tasks and manage campus services.

## 3. Live Website

Pending approved hosting deployment. No public HTTPS URL is claimed until deployment is verified.

## 4. Technologies Used

Node.js, Express.js, EJS, MySQL, HTML, CSS, JavaScript, bcryptjs, express-session, and express-mysql-session.

## 5. Installation and Setup

Requirements: Node.js 20+, MySQL 8 or compatible MariaDB, and Git.

1. Clone the repository and open the project folder.
2. Run `npm install`.
3. Create the local database.
4. Copy `.env.example` to `.env`.
5. Enter local database credentials and a private session secret.
6. Apply `database/schema.sql`.
7. Run `npm run db:seed`.
8. Run `npm start`.
9. Open `http://localhost:3000`.

## 6. Environment Variables

| Variable | Purpose |
|---|---|
| `NODE_ENV` | Environment mode |
| `PORT` | HTTP port supplied by the platform |
| `DB_HOST` | MySQL host |
| `DB_PORT` | MySQL port |
| `DB_USER` | MySQL account |
| `DB_PASSWORD` | MySQL password |
| `DB_NAME` | Database name |
| `SESSION_SECRET` | Private session-signing secret |
| `DB_SSL` | Set to `true` when the hosted database requires SSL |

## 7. Database

- `users`: login accounts, role, hashed password, and student number.
- `services`: campus service name, description, and active status.
- `queue_tickets`: ticket number, owner, service, status, and call information.
- The `express-mysql-session` package stores persistent login sessions in MySQL.

## 8. Routes

| Route | Purpose |
|---|---|
| `/register` | Create a student account |
| `/login`, `/logout` | Authentication |
| `/health` | Health check |
| `/dashboard` | Role-aware dashboard |
| `/queue/mine` | Student tickets |
| `/queue/join` | Join a service queue |
| `/queue/staff` | Staff queue desk |
| `/admin/services` | Administrator service management |

## 9. Testing

Run `npm test`. The suite uses Vitest and Supertest and is designed to use `student_queuing_system_test`, not the development database.

## 10. Deployment

Use an approved hosting provider with Node.js 20+, managed MySQL, HTTPS, environment variables, and application logs.

- Build: `npm ci`
- Start: `npm start`
- Production environment: the variables listed above
- Schema: apply `database/schema.sql` to only the hosted production database
- Rollback: redeploy the previous known-good Git commit and restore the previous database backup if a schema or data change requires it

## 11. Known Issues

- Live hosting and a public HTTPS URL are not yet configured.
- Live smoke-test screenshots and a signed clean-clone test require external group participation.
- The development dependency audit reports two moderate severity `minimatch` findings; production-only installation reports zero vulnerabilities.
- Code freeze is active for non-critical work until the Week 18 rematch.
- Round 1 critique items, live URL, UAT participants, and signed external evidence are pending the unavailable counterpart and live-deployment records.

## 12. AI Use Disclosure

AI assistance was used to draft starter code, tests, and documentation. The team is responsible for reviewing, modifying, testing, and accurately disclosing AI-assisted work.

## 13. License

MIT. See `LICENSE`.
