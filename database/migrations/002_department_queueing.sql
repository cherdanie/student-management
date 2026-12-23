USE student_queuing_system;

-- Run once after backing up student_queuing_system.
CREATE TABLE departments (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  code VARCHAR(10) NOT NULL UNIQUE,
  name VARCHAR(100) NOT NULL UNIQUE,
  is_active TINYINT(1) NOT NULL DEFAULT 1,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

INSERT INTO departments (code,name) VALUES
('C','Cashier'),('R','Registrar'),('SA','Student Affairs');

ALTER TABLE services ADD COLUMN department_id INT UNSIGNED NULL AFTER id;
ALTER TABLE users ADD COLUMN department_id INT UNSIGNED NULL AFTER role;

UPDATE services s JOIN departments d ON d.name=s.name
SET s.department_id=d.id;

-- Keep other pre-existing services usable by assigning them to Student Affairs.
UPDATE services SET department_id=(SELECT id FROM departments WHERE code='SA')
WHERE department_id IS NULL;

-- Existing staff demo account is assigned to Cashier; Registrar role to Registrar.
UPDATE users SET department_id=(SELECT id FROM departments WHERE code='C')
WHERE email='staff@campus.local' AND role='staff';
UPDATE users SET department_id=(SELECT id FROM departments WHERE code='R')
WHERE role='registrar';

ALTER TABLE services
  MODIFY department_id INT UNSIGNED NOT NULL,
  ADD CONSTRAINT fk_services_department FOREIGN KEY (department_id) REFERENCES departments(id);
ALTER TABLE users
  ADD CONSTRAINT fk_users_department FOREIGN KEY (department_id) REFERENCES departments(id);

CREATE INDEX idx_users_department_role ON users(department_id,role);
CREATE INDEX idx_services_department_active ON services(department_id,is_active);
