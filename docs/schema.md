# Student Queuing System — Database Schema

## 1. users

Stores student, staff, and administrator accounts.

| Column | Type | Purpose | Required | Retention |
|---|---|---|---|---|
| `id` | INT UNSIGNED, auto increment | User identifier | Yes | Until account deletion |
| `full_name` | VARCHAR(120) | Account holder name | Yes | Until account deletion |
| `email` | VARCHAR(190), unique | Login email | Yes | Until account deletion |
| `password_hash` | VARCHAR(255) | bcrypt password hash | Yes | Until account deletion |
| `role` | ENUM(admin,staff,student) | Authorization role | Yes | Until account deletion |
| `student_number` | VARCHAR(40), nullable, unique | Student identifier | No | Until account deletion |
| `is_active` | TINYINT(1) | Active account flag | Yes | Until account deletion |
| `created_at` | TIMESTAMP | Account creation time | Yes | Until account deletion |

## 2. services

Stores campus service desks.

| Column | Type | Purpose | Required | Retention |
|---|---|---|---|---|
| `id` | INT UNSIGNED, auto increment | Service identifier | Yes | While retained |
| `name` | VARCHAR(100), unique | Service name | Yes | While retained |
| `description` | VARCHAR(255), nullable | Service description | No | While retained |
| `is_active` | TINYINT(1) | Availability flag | Yes | While retained |
| `created_at` | TIMESTAMP | Creation time | Yes | While retained |

## 3. queue_tickets

Stores queue tickets.

| Column | Type | Purpose | Required | Retention |
|---|---|---|---|---|
| `id` | BIGINT UNSIGNED, auto increment | Ticket identifier | Yes | Project retention policy not yet established |
| `ticket_number` | VARCHAR(20) | Displayed ticket number | Yes | Project retention policy not yet established |
| `student_id` | INT UNSIGNED, foreign key | Ticket owner | Yes | Project retention policy not yet established |
| `service_id` | INT UNSIGNED, foreign key | Selected service | Yes | Project retention policy not yet established |
| `status` | ENUM(waiting,called,serving,completed,cancelled,no_show) | Current status | Yes | Project retention policy not yet established |
| `created_at` | TIMESTAMP | Ticket creation time | Yes | Project retention policy not yet established |
| `called_at` | DATETIME, nullable | Call time | No | Project retention policy not yet established |
| `called_by` | INT UNSIGNED, nullable foreign key | Staff/admin caller | No | Project retention policy not yet established |

The group has not established a formal ticket retention period.
