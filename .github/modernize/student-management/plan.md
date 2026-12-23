# Implementation Plan: Centralized Student Management System

**Date**: 2026-12-22 | **Spec**: Pasted project upgrade prompt

## Summary

Upgrade the existing Express/MySQL student queue system into a centralized management platform in incremental, data-preserving phases. Preserve the current `users`, `services`, and `queue_tickets` tables and queue routes; add role-specific modules behind backend authorization; migrate existing users and records without destructive resets.

## Technical Context

- **Language/Runtime**: Node.js 20+, JavaScript
- **Framework**: Express 4, EJS server-rendered UI
- **Storage**: MySQL via `mysql2/promise`
- **Authentication**: bcryptjs password hashes and `express-session`; session store is MySQL in non-test environments
- **Testing**: Vitest and Supertest
- **Target Platform**: XAMPP/local and managed HTTPS hosting
- **Performance Goals**: Small institutional deployment; parameterized queries and bounded list queries
- **Constraints**: Preserve existing data and API paths, add migrations rather than schema replacement, keep queue participation separate from attendance

## Constitution Check

- **Preserve existing functionality**: PASS - queue behavior and existing routes remain in scope.
- **Backend authorization**: PASS - role checks and ownership checks are enforced on routes.
- **Data integrity**: PASS - transactions and foreign keys protect related writes.
- **Security**: PASS - parameterized SQL, CSRF, secure cookies, password hashing, input validation, and auditability are required.
- **Privacy**: PASS - role-scoped records and student-only access are required.
- **Incremental delivery**: PASS - each module is independently migratable and testable.
- **No fake functionality**: PASS - integrations or payment providers are documented and not represented as live until implemented.

## Applied Guidelines

- Node.js/Express brownfield migration: reuse `routes/*`, `middleware/auth.js`, `config/db.js`, EJS views, and existing test conventions.
- MySQL migration: additive `ALTER TABLE`/`CREATE TABLE` scripts plus seed data only for test environments.
- Security: modern password hashing, session regeneration, CSRF, secure cookies, parameterized SQL, and least-privilege role checks.
- Reporting/export: server-side data generation with PDF/CSV/Excel support only after a real export implementation is available.

## Implementation Steps

### Phase 1: Baseline and RBAC Foundation

1. **[Cross-cutting] 1.1: Freeze baseline and document existing behavior**
   - Requirements: REQ-001, REQ-002, REQ-047
   - Description: Record current routes, data model, authentication, queue flows, test baseline, and existing dirty-file boundaries.
   - Verification: baseline tests pass before upgrade changes.

2. **[Cross-cutting] 1.2: Expand roles and authorization**
   - Requirements: REQ-029, REQ-030, REQ-031, REQ-032, REQ-033, REQ-034
   - Description: Extend the existing `users.role` enum/authorization model with `registrar`, `teacher`, and `finance`; keep `admin`, `staff`, and `student` compatibility. Centralize backend permission checks for every new route.

3. **[Cross-cutting] 1.3: Add additive security audit foundation**
   - Requirements: REQ-035, REQ-036, REQ-037, REQ-038, REQ-039, REQ-040
   - Description: Add migration-safe security tables and middleware for login/authentication activity, session lifecycle, CSRF coverage, input validation, audit logging, and document-upload metadata.

### Phase 2: Student Records

4. **[G1] 2.1: Central student profile model**
   - Requirements: REQ-003, REQ-004, REQ-005, REQ-006, REQ-008, REQ-010
   - Description: Link optional student profiles to existing `users`, add unique student numbers, personal/contact/demographic fields, academic status, year level, course, and modification history.

5. **[G1] 2.2: Student profile workflows and documents**
   - Requirements: REQ-007, REQ-009, REQ-041
   - Description: Implement registrar CRUD/search/filter, document upload validation/storage, student self-view, and role-scoped record access. Keep existing registration/login compatible.

### Phase 3: Admissions and Enrollment

6. **[G2] 3.1: Applications and admission review**
   - Requirements: REQ-011, REQ-012, REQ-013, REQ-014, REQ-015
   - Description: Add application records, status history, document requirements, registrar review, pending/rejected/approved states, and applicant notifications.

7. **[G2] 3.2: Approved applicant conversion**
   - Requirements: REQ-016, REQ-017, REQ-018
   - Description: Transfer application data into a student profile in a transaction and retain enrollment history/status.

### Phase 4: Attendance

8. **[G3] 4.1: Class attendance and summaries**
   - Requirements: REQ-019, REQ-020, REQ-021, REQ-022, REQ-023
   - Description: Add classes/subjects, daily status records, individual history, present/absent/late/excused statuses, and percentage/summary calculations. Queue tickets are not attendance sources.

