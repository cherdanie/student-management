# Student Management System

A simple web-based Student Management System for the Application Development and Emerging Technology laboratory activity.

## Technologies
- Node.js
- Express.js
- EJS
- MySQL
- Git and GitHub

## Features
- View student records
- Add students
- Search by Student ID, first name, last name, or course
- Edit student records
- Delete student records
- Required-field, email, year-level, and unique Student ID validation
- Parameterized SQL queries
- Responsive blue-and-gray interface

## Setup
1. Install Node.js, Git, and XAMPP (or another MySQL/MariaDB server).
2. Start MySQL in XAMPP.
3. In phpMyAdmin, run the SQL in `database.sql`.
4. Copy `.env.example` to `.env` and update the database settings if necessary.
5. In the project folder, run `npm install`.
6. Run `npm start`.
7. Open `http://localhost:3000`.

Do not commit `.env` or `node_modules/` to GitHub.
