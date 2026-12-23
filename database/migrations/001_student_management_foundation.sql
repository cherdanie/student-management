-- Additive migration for centralized student records and RBAC foundation
-- Run once after database/schema.sql or before upgrading an existing database.

ALTER TABLE users
  MODIFY role ENUM ('admin','staff','student','registrar','teacher','finance')
  NOT NULL DEFAULT 'student';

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
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

INSERT IGNORE INTO student_profiles (user_id, student_number, first_name, last_name, contact_email)
SELECT id, student_number,
       SUBSTRING_INDEX(full_name, ' ', 1),
       NULLIF(SUBSTRING(full_name, LOCATE(' ', full_name) + 1), ''),
       email
FROM users
WHERE role='student';

CREATE TABLE IF NOT EXISTS student_profile_history (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  student_profile_id INT UNSIGNED NOT NULL,
  changed_by INT UNSIGNED NULL,
  change_summary VARCHAR(255) NOT NULL,
  changed_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (student_profile_id) REFERENCES student_profiles(id) ON DELETE CASCADE,
  FOREIGN KEY (changed_by) REFERENCES users(id) ON DELETE SET NULL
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
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL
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
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL
);