### Phase 5: Gradebook

9. **[G4] 5.1: Configurable gradebook and reports**
   - Requirements: REQ-024, REQ-025, REQ-026, REQ-027, REQ-028
   - Description: Add subject/course assignments, assessment categories and weights, authorized grade entry/editing, grade history, GPA/report-card/transcript views, and configurable grading scales.

### Phase 6: Finance and Communication

10. **[G5] 6.1: Billing, payments, and receipts**
    - Requirements: REQ-042, REQ-043, REQ-044, REQ-045
    - Description: Add invoices, billing profiles, partial payments, payment history/installment plans, role-scoped finance screens, and printable receipts without storing card data or credentials.

11. **[G6] 6.2: Centralized notifications**
    - Requirements: REQ-046, REQ-047, REQ-048, REQ-049
    - Description: Add reusable in-app notification records and delivery hooks for admissions, attendance, grades, finance, record updates, and queue events. Email/SMS integrations remain optional adapters.

### Phase 7: Reporting, API, Backup, and Verification

12. **[Cross-cutting] 7.1: Role dashboards and exports**
    - Requirements: REQ-050, REQ-051, REQ-052, REQ-053
    - Description: Add role-specific summaries, searchable/filterable reports, CSV/PDF/Excel exports, and no placeholder dashboard metrics.

13. **[Cross-cutting] 7.2: API authentication and integration readiness**
    - Requirements: REQ-054, REQ-055
    - Description: Document REST endpoints and add API authentication/authorization or an explicitly versioned adapter only if the existing HTTP architecture can support it securely.

14. **[Cross-cutting] 7.3: Backups and final verification**
    - Requirements: REQ-056, REQ-057, REQ-058, REQ-059
    - Description: Document MySQL backup/restoration, migration rollback, installation/configuration, role documentation, test evidence, and feature classification.

## Project Structure

```text
routes/
  registrar.js
  admissions.js
  attendance.js
  grades.js
  finance.js
  notifications.js
middleware/
  auth.js
  audit.js
  upload.js
database/
  migrations/
  schema.sql
lib/
  permissions.js
  notifications/
views/
  registrar/
  admissions/
  attendance/
  grades/
  finance/
  notifications/
tests/
  modules/
docs/
  api/
  deployment/
```

## Testing Strategy

- **appType**: Mixed server-rendered HTML and existing HTTP routes
- **Critical journeys**:
  1. Existing student login, queue join/cancel, and staff status update remain successful.
  2. Registrar creates/searches/updates a student and reviews an admission.
  3. Teacher records attendance and grades only for assigned classes/students.
  4. Finance creates an invoice and records a partial payment.
  5. Student can access only own private profile, attendance, grades, finance, and notifications.
- **primaryValidationStack**: Vitest + Supertest + test MySQL database
- **fallbackMatrix**:
  - `database-tier`: test MySQL first; no schema substitutions without an explicit compatibility test.
  - `browser-tier`: manual or Playwright browser smoke tests where available.
- **Environment requirements**: Node.js 20+, MySQL test database, existing `.env.test`, CSRF-capable test agents
- **knownGaps**: Live email/SMS/payment/provider integrations cannot be claimed until credentials and provider sandboxes exist.
- **Test data strategy**: reset only the test database and seed isolated fixture users/services.
- **Acceptance criteria**: PASS means migrations preserve existing rows, unauthorized calls return 403/404, successful user flows pass, exports contain real data, and queue behavior stays separate from attendance.

## Requirement Mapping

