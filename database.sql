
CREATE DATABASE IF NOT EXISTS student_management;
USE student_management;

CREATE TABLE IF NOT EXISTS students (
    id INT AUTO_INCREMENT PRIMARY KEY,
    student_id VARCHAR(20) NOT NULL UNIQUE,
    first_name VARCHAR(100) NOT NULL,
    last_name VARCHAR(100) NOT NULL,
    course VARCHAR(100) NOT NULL,
    year_level INT NOT NULL,
    email VARCHAR(150) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

INSERT INTO students
(student_id, first_name, last_name, course, year_level, email)
VALUES
('2026-0001', 'Juan', 'Dela Cruz', 'BS Information Technology', 3, 'juan@example.com'),
('2026-0002', 'Maria', 'Santos', 'BS Information Technology', 3, 'maria@example.com'),
('2026-0003', 'Pedro', 'Reyes', 'BS Computer Science', 2, 'pedro@example.com');
