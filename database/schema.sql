CREATE DATABASE IF NOT EXISTS student_queuing_system CHARACTER
SET
  utf8mb4 COLLATE utf8mb4_unicode_ci;

USE student_queuing_system;

CREATE TABLE IF NOT EXISTS departments (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  code VARCHAR(10) NOT NULL UNIQUE,
  name VARCHAR(100) NOT NULL UNIQUE,
  is_active TINYINT(1) NOT NULL DEFAULT 1,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

INSERT IGNORE INTO departments(code,name) VALUES ('C','Cashier'),('R','Registrar'),('SA','Student Affairs');

CREATE TABLE IF NOT EXISTS users (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  full_name VARCHAR(120) NOT NULL,
  email VARCHAR(190) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  role ENUM ('admin', 'staff', 'student', 'registrar', 'teacher', 'finance') NOT NULL DEFAULT 'student',
  department_id INT UNSIGNED NULL,
  student_number VARCHAR(40) NULL UNIQUE,
  is_active TINYINT (1) NOT NULL DEFAULT 1,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (department_id) REFERENCES departments(id)
);

CREATE TABLE IF NOT EXISTS services (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  department_id INT UNSIGNED NOT NULL,
  name VARCHAR(100) NOT NULL UNIQUE,
  description VARCHAR(255),
  is_active TINYINT (1) NOT NULL DEFAULT 1,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (department_id) REFERENCES departments(id)
);

CREATE TABLE IF NOT EXISTS queue_tickets (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  ticket_number VARCHAR(20) NOT NULL,
  student_id INT UNSIGNED NOT NULL,
  service_id INT UNSIGNED NOT NULL,
  status ENUM (
    'waiting',
    'called',
    'serving',
    'completed',
    'cancelled',
    'no_show'
  ) NOT NULL DEFAULT 'waiting',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  called_at DATETIME NULL,
  called_by INT UNSIGNED NULL,
  FOREIGN KEY (student_id) REFERENCES users (id),
  FOREIGN KEY (service_id) REFERENCES services (id),
  FOREIGN KEY (called_by) REFERENCES users (id),
  INDEX idx_service_created (service_id, created_at, status),
  INDEX idx_student_created (student_id, created_at)
);

CREATE TABLE IF NOT EXISTS student_profiles (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  user_id INT UNSIGNED NOT NULL UNIQUE,
  student_number VARCHAR(40) NULL UNIQUE,
  first_name VARCHAR(60),
  last_name VARCHAR(60),
  middle_name VARCHAR(60),
  contact_email VARCHAR(190),
  phone VARCHAR(40),
  address VARCHAR(255),
  birth_date DATE NULL,
  sex VARCHAR(30),
  course VARCHAR(120),
  year_level VARCHAR(30),
  enrollment_status ENUM (
    'applicant','prospect','admitted','currently_enrolled','graduated','inactive','withdrawn'
  ) NOT NULL DEFAULT 'currently_enrolled',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS student_profile_history (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  student_profile_id INT UNSIGNED NOT NULL,
  changed_by INT UNSIGNED NULL,
  change_summary VARCHAR(255) NOT NULL,
  changed_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (student_profile_id) REFERENCES student_profiles (id) ON DELETE CASCADE,
  FOREIGN KEY (changed_by) REFERENCES users (id) ON DELETE SET NULL
);

CREATE TABLE IF NOT EXISTS audit_logs (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  user_id INT UNSIGNED NULL,
  action VARCHAR(80) NOT NULL,
  entity_type VARCHAR(80),
  entity_id VARCHAR(80),
  details VARCHAR(500),
  ip_address VARCHAR(45),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE SET NULL
);

CREATE TABLE IF NOT EXISTS authentication_activity (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  user_id INT UNSIGNED NULL,
  email VARCHAR(190),
  action ENUM ('login_success','login_failed','logout') NOT NULL,
  ip_address VARCHAR(45),
  user_agent VARCHAR(255),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_auth_user_created (user_id, created_at),
  FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE SET NULL
);