| REQ ID | Description | Plan Items | Implementation Evidence |
|---|---|---|---|
| REQ-001 | Existing functionality has a documented baseline | 1.1 | Baseline test run and route/schema inventory |
| REQ-002 | Existing database and records are preserved | 1.1, 7.3 | Additive migration scripts and backup test |
| REQ-003 | Central student profile and student number | 2.1 | `student_profiles`, `student_number` migration and registrar routes |
| REQ-004 | Personal, contact, and demographic information | 2.1 | Student profile model and views |
| REQ-005 | Academic history and enrollment status | 2.1, 3.2 | Academic/enrollment tables and profile views |
| REQ-006 | Course and year-level management | 2.1 | Profile/course enrollment fields |
| REQ-007 | Student profile CRUD and search/filter | 2.2 | Registrar routes, queries, and EJS views |
| REQ-008 | Authorized document upload | 2.2 | `middleware/upload.js`, document table, validation tests |
| REQ-009 | Modification history | 2.1 | Audit/change-history tables |
| REQ-010 | Department-level record scoping | 2.1, 2.2 | Permission helpers and scoped queries |
| REQ-011 | Online admission application | 3.1 | Admissions routes and application form |
| REQ-012 | Applicant personal/education data | 3.1 | Application tables and views |
| REQ-013 | Application document submission | 3.1 | Secure applicant upload workflow |
| REQ-014 | Application status tracking/review | 3.1 | Status/history tables and registrar review |
| REQ-015 | Pending/rejected/approved workflow | 3.1 | Validated status transitions |
| REQ-016 | Approved applicant conversion | 3.2 | Transactional conversion route |
| REQ-017 | Automatic applicant-data transfer | 3.2 | Transaction and profile mapping |
| REQ-018 | Enrollment history/status | 3.2 | Enrollment tables and views |
| REQ-019 | Daily subject/class attendance | 4.1 | Attendance session and status tables |
| REQ-020 | Present/absent/late/excused statuses | 4.1 | Validated status enum and UI |
| REQ-021 | Individual/class/date history and summaries | 4.1 | Attendance queries and reports |
| REQ-022 | Attendance percentage calculations | 4.1 | Server-side calculation service |
| REQ-023 | Queue attendance separation | 4.1 | Independent attendance tables and tests |
| REQ-024 | Grade/subject/course management | 5.1 | Gradebook tables and assignment routes |
| REQ-025 | Assessment categories and configurable weights | 5.1 | Category/weight configuration tables |
| REQ-026 | GPA, report cards, and transcripts | 5.1 | Calculation services and report views |
| REQ-027 | Grade authorization and modification history | 5.1 | Instructor-scoped routes and audit history |
| REQ-028 | Configurable grading scales | 5.1 | Grading-scale configuration tables |
| REQ-029 | Administrator role permissions | 1.2 | Admin route permission checks |
| REQ-030 | Registrar role permissions | 1.2 | Registrar route permission checks |
| REQ-031 | Teacher role permissions | 1.2 | Teacher route permission checks |
| REQ-032 | Finance role permissions | 1.2 | Finance route permission checks |
| REQ-033 | Student role permissions | 1.2 | Student route ownership checks |
| REQ-034 | Queue staff restricted permissions | 1.2 | Existing staff middleware and queue-only scope |
| REQ-035 | Password hashing and secure sessions | 1.3 | bcryptjs, session regeneration, secure cookie configuration |
| REQ-036 | MFA support | 1.3 | MFA model/provider interfaces or explicit not-implemented status |
| REQ-037 | CSRF and input/output protection | 1.3 | Existing CSRF middleware plus validation/output encoding |
| REQ-038 | Parameterized SQL and SQL injection prevention | 1.3 | Existing `pool.execute` pattern and review |
| REQ-039 | Audit and login activity logs | 1.3 | Audit and authentication activity tables |
| REQ-040 | Secure uploads and access controls | 1.3, 2.2 | Upload validation, storage, and authorized downloads |
| REQ-041 | Student profile modification history | 2.1, 2.2 | History/audit records |
| REQ-042 | Billing/invoices/partial payments | 6.1 | Finance tables and routes |
| REQ-043 | Payment history/installments/reminders | 6.1, 6.2 | Finance schedule and notification services |
| REQ-044 | Finance dashboards/receipts | 6.1 | Printable receipt and role dashboard views |
| REQ-045 | No raw card data/credentials | 6.1 | Schema excludes card fields and provider credentials |
| REQ-046 | Central in-app notification system | 6.2 | Notification table/service |
| REQ-047 | Student-specific relevant notifications | 6.2 | Ownership-scoped notification queries |
| REQ-048 | Admission/attendance/grade/fee/queue notifications | 6.2 | Module event hooks |
| REQ-049 | Notification history | 6.2 | Notification audit/read-history fields |
| REQ-050 | Role-specific administrative dashboards | 7.1 | Existing dashboards plus role summaries |
| REQ-051 | Searchable/filterable academic/financial/queue reports | 7.1 | Report routes and filters |
| REQ-052 | PDF/CSV/Excel export | 7.1 | Real server-side export handlers |
| REQ-053 | Queue statistics and enrollment/attendance/performance reports | 7.1 | Aggregate report queries |
| REQ-054 | Documented REST/API authentication | 7.2 | API documentation and authenticated routes |
| REQ-055 | LMS/finance/HR integration-ready architecture | 7.2 | Versioned adapters/interfaces |
| REQ-056 | Database backup/recovery procedures | 7.3 | Deployment documentation and restoration test |
| REQ-057 | Installation and configuration documentation | 7.3 | Updated README and environment examples |
| REQ-058 | Testing evidence and role documentation | 7.3 | Test output and permission matrix |
| REQ-059 | Eight-standard implementation classification | 7.3 | Feature comparison report |

