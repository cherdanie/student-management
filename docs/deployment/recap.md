# Recap Questions

1. The application reads its port from `process.env.PORT` because hosting providers assign a runtime port dynamically.

2. `.env` contains private local settings such as database credentials and `SESSION_SECRET`. `.env.example` contains variable names and blank or placeholder values, never real secrets.

3. Immediately rotate or revoke the exposed database password, then remove the secret from Git history with the group-approved history-cleanup procedure. Deleting only the latest copy leaves it in earlier commits.

4. Database-backed sessions persist across application restarts and redeployments, unlike the default memory store.

5. A README provides project setup, configuration, routes, testing, deployment, and maintenance information. A user guide gives task-oriented instructions for using the application.

6. A turnover note helps the next administrator or maintainer understand account ownership, secrets, troubleshooting, backups, known issues, and maintenance priorities.
