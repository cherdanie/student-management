# Deployment Smoke Test

## Live URL

Pending: a live HTTPS URL will be added after approved hosting deployment.

## Terminal Checks

```text
curl -i https://YOUR-LIVE-URL/health
curl -i https://YOUR-LIVE-URL/queue/mine
```

Local verification completed 2026-12-17:

```text
GET http://localhost:3000/health
HTTP/1.1 200 OK
{"status":"ok"}

GET http://localhost:3000/queue/mine
HTTP/1.1 302 Found
Location: /login
```

Record the real command output here. The `/health` route currently returns `{"status":"ok"}` with HTTP 200. A logged-out `/queue/mine` request should redirect to `/login`.

## Browser Checks

| No. | Action | Required Result | Evidence |
|---|---|---|---|
| 1 | Register a fresh invented student account | Account created | `evidence/registration.png` — pending |
| 2 | Log in | Dashboard appears | `evidence/student-login.png` — pending |
| 3 | Join a campus service | Ticket number and confirmation appear | `evidence/queue-ticket.png` — pending |
| 4 | Staff logs in and updates/calls the ticket | Student sees updated status | `evidence/staff-update.png` — pending |
| 5 | Log out and open a protected route | Redirect to `/login` | `evidence/logout.png` — pending |

Save health, protected-route, and browser screenshots only with invented identities and no passwords or secrets.
