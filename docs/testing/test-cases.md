# Student Queuing System - Manual Test Cases

## Requirements Traceability

| Requirement ID | Requirement | Priority | Test Cases |
|---|---|---|---|
| FR-01 | Users can log in using email and password | Check CI3 | TC-01, TC-02 |
| FR-02 | Sessions persist and users can log out | Check CI3 | TC-03 |
| FR-03 | Protected routes enforce user roles | Check CI3 | TC-04, TC-05 |
| FR-04 | Students can browse active campus services | Check CI3 | TC-06 |
| FR-05 | Students can join an active service queue | Check CI3 | TC-07 |
| FR-06 | Duplicate active tickets are rejected | Check CI3 | TC-08 |
| FR-07 | Students can only view their own tickets | Check CI3 | TC-09 |
| FR-08 | Students can cancel their own waiting tickets | Check CI3 | TC-10 |
| FR-09 | Staff can view tickets for a selected service | Check CI3 | TC-11 |
| FR-10 | Staff can call the oldest waiting ticket | Check CI3 | TC-12 |
| FR-11 | Staff can update ticket statuses | Check CI3 | TC-13 |
| FR-12 | Administrators can manage campus services | Check CI3 | TC-14, TC-15 |
| FR-13 | User, service, and ticket data persist in MySQL | Check CI3 | TC-16 |
| FR-14 | Successful and failed actions display feedback | Check CI3 | TC-02, TC-08, TC-18 |
| Usability | The system is operable by keyboard and shows visible focus | Check CI3 | TC-17 |

Priorities must be copied from the official CI3 Requirements Document. They are intentionally left as "Check CI3" in this repository.

## Test Accounts

| Role | Email | Password |
|---|---|---|
| Administrator | admin@campus.local | admin123 |
| Queue Staff | staff@campus.local | staff123 |
| Student 1 | student@campus.local | student123 |
| Student 2 | student2@test.local | student2pass |

All AI-assisted feature references must use the team's actual AI-Assisted Development Log entry numbers. No matching log was found in the repository, so AI columns below are marked "Log entry needed".

## Test Cases

