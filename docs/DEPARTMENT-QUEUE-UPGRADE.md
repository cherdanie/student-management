# Department Queue Upgrade

This upgrade introduces Cashier (C), Registrar (R), and Student Affairs (SA) departments while retaining the existing users, services, and queue_tickets tables.

## Before installing
1. Back up the `student_queuing_system` database in phpMyAdmin (Export > Quick > SQL).
2. Copy the current project folder as a rollback backup.
3. Ensure the existing services named Registrar, Cashier, and Student Affairs exist. Other existing services are assigned to Student Affairs by the migration; review this mapping before running it.

## Database migration
Run `database/migrations/002_department_queueing.sql` once in phpMyAdmin SQL tab. Do not run it twice: it contains ALTER TABLE statements.

The migration creates `departments`, adds `department_id` to `services` and `users`, maps existing services, assigns the demo staff account to Cashier, and assigns users with role `registrar` to Registrar. It does not delete or recreate existing tickets.

## Staff assignment
A non-admin queue operator must have a non-null `users.department_id`. Assign staff using the department IDs shown by `SELECT * FROM departments;`. The demo `staff@campus.local` account is mapped to Cashier. Existing registrar accounts are mapped to Registrar.

## Queue behavior
Ticket numbers use the department prefix and daily department-wide count (C001, R001, SA001). Staff and registrar accounts only see and update tickets for their assigned department; admins can access all active services.

## Important limitation
The current Admin interface still manages service activation and creation; adding a service requires selecting its department. Existing `views/services.ejs` may need its add-service form updated to submit `department_id` before creating additional services through the UI.
