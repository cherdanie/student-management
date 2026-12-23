# Mutation Check

| Mutation | Deliberate Change | Test That Failed | Screenshot | Restored? |
|---|---|---|---|---|
| M1 | Changed service-name minimum validation from 2 to 1 in `lib/validation.js` | `rejects a one-character name` and boundary error test | Terminal evidence pending `M1.png` | Yes |
| M2 | Removed `student_id` from the ticket cancellation ownership condition in `routes/queue.js` | `prevents Student 2 from cancelling Student 1 ticket` | Terminal evidence pending `M2.png` | Yes |
| M3 | Changed `requireRole` to bypass role validation in `middleware/auth.js` | `returns 403 when a student opens the staff queue` | Terminal evidence pending `M3.png` | Yes |

## Mutation Results

- M1: The mutated suite returned two failures for one-character input and the boundary error.
- M2: Student 2 changed Student 1's ticket status from `waiting` to `cancelled`, which was detected as a failure.
- M3: The student request to `/queue/staff` returned HTTP 200 instead of HTTP 403.

All three source mutations were restored. Capture corresponding screenshots if the lab requires image evidence.