| ID | Title | Category | Precondition | Steps | Expected Result | Req. | AI | Actual | Result | Evidence |
|---|---|---|---|---|---|---|---|---|---|---|
| TC-01 | Student Login | Functional | Student 1 exists | 1. Open `/login`. 2. Enter `student@campus.local`. 3. Enter `student123`. 4. Click Login. | The user is authenticated and redirected to `/dashboard`. | FR-01 | Log entry needed | Pending | Not run | `docs/evidence/TC-01.png` |
| TC-02 | Invalid Login | Negative | Student 1 exists | 1. Open `/login`. 2. Enter `student@campus.local`. 3. Enter `wrongpassword123`. 4. Click Login. | Login is rejected and `Invalid email or password.` is displayed. | FR-01, FR-14 | Log entry needed | Pending | Not run | `docs/evidence/TC-02.png` |
| TC-03 | Logout and Session Protection | Functional | Student 1 is logged in | 1. Click Logout. 2. Open `/dashboard` directly. | The user is redirected to `/login` and cannot access the protected dashboard. | FR-02 | Log entry needed | Pending | Not run | `docs/evidence/TC-03.png` |
| TC-04 | Student Accesses Staff Queue | Security | Student 1 is logged in | 1. Enter `/queue/staff` in the address bar. 2. Press Enter. | HTTP 403 is returned and the access-denied page is displayed. | FR-03 | Log entry needed | Pending | Not run | `docs/evidence/TC-04.png` |
| TC-05 | Staff Accesses Admin Services | Security | Queue Staff is logged in | 1. Enter `/admin/services` in the address bar. 2. Press Enter. | HTTP 403 is returned and the administrator service page is not displayed. | FR-03 | Log entry needed | Pending | Not run | `docs/evidence/TC-05.png` |
| TC-06 | Browse Active Services | Functional | Student 1 is logged in; Registrar, Cashier, and Student Affairs are active | 1. Open `/dashboard`. 2. Inspect the available services. | Registrar, Cashier, and Student Affairs are displayed and available. | FR-04 | Log entry needed | Pending | Not run | `docs/evidence/TC-06.png` |
| TC-07 | Join an Active Queue | Functional | Student 1 is logged in and has no active Registrar ticket today | 1. Open `/dashboard`. 2. Select Registrar. 3. Submit the join-queue form. | A waiting Registrar ticket is created and a ticket number is displayed. | FR-05 | Log entry needed | Pending | Not run | `docs/evidence/TC-07.png` |
| TC-08 | Reject Duplicate Active Ticket | Negative | Student 1 already has a waiting Registrar ticket today | 1. Open `/dashboard`. 2. Attempt to join Registrar again. | The duplicate is rejected and the error feedback is displayed; no second active ticket is inserted. | FR-06, FR-14 | Log entry needed | Pending | Not run | `docs/evidence/TC-08.png` |
| TC-09 | View Only Personal Tickets | Security | Student 1 and Student 2 each have at least one ticket | 1. Log in as Student 2. 2. Open `/queue/mine`. | Only Student 2 tickets are displayed; Student 1 tickets are absent. | FR-07 | Log entry needed | Pending | Not run | `docs/evidence/TC-09.png` |
| TC-10 | Prevent Cross-Account Cancellation | Security | Student 1 owns a waiting ticket; Student 2 is logged in | 1. While logged in as Student 2, submit a POST cancellation for Student 1's ticket ID. 2. Check the database. | The cancellation is rejected and Student 1's ticket remains waiting. | FR-08 | Log entry needed | Pending | Not run | `docs/evidence/TC-10.png` |
| TC-11 | Staff Views Selected Service Queue | Functional | Queue Staff is logged in; Registrar has tickets today | 1. Open `/queue/staff`. 2. Select Registrar. | Today's Registrar tickets and statuses are displayed. | FR-09 | Log entry needed | Pending | Not run | `docs/evidence/TC-11.png` |
| TC-12 | Call Oldest Waiting Ticket | Functional | Queue Staff is logged in; two Registrar tickets have different waiting creation times | 1. Open `/queue/staff`. 2. Select Registrar. 3. Click Call Next. | The oldest waiting ticket becomes called and `called_at` and `called_by` are populated. | FR-10 | Log entry needed | Pending | Not run | `docs/evidence/TC-12.png` |
| TC-13 | Update Ticket Status | Functional | Queue Staff is logged in; a ticket is called | 1. Open `/queue/staff`. 2. Select the ticket. 3. Choose completed. 4. Submit. | The ticket status is completed and the database value is persisted. | FR-11 | Log entry needed | Pending | Not run | `docs/evidence/TC-13.png` |
| TC-14 | Create a Campus Service | Functional | Administrator is logged in | 1. Open `/admin/services`. 2. Enter name `Laboratory Testing`. 3. Enter description `Temporary service for CCIT 106 testing.` 4. Submit. | The new service is inserted and appears in the service list. | FR-12 | Log entry needed | Pending | Not run | `docs/evidence/TC-14.png` |
| TC-15 | Reject Service Name Below Minimum | Boundary | Administrator is logged in | 1. Open `/admin/services`. 2. Enter name `A`. 3. Submit. | `Name must be 2–100 characters.` is displayed and no service is inserted. | FR-12 | Log entry needed | Pending | Not run | `docs/evidence/TC-15.png` |
| TC-16 | Ticket Data Persists After Refresh | Functional | Student 1 has an existing ticket | 1. Open `/queue/mine`. 2. Record ticket number and status. 3. Refresh. | The same ticket number and status remain displayed. | FR-13 | Log entry needed | Pending | Not run | `docs/evidence/TC-16.png` |
| TC-17 | Keyboard-Only Login | Accessibility | Student 1 exists and is logged out | 1. Open `/login`. 2. Use Tab to move through fields. 3. Enter the exact credentials. 4. Submit with Enter. | Login is completed using the keyboard and focus remains visible. | Usability | Log entry needed | Pending | Not run | `docs/evidence/TC-17.png` |
| TC-18 | Call Next When No Tickets Are Waiting | Negative | Queue Staff is logged in; selected service has no waiting tickets | 1. Open `/queue/staff`. 2. Select a service with no waiting tickets. 3. Click Call Next. | No ticket changes and `No waiting students.` is displayed. | FR-10, FR-14 | Log entry needed | Pending | Not run | `docs/evidence/TC-18.png` |

## Additional Boundary and Server-Side Data Tests

Test the following exact values for the identified fields. Record separate defects if server behavior differs from the expected requirements or database constraints:

- Login email and password: empty, one-character value, `ñ`, apostrophe, leading/trailing whitespace, and any limits defined by the official requirements document.
- Service name: empty, `A`, exactly 2 characters, exactly 100 characters, 101 characters, `ñ`, `O'Brien`, ` Registrar`, and `Registrar `.
- Service description: empty, exactly 255 characters, 256 characters, `ñ`, `O'Brien`, leading/trailing whitespace.
- Numeric service ID: empty, `0`, negative, text, decimal, and a valid active ID.
- Queue service selection: inactive and nonexistent service IDs must not create tickets.

Do not invent minimum or maximum limits for email or password. Use the official CI3 Requirements Document.