## Implementation Task Breakdown

### Phase 1: Baseline and RBAC

- [x] T001 [Cross-cutting] [Plan:1.1] Document existing routes, schema, auth, queue flows, and test baseline in `docs/upgrade-baseline.md`.
- [x] T002 [Cross-cutting] [Plan:1.1] Run the existing Vitest suite and record baseline results in `docs/testing/test-run.txt`.
- [x] T003 [Cross-cutting] [Plan:1.2] Extend `database/schema.sql` and migration scripts for `registrar`, `teacher`, and `finance` role compatibility.
- [x] T004 [Cross-cutting] [Plan:1.2] Centralize named permissions in `lib/permissions.js` and apply `requireRole` checks in `routes/*.js`.
- [x] T005 [Cross-cutting] [Plan:1.3] Add `database/migrations/` audit and authentication activity tables.
- [x] T006 [Cross-cutting] [Plan:1.3] Review session configuration, CSRF middleware, validation, and parameterized queries for upgrade coverage.

### Phase 2: Student Records

- [x] T007 [G1] [Plan:2.1] Create an additive student profile migration linked to existing `users.id`.
- [x] T008 [G1] [Plan:2.1] Implement profile model/query helpers in `lib/` and `routes/registrar.js`.
- [x] T009 [G1] [P] [Plan:2.1] Add registrar profile list/search/detail EJS views under `views/registrar/`.
- [ ] T010 [G1] [Plan:2.2] Implement secure document metadata, upload validation, storage, and authorized download routes.
- [x] T011 [G1] [Plan:2.1,2.2] Add profile/student-record modification history and audit writes.

### Phase 3: Admissions and Enrollment

- [ ] T012 [G2] [Plan:3.1] Add application and application-status migration tables.
- [ ] T013 [G2] [Plan:3.1] Implement applicant submission, document upload, status history, and registrar review routes.
- [ ] T014 [G2] [Plan:3.2] Implement approved-applicant-to-student transaction with academic data transfer.
- [ ] T015 [G2] [Plan:3.2] Add enrollment history/status routes and tests.

### Phase 4: Attendance

- [ ] T016 [G3] [Plan:4.1] Add class/subject and daily attendance migrations.
- [ ] T017 [G3] [Plan:4.1] Implement teacher-scoped attendance entry and editing routes.
- [ ] T018 [G3] [Plan:4.1] Implement individual, class, date, and percentage report queries.
- [ ] T019 [G3] [Plan:4.1] Add tests proving queue activity does not create attendance records.

### Phase 5: Gradebook

- [ ] T020 [G4] [Plan:5.1] Add courses, grading scales, assessments, weights, grades, and grade-history migrations.
- [ ] T021 [G4] [Plan:5.1] Implement configurable grade calculations and GPA/report-card services.
- [ ] T022 [G4] [Plan:5.1] Implement assigned-instructor grade entry/editing and modification-history routes.

### Phase 6: Finance and Communication

- [ ] T023 [G5] [Plan:6.1] Add billing profile, invoice, payment, schedule, and receipt migrations.
- [ ] T024 [G5] [Plan:6.1] Implement finance invoice, partial-payment, balance, and receipt workflows.
- [ ] T025 [G6] [Plan:6.2] Add a reusable notification table and delivery service under `lib/notifications/`.
- [ ] T026 [G6] [Plan:6.2] Wire student-scoped notification events to admissions, attendance, grades, finance, record updates, and queue status.

### Phase 7: Reporting and Verification

- [ ] T027 [Cross-cutting] [Plan:7.1] Implement role dashboards and searchable/filterable aggregate reports.
- [ ] T028 [Cross-cutting] [Plan:7.1] Implement tested CSV, PDF, and Excel export endpoints.
- [ ] T029 [Cross-cutting] [Plan:7.2] Document REST routes and add API authentication/authorization if selected for implementation.
- [ ] T030 [Cross-cutting] [Plan:7.3] Add migration rollback and MySQL backup/restoration instructions.
- [ ] T031 [Cross-cutting] [Plan:7.3] Run module, authorization, privacy, migration-preservation, and queue regression tests.
- [ ] T032 [Cross-cutting] [Plan:7.3] Publish installation, role/permission, API, testing, and eight-standard classification documents.
