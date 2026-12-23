# Triage Exercise

Our group has 16 hours available to fix defects.

## Hypothetical Defects

| ID | Defect | Estimated Hours | Severity | Priority | Decision |
|---|---|---:|---|---|---|
| H-01 | Student can open another student's request by changing the URL ID | 2 | Critical | P1 | Fix |
| H-02 | Login page heading contains a spelling error | 0.25 | Trivial | P4 | Known issue |
| H-03 | Monthly report crashes when a month has no requests | 3 | Major | P2 | Fix |
| H-04 | Failed login attempts write the typed password to the server log | 1 | Critical | P1 | Fix |
| H-05 | Request form has no CSRF token | 2 | Critical | P1 | Fix |
| H-06 | Request status is shown by colour alone | 1.5 | Minor | P2 | Fix |
| H-07 | Pressing F5 after submitting creates a duplicate request | 1.5 | Major | P1 | Fix |
| H-08 | CSV export displays ñ incorrectly | 2 | Minor | P2 | Fix |
| H-09 | Staff queue takes 9 seconds to load with 500 requests | 4 | Major | P2 | Defer |
| H-10 | Stylesheet removes keyboard focus outlines | 0.5 | Major | P1 | Fix |
| H-11 | Database error displays full stack trace and credentials | 1 | Critical | P1 | Fix |
| H-12 | Logout is a GET link | 1 | Major | P1 | Fix |
| H-13 | Long purpose makes the request table overflow on phones | 1 | Minor | P3 | Fix |
| H-14 | Staff queue times are 8 hours behind | 2 | Major | P1 | Fix |
| H-15 | Bulk import fails above 1,000 rows; feature is planned next semester | 5 | Minor | P4 | Defer |

## Ordered Fix Plan

| Order | Defect ID | Estimated Hours | Running Total | Reason |
|---|---|---:|---:|---|
| 1 | H-11 | 1 | 1 | Prevents credential and stack-trace exposure. |
| 2 | H-04 | 1 | 2 | Prevents passwords from being recorded in logs. |
| 3 | H-01 | 2 | 4 | Blocks unauthorized access to another user's data. |
| 4 | H-05 | 2 | 6 | Removes a high-risk request forgery vulnerability. |
| 5 | H-14 | 2 | 8 | Wrong staff timing can affect queue operations. |
| 6 | H-12 | 1 | 9 | Prevents unintended or unsafe logout behavior. |
| 7 | H-10 | 0.5 | 9.5 | Restores essential keyboard accessibility. |
| 8 | H-07 | 1.5 | 11 | A duplicate submit is a likely user-visible data integrity issue. |
| 9 | H-06 | 1.5 | 12.5 | Restores status meaning for users with visual limitations. |
| 10 | H-08 | 2 | 14.5 | Prevents corrupt character output in an exported record. |
| 11 | H-13 | 1 | 15.5 | Improves mobile usability within the remaining window. |
| 12 | H-03 | 3 | 18.5 | Deferred; report crash is important but exceeds the 16-hour window. |

The 16-hour budget cannot include H-03, H-09, and H-15 after prioritizing security, data exposure, accessibility, and core workflow defects.

## Deferred Defects

| Defect ID | Reason for Deferral | Known Issue Description |
|---|---|---|
| H-03 | Major reporting crash; not in the current fix window after P1 risks are addressed. | Monthly reports may crash for months containing no request records. |
| H-09 | Four-hour performance fix must wait after higher-priority critical and core usability work. | The staff queue can take approximately nine seconds with 500 requests. |
| H-15 | It is a P4 planned enhancement and cannot fit within 16 hours; the current limit remains intentional. | Bulk import is not supported reliably above 1,000 rows. |

# Recap Questions

1. **Error, defect, and failure:** An error is a mistaken action or implementation, such as using the wrong SQL update condition. A defect is an issue in the product caused by that error, such as a route allowing another student's ticket to be changed. A failure is the observable incorrect behavior during execution, such as Student 2 seeing a cancellation succeed.  
2. **Testing levels:** Unit: test `makeTicketNumber(24)` returns `Q024`. Integration: verify login route, session, and MySQL user lookup together. System: execute the Student 1 join-ticket-mine flow end to end. Acceptance: confirm that a team member can complete the role-based queue workflow and meet the stated requirements.  
3. **Why cite requirements:** A requirement citation proves traceability and keeps pass/fail decisions tied to official project behavior rather than implementation convenience.  
4. **Low severity/high priority:** A one-character typo in the showcase title could be trivial cosmetically but P1 if it appears in the final presentation and must be corrected before the demonstration.  
5. **Reproducible defect:** It includes exact account, input, environment, numbered steps, observed output, expected output, evidence, and database state so another tester can recreate it.  
6. **Why test AI features:** AI-generated code can be plausible but wrong. Development-team tests based on official requirements independently verify behavior, edge cases, and security rather than only matching the generated implementation.
