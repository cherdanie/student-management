# Student Queuing System — Architecture

## Communication Flow

```mermaid
flowchart LR
    Browser[Student / Staff / Admin Browser]
    App[Express Application]
    Routes[Routes and Middleware]
    Views[EJS Views]
    DB[MySQL Database]

    Browser -->|HTTP and forms| App
    App --> Routes
    Routes -->|Parameterized SQL| DB
    DB --> Routes
    Routes --> Views
    Views --> Browser
```

## Components

| Folder/File | Purpose |
|---|---|
| `app.js` | Configures Express, sessions, CSRF validation, flash messages, routes, and errors |
| `server.js` | Reads `PORT` and starts the HTTP server |
| `routes/` | Implements authentication, dashboard, queue, and administrator requests |
| `middleware/` | Enforces authentication and role access |
| `views/` | Contains EJS pages and HTML forms |
| `public/` | Contains CSS and browser assets |
| `database/` | Contains `schema.sql` and account/service seeding |
| `config/db.js` | Creates the MySQL connection pool |
| `lib/validation.js` | Validates service names |
| `tests/` | Contains unit and HTTP route tests |
| `docs/` | Contains testing, deployment, and turnover documentation |
